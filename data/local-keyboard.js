/* =====================================================================
   YellowPin — Optional On-Screen Local Language Keyboard (for Laptops)
   Supports: Hindi, Marathi, Gujarati, Bengali, Punjabi, Kannada,
             Telugu, Tamil, and English+Hindi (Devanagari).
   - Purely optional: hidden until user clicks the ⌨ keyboard button.
   - Inserts at cursor into the active text input/textarea without
     losing focus, and dispatches native `input` events so state saves.
   ===================================================================== */
(function () {
  "use strict";

  const SCRIPT_CONFIG = {
    hi: { label: "हिंदी", base: 0x0900, digits: 0x0966, mode: "devanagari" },
    mr: { label: "मराठी", base: 0x0900, digits: 0x0966, mode: "marathi" },
    en_hi: { label: "हिंदी", base: 0x0900, digits: 0x0966, mode: "devanagari" },
    gu: { label: "ગુજરાતી", base: 0x0a80, digits: 0x0ae6, mode: "gujarati" },
    bn: { label: "বাংলা", base: 0x0980, digits: 0x09e6, mode: "bengali" },
    pa: { label: "ਪੰਜਾਬੀ", base: 0x0a00, digits: 0x0a66, mode: "gurmukhi" },
    kn: { label: "ಕನ್ನಡ", base: 0x0c80, digits: 0x0ce6, mode: "kannada" },
    te: { label: "తెలుగు", base: 0x0c00, digits: 0x0c66, mode: "telugu" },
    ta: { label: "தமிழ்", base: 0x0b80, digits: 0x0be6, mode: "tamil" }
  };

  // Explicit character lists per script so every key is a valid printable glyph
  const LAYOUTS = {
    devanagari: {
      vowels: ["अ", "आ", "इ", "ई", "उ", "ऊ", "ऋ", "ए", "ऐ", "ओ", "औ"],
      matras: ["ा", "ि", "ी", "ु", "ू", "ृ", "े", "ै", "ो", "ौ", "्", "ं", "ँ", "ः", "़"],
      consonants: [
        "क", "ख", "ग", "घ", "ङ", "च", "छ", "ज", "झ", "ञ",
        "ट", "ठ", "ड", "ढ", "ण", "त", "थ", "द", "ध", "न",
        "प", "फ", "ब", "भ", "म", "य", "र", "ल", "व", "श",
        "ष", "स", "ह", "क्ष", "त्र", "ज्ञ", "ड़", "ढ़"
      ]
    },
    marathi: {
      vowels: ["अ", "आ", "इ", "ई", "उ", "ऊ", "ऋ", "ए", "ऐ", "ओ", "औ"],
      matras: ["ा", "ि", "ी", "ु", "ू", "ृ", "े", "ै", "ो", "ौ", "्", "ं", "ॅ", "ॉ", "ः"],
      consonants: [
        "क", "ख", "ग", "घ", "ङ", "च", "छ", "ज", "झ", "ञ",
        "ट", "ठ", "ड", "ढ", "ण", "त", "थ", "द", "ध", "न",
        "प", "फ", "ब", "भ", "म", "य", "र", "ल", "व", "श",
        "ष", "स", "ह", "ळ", "क्ष", "ज्ञ", "त्र"
      ]
    },
    gujarati: {
      vowels: ["અ", "આ", "ઇ", "ઈ", "ઉ", "ઊ", "ઋ", "એ", "ઐ", "ઓ", "ઔ"],
      matras: ["ા", "િ", "ી", "ુ", "ૂ", "ૃ", "ે", "ૈ", "ો", "ૌ", "્", "ં", "ઁ", "ઃ"],
      consonants: [
        "ક", "ખ", "ગ", "ઘ", "ઙ", "ચ", "છ", "જ", "ઝ", "ઞ",
        "ટ", "ઠ", "ડ", "ઢ", "ણ", "ત", "થ", "દ", "ધ", "ન",
        "પ", "ફ", "બ", "ભ", "મ", "ય", "ર", "લ", "વ", "શ",
        "ષ", "સ", "હ", "ળ", "ક્ષ", "જ્ઞ"
      ]
    },
    bengali: {
      vowels: ["অ", "আ", "ই", "ঈ", "উ", "ঊ", "ঋ", "এ", "ঐ", "ও", "ঔ"],
      matras: ["া", "ি", "ী", "ু", "ূ", "ৃ", "ে", "ৈ", "ো", "ৌ", "্", "ং", "ঁ", "ঃ"],
      consonants: [
        "ক", "খ", "গ", "ঘ", "ঙ", "চ", "ছ", "জ", "ঝ", "ঞ",
        "ট", "ঠ", "ড", "ঢ", "ণ", "ত", "থ", "দ", "ধ", "ন",
        "প", "ফ", "ব", "ভ", "ম", "য", "র", "ল", "শ", "ষ",
        "স", "হ", "ড়", "ঢ়", "য়", "ৎ"
      ]
    },
    gurmukhi: {
      vowels: ["ਅ", "ਆ", "ਇ", "ਈ", "ਉ", "ਊ", "ਏ", "ਐ", "ਓ", "ਔ"],
      matras: ["ਾ", "ਿ", "ੀ", "ੁ", "ੂ", "ੇ", "ੈ", "ੋ", "ੌ", "੍", "ੰ", "ੱ", "ਂ"],
      consonants: [
        "ਕ", "ਖ", "ਗ", "ਘ", "ਙ", "ਚ", "ਛ", "ਜ", "ਝ", "ਞ",
        "ਟ", "ਠ", "ਡ", "ਢ", "ਣ", "ਤ", "ਥ", "ਦ", "ਧ", "ਨ",
        "ਪ", "ਫ", "ਬ", "ਭ", "ਮ", "ਯ", "ਰ", "ਲ", "ਵ", "ੜ",
        "ਸ", "ਹ", "ਸ਼", "ਖ਼", "ਗ਼", "ਜ਼", "ਫ਼"
      ]
    },
    kannada: {
      vowels: ["ಅ", "ಆ", "ಇ", "ಈ", "ಉ", "ಊ", "ಋ", "ಎ", "ಏ", "ಐ", "ಒ", "ಓ", "ಔ"],
      matras: ["ಾ", "ಿ", "ೀ", "ು", "ೂ", "ೃ", "ೆ", "ೇ", "ೈ", "ೊ", "ೋ", "ೌ", "್", "ಂ", "ಃ"],
      consonants: [
        "ಕ", "ಖ", "ಗ", "ಘ", "ಙ", "ಚ", "ಛ", "ಜ", "ಝ", "ಞ",
        "ಟ", "ಠ", "ಡ", "ಢ", "ಣ", "ತ", "ಥ", "ದ", "ಧ", "ನ",
        "ಪ", "ಫ", "ಬ", "ಭ", "ಮ", "ಯ", "ರ", "ಲ", "ವ", "ಶ",
        "ಷ", "ಸ", "ಹ", "ಳ"
      ]
    },
    telugu: {
      vowels: ["అ", "ఆ", "ఇ", "ఈ", "ఉ", "ఊ", "ఋ", "ఎ", "ఏ", "ఐ", "ఒ", "ఓ", "ఔ"],
      matras: ["ా", "ి", "ీ", "ు", "ూ", "ృ", "ె", "ే", "ై", "ొ", "ో", "ౌ", "్", "ం", "ః"],
      consonants: [
        "క", "ఖ", "గ", "ఘ", "ఙ", "చ", "ఛ", "జ", "ఝ", "ఞ",
        "ట", "ఠ", "డ", "ఢ", "ణ", "త", "థ", "ద", "ధ", "న",
        "ప", "ఫ", "బ", "భ", "మ", "య", "ర", "ల", "వ", "శ",
        "ష", "స", "హ", "ళ", "క్ష"
      ]
    },
    tamil: {
      vowels: ["அ", "ஆ", "இ", "ஈ", "உ", "ஊ", "எ", "ஏ", "ஐ", "ஒ", "ஓ", "ஔ"],
      matras: ["ா", "ி", "ீ", "ு", "ூ", "ெ", "ே", "ை", "ொ", "ோ", "ௌ", "்"],
      consonants: [
        "க", "ங", "ச", "ஞ", "ட", "ண", "த", "ந", "ப", "ம",
        "ய", "ர", "ல", "வ", "ழ", "ள", "ற", "ன", "ஜ", "ஷ",
        "ஸ", "ஹ", "க்ஷ"
      ]
    }
  };

  let isOpen = false;
  let activeLang = "hi";
  let showDigits = false;
  let lastTarget = null;
  let dockEl = null;

  function isEligibleInput(el) {
    if (!el) return false;
    if (el.tagName === "TEXTAREA") return !el.readOnly && !el.disabled;
    if (el.tagName === "INPUT") {
      const tp = (el.type || "text").toLowerCase();
      return (tp === "text" || tp === "search") && !el.readOnly && !el.disabled;
    }
    return false;
  }

  function ensureDock() {
    if (!dockEl) {
      dockEl = document.createElement("div");
      dockEl.id = "yp-local-kb";
      dockEl.className = "yp-kb-dock";
      dockEl.style.display = "none";
      document.body.appendChild(dockEl);
    }
    return dockEl;
  }

  function findDefaultTarget() {
    if (lastTarget && document.body.contains(lastTarget) && isEligibleInput(lastTarget)) {
      return lastTarget;
    }
    const preferred = ["s-name", "s-address", "s-college", "job-search-input", "trade-search-input"];
    for (let i = 0; i < preferred.length; i++) {
      const el = document.getElementById(preferred[i]);
      if (el && isEligibleInput(el)) return el;
    }
    const anyInput = document.querySelector("input[type='text'], textarea");
    return isEligibleInput(anyInput) ? anyInput : null;
  }

  function emitInput(el) {
    try {
      el.dispatchEvent(new Event("input", { bubbles: true }));
    } catch {
      // Fallback for older environments
      const ev = document.createEvent("Event");
      ev.initEvent("input", true, true);
      el.dispatchEvent(ev);
    }
  }

  function insertText(str) {
    const target = findDefaultTarget();
    if (!target) return;
    target.focus();
    const start = typeof target.selectionStart === "number" ? target.selectionStart : target.value.length;
    const end = typeof target.selectionEnd === "number" ? target.selectionEnd : target.value.length;
    const val = target.value || "";
    target.value = val.slice(0, start) + str + val.slice(end);
    const pos = start + str.length;
    if (typeof target.setSelectionRange === "function") {
      target.setSelectionRange(pos, pos);
    }
    emitInput(target);
  }

  function backspace() {
    const target = findDefaultTarget();
    if (!target) return;
    target.focus();
    const val = target.value || "";
    const start = typeof target.selectionStart === "number" ? target.selectionStart : val.length;
    const end = typeof target.selectionEnd === "number" ? target.selectionEnd : val.length;
    if (start !== end) {
      target.value = val.slice(0, start) + val.slice(end);
      if (typeof target.setSelectionRange === "function") target.setSelectionRange(start, start);
    } else if (start > 0) {
      target.value = val.slice(0, start - 1) + val.slice(end);
      if (typeof target.setSelectionRange === "function") target.setSelectionRange(start - 1, start - 1);
    }
    emitInput(target);
  }

  function clearField() {
    const target = findDefaultTarget();
    if (!target) return;
    target.focus();
    target.value = "";
    emitInput(target);
  }

  function renderDock() {
    const el = ensureDock();
    const cfg = SCRIPT_CONFIG[activeLang];
    if (!isOpen || !cfg) {
      el.style.display = "none";
      document.body.classList.remove("yp-kb-open");
      return;
    }

    const layout = LAYOUTS[cfg.mode] || LAYOUTS.devanagari;
    const digits = [];
    for (let i = 0; i <= 9; i++) {
      digits.push(String.fromCharCode(cfg.digits + i));
    }

    const keyBtn = (ch, extraCls) =>
      `<button type="button" class="yp-kb-key ${extraCls || ""}" data-kb-key="${ch}">${ch}</button>`;

    el.innerHTML = `
      <div class="yp-kb-head">
        <span class="yp-kb-title">⌨ ${cfg.label}</span>
        <div class="yp-kb-head-actions">
          <button type="button" class="yp-kb-mini ${showDigits ? "active" : ""}" data-kb-action="toggle-digits">123 / ${digits[1]}${digits[2]}${digits[3]}</button>
          <button type="button" class="yp-kb-mini" data-kb-action="clear">Clear</button>
          <button type="button" class="yp-kb-close" data-kb-action="close" aria-label="Close">×</button>
        </div>
      </div>

      ${
        showDigits
          ? `<div class="yp-kb-row">${digits.map((d) => keyBtn(d, "yp-kb-num")).join("")}${["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => keyBtn(d, "yp-kb-num")).join("")}</div>`
          : `
        <div class="yp-kb-row yp-kb-matras">${layout.matras.map((m) => keyBtn(m, "yp-kb-matra")).join("")}</div>
        <div class="yp-kb-row">${layout.vowels.map((v) => keyBtn(v, "yp-kb-vowel")).join("")}</div>
        <div class="yp-kb-row yp-kb-cons">${layout.consonants.map((c) => keyBtn(c)).join("")}</div>
      `
      }

      <div class="yp-kb-bottom">
        <button type="button" class="yp-kb-key yp-kb-wide" data-kb-key=",">,</button>
        <button type="button" class="yp-kb-key yp-kb-space" data-kb-key=" ">Space</button>
        <button type="button" class="yp-kb-key yp-kb-wide" data-kb-key=".">.</button>
        <button type="button" class="yp-kb-key yp-kb-wide yp-kb-back" data-kb-action="backspace">⌫</button>
        <button type="button" class="yp-kb-key yp-kb-wide yp-kb-done" data-kb-action="close">✓</button>
      </div>
    `;
    el.style.display = "block";
    document.body.classList.add("yp-kb-open");
  }

  // Track last focused eligible text field
  document.addEventListener("focusin", (ev) => {
    if (isEligibleInput(ev.target)) {
      lastTarget = ev.target;
    }
  });

  // Prevent keyboard clicks from stealing input focus
  document.addEventListener("mousedown", (ev) => {
    if (ev.target && ev.target.closest("#yp-local-kb")) {
      ev.preventDefault();
    }
  });

  document.addEventListener("click", (ev) => {
    const kbEl = ev.target && ev.target.closest("#yp-local-kb");
    if (!kbEl) return;

    const actionBtn = ev.target.closest("[data-kb-action]");
    if (actionBtn) {
      const act = actionBtn.dataset.kbAction;
      if (act === "close") {
        isOpen = false;
        renderDock();
      } else if (act === "backspace") {
        backspace();
      } else if (act === "clear") {
        clearField();
      } else if (act === "toggle-digits") {
        showDigits = !showDigits;
        renderDock();
      }
      return;
    }

    const keyBtn = ev.target.closest("[data-kb-key]");
    if (keyBtn) {
      insertText(keyBtn.dataset.kbKey);
    }
  });

  window.YELLOWPIN_KB = {
    supports(lang) {
      return Boolean(SCRIPT_CONFIG[lang]);
    },
    getLabel(lang) {
      return SCRIPT_CONFIG[lang] ? SCRIPT_CONFIG[lang].label : "";
    },
    isOpen() {
      return isOpen;
    },
    setLang(lang) {
      if (SCRIPT_CONFIG[lang]) {
        activeLang = lang;
        if (isOpen) renderDock();
      } else {
        isOpen = false;
        renderDock();
      }
    },
    toggle(lang) {
      if (lang && SCRIPT_CONFIG[lang]) activeLang = lang;
      if (!SCRIPT_CONFIG[activeLang]) {
        isOpen = false;
      } else {
        isOpen = !isOpen;
      }
      renderDock();
      return isOpen;
    },
    close() {
      isOpen = false;
      renderDock();
    }
  };
})();
