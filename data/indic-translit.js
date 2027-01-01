/* =====================================================================
   YellowPin — Offline Indic Script to English Transliterator
   Ensures Recruiter always sees candidate names, colleges, addresses,
   and all profile fields strictly in English (Latin script), even if
   the student registered in Hindi, Marathi, Gujarati, Bengali, Punjabi,
   Kannada, Telugu, or Tamil.
   ===================================================================== */
(function () {
  "use strict";

  // High-frequency common words, surnames, titles, and college terms
  // for natural English spelling on Recruiter view.
  const WORD_OVERRIDES = {
    // Common Hindi / Marathi names & surnames
    "राहुल": "Rahul", "अमित": "Amit", "सुमित": "Sumit", "रोहित": "Rohit",
    "मोहित": "Mohit", "अंकित": "Ankit", "सचिन": "Sachin", "प्रिया": "Priya",
    "पूजा": "Pooja", "स्नेहा": "Sneha", "नेहा": "Neha", "कविता": "Kavita",
    "अजय": "Ajay", "विजय": "Vijay", "संजय": "Sanjay", "रवि": "Ravi",
    "दीपक": "Deepak", "प्रकाश": "Prakash", "सुरेश": "Suresh", "रमेश": "Ramesh",
    "महेश": "Mahesh", "राजेश": "Rajesh", "दिनेश": "Dinesh", "गणेश": "Ganesh",
    "योगेश": "Yogesh", "निखिल": "Nikhil", "आकाश": "Akash", "सागर": "Sagar",
    "विकास": "Vikas", "विशाल": "Vishal", "किरण": "Kiran", "सूरज": "Suraj",
    "अर्जुन": "Arjun", "करण": "Karan", "वरुण": "Varun", "तरुण": "Tarun",
    "कृष्ण": "Krishna", "कृष्णा": "Krishna", "विष्णु": "Vishnu", "राम": "Ram",
    "श्याम": "Shyam", "लक्ष्मण": "Lakshman", "ओम": "Om", "साई": "Sai",
    "यश": "Yash", "हर्ष": "Harsh", "आर्यन": "Aryan", "रोहन": "Rohan",
    "प्रतीक": "Pratik", "प्रणव": "Pranav", "अथर्व": "Atharva", "शुभम": "Shubham",
    "गौरव": "Gaurav", "सौरभ": "Saurabh", "आदित्य": "Aditya", "सिद्धार्थ": "Siddharth",
    "अभिषेक": "Abhishek", "विवेक": "Vivek", "मनीष": "Manish", "मनिष": "Manish",
    "सतीश": "Satish", "आशीष": "Ashish", "ऋषिकेश": "Rushikesh", "तुषार": "Tushar",
    "अक्षय": "Akshay", "मयूर": "Mayur", "तेजस": "Tejas", "अनिता": "Anita",
    "सुनीता": "Sunita", "आशा": "Asha", "उषा": "Usha", "मीरा": "Meera",
    "सीमा": "Seema", "रीना": "Reena", "टीना": "Tina", "रिया": "Riya",
    "दिया": "Diya", "जया": "Jaya", "दिव्या": "Divya", "स्वाती": "Swati",
    "स्वाति": "Swati", "पल्लवी": "Pallavi", "गायत्री": "Gayatri", "श्रद्धा": "Shraddha",
    "साक्षी": "Sakshi", "सोनल": "Sonal", "कोमल": "Komal", "काजल": "Kajal",
    "ज्योति": "Jyoti", "ज्योती": "Jyoti", "वैष्णवी": "Vaishnavi", "लक्ष्मी": "Lakshmi",
    "सरस्वती": "Saraswati", "दुर्गा": "Durga", "काली": "Kali", "रेखा": "Rekha",
    "अंजली": "Anjali", "अंजलि": "Anjali", "मंजुषा": "Manjusha",
    "कुमार": "Kumar", "कुमारी": "Kumari", "शर्मा": "Sharma", "वर्मा": "Verma",
    "गुप्ता": "Gupta", "यादव": "Yadav", "पटेल": "Patel", "पाटील": "Patil",
    "पाटिल": "Patil", "जाधव": "Jadhav", "शिंदे": "Shinde", "पवार": "Pawar",
    "मोरे": "More", "चव्हाण": "Chavan", "भोसले": "Bhosale", "देशमुख": "Deshmukh",
    "कुलकर्णी": "Kulkarni", "जोशी": "Joshi", "गायकवाड": "Gaikwad", "सावंत": "Sawant",
    "कदम": "Kadam", "जगताप": "Jagtap", "निकम": "Nikam", "थोरात": "Thorat",
    "सूर्यवंशी": "Suryavanshi", "देशपांडे": "Deshpande", "गोखले": "Gokhale",
    "सिंह": "Singh", "सिंग": "Singh", "खान": "Khan", "पठाण": "Pathan",
    "अंसारी": "Ansari", "अन्सारी": "Ansari", "शेख": "Sheikh", "सैयद": "Syed",
    "सय्यद": "Sayyad", "दास": "Das", "साहू": "Sahu", "मिश्रा": "Mishra",
    "पांडे": "Pandey", "पांडेय": "Pandey", "तिवारी": "Tiwari", "शुक्ला": "Shukla",
    "दुबे": "Dubey", "चतुर्वेदी": "Chaturvedi", "चौधरी": "Chaudhary", "ठाकूर": "Thakur",
    "ठाकुर": "Thakur", "राठोड": "Rathod", "राठौर": "Rathore", "राजपूत": "Rajput",
    "मोदी": "Modi", "शाह": "Shah", "मेहता": "Mehta", "देसाई": "Desai",
    "सोलंकी": "Solanki", "चौहान": "Chauhan", "नाईक": "Naik", "कौर": "Kaur",
    "श्रीमती": "Smt", "श्री": "Shri", "डॉ": "Dr",
    // Common place / college words
    "पुणे": "Pune", "मुंबई": "Mumbai", "नाशिक": "Nashik", "नागपूर": "Nagpur",
    "नागपुर": "Nagpur", "ठाणे": "Thane", "कोल्हापूर": "Kolhapur", "सांगली": "Sangli",
    "सातारा": "Satara", "सोलापूर": "Solapur", "अहमदाबाद": "Ahmedabad",
    "सूरत": "Surat", "वडोदरा": "Vadodara", "राजकोट": "Rajkot",
    "दिल्ली": "Delhi", "नोएडा": "Noida", "बेंगलुरु": "Bengaluru",
    "बेंगलोर": "Bangalore", "हैदराबाद": "Hyderabad", "चेन्नई": "Chennai",
    "कोलकाता": "Kolkata", "जयपूर": "Jaipur", "जयपुर": "Jaipur",
    "लखनऊ": "Lucknow", "इंदौर": "Indore", "भोपाल": "Bhopal",
    "औद्योगिक": "Audyogik", "प्रशिक्षण": "Prashikshan", "संस्था": "Sanstha",
    "शासकीय": "Govt", "सरकारी": "Govt", "खाजगी": "Private", "निजी": "Private",
    "आयटीआय": "ITI", "आईटीआई": "ITI", "केंद्र": "Center", "स्किल": "Skill",
    "रोड": "Road", "नगर": "Nagar", "चौक": "Chowk", "कॉलनी": "Colony",
    "महाराष्ट्र": "Maharashtra", "गुजरात": "Gujarat", "भारत": "India",
    // Gujarati
    "રાહુલ": "Rahul", "અમિત": "Amit", "પટેલ": "Patel", "શાહ": "Shah",
    "મહેતા": "Mehta", "પ્રિયા": "Priya", "પૂજા": "Pooja", "રોહિત": "Rohit",
    "આઈટીઆઈ": "ITI", "અમદાવાદ": "Ahmedabad", "સુરત": "Surat",
    // Bengali
    "রাহুল": "Rahul", "অমিত": "Amit", "দাস": "Das", "রয়": "Roy",
    "ঘোষ": "Ghosh", "সেন": "Sen", "মুখার্জি": "Mukherjee", "কলকাতা": "Kolkata",
    "আইটিআই": "ITI",
    // Punjabi
    "ਰਾਹੁਲ": "Rahul", "ਅਮਿਤ": "Amit", "ਸਿੰਘ": "Singh", "ਕੌਰ": "Kaur",
    "ਸ਼ਰਮਾ": "Sharma", "ਲੁਧਿਆਣਾ": "Ludhiana",
    // Kannada
    "ರಾಹುಲ್": "Rahul", "ಅಮಿತ್": "Amit", "ಕುಮಾರ್": "Kumar", "ಬೆಂಗಳೂರು": "Bengaluru",
    "ಐಟಿಐ": "ITI",
    // Telugu
    "రాహుల్": "Rahul", "అమిత్": "Amit", "రెడ్డి": "Reddy", "రావు": "Rao",
    "కుమార్": "Kumar", "హైదరాబాద్": "Hyderabad",
    // Tamil
    "ராகுல்": "Rahul", "அமித்": "Amit", "குமார்": "Kumar", "சென்னை": "Chennai",
    "ஐடிஐ": "ITI"
  };

  // Generic Indic block offsets relative to each script base (0x0900 Devanagari layout)
  // Every Brahmic script mirrors Devanagari positions for digits, vowels, consonants, matras, virama.
  const SCRIPTS = [
    { name: "Devanagari", start: 0x0900, end: 0x097f, digitStart: 0x0966 },
    { name: "Bengali", start: 0x0980, end: 0x09ff, digitStart: 0x09e6 },
    { name: "Gurmukhi", start: 0x0a00, end: 0x0a7f, digitStart: 0x0a66 },
    { name: "Gujarati", start: 0x0a80, end: 0x0aff, digitStart: 0x0ae6 },
    { name: "Tamil", start: 0x0b80, end: 0x0bff, digitStart: 0x0be6 },
    { name: "Telugu", start: 0x0c00, end: 0x0c7f, digitStart: 0x0c66 },
    { name: "Kannada", start: 0x0c80, end: 0x0cff, digitStart: 0x0ce6 }
  ];

  // Shared offset map (relative to script start 0x00..0x7F)
  const INDEPENDENT_VOWELS = {
    0x05: "a", 0x06: "aa", 0x07: "i", 0x08: "ee", 0x09: "u", 0x0a: "oo",
    0x0b: "ri", 0x0c: "lri", 0x0d: "e", 0x0e: "e", 0x0f: "e", 0x10: "ai",
    0x11: "o", 0x12: "o", 0x13: "o", 0x14: "au", 0x72: "a"
  };

  const CONSONANTS = {
    0x15: "k", 0x16: "kh", 0x17: "g", 0x18: "gh", 0x19: "ng",
    0x1a: "ch", 0x1b: "chh", 0x1c: "j", 0x1d: "jh", 0x1e: "ny",
    0x1f: "t", 0x20: "th", 0x21: "d", 0x22: "dh", 0x23: "n",
    0x24: "t", 0x25: "th", 0x26: "d", 0x27: "dh", 0x28: "n", 0x29: "n",
    0x2a: "p", 0x2b: "ph", 0x2c: "b", 0x2d: "bh", 0x2e: "m",
    0x2f: "y", 0x30: "r", 0x31: "r", 0x32: "l", 0x33: "l", 0x34: "zh",
    0x35: "v", 0x36: "sh", 0x37: "sh", 0x38: "s", 0x39: "h",
    // Nukta consonants (Devanagari / Gurmukhi)
    0x58: "q", 0x59: "kh", 0x5a: "g", 0x5b: "z", 0x5c: "r", 0x5d: "rh", 0x5e: "f", 0x5f: "y"
  };

  const MATRAS = {
    0x3e: "a", 0x3f: "i", 0x40: "i", 0x41: "u", 0x42: "oo",
    0x43: "ri", 0x44: "ri", 0x45: "e", 0x46: "e", 0x47: "e", 0x48: "ai",
    0x49: "o", 0x4a: "o", 0x4b: "o", 0x4c: "au"
  };

  function getScript(cp) {
    for (let i = 0; i < SCRIPTS.length; i++) {
      if (cp >= SCRIPTS[i].start && cp <= SCRIPTS[i].end) return SCRIPTS[i];
    }
    return null;
  }

  function translitToken(token) {
    if (!token) return "";
    // Exact word override
    if (WORD_OVERRIDES[token]) return WORD_OVERRIDES[token];

    // Check if pure ASCII already
    let hasIndic = false;
    for (let i = 0; i < token.length; i++) {
      if (getScript(token.charCodeAt(i))) {
        hasIndic = true;
        break;
      }
    }
    if (!hasIndic) return token;

    // Parse into units for basic schwa handling
    const units = [];
    for (let i = 0; i < token.length; i++) {
      const cp = token.charCodeAt(i);
      const sc = getScript(cp);
      if (!sc) {
        units.push({ kind: "raw", text: token[i] });
        continue;
      }
      // Digits
      if (cp >= sc.digitStart && cp <= sc.digitStart + 9) {
        units.push({ kind: "raw", text: String(cp - sc.digitStart) });
        continue;
      }
      const off = cp - sc.start;
      // Virama / Halant (suppresses inherent 'a')
      if (off === 0x4d) {
        if (units.length && units[units.length - 1].kind === "cons") {
          units[units.length - 1].vowel = "";
          units[units.length - 1].halant = true;
        }
        continue;
      }
      // Nukta
      if (off === 0x3c) {
        if (units.length && units[units.length - 1].kind === "cons") {
          const prev = units[units.length - 1].text;
          if (prev === "j") units[units.length - 1].text = "z";
          else if (prev === "ph") units[units.length - 1].text = "f";
          else if (prev === "k") units[units.length - 1].text = "q";
          else if (prev === "d") units[units.length - 1].text = "r";
          else if (prev === "dh") units[units.length - 1].text = "rh";
        }
        continue;
      }
      // Anusvara / Chandrabindu
      if (off === 0x01 || off === 0x02 || off === 0x70) {
        units.push({ kind: "nasal", text: "n" });
        continue;
      }
      // Visarga
      if (off === 0x03) {
        units.push({ kind: "raw", text: "h" });
        continue;
      }
      // Vowel matra
      if (MATRAS[off] !== undefined) {
        if (units.length && units[units.length - 1].kind === "cons") {
          units[units.length - 1].vowel = MATRAS[off];
          units[units.length - 1].hasExplicitVowel = true;
        } else {
          units.push({ kind: "raw", text: MATRAS[off] });
        }
        continue;
      }
      // Independent vowel
      if (INDEPENDENT_VOWELS[off] !== undefined) {
        units.push({ kind: "vowel", text: INDEPENDENT_VOWELS[off] });
        continue;
      }
      // Consonant
      if (CONSONANTS[off] !== undefined) {
        // Gurmukhi 'w'/'v' tippi/addak
        units.push({ kind: "cons", text: CONSONANTS[off], vowel: "a", hasExplicitVowel: false, halant: false });
        continue;
      }
      // Gurmukhi addak (geminate marker)
      if (sc.name === "Gurmukhi" && off === 0x71) {
        continue;
      }
      // Devanagari / regional danda -> period
      if (cp === 0x0964 || cp === 0x0965) {
        units.push({ kind: "raw", text: "." });
        continue;
      }
      // Ignore zero-width joiners or unknown marks
      if (cp === 0x200c || cp === 0x200d) continue;
    }

    // Apply Indian English schwa deletion at word end & natural middle positions
    const consIndices = units
      .map((u, idx) => (u.kind === "cons" ? idx : -1))
      .filter((idx) => idx >= 0);
    if (consIndices.length >= 2) {
      const last = units[units.length - 1];
      if (last && last.kind === "cons" && !last.hasExplicitVowel && !last.halant) {
        last.vowel = "";
      }
      // Middle schwa deletion for 3+ consonant words (e.g., कमल -> Kamal, दीपक -> Deepak, अमन -> Aman)
      for (let i = 1; i < units.length - 1; i++) {
        const u = units[i];
        const prev = units[i - 1];
        const next = units[i + 1];
        if (
          u.kind === "cons" &&
          !u.hasExplicitVowel &&
          !u.halant &&
          prev &&
          (prev.kind === "cons" || prev.kind === "vowel") &&
          !prev.halant &&
          next &&
          next.kind === "cons" &&
          next.hasExplicitVowel &&
          consIndices.length >= 3
        ) {
          u.vowel = "";
        }
      }
    }

    let out = "";
    for (let i = 0; i < units.length; i++) {
      const u = units[i];
      if (u.kind === "cons") out += u.text + u.vowel;
      else if (u.kind === "nasal") {
        const next = units[i + 1];
        out += next && next.kind === "cons" && ["p", "ph", "b", "bh", "m"].includes(next.text) ? "m" : "n";
      } else {
        out += u.text;
      }
    }

    // Collapse double trailing 'aa' or clean punctuation
    out = out.replace(/aa\b/g, "a");
    if (!out) return "";
    // Title-case if original token started with Indic letters
    return out.charAt(0).toUpperCase() + out.slice(1);
  }

  function toEnglish(input) {
    if (input == null) return "";
    const str = String(input).trim();
    if (!str) return "";
    // Replace word tokens preserving spaces and punctuation
    return str
      .replace(/[^\s,./()\-:;+@#&]+/g, (tok) => translitToken(tok))
      .replace(/[^\x00-\x7F]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function hasNonEnglishScript(input) {
    return /[\u0900-\u0DFF]/.test(String(input || ""));
  }

  window.YELLOWPIN_TO_ENGLISH = toEnglish;
  window.YELLOWPIN_HAS_INDIC = hasNonEnglishScript;
})();
