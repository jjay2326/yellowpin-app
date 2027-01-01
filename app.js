/* =====================================================================
   YellowPin — ITI Careers & Institute Portal (Web Prototype)
   Supports:
   - Role selection (Jobseeker vs Institute)
   - Jobseeker: 10-language flow -> Reg Step 1 (age < 18 consent) ->
                Reg Step 2 (56 Excel trades + auto duration) -> Direct Jobs
   - Institute: English-only flow -> Details -> Govt/Private + 71-trade
                catalog (workbook + DGT CTS online durations) -> Dashboard
   ===================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "yellowpin_state_v1";
  const RECRUITER_JOBS_KEY = "yellowpin_recruiter_jobs_v1";
  const APPLICATIONS_KEY = "yellowpin_applications_v1";
  const toEnglish = window.YELLOWPIN_TO_ENGLISH || ((s) => String(s || ""));
  const enToLocal = window.YELLOWPIN_EN_TO_LOCAL || ((s) => String(s || ""));
  const TRADES = window.YELLOWPIN_TRADES || [];
  const SKILL_COURSES = window.YELLOWPIN_SKILL_COURSES || [];
  const SKILL_DURATION_OPTIONS = ["3 Months", "6 Months", "9 Months", "12 Months"];
  const WORKBOOK_TRADES = TRADES.filter((t) => t.source === "workbook");
  const SAMPLE_COLLEGES = window.YELLOWPIN_SAMPLE_COLLEGES || [];
  const MH_ITIS = window.YELLOWPIN_MH_ITIS || [];
  const MH_DISTRICTS = window.YELLOWPIN_MH_DISTRICTS || [];
  const BASE_JOBS = window.YELLOWPIN_JOBS || [];
  const LANGUAGES = window.YELLOWPIN_LANGUAGES || [];
  const I18N = window.YELLOWPIN_I18N || {};
  const TERMS_I18N = window.YELLOWPIN_TERMS_I18N || {};
  const TRADES_I18N = window.YELLOWPIN_TRADES_I18N || {};
  const JOBS_I18N = window.YELLOWPIN_JOBS_I18N || {};
  const JOB_DESC_TPL = window.YELLOWPIN_JOB_DESC_TEMPLATE || {};
  const REG_I18N = window.YELLOWPIN_REG_I18N || {};
  const PREF_CITIES = window.YELLOWPIN_PREF_CITIES || [];
  const PURE_REGIONAL_LANGS = new Set(["hi", "mr", "gu", "kn", "te", "bn", "ta", "pa"]);
  const SUBCAT_KEYS = ["freshers", "experienced", "apprenticeship", "trainees", "contract_permanent"];
  const SUBCAT_ICONS = {
    freshers: "🎓",
    experienced: "🔧",
    apprenticeship: "🛠️",
    trainees: "📋",
    contract_permanent: "💼"
  };

  // ---- Icons (Crisp inline SVGs, zero external deps) ----
  const ICONS = {
    pin: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#18181B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3" fill="#18181B"/></svg>`,
    user: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    building: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/></svg>`,
    arrowRight: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
    arrowLeft: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>`,
    check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
    upload: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>`,
    fileText: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8M16 13H8M16 17H8"/></svg>`,
    download: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>`,
    shield: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/></svg>`,
    chevronDown: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
    search: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
    mapPin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
    briefcase: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
    clock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    bookmark: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>`,
    bookmarkFill: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>`,
    x: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
    edit: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>`,
    plus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`,
    sparkle: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2Z"/></svg>`,
    globe: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
    award: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`,
    externalLink: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`
  };

  // ---- Default State ----
  function getDefaultState() {
    return {
      screen: "role", // role | language | student-step1..4 | student-jobs | inst-subtype | inst-step1..2 | inst-dashboard
      role: null, // "student" | "institute"
      lang: "en",
      student: {
        name: "",
        age: "",
        email: "",
        photoData: "", // base64 preview (optional)
        address: "",
        phone: "",
        consentFile: null, // { name, size }
        college: "",
        category: "iti", // "iti" | "skill"
        itiType: "gov", // gov | private | skill
        skillDuration: "", // "3 Months" | "6 Months" | "9 Months" | "12 Months"
        board: "ncvt", // ncvt | scvt | other
        status: "pursuing", // pursuing | passout
        year: "2027",
        marksType: "pct", // pct | cgpa
        marks: "",
        marksBand: "b75",
        tradeId: null,
        experience: "fresher", // fresher | 6m_1y | 1_2y | 2_5y | 5p
        currentSalary: "none", // none | u12 | 12_18 | 18_25 | 25p
        expectedSalary: "12_18",
        preferredLocations: ["Pune"],
        skills: ["safety"],
        resumeFile: null, // { name, size }
        noticePeriod: "immediate", // immediate | 7d | 15d | 30d | course
        preferredSubcats: ["freshers", "apprenticeship"]
      },
      savedJobIds: [],
      appliedJobIds: [],
      jobTab: "matched", // matched | all | saved | applied
      jobSubcatFilter: "all", // all | freshers | experienced | apprenticeship | trainees | contract_permanent
      jobLocFilter: "all",
      jobJoinFilter: "all",
      jobSearch: "",
      jobTypeFilter: "all",
      institute: {
        category: "iti", // "iti" | "skill_center"
        name: "",
        estYear: "",
        address: "",
        phone: "",
        email: "",
        dgtCode: "",
        profileUrl: "",
        mhCollegeId: null,
        type: "gov", // gov | private
        selectedTrades: {} // { [tradeId]: { seats: 24, affiliation: "NCVT" } }
      },
      customJobs: [], // Placement notices posted by institute
      catalogSearch: "",
      catalogDuration: "all",
      catalogType: "all",
      instCatalogOpen: false,
      mhDirOpen: true,
      mhDirSearch: "",
      mhDirDistrict: "all",
      mhDirType: "all",
      tradePickerOpen: false,
      tradeSearch: "",
      errors: {}
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaultState();
      const parsed = JSON.parse(raw);
      const base = getDefaultState();
      return {
        ...base,
        ...parsed,
        student: { ...base.student, ...(parsed.student || {}) },
        institute: { ...base.institute, ...(parsed.institute || {}) },
        errors: {},
        tradePickerOpen: false
      };
    } catch {
      return getDefaultState();
    }
  }

  let state = loadState();
  let activeModal = null; // null | { kind: "job", jobId } | { kind: "post-drive" }

  function saveState() {
    try {
      const toSave = {
        screen: state.screen,
        role: state.role,
        lang: state.lang,
        student: state.student,
        savedJobIds: state.savedJobIds,
        appliedJobIds: state.appliedJobIds,
        institute: state.institute,
        customJobs: state.customJobs
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // Ignore quota errors
    }
  }

  // ---- Helpers ----
  function esc(val) {
    return String(val == null ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function t(key, vars) {
    const dict = I18N[state.lang] || I18N.en || {};
    let str = dict[key] || (I18N.en && I18N.en[key]) || key;
    if (vars) {
      Object.keys(vars).forEach((k) => {
        str = str.replace(new RegExp("\\{" + k + "\\}", "g"), String(vars[k]));
      });
    }
    return str;
  }

  function getTradeById(id) {
    const num = Number(id);
    return TRADES.find((tr) => tr.id === num) || SKILL_COURSES.find((c) => c.id === num) || null;
  }

  function getSkillDuration(item) {
    if (!item) return "6 Months";
    const d = String(item.duration || "");
    if (d === "3 Months" || d === "6 Months" || d === "9 Months" || d === "12 Months") return d;
    return "12 Months";
  }

  function getCatalogPool() {
    if (state.institute.category === "skill_center") {
      return SKILL_COURSES;
    }
    return TRADES;
  }

  function getDisplayDuration(item) {
    if (!item) return "";
    if (state.institute.category === "skill_center") {
      return getSkillDuration(item);
    }
    return item.duration;
  }

  function rt(key) {
    const entry = REG_I18N[key];
    if (!entry) return key;
    return entry[state.lang] || entry.en || key;
  }

  function rsub(group, key) {
    const g = REG_I18N[group];
    if (!g || !g[key]) return key;
    return g[key][state.lang] || g[key].en || key;
  }

  function isRegional() {
    return state.role === "student" && PURE_REGIONAL_LANGS.has(state.lang);
  }

  function locTerm(key, fallback) {
    if (!isRegional()) return fallback;
    return (TERMS_I18N.units && TERMS_I18N.units[key] && TERMS_I18N.units[key][state.lang]) || fallback;
  }

  function locTradeName(trade) {
    if (!trade) return "";
    if (!isRegional()) return trade.name;
    return (TRADES_I18N[trade.id] && TRADES_I18N[trade.id][state.lang]) || trade.name;
  }

  function locTradeNameByName(name) {
    if (!isRegional()) return name;
    const found = TRADES.find((tr) => tr.name.toLowerCase() === String(name).toLowerCase());
    if (found) return (TRADES_I18N[found.id] && TRADES_I18N[found.id][state.lang]) || enToLocal(found.name, state.lang);
    return enToLocal(name, state.lang);
  }

  function locDuration(duration) {
    if (!isRegional()) return duration;
    return (TERMS_I18N.durations && TERMS_I18N.durations[duration] && TERMS_I18N.durations[duration][state.lang]) || duration;
  }

  function locSector(sector) {
    if (!isRegional()) return sector;
    return (TERMS_I18N.sectors && TERMS_I18N.sectors[sector] && TERMS_I18N.sectors[sector][state.lang]) || sector;
  }

  function locTradeType(type) {
    if (!isRegional()) return type;
    return (TERMS_I18N.tradeTypes && TERMS_I18N.tradeTypes[type] && TERMS_I18N.tradeTypes[type][state.lang]) || type;
  }

  function locEligibility(elig) {
    if (!isRegional()) return elig;
    return (TERMS_I18N.eligibility && TERMS_I18N.eligibility[elig] && TERMS_I18N.eligibility[elig][state.lang]) || elig;
  }

  function locJobTitle(job) {
    if (!job || !isRegional()) return job ? job.title : "";
    const exact = JOBS_I18N[job.id] && JOBS_I18N[job.id].title && JOBS_I18N[job.id].title[state.lang];
    return exact || enToLocal(job.title, state.lang);
  }

  function locJobCompany(company) {
    if (!isRegional()) return company;
    const exact = TERMS_I18N.companies && TERMS_I18N.companies[company] && TERMS_I18N.companies[company][state.lang];
    return exact || enToLocal(company, state.lang);
  }

  function locJobLocation(location) {
    if (!isRegional() || !location) return location;
    let out = String(location);
    const places = TERMS_I18N.places || {};
    // Sort keys longest-first so "Navi Mumbai" replaces before "Mumbai"
    Object.keys(places)
      .sort((a, b) => b.length - a.length)
      .forEach((place) => {
        const rep = places[place][state.lang];
        if (rep) {
          out = out.replace(new RegExp("\\b" + place.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "gi"), rep);
        }
      });
    return /[A-Za-z]/.test(out) ? enToLocal(out, state.lang) : out;
  }

  function locJobExp(exp) {
    if (!isRegional()) return exp;
    const exact = TERMS_I18N.experience && TERMS_I18N.experience[exp] && TERMS_I18N.experience[exp][state.lang];
    return exact || enToLocal(exp, state.lang);
  }

  function locJobPosted(posted) {
    if (!isRegional() || !posted) return posted;
    const p = String(posted);
    if (/^just now$/i.test(p)) return locTerm("justNow", p);
    const m = p.match(/^(\d+)\s+(hour|hours|day|days)\s+ago$/i);
    if (m) {
      const unitMap = {
        hour: "hourAgo",
        hours: "hoursAgo",
        day: "dayAgo",
        days: "daysAgo"
      };
      return `${m[1]} ${locTerm(unitMap[m[2].toLowerCase()], m[2] + " ago")}`;
    }
    return p;
  }

  function locJobSalary(salary) {
    if (!isRegional() || !salary) return salary;
    return String(salary)
      .replace(/\b(?:Rs\.?|INR)\s*/gi, "₹")
      .replace(/\/\s*mo\b/gi, "/ " + locTerm("perMonth", "mo"))
      .replace(/\+\s*Tips\b/gi, "+ " + locTerm("plusTips", "Tips"));
  }

  function locJobDesc(job) {
    if (!job || !isRegional()) return job ? job.description : "";
    if ((job.isRecruiterPosted || job.isInstituteDrive) && job.description) {
      return enToLocal(job.description, state.lang);
    }
    const tpl = JOB_DESC_TPL[state.lang];
    if (!tpl) return enToLocal(job.description, state.lang);
    return tpl
      .replace(/\{company\}/g, locJobCompany(job.company))
      .replace(/\{title\}/g, locJobTitle(job))
      .replace(/\{location\}/g, locJobLocation(job.location))
      .replace(/\{salary\}/g, locJobSalary(job.salary))
      .replace(/\{openings\}/g, String(job.openings || 5));
  }

  function locCollege(name) {
    if (!isRegional() || !name) return name;
    let out = String(name)
      .replace(/\bGovt\.?\s*ITI\b/gi, locTerm("govtItiPrefix", "Govt. ITI"))
      .replace(/\bGovernment\s*ITI\b/gi, locTerm("govtItiPrefix", "Government ITI"))
      .replace(/\bPrivate\s*ITI\b/gi, locTerm("privateItiPrefix", "Private ITI"));
    return locJobLocation(out);
  }

  function getRecruiterJobs() {
    try {
      const raw = localStorage.getItem(RECRUITER_JOBS_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.filter((j) => j && j.status !== "paused") : [];
    } catch {
      return [];
    }
  }

  function recordRecruiterApplication(jobId) {
    try {
      const job = getAllJobs().find((j) => j.id === jobId);
      if (!job) return;
      const s = state.student;
      const tr = getTradeById(s.tradeId);
      const isSkillStudent = s.category === "skill";
      const enSub = (group, key) => {
        const g = REG_I18N[group];
        return (g && g[key] && g[key].en) || key || "";
      };

      const raw = localStorage.getItem(APPLICATIONS_KEY);
      const apps = raw ? JSON.parse(raw) : [];
      const list = Array.isArray(apps) ? apps : [];

      const engPhone = toEnglish(s.phone).replace(/\D/g, "");
      if (list.some((a) => a.jobId === jobId && a.phone === engPhone && engPhone)) {
        return;
      }

      const appRecord = {
        id: "app_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
        jobId: job.id,
        jobTitle: toEnglish(job.title),
        jobCompany: toEnglish(job.company),
        jobLocation: toEnglish(job.location),
        appliedAt: new Date().toISOString(),
        status: "New",
        candidateName: toEnglish(s.name) || "Candidate",
        age: toEnglish(s.age),
        phone: engPhone,
        email: toEnglish(s.email),
        address: toEnglish(s.address),
        studentType: isSkillStudent ? "Skill Center Student" : "ITI Student",
        college: toEnglish(s.college),
        instituteType: isSkillStudent
          ? "Skill Development Center"
          : s.itiType === "gov"
          ? "Government ITI"
          : "Private ITI",
        tradeOrCourse: tr ? toEnglish(tr.name) : "Not Specified",
        duration: tr ? toEnglish(tr.duration) : toEnglish(s.skillDuration || ""),
        courseStatus:
          s.status === "pursuing"
            ? "Pursuing"
            : isSkillStudent
            ? "Completed"
            : "Passout",
        board: isSkillStudent ? "Skill India" : String(s.board || "ncvt").toUpperCase(),
        passingYear: isSkillStudent ? "" : toEnglish(s.year),
        marks:
          isSkillStudent || !s.marks
            ? ""
            : toEnglish(s.marks) + (s.marksType === "cgpa" ? " CGPA" : "%"),
        experience: isSkillStudent ? "" : enSub("expOptions", s.experience || "fresher"),
        expectedSalary: isSkillStudent ? "" : enSub("salarySlabs", s.expectedSalary || ""),
        noticePeriod: isSkillStudent ? "" : enSub("noticeOptions", s.noticePeriod || "immediate"),
        preferredLocations: (s.preferredLocations || []).map((l) => toEnglish(l)),
        skills: (s.skills || []).map((k) => enSub("skillOptions", k)),
        resumeFileName: s.resumeFile ? toEnglish(s.resumeFile.name) : "",
        originalLang: state.lang
      };

      list.unshift(appRecord);
      localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage errors
    }
  }

  function getAllJobs() {
    return [...getRecruiterJobs(), ...state.customJobs, ...BASE_JOBS];
  }

  function formatJobType(type) {
    if (state.role === "institute") return type;
    if (type === "Full-time") return t("typeFullTime");
    if (type === "Apprenticeship") return t("typeApprentice");
    if (type === "Contract") return t("typeContract");
    if (type === "Campus Drive") return t("typeCampus");
    return type;
  }

  function formatBytes(bytes) {
    if (!bytes && bytes !== 0) return "";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  function showToast(msg) {
    const root = document.getElementById("toast-root");
    if (!root) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 2400);
  }

  function go(screen) {
    state.screen = screen;
    state.errors = {};
    state.tradePickerOpen = false;
    state.instCatalogOpen = false;
    saveState();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function getStudentAgeNum() {
    const n = Number(state.student.age);
    if (!state.student.age || Number.isNaN(n)) return null;
    return n;
  }

  function needsParentalConsent() {
    const age = getStudentAgeNum();
    return age !== null && age >= 16 && age < 18;
  }

  // ---- Sample Consent Form Download ----
  function downloadSampleConsentForm() {
    const studentName = state.student.name || "[Student Full Name]";
    const age = state.student.age || "[16 or 17]";
    const phone = state.student.phone || "[Mobile Number]";
    const text = [
      "YELLOWPIN — PARENTAL / GUARDIAN CONSENT FORM",
      "(Required for ITI students aged 16 or 17 years)",
      "============================================================",
      "",
      `I, ______________________________________ (Parent / Guardian Full Name),`,
      `am the legal parent / guardian of ${studentName}, aged ${age} years.`,
      "",
      `I hereby give my informed consent for my ward to register on the`,
      `YellowPin ITI Careers platform, browse relevant ITI job/apprenticeship`,
      `opportunities, and apply to verified employers.`,
      "",
      `Student Mobile Number: +91 ${phone}`,
      `Parent / Guardian Mobile Number: +91 ________________________`,
      `Relationship with Student: __________________________________`,
      `Date: _____________________    Place: _______________________`,
      "",
      `Signature of Parent / Guardian: _____________________________`,
      `Signature of Student: _______________________________________`,
      "",
      "Note: Fill, sign, take a clear photo or scan as PDF/JPG/PNG,",
      "and upload it on the YellowPin registration page."
    ].join("\n");

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "YellowPin_Parental_Consent_Form.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(t("toastSampleDownloaded"));
  }

  function downloadSimpleResume() {
    const s = state.student;
    const tr = getTradeById(s.tradeId);
    const lines = [
      "YELLOWPIN — SIMPLE ITI CANDIDATE PROFILE",
      "============================================================",
      `Name: ${s.name || "-"}`,
      `Phone: +91 ${s.phone || "-"}`,
      `Email: ${s.email || "-"}`,
      `Age: ${s.age || "-"}`,
      `Address: ${s.address || "-"}`,
      "",
      `Institute: ${s.college || "-"} (${s.itiType === "gov" ? "Government ITI" : s.itiType === "private" ? "Private ITI" : "Skill Center"})`,
      `Board: ${s.board.toUpperCase()}`,
      `${s.itiType === "skill" ? "Course" : "Trade"}: ${tr ? tr.name + " (" + tr.duration + ")" : "-"}`,
      `Status / Passing Year: ${s.status} / ${s.year}`,
      `Percentage / Grade: ${s.marks ? s.marks + (s.marksType === "cgpa" ? " CGPA" : "%") : "-"}`,
      "",
      `Experience: ${rsub("expOptions", s.experience)}`,
      `Current Salary: ${rsub("salarySlabs", s.currentSalary)}`,
      `Expected Salary: ${rsub("salarySlabs", s.expectedSalary)}`,
      `Preferred Locations: ${(s.preferredLocations || []).join(", ") || "Anywhere"}`,
      `Practical Skills: ${(s.skills || []).map((k) => rsub("skillOptions", k)).join(", ") || "-"}`,
      `Availability / Notice: ${rsub("noticeOptions", s.noticePeriod)}`,
      `Job Types: ${(s.preferredSubcats || []).map((k) => rsub("subcategories", k)).join(", ") || "-"}`,
      `Resume: ${s.resumeFile ? "Uploaded (" + s.resumeFile.name + ")" : "Not uploaded yet"}`
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `YellowPin_Profile_${(s.name || "Student").replace(/\s+/g, "_")}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(rt("downloadResumeBtn"));
  }

  // ---- Shared Topbar ----
  function renderTopbar() {
    const isStudentFlow =
      state.role === "student" &&
      ["student-step1", "student-step2", "student-step3", "student-step4", "student-jobs"].includes(state.screen);

    const isSkillInst =
      state.role === "institute" &&
      ["inst-step1", "inst-step2", "inst-dashboard"].includes(state.screen) &&
      state.institute.category === "skill_center";

    const tagline = isStudentFlow
      ? t("appTagline")
      : isSkillInst
      ? "Skill Development & Careers Portal"
      : "ITI Careers & Institute Portal";

    let rightControls = "";
    if (isStudentFlow) {
      if (window.YELLOWPIN_KB && window.YELLOWPIN_KB.supports(state.lang)) {
        const kbActive = window.YELLOWPIN_KB.isOpen();
        rightControls += `
          <button
            type="button"
            class="kb-toggle-btn ${kbActive ? "active" : ""}"
            data-action="toggle-local-kb"
            aria-pressed="${kbActive}"
            title="Toggle local keyboard"
          >
            ⌨ ${esc(window.YELLOWPIN_KB.getLabel(state.lang))}
          </button>
        `;
      }
      rightControls += `
        <select id="global-lang-select" class="lang-pill-select" aria-label="${esc(t("changeLang"))}">
          ${LANGUAGES.map(
            (l) =>
              `<option value="${l.code}" ${state.lang === l.code ? "selected" : ""}>${esc(l.native)}</option>`
          ).join("")}
        </select>
      `;
    }

    if (state.screen !== "role") {
      const switchLabel = isStudentFlow ? t("switchRole") : "Switch Role";
      rightControls += `
        <button type="button" class="btn-ghost-sm" data-action="go-role">
          ${esc(switchLabel)}
        </button>
      `;
    }

    return `
      <header class="topbar">
        <div class="topbar-inner">
          <button type="button" class="brand" data-action="go-role">
            <span class="brand-mark">${ICONS.pin}</span>
            <span class="brand-text">
              <span class="brand-name">Yellow<span>Pin</span></span>
              <span class="brand-sub">${esc(tagline)}</span>
            </span>
          </button>
          <div class="topbar-actions">${rightControls}</div>
        </div>
      </header>
    `;
  }

  // ---- Screen 1: Role Selection ----
  function renderRoleScreen() {
    return `
      <main class="main-container">
        <div class="main-medium" style="padding-top:16px;">
          <span class="hero-badge">${ICONS.sparkle} YellowPin • India's ITI Talent Network</span>
          <h1 class="hero-title">
            Right <span class="hero-highlight">ITI Trade.</span> Right Opportunity.
          </h1>
          <p class="hero-desc">
            Choose how you want to continue on YellowPin.
          </p>

          <div class="role-grid">
            <button type="button" class="role-card primary-tint" data-action="choose-student">
              <div class="role-icon-box">${ICONS.user}</div>
              <h2>Jobseeker (ITI Student / Skill Center Student)</h2>
              <p>Register with your ITI trade or skill center course, passout/pursuing status, and instantly discover jobs matched to your trade or course.</p>
              <span class="role-arrow">Continue as Jobseeker ${ICONS.arrowRight}</span>
            </button>

            <button type="button" class="role-card" data-action="choose-institute">
              <div class="role-icon-box dark">${ICONS.building}</div>
              <h2>Institute</h2>
              <p>Register your ITI Institute or Skill Development Center, select available trades / courses &amp; durations, and preview placement drives.</p>
              <span class="role-arrow">Continue as Institute ${ICONS.arrowRight}</span>
            </button>
          </div>
        </div>
      </main>
    `;
  }

  // ---- Screen 1B: Jobseeker Subtype Selection (ITI Student vs Skill Center Student) ----
  function renderStudentSubtypeScreen() {
    return `
      <main class="main-container">
        <div class="main-medium" style="padding-top:16px;">
          <span class="hero-badge">${ICONS.sparkle} Jobseeker</span>
          <h1 class="page-title" style="font-size:1.85rem;">Select Student Type</h1>
          <p class="page-subtitle" style="margin-bottom:24px;">
            Choose whether you are an ITI Student or a Skill Center Student to continue.
          </p>

          <div class="role-grid">
            <button type="button" class="role-card primary-tint" data-action="choose-student-category" data-category="iti">
              <div class="role-icon-box">${ICONS.building}</div>
              <h2>ITI Student</h2>
              <p>For Government or Private ITI students looking for trade-matched jobs and apprenticeships.</p>
              <span class="role-meta-pill">Govt. / Private ITI</span>
              <span class="role-arrow">Continue as ITI Student ${ICONS.arrowRight}</span>
            </button>

            <button type="button" class="role-card" data-action="choose-student-category" data-category="skill">
              <div class="role-icon-box dark">${ICONS.award}</div>
              <h2>Skill Center Student</h2>
              <p>Enter your skill center name, course time period, completed or pursuing status, and apply for jobs.</p>
              <span class="role-meta-pill neutral">3 / 6 / 9 / 12 Months Courses</span>
              <span class="role-arrow">Continue as Skill Center Student ${ICONS.arrowRight}</span>
            </button>
          </div>

          <div style="margin-top:22px;">
            <button type="button" class="btn-secondary" data-action="go-role">
              ${ICONS.arrowLeft} Back to Role Selection
            </button>
          </div>
        </div>
      </main>
    `;
  }

  // ---- Screen 2: Language Selection (Exact 10 languages from SS) ----
  function renderLanguageScreen() {
    return `
      <main class="main-container">
        <div class="lang-screen-wrap">
          <div class="card-yellow-header">
            <h1 class="page-title">${esc(t("langHello"))}</h1>
            <p class="page-subtitle">${esc(t("langPrompt"))}</p>
          </div>

          <div class="lang-caption">${esc(t("langNote"))}</div>

          <div class="lang-grid" role="radiogroup" aria-label="Select Language">
            ${LANGUAGES.map((l) => {
              const selected = state.lang === l.code;
              return `
                <button
                  type="button"
                  class="lang-tile ${selected ? "selected" : ""}"
                  role="radio"
                  aria-checked="${selected}"
                  data-action="select-lang"
                  data-lang="${l.code}"
                >
                  <span class="lang-check">${ICONS.check}</span>
                  <span class="lang-glyph">${esc(l.glyph)}</span>
                  <span class="lang-name">${esc(l.native)}</span>
                </button>
              `;
            }).join("")}
          </div>
        </div>

        <div class="sticky-bottom-bar">
          <div class="sticky-bottom-inner">
            <button type="button" class="btn-secondary" data-action="go-student-subtype" aria-label="${esc(t("back"))}">
              ${ICONS.arrowLeft}
            </button>
            <button type="button" class="btn-primary btn-full" data-action="confirm-lang">
              ${esc(t("selectBtn"))} ${ICONS.arrowRight}
            </button>
          </div>
        </div>
      </main>
    `;
  }

  // ---- Parental Consent Dynamic Partial ----
  function renderAgeFeedbackHTML() {
    const age = getStudentAgeNum();
    if (age === null) return "";

    if (age < 16) {
      return `
        <div class="field-error" style="margin-top:6px;">
          ${esc(t("errAgeRange"))}
        </div>
      `;
    }

    if (age >= 18) {
      return `
        <div class="age-ok-banner" style="margin-top:8px;">
          ${ICONS.check} ${esc(t("ageOkBadge"))}
        </div>
      `;
    }

    // Age 16 or 17 -> Parental Consent Upload Required
    const f = state.student.consentFile;
    return `
      <div class="consent-box" style="margin-top:10px;">
        <div class="consent-head">
          <div class="consent-icon">${ICONS.shield}</div>
          <div>
            <h3>${esc(t("consentTitle"))} <span class="req-star">*</span></h3>
            <p>${esc(t("consentSub", { age }))}</p>
          </div>
        </div>

        <div class="consent-actions">
          <label class="file-drop-label" for="consent-file-input">
            ${ICONS.upload} ${esc(t("consentUploadBtn"))}
          </label>
          <input
            id="consent-file-input"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            style="display:none;"
          />
          <button type="button" class="btn-secondary btn-sm" data-action="download-consent">
            ${ICONS.download} ${esc(t("consentSampleBtn"))}
          </button>
        </div>

        <div class="field-hint" style="margin-top:8px;">${esc(t("consentFileTypes"))}</div>

        ${
          f
            ? `
          <div class="file-uploaded-card">
            <div class="file-uploaded-info">
              <span style="color:var(--yp-success); flex-shrink:0;">${ICONS.fileText}</span>
              <div style="min-width:0;">
                <div class="file-uploaded-name">${esc(f.name)}</div>
                <div class="field-hint">${esc(t("consentUploaded"))} • ${esc(formatBytes(f.size))}</div>
              </div>
            </div>
            <button type="button" class="btn-ghost-sm" data-action="remove-consent">${esc(t("consentRemove"))}</button>
          </div>
        `
            : ""
        }

        ${
          state.errors.consent
            ? `<div class="field-error" style="margin-top:8px;">${esc(state.errors.consent)}</div>`
            : ""
        }
      </div>
    `;
  }

  // ---- Screen 3: Student Registration Page 1 of 4 (Personal Details + Photo + Age Consent) ----
  function renderStudentStep1() {
    const s = state.student;
    const e = state.errors;
    const ageVal = String(s.age || "");

    return `
      <main class="main-container">
        <div class="main-narrow reg-step-wrap">
          <div class="card">
            <div class="motivate-strip">🚀 ${esc(rt("quickBanner"))}</div>

            <div class="stepper">
              <div class="stepper-top">
                <span class="step-badge">${esc(t("stepOf", { current: 1, total: s.category === "skill" ? 2 : 4 }))}</span>
                <span class="field-hint">${esc(t("verifiedProfile"))}</span>
              </div>
              <div class="step-track"><div class="step-fill" style="width: ${s.category === "skill" ? 50 : 25}%;"></div></div>
            </div>

            <h1 class="page-title">${esc(rt("p1Title"))}</h1>
            <p class="page-subtitle">${esc(t("reg1Sub"))}</p>

            <form id="student-step1-form" class="form-stack" novalidate>
              <div class="photo-upload-card">
                <div class="photo-circle">
                  ${s.photoData ? `<img src="${esc(s.photoData)}" alt="Photo" />` : ICONS.user}
                </div>
                <div style="flex:1; min-width:0;">
                  <div style="font-size:0.84rem; font-weight:700; margin-bottom:6px;">${esc(rt("photoLabel"))}</div>
                  <label class="btn-secondary btn-sm" for="photo-file-input" style="cursor:pointer;">
                    ${ICONS.upload} ${esc(rt("uploadPhoto"))}
                  </label>
                  <input id="photo-file-input" type="file" accept="image/*" style="display:none;" />
                </div>
              </div>

              <div class="field">
                <label class="field-label" for="s-name">
                  <span>${esc(t("fullName"))} <span class="req-star">*</span></span>
                  ${window.YELLOWPIN_KB && window.YELLOWPIN_KB.supports(state.lang) ? `<button type="button" class="kb-toggle-btn" style="padding:3px 9px; font-size:0.75rem;" data-action="toggle-local-kb">⌨ ${esc(window.YELLOWPIN_KB.getLabel(state.lang))}</button>` : ""}
                </label>
                <input
                  id="s-name"
                  class="input ${e.name ? "has-error" : ""}"
                  type="text"
                  value="${esc(s.name)}"
                  placeholder="${esc(t("fullNamePh"))}"
                  autocomplete="name"
                />
                ${e.name ? `<div class="field-error">${esc(e.name)}</div>` : ""}
              </div>

              <div class="field">
                <label class="field-label" for="s-phone">
                  <span>${esc(t("phone"))} <span class="req-star">*</span></span>
                </label>
                <div class="phone-group">
                  <span class="phone-prefix">+91</span>
                  <input
                    id="s-phone"
                    class="input ${e.phone ? "has-error" : ""}"
                    type="tel"
                    maxlength="10"
                    inputmode="numeric"
                    value="${esc(s.phone)}"
                    placeholder="${esc(t("phonePh"))}"
                  />
                </div>
                ${e.phone ? `<div class="field-error">${esc(e.phone)}</div>` : ""}
              </div>

              <div class="field">
                <label class="field-label" for="s-email">
                  <span>${esc(rt("emailLabel"))}</span>
                </label>
                <input
                  id="s-email"
                  class="input"
                  type="email"
                  value="${esc(s.email)}"
                  placeholder="${esc(rt("emailPh"))}"
                />
              </div>

              <div class="field">
                <label class="field-label" for="s-age">
                  <span>${esc(t("age"))} <span class="req-star">*</span></span>
                </label>
                <div class="tap-grid cols-3" style="margin-bottom:6px;">
                  ${[16, 17, 18, 19, 20, 22]
                    .map(
                      (a) =>
                        `<button type="button" class="tap-btn ${Number(ageVal) === a ? "active" : ""}" data-action="set-age" data-age="${a}">${a === 22 ? "22+" : a}</button>`
                    )
                    .join("")}
                </div>
                <input
                  id="s-age"
                  class="input ${e.age ? "has-error" : ""}"
                  type="number"
                  min="14"
                  max="60"
                  inputmode="numeric"
                  value="${esc(ageVal)}"
                  placeholder="${esc(t("agePh"))}"
                />
                <div class="field-hint">${esc(t("ageHint"))}</div>
                ${e.age ? `<div class="field-error">${esc(e.age)}</div>` : ""}
                <div id="age-feedback-slot">${renderAgeFeedbackHTML()}</div>
              </div>

              <div class="field">
                <label class="field-label" for="s-address">
                  <span>${esc(t("address"))} <span class="req-star">*</span></span>
                  ${window.YELLOWPIN_KB && window.YELLOWPIN_KB.supports(state.lang) ? `<button type="button" class="kb-toggle-btn" style="padding:3px 9px; font-size:0.75rem;" data-action="toggle-local-kb">⌨ ${esc(window.YELLOWPIN_KB.getLabel(state.lang))}</button>` : ""}
                </label>
                <textarea
                  id="s-address"
                  class="textarea ${e.address ? "has-error" : ""}"
                  placeholder="${esc(t("addressPh"))}"
                >${esc(s.address)}</textarea>
                ${e.address ? `<div class="field-error">${esc(e.address)}</div>` : ""}
              </div>
            </form>
          </div>
        </div>

        <div class="sticky-bottom-bar">
          <div class="sticky-bottom-inner">
            <button type="button" class="btn-secondary" data-action="go-language" style="min-width:110px;">
              ${ICONS.arrowLeft} ${esc(t("back"))}
            </button>
            <button type="submit" form="student-step1-form" class="btn-primary btn-full">
              ${esc(t("next"))} ${ICONS.arrowRight}
            </button>
          </div>
        </div>
      </main>
    `;
  }

  function getStudentCatalogPool() {
    if (state.student.itiType === "skill") {
      if (!state.student.skillDuration) return [];
      return SKILL_COURSES.filter((c) => c.duration === state.student.skillDuration);
    }
    return WORKBOOK_TRADES;
  }

  // ---- Searchable Trade / Course Options Helper ----
  function renderTradeOptionsList() {
    const q = state.tradeSearch.trim().toLowerCase();
    const isSkill = state.student.itiType === "skill";
    const pool = getStudentCatalogPool();
    const filtered = pool.filter((tr) => {
      if (!q) return true;
      return (
        tr.name.toLowerCase().includes(q) ||
        locTradeName(tr).toLowerCase().includes(q) ||
        tr.sector.toLowerCase().includes(q) ||
        locSector(tr.sector).toLowerCase().includes(q) ||
        tr.duration.toLowerCase().includes(q) ||
        locDuration(tr.duration).toLowerCase().includes(q)
      );
    });

    if (filtered.length === 0) {
      return `<div class="field-hint" style="padding:16px; text-align:center;">${esc(isSkill && !isRegional() ? "No matching courses found." : t("tradeNoResult"))}</div>`;
    }

    return filtered
      .map((tr) => {
        const selected = Number(state.student.tradeId) === tr.id;
        return `
          <button
            type="button"
            class="trade-option ${selected ? "selected" : ""}"
            data-action="pick-student-trade"
            data-trade-id="${tr.id}"
          >
            <div class="trade-option-main">
              <div class="trade-option-name">${esc(locTradeName(tr))}</div>
              <div class="trade-option-meta">${esc(locSector(tr.sector))} • ${esc(locTradeType(tr.type))}</div>
            </div>
            <span class="duration-pill">${esc(locDuration(tr.duration))}</span>
          </button>
        `;
      })
      .join("");
  }

  // ---- Screen 4A: Simple Skill Center Student Form (Page 2 of 2 -> Direct Apply for Job) ----
  function renderSkillStudentStep2() {
    const s = state.student;
    const e = state.errors;
    const selectedCourse = getTradeById(s.tradeId);

    return `
      <main class="main-container">
        <div class="main-narrow reg-step-wrap">
          <div class="card">
            <div class="stepper">
              <div class="stepper-top">
                <span class="step-badge">${esc(t("stepOf", { current: 2, total: 2 }))}</span>
                <span class="field-hint">${esc(s.name || t("verifiedProfile"))}</span>
              </div>
              <div class="step-track"><div class="step-fill" style="width: 100%;"></div></div>
            </div>

            <h1 class="page-title">${esc(isRegional() ? rt("p2Title") : "Skill Center Details")}</h1>
            <p class="page-subtitle">${esc(isRegional() ? t("reg2Sub") : "Enter your skill center name, course time period, course, and status to apply for jobs.")}</p>

            <form id="student-step2-form" class="form-stack" novalidate>
              <div class="field">
                <label class="field-label" for="s-college">
                  <span>${esc(isRegional() ? rt("skillCenter") : "Skill Center Name")} <span class="req-star">*</span></span>
                  ${window.YELLOWPIN_KB && window.YELLOWPIN_KB.supports(state.lang) ? `<button type="button" class="kb-toggle-btn" style="padding:3px 9px; font-size:0.75rem;" data-action="toggle-local-kb">⌨ ${esc(window.YELLOWPIN_KB.getLabel(state.lang))}</button>` : ""}
                </label>
                <input
                  id="s-college"
                  class="input ${e.college ? "has-error" : ""}"
                  type="text"
                  value="${esc(s.college)}"
                  placeholder="${esc(isRegional() ? t("collegePh") : "e.g. Kaushalya Skill Development Center, Pune")}"
                />
                ${e.college ? `<div class="field-error">${esc(e.college)}</div>` : ""}
              </div>

              <div class="field">
                <span class="field-label">
                  <span>${esc(isRegional() ? t("tradeDuration") : "Course Time Period")} <span class="req-star">*</span></span>
                </span>
                <div class="tap-grid cols-4">
                  ${SKILL_DURATION_OPTIONS.map((opt) => {
                    const active = s.skillDuration === opt;
                    return `<button type="button" class="tap-btn ${active ? "active" : ""}" data-action="set-s-field" data-field="skillDuration" data-val="${opt}">${esc(locDuration(opt))}</button>`;
                  }).join("")}
                </div>
                ${e.skillDuration ? `<div class="field-error">${esc(e.skillDuration)}</div>` : ""}
              </div>

              <div class="field">
                <span class="field-label">
                  <span>${esc(isRegional() ? t("tradeName") : "Course Name")} <span class="req-star">*</span></span>
                  <span class="opt-tag">${esc(
                    s.skillDuration
                      ? `${locDuration(s.skillDuration)} (${getStudentCatalogPool().length})`
                      : isRegional()
                      ? t("tradeDuration")
                      : "Select time period first"
                  )}</span>
                </span>
                <div class="trade-picker" id="trade-picker-wrap">
                  <button
                    type="button"
                    class="trade-trigger ${state.tradePickerOpen ? "open" : ""} ${e.trade ? "has-error" : ""}"
                    data-action="toggle-trade-picker"
                    ${!s.skillDuration ? "disabled style=\"opacity:0.65; cursor:not-allowed;\"" : ""}
                  >
                    <span style="min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:${selectedCourse ? "700" : "500"}; color:${selectedCourse ? "var(--yp-ink)" : "var(--yp-muted)"};">
                      ${
                        selectedCourse
                          ? esc(locTradeName(selectedCourse))
                          : !s.skillDuration
                          ? esc(isRegional() ? t("tradeDuration") : "Select time period first...")
                          : esc(isRegional() ? t("tradeSearchPh") : "Select or search course name...")
                      }
                    </span>
                    <span style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                      ${selectedCourse ? `<span class="duration-pill">${esc(locDuration(selectedCourse.duration))}</span>` : ""}
                      ${ICONS.chevronDown}
                    </span>
                  </button>

                  ${
                    state.tradePickerOpen
                      ? `
                    <div class="trade-dropdown">
                      <div class="trade-search-box">
                        <input
                          id="trade-search-input"
                          class="input"
                          type="text"
                          value="${esc(state.tradeSearch)}"
                          placeholder="${esc(isRegional() ? t("tradeSearchPh") : "Search course name...")}"
                          style="padding:9px 12px;"
                        />
                      </div>
                      <div class="trade-list" id="trade-options-list">
                        ${renderTradeOptionsList()}
                      </div>
                    </div>
                  `
                      : ""
                  }
                </div>
                ${e.trade ? `<div class="field-error">${esc(e.trade)}</div>` : ""}
              </div>

              ${
                selectedCourse
                  ? `
                <div class="trade-info-panel">
                  <div class="trade-info-item">
                    <span class="trade-info-label">${esc(isRegional() ? t("tradeDuration") : "Course Time Period")}</span>
                    <span class="trade-info-value">${esc(locDuration(selectedCourse.duration))}</span>
                  </div>
                  <div class="trade-info-item">
                    <span class="trade-info-label">${esc(t("sector"))}</span>
                    <span class="trade-info-value">${esc(locSector(selectedCourse.sector))}</span>
                  </div>
                  <div class="trade-info-item">
                    <span class="trade-info-label">${esc(isRegional() ? t("tradeType") : "Course Type")}</span>
                    <span class="trade-info-value">${esc(locTradeType(selectedCourse.type))}</span>
                  </div>
                  <div class="trade-info-item">
                    <span class="trade-info-label">${esc(t("eligibility"))}</span>
                    <span class="trade-info-value">${esc(locEligibility(selectedCourse.eligibility))}</span>
                  </div>
                </div>
              `
                  : ""
              }

              <div class="field">
                <span class="field-label"><span>${esc(isRegional() ? t("statusLabel") : "Course Status")} <span class="req-star">*</span></span></span>
                <div class="tap-grid">
                  <button type="button" class="tap-btn ${s.status === "pursuing" ? "active" : ""}" data-action="set-student-status" data-status="pursuing">${esc(t("pursuing"))}</button>
                  <button type="button" class="tap-btn ${s.status === "passout" ? "active" : ""}" data-action="set-student-status" data-status="passout">${esc(isRegional() ? t("passout") : "Completed")}</button>
                </div>
              </div>
            </form>
          </div>
        </div>

        <div class="sticky-bottom-bar">
          <div class="sticky-bottom-inner">
            <button type="button" class="btn-secondary" data-action="go-student-step1" style="min-width:110px;">
              ${ICONS.arrowLeft} ${esc(t("back"))}
            </button>
            <button type="submit" form="student-step2-form" class="btn-primary btn-full">
              ${esc(isRegional() ? t("submit") : "View & Apply for Jobs")} ${ICONS.arrowRight}
            </button>
          </div>
        </div>
      </main>
    `;
  }

  // ---- Screen 4: Student Registration Page 2 of 4 (ITI Institute, Gov/Pvt, Trade, Board, Year, Marks) ----
  function renderStudentStep2() {
    if (state.student.category === "skill") {
      return renderSkillStudentStep2();
    }
    const s = state.student;
    const e = state.errors;
    const selectedTrade = getTradeById(s.tradeId);

    return `
      <main class="main-container">
        <div class="main-narrow reg-step-wrap">
          <div class="card">
            <div class="stepper">
              <div class="stepper-top">
                <span class="step-badge">${esc(t("stepOf", { current: 2, total: 4 }))}</span>
                <span class="field-hint">${esc(s.name || t("verifiedProfile"))}</span>
              </div>
              <div class="step-track"><div class="step-fill" style="width: 50%;"></div></div>
            </div>

            <h1 class="page-title">${esc(rt("p2Title"))}</h1>
            <p class="page-subtitle">${esc(t("reg2Sub"))}</p>

            <form id="student-step2-form" class="form-stack" novalidate>
              <div class="field">
                <label class="field-label" for="s-college">
                  <span>${esc(t("collegeName"))} <span class="req-star">*</span></span>
                  ${window.YELLOWPIN_KB && window.YELLOWPIN_KB.supports(state.lang) ? `<button type="button" class="kb-toggle-btn" style="padding:3px 9px; font-size:0.75rem;" data-action="toggle-local-kb">⌨ ${esc(window.YELLOWPIN_KB.getLabel(state.lang))}</button>` : ""}
                </label>
                <input
                  id="s-college"
                  class="input ${e.college ? "has-error" : ""}"
                  type="text"
                  list="iti-colleges-list"
                  value="${esc(s.college)}"
                  placeholder="${esc(t("collegePh"))}"
                />
                <datalist id="iti-colleges-list">
                  ${SAMPLE_COLLEGES.map((c) => `<option value="${esc(locCollege(c))}"></option>`).join("")}
                  ${MH_ITIS.map((c) => `<option value="${esc(locCollege(c.name))}"></option>`).join("")}
                </datalist>
                ${e.college ? `<div class="field-error">${esc(e.college)}</div>` : ""}
              </div>

              <div class="field">
                <span class="field-label"><span>${esc(rt("itiTypeLabel"))} <span class="req-star">*</span></span></span>
                <div class="tap-grid">
                  <button type="button" class="tap-btn ${s.itiType === "gov" ? "active" : ""}" data-action="set-s-field" data-field="itiType" data-val="gov">${esc(rt("govIti"))}</button>
                  <button type="button" class="tap-btn ${s.itiType === "private" ? "active" : ""}" data-action="set-s-field" data-field="itiType" data-val="private">${esc(rt("pvtIti"))}</button>
                </div>
              </div>

              ${
                s.itiType === "skill"
                  ? `
                <div class="field">
                  <span class="field-label">
                    <span>${esc(isRegional() ? t("tradeDuration") : "Course Duration")} <span class="req-star">*</span></span>
                  </span>
                  <div class="tap-grid cols-4">
                    ${SKILL_DURATION_OPTIONS.map((opt) => {
                      const active = s.skillDuration === opt;
                      return `<button type="button" class="tap-btn ${active ? "active" : ""}" data-action="set-s-field" data-field="skillDuration" data-val="${opt}">${esc(locDuration(opt))}</button>`;
                    }).join("")}
                  </div>
                  ${e.skillDuration ? `<div class="field-error">${esc(e.skillDuration)}</div>` : ""}
                </div>
              `
                  : ""
              }

              <div class="field">
                <span class="field-label">
                  <span>${esc(s.itiType === "skill" && !isRegional() ? "Course Name" : t("tradeName"))} <span class="req-star">*</span></span>
                  <span class="opt-tag">${esc(
                    s.itiType === "skill"
                      ? s.skillDuration
                        ? `${locDuration(s.skillDuration)} (${getStudentCatalogPool().length})`
                        : isRegional()
                        ? t("tradeDuration")
                        : "Select duration first"
                      : locTerm("excelMaster", "Excel Master (56)")
                  )}</span>
                </span>
                <div class="trade-picker" id="trade-picker-wrap">
                  <button
                    type="button"
                    class="trade-trigger ${state.tradePickerOpen ? "open" : ""} ${e.trade ? "has-error" : ""}"
                    data-action="toggle-trade-picker"
                    ${s.itiType === "skill" && !s.skillDuration ? "disabled style=\"opacity:0.65; cursor:not-allowed;\"" : ""}
                  >
                    <span style="min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:${selectedTrade ? "700" : "500"}; color:${selectedTrade ? "var(--yp-ink)" : "var(--yp-muted)"};">
                      ${
                        selectedTrade
                          ? esc(locTradeName(selectedTrade))
                          : s.itiType === "skill" && !s.skillDuration
                          ? esc(isRegional() ? t("tradeDuration") : "Select duration first...")
                          : esc(s.itiType === "skill" && !isRegional() ? "Search course name..." : t("tradeSearchPh"))
                      }
                    </span>
                    <span style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                      ${selectedTrade ? `<span class="duration-pill">${esc(locDuration(selectedTrade.duration))}</span>` : ""}
                      ${ICONS.chevronDown}
                    </span>
                  </button>

                  ${
                    state.tradePickerOpen
                      ? `
                    <div class="trade-dropdown">
                      <div class="trade-search-box">
                        <input
                          id="trade-search-input"
                          class="input"
                          type="text"
                          value="${esc(state.tradeSearch)}"
                          placeholder="${esc(s.itiType === "skill" && !isRegional() ? "Search course name..." : t("tradeSearchPh"))}"
                          style="padding:9px 12px;"
                        />
                      </div>
                      <div class="trade-list" id="trade-options-list">
                        ${renderTradeOptionsList()}
                      </div>
                    </div>
                  `
                      : ""
                  }
                </div>
                ${e.trade ? `<div class="field-error">${esc(e.trade)}</div>` : ""}
              </div>

              ${
                selectedTrade
                  ? `
                <div class="trade-info-panel">
                  <div class="trade-info-item">
                    <span class="trade-info-label">${esc(s.itiType === "skill" && !isRegional() ? "Course Duration" : t("tradeDuration"))}</span>
                    <span class="trade-info-value">${esc(locDuration(selectedTrade.duration))}</span>
                  </div>
                  <div class="trade-info-item">
                    <span class="trade-info-label">${esc(t("sector"))}</span>
                    <span class="trade-info-value">${esc(locSector(selectedTrade.sector))}</span>
                  </div>
                  <div class="trade-info-item">
                    <span class="trade-info-label">${esc(s.itiType === "skill" && !isRegional() ? "Course Type" : t("tradeType"))}</span>
                    <span class="trade-info-value">${esc(locTradeType(selectedTrade.type))}</span>
                  </div>
                  <div class="trade-info-item">
                    <span class="trade-info-label">${esc(t("eligibility"))}</span>
                    <span class="trade-info-value">${esc(locEligibility(selectedTrade.eligibility))}</span>
                  </div>
                </div>
              `
                  : ""
              }

              <div class="field">
                <span class="field-label"><span>${esc(rt("affLabel"))} <span class="req-star">*</span></span></span>
                <div class="tap-grid cols-3">
                  <button type="button" class="tap-btn ${s.board === "ncvt" ? "active" : ""}" data-action="set-s-field" data-field="board" data-val="ncvt">${esc(rt("ncvt"))}</button>
                  <button type="button" class="tap-btn ${s.board === "scvt" ? "active" : ""}" data-action="set-s-field" data-field="board" data-val="scvt">${esc(rt("scvt"))}</button>
                  <button type="button" class="tap-btn ${s.board === "other" ? "active" : ""}" data-action="set-s-field" data-field="board" data-val="other">${esc(rt("otherBoard"))}</button>
                </div>
              </div>

              <div class="field">
                <span class="field-label"><span>${esc(t("statusLabel"))} <span class="req-star">*</span></span></span>
                <div class="tap-grid">
                  <button type="button" class="tap-btn ${s.status === "pursuing" ? "active" : ""}" data-action="set-student-status" data-status="pursuing">${esc(t("pursuing"))}</button>
                  <button type="button" class="tap-btn ${s.status === "passout" ? "active" : ""}" data-action="set-student-status" data-status="passout">${esc(t("passout"))}</button>
                </div>
              </div>

              <div class="form-row-2">
                <div class="field">
                  <label class="field-label" for="s-year">
                    <span>${esc(rt("passingYearTap"))} <span class="req-star">*</span></span>
                  </label>
                  <input
                    id="s-year"
                    class="input ${e.year ? "has-error" : ""}"
                    type="text"
                    inputmode="numeric"
                    maxlength="4"
                    value="${esc(s.year === "older" ? "" : s.year)}"
                    placeholder="e.g. 2026"
                  />
                  ${e.year ? `<div class="field-error">${esc(e.year)}</div>` : ""}
                </div>

                <div class="field">
                  <label class="field-label" for="s-marks">
                    <span>${esc(rt("marksTapLabel"))} <span class="req-star">*</span></span>
                    <span class="mini-seg">
                      <button type="button" class="${s.marksType === "pct" ? "active" : ""}" data-action="set-marks-type" data-type="pct">%</button>
                      <button type="button" class="${s.marksType === "cgpa" ? "active" : ""}" data-action="set-marks-type" data-type="cgpa">${esc(locTerm("cgpaShort", "CGPA"))}</button>
                    </span>
                  </label>
                  <input
                    id="s-marks"
                    class="input ${e.marks ? "has-error" : ""}"
                    type="number"
                    step="0.1"
                    min="0"
                    max="${s.marksType === "cgpa" ? "10" : "100"}"
                    value="${esc(s.marks)}"
                    placeholder="${s.marksType === "cgpa" ? "e.g. 8.2" : esc(t("marksPh"))}"
                  />
                  ${e.marks ? `<div class="field-error">${esc(e.marks)}</div>` : ""}
                </div>
              </div>
            </form>
          </div>
        </div>

        <div class="sticky-bottom-bar">
          <div class="sticky-bottom-inner">
            <button type="button" class="btn-secondary" data-action="go-student-step1" style="min-width:110px;">
              ${ICONS.arrowLeft} ${esc(t("back"))}
            </button>
            <button type="submit" form="student-step2-form" class="btn-primary btn-full">
              ${esc(t("next"))} ${ICONS.arrowRight}
            </button>
          </div>
        </div>
      </main>
    `;
  }

  // ---- Screen 5: Student Registration Page 3 of 4 (Experience, Salary, Preferred Location, Skills) ----
  function renderStudentStep3() {
    const s = state.student;
    const e = state.errors;
    const expKeys = ["fresher", "6m_1y", "1_2y", "2_5y", "5p"];
    const salKeys = ["none", "u12", "12_18", "18_25", "25p"];
    const expSalKeys = ["u12", "12_18", "18_25", "25p"];
    const skillKeys = Object.keys((REG_I18N.skillOptions || {}));

    return `
      <main class="main-container">
        <div class="main-narrow reg-step-wrap">
          <div class="card">
            <div class="stepper">
              <div class="stepper-top">
                <span class="step-badge">${esc(t("stepOf", { current: 3, total: 4 }))}</span>
                <span class="field-hint">${esc(s.name || t("verifiedProfile"))}</span>
              </div>
              <div class="step-track"><div class="step-fill" style="width: 75%;"></div></div>
            </div>

            <h1 class="page-title">${esc(rt("p3Title"))}</h1>

            <form id="student-step3-form" class="form-stack" novalidate>
              <div class="field">
                <span class="field-label">${esc(rt("expLabel"))}</span>
                <div class="tap-grid">
                  ${expKeys
                    .map(
                      (k) =>
                        `<button type="button" class="tap-btn ${s.experience === k ? "active" : ""}" data-action="set-s-field" data-field="experience" data-val="${k}">${esc(rsub("expOptions", k))}</button>`
                    )
                    .join("")}
                </div>
              </div>

              <div class="field">
                <span class="field-label">${esc(rt("currSalaryLabel"))}</span>
                <div class="tap-grid">
                  ${salKeys
                    .map(
                      (k) =>
                        `<button type="button" class="tap-btn ${s.currentSalary === k ? "active" : ""}" data-action="set-s-field" data-field="currentSalary" data-val="${k}">${esc(rsub("salarySlabs", k))}</button>`
                    )
                    .join("")}
                </div>
              </div>

              <div class="field">
                <span class="field-label">${esc(rt("expSalaryLabel"))}</span>
                <div class="tap-grid">
                  ${expSalKeys
                    .map(
                      (k) =>
                        `<button type="button" class="tap-btn ${s.expectedSalary === k ? "active" : ""}" data-action="set-s-field" data-field="expectedSalary" data-val="${k}">${esc(rsub("salarySlabs", k))}</button>`
                    )
                    .join("")}
                </div>
              </div>

              <div class="field">
                <span class="field-label"><span>${esc(rt("prefLocLabel"))} <span class="req-star">*</span></span></span>
                <div class="tap-grid cols-3">
                  ${PREF_CITIES.map((city) => {
                    const active = (s.preferredLocations || []).includes(city);
                    return `<button type="button" class="tap-btn ${active ? "active" : ""}" data-action="toggle-s-multi" data-field="preferredLocations" data-val="${esc(city)}">${esc(locJobLocation(city))}</button>`;
                  }).join("")}
                  <button type="button" class="tap-btn ${(s.preferredLocations || []).includes("Anywhere") ? "active" : ""}" data-action="toggle-s-multi" data-field="preferredLocations" data-val="Anywhere">${esc(rt("anyLoc"))}</button>
                </div>
                ${e.prefLoc ? `<div class="field-error">${esc(e.prefLoc)}</div>` : ""}
              </div>

              <div class="field">
                <span class="field-label">${esc(rt("skillsTapLabel"))}</span>
                <div class="tap-grid">
                  ${skillKeys
                    .map((sk) => {
                      const active = (s.skills || []).includes(sk);
                      return `<button type="button" class="tap-btn ${active ? "active" : ""}" data-action="toggle-s-multi" data-field="skills" data-val="${sk}">${active ? ICONS.check : ""} ${esc(rsub("skillOptions", sk))}</button>`;
                    })
                    .join("")}
                </div>
              </div>
            </form>
          </div>
        </div>

        <div class="sticky-bottom-bar">
          <div class="sticky-bottom-inner">
            <button type="button" class="btn-secondary" data-action="go-student-step2" style="min-width:110px;">
              ${ICONS.arrowLeft} ${esc(t("back"))}
            </button>
            <button type="submit" form="student-step3-form" class="btn-primary btn-full">
              ${esc(t("next"))} ${ICONS.arrowRight}
            </button>
          </div>
        </div>
      </main>
    `;
  }

  // ---- Screen 6: Student Registration Page 4 of 4 (Resume/Cert, Notice Period, 5 Subcategories) ----
  function renderStudentStep4() {
    const s = state.student;
    const e = state.errors;
    const noticeKeys = ["immediate", "7d", "15d", "30d", "course"];

    return `
      <main class="main-container">
        <div class="main-narrow reg-step-wrap">
          <div class="card">
            <div class="stepper">
              <div class="stepper-top">
                <span class="step-badge">${esc(t("stepOf", { current: 4, total: 4 }))}</span>
                <span class="field-hint">${esc(s.name || t("verifiedProfile"))}</span>
              </div>
              <div class="step-track"><div class="step-fill" style="width: 100%;"></div></div>
            </div>

            <h1 class="page-title">${esc(rt("p4Title"))}</h1>

            <form id="student-step4-form" class="form-stack" novalidate>
              <div class="field">
                <span class="field-label">${esc(rt("resumeLabel"))}</span>
                <div class="consent-box" style="border-style:dashed; background:var(--yp-yellow-tint);">
                  <div class="field-hint" style="margin-bottom:10px; color:var(--yp-ink-secondary); font-weight:600;">
                    ${esc(rt("resumeAutoNote"))}
                  </div>
                  <div class="consent-actions">
                    <label class="file-drop-label" for="resume-file-input">
                      ${ICONS.upload} ${esc(rt("uploadCertBtn"))}
                    </label>
                    <input id="resume-file-input" type="file" accept=".pdf,.jpg,.jpeg,.png" style="display:none;" />
                  </div>
                  <div class="field-hint" style="margin-top:6px;">${esc(t("consentFileTypes"))}</div>
                  ${
                    s.resumeFile
                      ? `
                    <div class="file-uploaded-card">
                      <div class="file-uploaded-info">
                        <span style="color:var(--yp-success); flex-shrink:0;">${ICONS.fileText}</span>
                        <div style="min-width:0;">
                          <div class="file-uploaded-name">${esc(s.resumeFile.name)}</div>
                          <div class="field-hint">${esc(rt("verifyPending"))} • ${esc(formatBytes(s.resumeFile.size))}</div>
                        </div>
                      </div>
                      <button type="button" class="btn-ghost-sm" data-action="remove-resume">${esc(t("consentRemove"))}</button>
                    </div>
                  `
                      : ""
                  }
                </div>
              </div>

              <div class="field">
                <span class="field-label">${esc(rt("noticeLabel"))}</span>
                <div class="tap-grid cols-3">
                  ${noticeKeys
                    .map(
                      (k) =>
                        `<button type="button" class="tap-btn ${s.noticePeriod === k ? "active" : ""}" data-action="set-s-field" data-field="noticePeriod" data-val="${k}">${esc(rsub("noticeOptions", k))}</button>`
                    )
                    .join("")}
                </div>
              </div>

              <div class="field">
                <span class="field-label"><span>${esc(rt("subcatPrompt"))} <span class="req-star">*</span></span></span>
                <div class="pref-card-list">
                  ${SUBCAT_KEYS.map((sk) => {
                    const active = (s.preferredSubcats || []).includes(sk);
                    return `
                      <button
                        type="button"
                        class="pref-card ${active ? "active" : ""}"
                        data-action="toggle-s-multi"
                        data-field="preferredSubcats"
                        data-val="${sk}"
                      >
                        <span class="pref-icon">${SUBCAT_ICONS[sk]}</span>
                        <span class="pref-body">
                          <span class="pref-title" style="display:block;">${esc(rsub("subcategories", sk))}</span>
                          <span class="pref-desc" style="display:block;">${esc(rsub("subcatDescs", sk))}</span>
                        </span>
                        <span class="pref-check">${active ? ICONS.check : ""}</span>
                      </button>
                    `;
                  }).join("")}
                </div>
                ${e.subcat ? `<div class="field-error">${esc(e.subcat)}</div>` : ""}
              </div>
            </form>
          </div>
        </div>

        <div class="sticky-bottom-bar">
          <div class="sticky-bottom-inner">
            <button type="button" class="btn-secondary" data-action="go-student-step3" style="min-width:110px;">
              ${ICONS.arrowLeft} ${esc(t("back"))}
            </button>
            <button type="submit" form="student-step4-form" class="btn-primary btn-full">
              ${esc(t("submit"))} ${ICONS.arrowRight}
            </button>
          </div>
        </div>
      </main>
    `;
  }

  // ---- Job Matching Logic ----
  const SKILL_SECTOR_MAP = {
    it: ["it & ites"],
    ai: ["it & ites"],
    technology: ["it & ites", "electronics"],
    telecom: ["electronics", "it & ites"],
    electronics: ["electronics"],
    automobile: ["automotive"],
    manufacturing: ["capital goods"],
    automation: ["capital goods", "electronics"],
    robotics: ["capital goods", "electronics"],
    engineering: ["capital goods"],
    plumbing: ["construction"],
    construction: ["construction"],
    power: ["electrical", "renewable energy"],
    "renewable energy": ["renewable energy", "electrical"],
    beauty: ["beauty & wellness"],
    wellness: ["beauty & wellness", "healthcare"],
    hospitality: ["tourism & hospitality"],
    textile: ["apparel"],
    aviation: ["aerospace & aviation"],
    media: ["media & entertainment"],
    administration: ["business & commerce"],
    accounting: ["business & commerce"],
    marketing: ["business & commerce", "media & entertainment"]
  };

  function getMatchedJobsForTrade(trade) {
    if (!trade) return { exact: [], related: [], combined: getAllJobs() };
    const jobs = getAllJobs();
    const exact = [];
    const related = [];
    const rawSec = String(trade.sector || "").toLowerCase();
    const mappedSecs = new Set([rawSec, ...(SKILL_SECTOR_MAP[rawSec] || [])]);

    jobs.forEach((job) => {
      const isExact = (job.trades || []).some(
        (trName) => trName.toLowerCase() === trade.name.toLowerCase()
      );
      const isSector = (job.sectors || []).some((sec) =>
        mappedSecs.has(sec.toLowerCase())
      );
      if (isExact) {
        exact.push({ ...job, matchKind: "exact" });
      } else if (isSector) {
        related.push({ ...job, matchKind: "sector" });
      }
    });

    return { exact, related, combined: [...exact, ...related] };
  }

  function renderJobCard(job, userTrade) {
    const isSaved = state.savedJobIds.includes(job.id);
    const isApplied = state.appliedJobIds.includes(job.id);
    const isExact =
      userTrade &&
      (job.trades || []).some((tn) => tn.toLowerCase() === userTrade.name.toLowerCase());
    const isSector =
      !isExact &&
      userTrade &&
      (job.sectors || []).some((sec) => sec.toLowerCase() === userTrade.sector.toLowerCase());

    return `
      <article class="job-card ${isExact ? "exact" : ""}">
        <div class="job-top">
          <div class="job-badges">
            ${
              isExact
                ? `<span class="badge badge-yellow">${ICONS.sparkle} ${esc(t("exactMatch"))}</span>`
                : isSector
                ? `<span class="badge badge-soft-yellow">${esc(t("sectorMatch"))}</span>`
                : ""
            }
            <span class="badge badge-neutral">${esc(rsub("subcategories", job.subcategory || "freshers"))}</span>
            ${job.joining ? `<span class="badge badge-neutral">${esc(rsub("noticeOptions", job.joining))}</span>` : ""}
            ${job.isInstituteDrive ? `<span class="badge badge-green">${esc(locTerm("newDrive", "New Drive"))}</span>` : ""}
            ${job.isRecruiterPosted ? `<span class="badge badge-soft-yellow">${esc(isRegional() ? t("verifiedProfile") : "Recruiter Post")}</span>` : ""}
          </div>
          <button
            type="button"
            class="icon-btn ${isSaved ? "saved" : ""}"
            title="${esc(isSaved ? t("savedJob") : t("saveJob"))}"
            data-action="toggle-save-job"
            data-job-id="${esc(job.id)}"
          >
            ${isSaved ? ICONS.bookmarkFill : ICONS.bookmark}
          </button>
        </div>

        <div>
          <h3 class="job-title">${esc(locJobTitle(job))}</h3>
          <div class="job-company">${esc(locJobCompany(job.company))}</div>
        </div>

        <div class="job-meta-list">
          <span class="job-meta-item">${ICONS.mapPin} ${esc(locJobLocation(job.location))}</span>
          <span class="job-meta-item">${ICONS.briefcase} ${esc(locJobExp(job.experience))}</span>
          <span class="job-meta-item">${ICONS.clock} ${esc(locJobPosted(job.posted))}</span>
        </div>

        <div class="job-salary">${esc(locJobSalary(job.salary))}</div>

        <div class="job-footer">
          <button type="button" class="btn-secondary btn-sm" data-action="view-job" data-job-id="${esc(job.id)}">
            ${esc(t("viewDetails"))}
          </button>
          <button
            type="button"
            class="${isApplied ? "btn-secondary btn-sm" : "btn-primary btn-sm"}"
            style="${isApplied ? "border-color:var(--yp-success-border); background:var(--yp-success-bg); color:var(--yp-success);" : ""}"
            data-action="apply-job"
            data-job-id="${esc(job.id)}"
            ${isApplied ? "disabled" : ""}
          >
            ${isApplied ? `${ICONS.check} ${esc(t("applied"))}` : esc(t("applyNow"))}
          </button>
        </div>
      </article>
    `;
  }

  function getFilteredJobs() {
    const userTrade = getTradeById(state.student.tradeId);
    const { combined } = getMatchedJobsForTrade(userTrade);
    let list = [];

    if (state.jobTab === "matched") {
      list = combined.length > 0 ? combined : getAllJobs();
    } else if (state.jobTab === "saved") {
      list = getAllJobs().filter((j) => state.savedJobIds.includes(j.id));
    } else if (state.jobTab === "applied") {
      list = getAllJobs().filter((j) => state.appliedJobIds.includes(j.id));
    } else {
      list = getAllJobs();
    }

    const q = state.jobSearch.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          locJobTitle(j).toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          locJobCompany(j.company).toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q) ||
          locJobLocation(j.location).toLowerCase().includes(q) ||
          (j.trades || []).some(
            (tn) => tn.toLowerCase().includes(q) || locTradeNameByName(tn).toLowerCase().includes(q)
          )
      );
    }

    if (state.jobTypeFilter !== "all") {
      list = list.filter((j) => j.type === state.jobTypeFilter);
    }

    if (state.jobSubcatFilter !== "all") {
      list = list.filter((j) => (j.subcategory || "freshers") === state.jobSubcatFilter);
    }

    if (state.jobLocFilter !== "all") {
      const targetLoc = state.jobLocFilter.toLowerCase();
      list = list.filter((j) => String(j.location || "").toLowerCase().includes(targetLoc));
    }

    if (state.jobJoinFilter !== "all") {
      list = list.filter((j) => (j.joining || "immediate") === state.jobJoinFilter);
    }

    return list;
  }

  function renderJobsGridHTML() {
    const userTrade = getTradeById(state.student.tradeId);
    const list = getFilteredJobs();

    if (list.length === 0) {
      return `
        <div class="empty-state">
          <p style="font-weight:700; margin:0 0 12px;">${esc(t("noJobsFound"))}</p>
          <button type="button" class="btn-secondary btn-sm" data-action="reset-job-filters">${esc(t("clearFilters"))}</button>
        </div>
      `;
    }

    return `
      <div class="results-meta">${esc(t("jobsCountLabel", { count: list.length }))}</div>
      <div class="jobs-grid">
        ${list.map((j) => renderJobCard(j, userTrade)).join("")}
      </div>
    `;
  }

  // ---- Screen 5: Direct Job Posts Page ----
  function renderStudentJobsScreen() {
    const s = state.student;
    const userTrade = getTradeById(s.tradeId);
    const { combined } = getMatchedJobsForTrade(userTrade);
    const statusLabel = s.status === "pursuing" ? t("pursuing") : t("passout");

    return `
      <main class="main-container">
        <div class="welcome-banner">
          <div>
            <h1>${esc(t("jobsWelcome"))}, ${esc(s.name || t("verifiedProfile"))}!</h1>
            <p>${esc(t("jobsSub"))}: <strong>${esc(userTrade ? locTradeName(userTrade) : locTerm("allTrades", "All Trades"))}</strong></p>
            <div class="banner-pills">
              ${userTrade ? `<span class="banner-pill dark">${esc(locTradeName(userTrade))}</span>` : ""}
              ${userTrade ? `<span class="banner-pill">${ICONS.clock} ${esc(locDuration(userTrade.duration))}</span>` : ""}
              ${
                s.category === "skill"
                  ? `<span class="banner-pill">${esc(s.status === "pursuing" ? t("pursuing") : isRegional() ? t("passout") : "Completed")}</span>`
                  : `<span class="banner-pill">${esc(statusLabel)} • ${esc(s.year === "older" ? rt("olderYear") : s.year)}</span>`
              }
              ${s.category !== "skill" && s.marks ? `<span class="banner-pill">${esc(s.marks)}${s.marksType === "cgpa" ? " " + esc(locTerm("cgpaShort", "CGPA")) : "%"}</span>` : ""}
              ${s.college ? `<span class="banner-pill">${esc(locCollege(s.college))}</span>` : ""}
              ${s.category !== "skill" && s.resumeFile ? `<span class="banner-pill">${esc(rt("certPendingBadge"))}</span>` : ""}
              ${s.category !== "skill" && (s.skills || []).length ? `<span class="banner-pill">${esc(rt("skillReadyBadge"))} (${s.skills.length})</span>` : ""}
            </div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn-secondary btn-sm" data-action="open-resume">
              ${ICONS.fileText} ${esc(rt("myResumeBtn"))}
            </button>
            <button type="button" class="btn-dark" data-action="go-student-step1">
              ${ICONS.edit} ${esc(t("editProfile"))}
            </button>
          </div>
        </div>

        <div class="toolbar">
          <div class="tabs-row">
            <button type="button" class="tab-btn ${state.jobTab === "matched" ? "active" : ""}" data-action="set-job-tab" data-tab="matched">
              ${esc(t("tabMatched"))} <span class="tab-count">${combined.length}</span>
            </button>
            <button type="button" class="tab-btn ${state.jobTab === "all" ? "active" : ""}" data-action="set-job-tab" data-tab="all">
              ${esc(t("tabAll"))} <span class="tab-count">${getAllJobs().length}</span>
            </button>
            <button type="button" class="tab-btn ${state.jobTab === "saved" ? "active" : ""}" data-action="set-job-tab" data-tab="saved">
              ${esc(t("tabSaved"))} <span class="tab-count">${state.savedJobIds.length}</span>
            </button>
            <button type="button" class="tab-btn ${state.jobTab === "applied" ? "active" : ""}" data-action="set-job-tab" data-tab="applied">
              ${esc(t("tabApplied"))} <span class="tab-count">${state.appliedJobIds.length}</span>
            </button>
          </div>

          <div class="subcat-chips-row">
            <button type="button" class="subcat-chip ${state.jobSubcatFilter === "all" ? "active" : ""}" data-action="set-job-subcat" data-subcat="all">${esc(t("filterAllTypes"))}</button>
            ${SUBCAT_KEYS.map(
              (sk) =>
                `<button type="button" class="subcat-chip ${state.jobSubcatFilter === sk ? "active" : ""}" data-action="set-job-subcat" data-subcat="${sk}">${SUBCAT_ICONS[sk]} ${esc(rsub("subcategories", sk))}</button>`
            ).join("")}
          </div>

          <div class="search-filter-row cols-3">
            <input
              id="job-search-input"
              class="input"
              type="text"
              value="${esc(state.jobSearch)}"
              placeholder="${esc(t("searchJobsPh"))}"
            />
            <select id="job-loc-filter" class="select">
              <option value="all" ${state.jobLocFilter === "all" ? "selected" : ""}>${esc(rt("allLocationsFilter"))}</option>
              ${PREF_CITIES.map((city) => `<option value="${esc(city)}" ${state.jobLocFilter === city ? "selected" : ""}>${esc(locJobLocation(city))}</option>`).join("")}
            </select>
            <select id="job-join-filter" class="select">
              <option value="all" ${state.jobJoinFilter === "all" ? "selected" : ""}>${esc(rt("allJoiningFilter"))}</option>
              ${["immediate", "7d", "15d", "30d", "course"]
                .map((jk) => `<option value="${jk}" ${state.jobJoinFilter === jk ? "selected" : ""}>${esc(rsub("noticeOptions", jk))}</option>`)
                .join("")}
            </select>
          </div>
        </div>

        <div id="jobs-grid-slot">${renderJobsGridHTML()}</div>
      </main>
    `;
  }

  // ---- Institute Subtype Selection (English Only) ----
  function renderInstSubtypeScreen() {
    return `
      <main class="main-container">
        <div class="main-medium" style="padding-top:16px;">
          <span class="hero-badge">Institute Portal • Standard English</span>
          <h1 class="page-title" style="font-size:1.85rem;">Select Institute Type</h1>
          <p class="page-subtitle" style="margin-bottom:24px;">
            Choose whether you are registering an ITI Institute or a Skill Development Center on YellowPin.
          </p>

          <div class="role-grid">
            <button type="button" class="role-card primary-tint" data-action="choose-inst-category" data-category="iti">
              <div class="role-icon-box">${ICONS.building}</div>
              <h2>ITI Institute</h2>
              <p>For Government ITIs and Private ITIs offering CTS trades under NCVT or SCVT affiliation.</p>
              <span class="role-meta-pill">Govt. / Private ITI</span>
              <span class="role-arrow">Register ITI Institute ${ICONS.arrowRight}</span>
            </button>

            <button type="button" class="role-card" data-action="choose-inst-category" data-category="skill_center">
              <div class="role-icon-box dark">${ICONS.award}</div>
              <h2>Skill Development Center</h2>
              <p>For PMKVY, NSDC, State Skill Mission, and private/CSR skill training centers offering short-term &amp; vocational courses.</p>
              <span class="role-meta-pill neutral">Vocational &amp; Skill Training</span>
              <span class="role-arrow">Register Skill Center ${ICONS.arrowRight}</span>
            </button>
          </div>

          <div style="margin-top:22px;">
            <button type="button" class="btn-secondary" data-action="go-role">
              ${ICONS.arrowLeft} Back to Role Selection
            </button>
          </div>
        </div>
      </main>
    `;
  }

  // ---- Maharashtra DVET ITI Directory Helpers (ITI Institute only) ----
  function getFilteredMhItis() {
    const q = state.mhDirSearch.trim().toLowerCase();
    return MH_ITIS.filter((c) => {
      if (state.mhDirDistrict !== "all" && c.district !== state.mhDirDistrict) return false;
      if (state.mhDirType !== "all" && c.type !== state.mhDirType) return false;
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !c.code.toLowerCase().includes(q) &&
        !c.district.toLowerCase().includes(q) &&
        !(c.city || "").toLowerCase().includes(q) &&
        !(c.address || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }

  function renderMhDirListHTML() {
    const list = getFilteredMhItis();
    if (list.length === 0) {
      return `<div class="field-hint" style="padding:14px; text-align:center;">No Maharashtra colleges match your search.</div>`;
    }
    const maxShow = 60;
    const shown = list.slice(0, maxShow);
    const selectedId = state.institute.mhCollegeId;

    return (
      shown
        .map((c) => {
          const isSel = selectedId === c.id;
          const typeLabel = c.type === "gov" ? "Government" : c.type === "private" ? "Private" : "Other";
          return `
            <button
              type="button"
              class="mh-dir-item ${isSel ? "selected" : ""}"
              data-action="pick-mh-college"
              data-mh-id="${c.id}"
            >
              <div style="min-width:0; flex:1;">
                <div class="mh-dir-name">${esc(c.name)}</div>
                <div class="mh-dir-meta">
                  ${esc(c.district)}${c.city ? " • " + esc(c.city) : ""}${c.code ? " • Code: " + esc(c.code) : ""}${c.phone ? " • " + esc(c.phone) : ""}
                </div>
              </div>
              <span class="badge ${c.type === "gov" ? "badge-yellow" : "badge-neutral"}" style="flex-shrink:0;">
                ${esc(typeLabel)}
              </span>
            </button>
          `;
        })
        .join("") +
      (list.length > maxShow
        ? `<div class="field-hint" style="text-align:center; padding:6px;">Showing first ${maxShow} of ${list.length} colleges. Filter by district or search name/code to narrow down.</div>`
        : "")
    );
  }

  function renderMhDirSectionHTML() {
    if (MH_ITIS.length === 0) return "";
    const filteredCount = getFilteredMhItis().length;
    const selectedCollege = state.institute.mhCollegeId
      ? MH_ITIS.find((c) => c.id === state.institute.mhCollegeId)
      : null;

    return `
      <div class="mh-dir-box">
        <div class="mh-dir-head">
          <div>
            <h3 class="mh-dir-title">${ICONS.search} Maharashtra DVET ITI Directory (${MH_ITIS.length} Colleges)</h3>
            <p class="mh-dir-sub">Pick your college to auto-fill name, phone, address, email, DVET code &amp; Govt/Private type.</p>
          </div>
          <button type="button" class="btn-secondary btn-sm" data-action="toggle-mh-dir">
            ${state.mhDirOpen ? "Hide Directory" : "Browse Directory"}
          </button>
        </div>

        ${
          selectedCollege
            ? `
          <div class="mh-dir-selected-bar">
            <span>${ICONS.check} Selected: ${esc(selectedCollege.district)} — Code ${esc(selectedCollege.code)}</span>
            <button type="button" class="btn-ghost-sm" style="padding:3px 9px; font-size:0.74rem;" data-action="clear-mh-college">Clear</button>
          </div>
        `
            : ""
        }

        ${
          state.mhDirOpen
            ? `
          <div class="mh-dir-filters">
            <input
              id="mh-dir-search-input"
              class="input"
              type="text"
              style="padding:9px 12px; font-size:0.86rem;"
              value="${esc(state.mhDirSearch)}"
              placeholder="Search college name, city, or DVET code..."
            />
            <select id="mh-dir-district-filter" class="select" style="padding:9px 10px; font-size:0.85rem;">
              <option value="all" ${state.mhDirDistrict === "all" ? "selected" : ""}>All Districts (${MH_DISTRICTS.length})</option>
              ${MH_DISTRICTS.map(
                (d) => `<option value="${esc(d)}" ${state.mhDirDistrict === d ? "selected" : ""}>${esc(d)}</option>`
              ).join("")}
            </select>
            <select id="mh-dir-type-filter" class="select" style="padding:9px 10px; font-size:0.85rem;">
              <option value="all" ${state.mhDirType === "all" ? "selected" : ""}>All Types</option>
              <option value="gov" ${state.mhDirType === "gov" ? "selected" : ""}>Government</option>
              <option value="private" ${state.mhDirType === "private" ? "selected" : ""}>Private</option>
            </select>
          </div>
          <div class="field-hint" id="mh-dir-count" style="margin-top:8px;">${filteredCount} Maharashtra colleges found</div>
          <div class="mh-dir-list" id="mh-dir-list">
            ${renderMhDirListHTML()}
          </div>
        `
            : ""
        }
      </div>
    `;
  }

  // ---- Institute Step 1 (English Only) ----
  function renderInstStep1() {
    const inst = state.institute;
    const isSkill = inst.category === "skill_center";
    const e = state.errors;

    return `
      <main class="main-container">
        <div class="main-narrow">
          <div class="card">
            <div class="stepper">
              <div class="stepper-top">
                <span class="step-badge">Step 1 of 2</span>
                <span class="field-hint">${isSkill ? "Skill Development Center" : "ITI Institute"} • English</span>
              </div>
              <div class="step-track"><div class="step-fill" style="width: 50%;"></div></div>
            </div>

            <h1 class="page-title">${isSkill ? "Skill Development Center Registration" : "ITI Institute Registration"}</h1>
            <p class="page-subtitle">
              ${isSkill ? "Enter your skill development center details to set up your YellowPin profile." : "Enter your ITI college details to set up your YellowPin institute profile."}
            </p>

            <form id="inst-step1-form" class="form-stack" novalidate>
              <div class="field">
                <label class="field-label" for="i-name">
                  <span>${isSkill ? "Skill Center Name" : "Institute Name"} <span class="req-star">*</span></span>
                </label>
                <input
                  id="i-name"
                  class="input ${e.name ? "has-error" : ""}"
                  type="text"
                  ${!isSkill ? 'list="inst-iti-colleges-list"' : ""}
                  value="${esc(inst.name)}"
                  placeholder="${isSkill ? "e.g. Kaushalya Skill Development Center, Pune" : "e.g. Government ITI Aundh, Pune"}"
                />
                ${
                  !isSkill
                    ? `<datalist id="inst-iti-colleges-list">
                        ${SAMPLE_COLLEGES.map((c) => `<option value="${esc(c)}"></option>`).join("")}
                        ${MH_ITIS.map((c) => `<option value="${esc(c.name)}"></option>`).join("")}
                      </datalist>`
                    : ""
                }
                ${e.name ? `<div class="field-error">${esc(e.name)}</div>` : ""}
              </div>

              <div class="form-row-2">
                <div class="field">
                  <label class="field-label" for="i-year">
                    <span>Year of Establishment <span class="req-star">*</span></span>
                  </label>
                  <input
                    id="i-year"
                    class="input ${e.estYear ? "has-error" : ""}"
                    type="text"
                    inputmode="numeric"
                    maxlength="4"
                    value="${esc(inst.estYear)}"
                    placeholder="e.g. ${isSkill ? "2018" : "1968"}"
                  />
                  ${e.estYear ? `<div class="field-error">${esc(e.estYear)}</div>` : ""}
                </div>

                <div class="field">
                  <label class="field-label" for="i-phone">
                    <span>Phone Number <span class="req-star">*</span></span>
                  </label>
                  <div class="phone-group">
                    <span class="phone-prefix">+91</span>
                    <input
                      id="i-phone"
                      class="input ${e.phone ? "has-error" : ""}"
                      type="tel"
                      maxlength="10"
                      inputmode="numeric"
                      value="${esc(inst.phone)}"
                      placeholder="10-digit number"
                    />
                  </div>
                  ${e.phone ? `<div class="field-error">${esc(e.phone)}</div>` : ""}
                </div>
              </div>

              <div class="field">
                <label class="field-label" for="i-address">
                  <span>${isSkill ? "Center Address" : "Institute Address"} <span class="req-star">*</span></span>
                </label>
                <textarea
                  id="i-address"
                  class="textarea ${e.address ? "has-error" : ""}"
                  placeholder="Campus road, area, city, district, state, PIN code"
                >${esc(inst.address)}</textarea>
                ${e.address ? `<div class="field-error">${esc(e.address)}</div>` : ""}
              </div>

              <div class="form-row-2">
                <div class="field">
                  <label class="field-label" for="i-email">
                    <span>Official Email</span>
                    <span class="opt-tag">Optional</span>
                  </label>
                  <input
                    id="i-email"
                    class="input"
                    type="email"
                    value="${esc(inst.email)}"
                    placeholder="${isSkill ? "contact@skillcenter.in" : "principal@iti.edu.in"}"
                  />
                </div>

                <div class="field">
                  <label class="field-label" for="i-code">
                    <span>${isSkill ? "NSDC / PMKVY / TP Code" : "NCVT / DGT Code"}</span>
                    <span class="opt-tag">Optional</span>
                  </label>
                  <input
                    id="i-code"
                    class="input"
                    type="text"
                    value="${esc(inst.dgtCode)}"
                    placeholder="${isSkill ? "e.g. TC270458" : "e.g. GR27000123"}"
                  />
                </div>
              </div>

              <div class="form-actions">
                <button type="button" class="btn-secondary" data-action="go-inst-subtype">
                  ${ICONS.arrowLeft} Back
                </button>
                <button type="submit" class="btn-primary">
                  Continue ${ICONS.arrowRight}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    `;
  }

  // ---- Institute Step 2: Gov/Private + Available Trades / Courses Catalog ----
  function getFilteredCatalogTrades() {
    const q = state.catalogSearch.trim().toLowerCase();
    const isSkill = state.institute.category === "skill_center";
    return getCatalogPool().filter((tr) => {
      const itemDur = isSkill ? getSkillDuration(tr) : tr.duration;
      if (state.catalogDuration !== "all" && itemDur !== state.catalogDuration) return false;
      if (state.catalogType !== "all" && tr.type !== state.catalogType) return false;
      if (
        q &&
        !tr.name.toLowerCase().includes(q) &&
        !tr.sector.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }

  function updateSelectAllBtn() {
    const btn = document.getElementById("select-all-trades-btn");
    const isSkill = state.institute.category === "skill_center";
    if (btn) {
      const filtered = getFilteredCatalogTrades();
      const allPicked =
        filtered.length > 0 && filtered.every((tr) => Boolean(state.institute.selectedTrades[tr.id]));
      btn.classList.toggle("all-picked", allPicked);
      btn.textContent = allPicked
        ? `All Selected (${filtered.length})`
        : `Select All (${filtered.length} ${isSkill ? "Courses" : "Trades"})`;
    }
    const trigLabel = document.getElementById("inst-catalog-trigger-label");
    if (trigLabel) {
      const cnt = Object.keys(state.institute.selectedTrades).length;
      if (cnt > 0) {
        trigLabel.textContent = `${cnt} ${isSkill ? (cnt === 1 ? "Course" : "Courses") : (cnt === 1 ? "Trade" : "Trades")} Selected`;
        trigLabel.style.fontWeight = "700";
        trigLabel.style.color = "var(--yp-ink)";
      } else {
        trigLabel.textContent = isSkill ? "Select courses..." : "Select trades...";
        trigLabel.style.fontWeight = "500";
        trigLabel.style.color = "var(--yp-muted)";
      }
    }
  }

  function renderCatalogListHTML() {
    const isSkill = state.institute.category === "skill_center";
    const filtered = getFilteredCatalogTrades();

    if (filtered.length === 0) {
      return `<div class="field-hint" style="grid-column:1/-1; text-align:center; padding:24px;">No ${isSkill ? "courses" : "trades"} match your filter.</div>`;
    }

    return filtered
      .map((tr) => {
        const isSelected = Boolean(state.institute.selectedTrades[tr.id]);
        const dispDur = isSkill
          ? (state.institute.selectedTrades[tr.id]?.duration || getSkillDuration(tr))
          : tr.duration;
        const sourceTag = isSkill
          ? tr.source === "skill_3m"
            ? "3-Month Short-Term"
            : tr.source === "skill_6m_gov"
            ? "6-Month DGT"
            : tr.source === "skill_6m"
            ? "6-Month Skill"
            : tr.source === "skill_9m"
            ? "9-Month Vocational"
            : "12-Month Long-Term"
          : tr.source === "dgt_online"
          ? "DGT CTS Online"
          : "Excel Master";
        const tagClass = isSkill
          ? tr.source === "skill_6m_gov" || tr.source === "skill_12m_gov"
            ? "badge-soft-yellow"
            : "badge-neutral"
          : tr.source === "dgt_online"
          ? "badge-soft-yellow"
          : "badge-neutral";
        return `
          <button
            type="button"
            class="catalog-item ${isSelected ? "selected" : ""}"
            data-action="toggle-inst-trade"
            data-trade-id="${tr.id}"
          >
            <span class="catalog-checkbox">${isSelected ? ICONS.check : ""}</span>
            <div class="catalog-item-body">
              <div class="catalog-item-name">${esc(tr.name)}</div>
              <div class="catalog-item-tags">
                <span class="badge badge-yellow">${esc(dispDur)}</span>
                <span class="badge badge-neutral">${esc(tr.sector)}</span>
                <span class="badge ${tagClass}">
                  ${sourceTag}
                </span>
              </div>
            </div>
          </button>
        `;
      })
      .join("");
  }

  function renderSelectedInstTradesHTML() {
    const isSkill = state.institute.category === "skill_center";
    const ids = Object.keys(state.institute.selectedTrades).map(Number);
    if (ids.length === 0) return "";

    return `
      <div class="selected-summary-box">
        <div class="flex-between">
          <strong style="font-size:0.9rem; color:var(--yp-amber-text);">
            Selected ${isSkill ? "Courses" : "Trades"} (${ids.length}) — Configure ${isSkill ? "Duration, Seats &amp; Affiliation" : "Seats &amp; Affiliation"}
          </strong>
          <button type="button" class="btn-ghost-sm" data-action="clear-inst-trades">Clear All</button>
        </div>
        ${ids
          .map((id) => {
            const tr = getTradeById(id);
            if (!tr) return "";
            const defaultAff = isSkill ? "NSDC/SSC" : "NCVT";
            const defaultDur = isSkill ? getSkillDuration(tr) : tr.duration;
            const cfg = state.institute.selectedTrades[id] || {
              seats: 24,
              affiliation: defaultAff,
              duration: defaultDur
            };
            const activeDur = isSkill ? (cfg.duration || defaultDur) : tr.duration;
            return `
              <div class="selected-trade-row">
                <div style="min-width:180px; flex:1;">
                  <div style="font-size:0.86rem; font-weight:700;">${esc(tr.name)}</div>
                  <div class="field-hint">${esc(activeDur)} • ${esc(tr.sector)}</div>
                </div>
                <div class="selected-trade-controls">
                  ${
                    isSkill
                      ? `
                    <select class="mini-select" data-inst-duration="${id}" aria-label="Duration for ${esc(tr.name)}">
                      ${SKILL_DURATION_OPTIONS.map(
                        (opt) => `<option value="${opt}" ${activeDur === opt ? "selected" : ""}>${opt}</option>`
                      ).join("")}
                    </select>
                  `
                      : ""
                  }
                  <label class="field-hint" style="display:flex; align-items:center; gap:5px;">
                    Seats
                    <input
                      type="number"
                      min="1"
                      max="500"
                      class="mini-input"
                      data-inst-seat="${id}"
                      value="${esc(cfg.seats)}"
                    />
                  </label>
                  <select class="mini-select" data-inst-aff="${id}" aria-label="Affiliation for ${esc(tr.name)}">
                    ${
                      isSkill
                        ? `
                      <option value="NSDC/SSC" ${cfg.affiliation === "NSDC/SSC" ? "selected" : ""}>NSDC / SSC</option>
                      <option value="PMKVY" ${cfg.affiliation === "PMKVY" ? "selected" : ""}>PMKVY</option>
                      <option value="State Mission" ${cfg.affiliation === "State Mission" ? "selected" : ""}>State Mission</option>
                      <option value="Other" ${cfg.affiliation === "Other" ? "selected" : ""}>Other</option>
                    `
                        : `
                      <option value="NCVT" ${cfg.affiliation === "NCVT" ? "selected" : ""}>NCVT</option>
                      <option value="SCVT" ${cfg.affiliation === "SCVT" ? "selected" : ""}>SCVT</option>
                      <option value="Dual" ${cfg.affiliation === "Dual" ? "selected" : ""}>Dual</option>
                    `
                    }
                  </select>
                  <button type="button" class="icon-btn" style="width:28px; height:28px;" data-action="toggle-inst-trade" data-trade-id="${id}" title="Remove">
                    ${ICONS.x}
                  </button>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderInstStep2() {
    const inst = state.institute;
    const isSkill = inst.category === "skill_center";
    const pool = getCatalogPool();
    const selectedCount = Object.keys(inst.selectedTrades).length;
    const filteredTrades = getFilteredCatalogTrades();
    const allFilteredPicked =
      filteredTrades.length > 0 &&
      filteredTrades.every((tr) => Boolean(inst.selectedTrades[tr.id]));

    return `
      <main class="main-container">
        <div class="main-medium">
          <div class="card">
            <div class="stepper">
              <div class="stepper-top">
                <span class="step-badge">Step 2 of 2</span>
                <span class="field-hint">${esc(inst.name || (isSkill ? "Skill Development Center" : "ITI Institute"))} • English</span>
              </div>
              <div class="step-track"><div class="step-fill" style="width: 100%;"></div></div>
            </div>

            <h1 class="page-title">${isSkill ? "Center Type & Skill Courses" : "Institute Type & Available Trades"}</h1>
            <p class="page-subtitle">
              ${
                isSkill
                  ? "Select whether your skill center is Government/Aided or Private/CSR, then pick the skill courses you offer with 3, 6, 9, or 12 month durations."
                  : "Select whether your institute is Government or Private, then pick the trades you offer with their official CTS durations."
              }
            </p>

            <div class="form-stack">
              <div class="field">
                <span class="field-label"><span>${isSkill ? "Center Ownership Type" : "Institute Type"} <span class="req-star">*</span></span></span>
                <div class="toggle-grid">
                  <button
                    type="button"
                    class="toggle-card ${inst.type === "gov" ? "active" : ""}"
                    data-action="set-inst-type"
                    data-type="gov"
                  >
                    ${inst.type === "gov" ? ICONS.check : ""} ${isSkill ? "Government / Aided Center" : "Government ITI"}
                  </button>
                  <button
                    type="button"
                    class="toggle-card ${inst.type === "private" ? "active" : ""}"
                    data-action="set-inst-type"
                    data-type="private"
                  >
                    ${inst.type === "private" ? ICONS.check : ""} ${isSkill ? "Private / CSR Center" : "Private ITI"}
                  </button>
                </div>
              </div>

              <div class="field">
                <div class="flex-between">
                  <span class="field-label"><span>${isSkill ? `Courses Available &amp; Duration (${pool.length} Skill Courses)` : `Trades Available &amp; Duration (${pool.length} CTS Trades)`} <span class="req-star">*</span></span></span>
                  <span class="badge badge-yellow" id="inst-selected-badge">${selectedCount} Selected</span>
                </div>
                <div class="field-hint">
                  ${
                    isSkill
                      ? "85 Skill India Government courses grouped by duration: 3 Months (20), 6 Months (20), 9 Months (15), and 12 Months (30). Exact batch duration can be adjusted per selected course."
                      : "Includes all 56 trades from your Excel workbook + 15 additional verified DGT CTS trades (e.g., CNC Machining, Mechatronics, Tool & Die Maker, 5G Network, Cyber Security) sourced online from dgt.gov.in."
                  }
                </div>

                <div class="inst-catalog-picker" id="inst-catalog-picker-wrap">
                  <button
                    type="button"
                    id="inst-catalog-trigger"
                    class="inst-catalog-trigger ${state.instCatalogOpen ? "open" : ""} ${state.errors.trades ? "has-error" : ""}"
                    data-action="toggle-inst-catalog"
                    aria-expanded="${state.instCatalogOpen}"
                  >
                    <span
                      id="inst-catalog-trigger-label"
                      style="min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:${selectedCount > 0 ? "700" : "500"}; color:${selectedCount > 0 ? "var(--yp-ink)" : "var(--yp-muted)"};"
                    >
                      ${
                        selectedCount > 0
                          ? `${selectedCount} ${isSkill ? (selectedCount === 1 ? "Course" : "Courses") : (selectedCount === 1 ? "Trade" : "Trades")} Selected`
                          : isSkill
                          ? "Select courses..."
                          : "Select trades..."
                      }
                    </span>
                    <span class="inst-catalog-arrow">${ICONS.chevronDown}</span>
                  </button>

                  ${
                    state.instCatalogOpen
                      ? `
                    <div class="inst-catalog-panel" id="inst-catalog-panel">
                      <div class="catalog-toolbar">
                        <div class="search-col">
                          <input
                            id="catalog-search-input"
                            class="input"
                            type="text"
                            value="${esc(state.catalogSearch)}"
                            placeholder="${isSkill ? "Search course name or sector..." : "Search trade name or sector..."}"
                          />
                        </div>
                        <select id="catalog-duration-filter" class="select">
                          <option value="all" ${state.catalogDuration === "all" ? "selected" : ""}>All Durations${isSkill ? " (85)" : ""}</option>
                          ${
                            isSkill
                              ? SKILL_DURATION_OPTIONS.map((opt) => {
                                  const cnt = SKILL_COURSES.filter((c) => c.duration === opt).length;
                                  return `<option value="${opt}" ${state.catalogDuration === opt ? "selected" : ""}>${opt} (${cnt})</option>`;
                                }).join("")
                              : `
                            <option value="6 Months" ${state.catalogDuration === "6 Months" ? "selected" : ""}>6 Months</option>
                            <option value="1 Year" ${state.catalogDuration === "1 Year" ? "selected" : ""}>1 Year</option>
                            <option value="2 Years" ${state.catalogDuration === "2 Years" ? "selected" : ""}>2 Years</option>
                            <option value="3 Years" ${state.catalogDuration === "3 Years" ? "selected" : ""}>3 Years</option>
                          `
                          }
                        </select>
                        <select id="catalog-type-filter" class="select">
                          <option value="all" ${state.catalogType === "all" ? "selected" : ""}>All Types</option>
                          <option value="Engineering" ${state.catalogType === "Engineering" ? "selected" : ""}>Engineering</option>
                          <option value="Non-Engineering" ${state.catalogType === "Non-Engineering" ? "selected" : ""}>Non-Engineering</option>
                        </select>
                      </div>

                      <div class="catalog-quick-bar" style="margin-top:10px;">
                        <div style="display:flex; gap:8px; flex-wrap:wrap;">
                          <button
                            type="button"
                            id="select-all-trades-btn"
                            class="quick-chip select-all-chip ${allFilteredPicked ? "all-picked" : ""}"
                            data-action="select-all-trades"
                          >
                            ${allFilteredPicked ? `All Selected (${filteredTrades.length})` : `Select All (${filteredTrades.length} ${isSkill ? "Courses" : "Trades"})`}
                          </button>
                          <button type="button" class="quick-chip" data-action="select-popular-trades">
                            ${isSkill ? "+ Select Popular Courses" : "+ Select Popular ITI Trades"}
                          </button>
                          <button type="button" class="quick-chip" data-action="clear-inst-trades">Clear Selection</button>
                        </div>
                      </div>

                      <div class="catalog-list" id="inst-catalog-list">
                        ${renderCatalogListHTML()}
                      </div>

                      <div class="inst-catalog-done-row">
                        <button type="button" class="btn-primary btn-sm" data-action="close-inst-catalog">
                          ${ICONS.check} Done (${selectedCount} Selected)
                        </button>
                      </div>
                    </div>
                  `
                      : ""
                  }
                </div>

                ${state.errors.trades ? `<div class="field-error" style="margin-top:6px;">${esc(state.errors.trades)}</div>` : ""}

                <div id="inst-selected-summary">${renderSelectedInstTradesHTML()}</div>
              </div>

              <div class="form-actions">
                <button type="button" class="btn-secondary" data-action="go-inst-step1">
                  ${ICONS.arrowLeft} Back
                </button>
                <button type="button" class="btn-primary" data-action="finish-institute">
                  Save &amp; Open Dashboard ${ICONS.arrowRight}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    `;
  }

  // ---- Institute Dashboard (Sample) ----
  function renderInstDashboard() {
    const inst = state.institute;
    const isSkill = inst.category === "skill_center";
    const selectedIds = Object.keys(inst.selectedTrades).map(Number);
    const offeredTrades = selectedIds.map((id) => getTradeById(id)).filter(Boolean);

    const totalSeats = selectedIds.reduce(
      (sum, id) => sum + (Number(inst.selectedTrades[id]?.seats) || 0),
      0
    );
    const engCount = offeredTrades.filter((tr) => tr.type === "Engineering").length;

    const offeredNames = new Set(offeredTrades.map((tr) => tr.name.toLowerCase()));
    const matchedJobs = getAllJobs().filter((j) =>
      (j.trades || []).some((tn) => offeredNames.has(tn.toLowerCase()))
    );

    return `
      <main class="main-container">
        <div class="welcome-banner">
          <div>
            <h1>${esc(inst.name || (isSkill ? "Registered Skill Development Center" : "Registered ITI Institute"))}</h1>
            <p>${esc(inst.address)} • +91 ${esc(inst.phone)}${inst.email ? " • " + esc(inst.email) : ""}</p>
            <div class="banner-pills">
              <span class="banner-pill dark">${isSkill ? "Skill Development Center" : "ITI Institute"}</span>
              <span class="banner-pill">${isSkill ? (inst.type === "gov" ? "Government / Aided" : "Private / CSR") : (inst.type === "gov" ? "Government ITI" : "Private ITI")}</span>
              <span class="banner-pill">Est. ${esc(inst.estYear)}</span>
              ${inst.dgtCode ? `<span class="banner-pill">Code: ${esc(inst.dgtCode)}</span>` : ""}
              ${
                !isSkill && inst.profileUrl
                  ? `<a class="banner-pill" href="${esc(inst.profileUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none; color:inherit;">${ICONS.externalLink} Official DVET Profile</a>`
                  : ""
              }
              <span class="banner-pill">English Portal</span>
            </div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn-secondary btn-sm" data-action="go-inst-step2">
              ${ICONS.edit} ${isSkill ? "Edit Courses" : "Edit Trades"}
            </button>
            <button type="button" class="btn-dark" data-action="open-post-drive">
              ${ICONS.plus} Post Campus Drive
            </button>
          </div>
        </div>

        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-label">${isSkill ? "Courses Offered" : "Trades Offered"}</div>
            <div class="stat-value">${offeredTrades.length}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Total Intake Seats</div>
            <div class="stat-value">${totalSeats}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">${isSkill ? "Engineering Courses" : "Engineering Trades"}</div>
            <div class="stat-value">${engCount}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Matching Jobs</div>
            <div class="stat-value">${matchedJobs.length}</div>
          </div>
        </div>

        <div class="card">
          <div class="flex-between" style="margin-bottom:14px;">
            <div>
              <h2 style="margin:0; font-size:1.15rem; font-weight:800;">${isSkill ? "Offered Courses &amp; Durations" : "Offered Trades &amp; Durations"}</h2>
              <p class="field-hint" style="margin:2px 0 0;">${isSkill ? "Sample course matrix verified against your master catalog." : "Sample trade matrix verified against Excel master & DGT CTS directory."}</p>
            </div>
            <button type="button" class="btn-ghost-sm" data-action="go-inst-step1">${isSkill ? "Edit Center Info" : "Edit Institute Info"}</button>
          </div>

          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${isSkill ? "Course Name" : "Trade Name"}</th>
                  <th>Duration</th>
                  <th>Type</th>
                  <th>Sector</th>
                  <th>Affiliation</th>
                  <th>Seats</th>
                </tr>
              </thead>
              <tbody>
                ${offeredTrades
                  .map((tr) => {
                    const defaultAff = isSkill ? "NSDC/SSC" : "NCVT";
                    const cfg = inst.selectedTrades[tr.id] || { seats: 24, affiliation: defaultAff };
                    const dispDur = isSkill ? (cfg.duration || getSkillDuration(tr)) : tr.duration;
                    return `
                      <tr>
                        <td><strong>${esc(tr.name)}</strong></td>
                        <td><span class="badge badge-yellow">${esc(dispDur)}</span></td>
                        <td>${esc(tr.type)}</td>
                        <td>${esc(tr.sector)}</td>
                        <td><span class="badge badge-neutral">${esc(cfg.affiliation)}</span></td>
                        <td><strong>${esc(cfg.seats)}</strong></td>
                      </tr>
                    `;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card mt-20">
          <div class="flex-between" style="margin-bottom:14px;">
            <div>
              <h2 style="margin:0; font-size:1.15rem; font-weight:800;">${isSkill ? "Active Job Openings for Your Courses" : "Active Job Openings for Your Trades"}</h2>
              <p class="field-hint" style="margin:2px 0 0;">${isSkill ? "Preview of roles visible to students graduating from your selected courses." : "Preview of roles visible to students graduating from your selected trades."}</p>
            </div>
          </div>

          ${
            matchedJobs.length === 0
              ? `<div class="field-hint">${isSkill ? "Select additional courses to see matching sample jobs." : "Select additional trades to see matching sample jobs."}</div>`
              : `
            <div class="jobs-grid">
              ${matchedJobs
                .slice(0, 6)
                .map(
                  (j) => `
                <article class="job-card">
                  <div class="job-top">
                    <div class="job-badges">
                      <span class="badge badge-neutral">${esc(j.type)}</span>
                      ${j.isInstituteDrive ? `<span class="badge badge-green">Your Notice</span>` : ""}
                    </div>
                  </div>
                  <div>
                    <h3 class="job-title">${esc(j.title)}</h3>
                    <div class="job-company">${esc(j.company)}</div>
                  </div>
                  <div class="job-meta-list">
                    <span class="job-meta-item">${ICONS.mapPin} ${esc(j.location)}</span>
                    <span class="job-meta-item">${ICONS.briefcase} ${esc(j.openings || 5)} openings</span>
                  </div>
                  <div class="job-salary">${esc(j.salary)}</div>
                </article>
              `
                )
                .join("")}
            </div>
          `
          }
        </div>
      </main>
    `;
  }

  // ---- Modals ----
  function renderModal() {
    const root = document.getElementById("modal-root");
    if (!root) return;

    if (!activeModal) {
      root.innerHTML = "";
      return;
    }

    if (activeModal.kind === "job") {
      const job = getAllJobs().find((j) => j.id === activeModal.jobId);
      if (!job) {
        activeModal = null;
        root.innerHTML = "";
        return;
      }
      const isApplied = state.appliedJobIds.includes(job.id);
      root.innerHTML = `
        <div class="modal-backdrop" data-action="close-modal-backdrop">
          <div class="modal-card" role="dialog" aria-modal="true">
            <div class="modal-head">
              <div>
                <span class="badge badge-yellow" style="margin-bottom:6px;">${esc(formatJobType(job.type))}</span>
                <h2 style="margin:0; font-size:1.3rem; font-weight:800;">${esc(locJobTitle(job))}</h2>
                <div class="job-company" style="margin-top:2px;">${esc(locJobCompany(job.company))}</div>
              </div>
              <button type="button" class="icon-btn" data-action="close-modal" aria-label="${esc(t("close"))}">
                ${ICONS.x}
              </button>
            </div>

            <div class="job-meta-list" style="margin-bottom:10px;">
              <span class="job-meta-item">${ICONS.mapPin} ${esc(locJobLocation(job.location))}</span>
              <span class="job-meta-item">${ICONS.briefcase} ${esc(locJobExp(job.experience))}</span>
              <span class="job-meta-item">${ICONS.clock} ${esc(t("openings", { count: job.openings || 5 }))}</span>
            </div>
            <div class="job-salary" style="font-size:1.1rem;">${esc(locJobSalary(job.salary))}</div>

            <div class="modal-section">
              <h4>${esc(t("jobDescHeading"))}</h4>
              <p style="margin:0; font-size:0.92rem; color:var(--yp-ink-secondary);">${esc(locJobDesc(job))}</p>
            </div>

            ${
              (job.skills || []).length
                ? `
              <div class="modal-section">
                <h4>${esc(t("skillsHeading"))}</h4>
                <div class="banner-pills">
                  ${job.skills.map((sk) => `<span class="badge badge-soft-yellow">${esc(isRegional() ? enToLocal(sk, state.lang) : sk)}</span>`).join("")}
                </div>
              </div>
            `
                : ""
            }

            <div class="modal-section">
              <h4>${esc(t("eligibleTradesHeading"))}</h4>
              <div class="banner-pills">
                ${(job.trades || []).map((tn) => `<span class="badge badge-neutral">${esc(locTradeNameByName(tn))}</span>`).join("")}
              </div>
            </div>

            <div class="form-actions" style="border-top:none; padding-top:16px; margin-top:8px;">
              <button type="button" class="btn-secondary" data-action="close-modal">${esc(t("close"))}</button>
              <button
                type="button"
                class="${isApplied ? "btn-secondary" : "btn-primary"}"
                data-action="apply-job"
                data-job-id="${esc(job.id)}"
                ${isApplied ? "disabled" : ""}
              >
                ${isApplied ? `${ICONS.check} ${esc(t("applied"))}` : esc(t("applyNow"))}
              </button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (activeModal.kind === "resume") {
      const s = state.student;
      const tr = getTradeById(s.tradeId);
      root.innerHTML = `
        <div class="modal-backdrop" data-action="close-modal-backdrop">
          <div class="modal-card" role="dialog" aria-modal="true">
            <div class="modal-head">
              <div style="display:flex; align-items:center; gap:12px;">
                <div class="photo-circle" style="width:52px; height:52px;">
                  ${s.photoData ? `<img src="${esc(s.photoData)}" alt="Photo" />` : ICONS.user}
                </div>
                <div>
                  <h2 style="margin:0; font-size:1.25rem; font-weight:800;">${esc(s.name || t("verifiedProfile"))}</h2>
                  <div class="field-hint">+91 ${esc(s.phone)}${s.email ? " • " + esc(s.email) : ""}</div>
                </div>
              </div>
              <button type="button" class="icon-btn" data-action="close-modal">${ICONS.x}</button>
            </div>

            <div class="resume-card">
              <div class="resume-grid">
                <div><span class="trade-info-label">${esc(t("tradeName"))}</span><div class="trade-info-value">${esc(tr ? locTradeName(tr) : "—")}</div></div>
                <div><span class="trade-info-label">${esc(t("tradeDuration"))}</span><div class="trade-info-value">${esc(tr ? locDuration(tr.duration) : "—")}</div></div>
                <div><span class="trade-info-label">${esc(t("collegeName"))}</span><div class="trade-info-value">${esc(locCollege(s.college) || "—")}</div></div>
                <div><span class="trade-info-label">${esc(rt("affLabel"))}</span><div class="trade-info-value">${esc(rt(s.board === "other" ? "otherBoard" : s.board))}</div></div>
                <div><span class="trade-info-label">${esc(rt("passingYearTap"))}</span><div class="trade-info-value">${esc(s.year || "—")}</div></div>
                <div><span class="trade-info-label">${esc(rt("marksTapLabel"))}</span><div class="trade-info-value">${esc(s.marks ? s.marks + (s.marksType === "cgpa" ? " " + locTerm("cgpaShort", "CGPA") : "%") : "—")}</div></div>
                <div><span class="trade-info-label">${esc(rt("expLabel"))}</span><div class="trade-info-value">${esc(rsub("expOptions", s.experience || "fresher"))}</div></div>
                <div><span class="trade-info-label">${esc(rt("noticeLabel"))}</span><div class="trade-info-value">${esc(rsub("noticeOptions", s.noticePeriod || "immediate"))}</div></div>
                <div><span class="trade-info-label">${esc(rt("expSalaryLabel"))}</span><div class="trade-info-value">${esc(rsub("salarySlabs", s.expectedSalary || "12_18"))}</div></div>
                <div><span class="trade-info-label">${esc(rt("certPendingBadge"))}</span><div class="trade-info-value">${s.resumeFile ? esc(rt("verifyPending")) : "—"}</div></div>
              </div>
              ${
                (s.skills || []).length
                  ? `
                <div style="margin-top:12px;">
                  <div class="trade-info-label" style="margin-bottom:6px;">${esc(t("skillsHeading"))}</div>
                  <div class="banner-pills">
                    ${s.skills.map((sk) => `<span class="badge badge-yellow">${esc(rsub("skillOptions", sk))}</span>`).join("")}
                  </div>
                </div>
              `
                  : ""
              }
            </div>

            <div class="form-actions" style="border-top:none; padding-top:14px; margin-top:10px;">
              <button type="button" class="btn-secondary" data-action="close-modal">${esc(t("close"))}</button>
              <button type="button" class="btn-primary" data-action="download-resume">${ICONS.download} ${esc(rt("downloadResumeBtn"))}</button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (activeModal.kind === "post-drive") {
      const isSkill = state.institute.category === "skill_center";
      const selectedIds = Object.keys(state.institute.selectedTrades).map(Number);
      const offered = selectedIds.map((id) => getTradeById(id)).filter(Boolean);
      root.innerHTML = `
        <div class="modal-backdrop" data-action="close-modal-backdrop">
          <div class="modal-card" role="dialog" aria-modal="true">
            <div class="modal-head">
              <div>
                <h2 style="margin:0; font-size:1.25rem; font-weight:800;">Post Sample Campus Drive</h2>
                <p class="field-hint" style="margin:2px 0 0;">Appears immediately in your dashboard and in the student job feed.</p>
              </div>
              <button type="button" class="icon-btn" data-action="close-modal">${ICONS.x}</button>
            </div>

            <form id="post-drive-form" class="form-stack" style="margin-top:10px;">
              <div class="field">
                <label class="field-label" for="d-title">Role Title <span class="req-star">*</span></label>
                <input id="d-title" class="input" required placeholder="e.g. Junior Maintenance Technician" />
              </div>
              <div class="form-row-2">
                <div class="field">
                  <label class="field-label" for="d-company">Employer Name <span class="req-star">*</span></label>
                  <input id="d-company" class="input" required placeholder="e.g. Kirloskar Brothers" />
                </div>
                <div class="field">
                  <label class="field-label" for="d-salary">Salary / Stipend <span class="req-star">*</span></label>
                  <input id="d-salary" class="input" required placeholder="e.g. ₹17,500 / mo" />
                </div>
              </div>
              <div class="form-row-2">
                <div class="field">
                  <label class="field-label" for="d-location">Location <span class="req-star">*</span></label>
                  <input id="d-location" class="input" required placeholder="e.g. Pune, Maharashtra" />
                </div>
                <div class="field">
                  <label class="field-label" for="d-trade">${isSkill ? "Target Course" : "Target Trade"} <span class="req-star">*</span></label>
                  <select id="d-trade" class="select" required>
                    ${(offered.length ? offered : WORKBOOK_TRADES)
                      .map((tr) => `<option value="${tr.id}">${esc(tr.name)}</option>`)
                      .join("")}
                  </select>
                </div>
              </div>
              <div class="form-actions">
                <button type="button" class="btn-secondary" data-action="close-modal">Cancel</button>
                <button type="submit" class="btn-primary">Publish Drive</button>
              </div>
            </form>
          </div>
        </div>
      `;
    }
  }

  // ---- Main Render ----
  function render() {
    const app = document.getElementById("app");
    if (!app) return;

    let body = "";
    switch (state.screen) {
      case "role":
        body = renderRoleScreen();
        break;
      case "student-subtype":
        body = renderStudentSubtypeScreen();
        break;
      case "language":
        body = renderLanguageScreen();
        break;
      case "student-step1":
        body = renderStudentStep1();
        break;
      case "student-step2":
        body = renderStudentStep2();
        break;
      case "student-step3":
        body = renderStudentStep3();
        break;
      case "student-step4":
        body = renderStudentStep4();
        break;
      case "student-jobs":
        body = renderStudentJobsScreen();
        break;
      case "inst-subtype":
        body = renderInstSubtypeScreen();
        break;
      case "inst-step1":
        body = renderInstStep1();
        break;
      case "inst-step2":
        body = renderInstStep2();
        break;
      case "inst-dashboard":
        body = renderInstDashboard();
        break;
      default:
        state.screen = "role";
        body = renderRoleScreen();
    }

    app.innerHTML = renderTopbar() + body;
    renderModal();
    if (window.YELLOWPIN_KB) {
      const inStudent =
        state.role === "student" &&
        ["student-step1", "student-step2", "student-step3", "student-step4", "student-jobs"].includes(state.screen);
      if (inStudent && window.YELLOWPIN_KB.supports(state.lang)) {
        window.YELLOWPIN_KB.setLang(state.lang);
      } else {
        window.YELLOWPIN_KB.close();
      }
    }
  }

  // ---- Validation ----
  function validateStudentStep1() {
    const errors = {};
    const s = state.student;

    if (!s.name.trim()) errors.name = t("errName");

    const age = getStudentAgeNum();
    if (age === null || age < 16 || age > 60) {
      errors.age = t("errAgeRange");
    } else if (age < 18 && !s.consentFile) {
      errors.consent = t("errConsent");
    }

    if (!s.address.trim()) errors.address = t("errAddress");

    const digits = s.phone.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(digits)) {
      errors.phone = t("errPhone");
    }

    state.errors = errors;
    return Object.keys(errors).length === 0;
  }

  function validateStudentStep2() {
    const errors = {};
    const s = state.student;

    if (!s.college.trim()) errors.college = t("errCollege");
    if (s.category === "skill" || s.itiType === "skill") {
      if (!s.skillDuration) {
        errors.skillDuration = isRegional() ? t("tradeDuration") : "Please select a course time period first.";
      }
      if (!getTradeById(s.tradeId)) {
        errors.trade = isRegional() ? t("errTrade") : "Please select your course name.";
      }
      state.errors = errors;
      return Object.keys(errors).length === 0;
    }

    if (!getTradeById(s.tradeId)) errors.trade = t("errTrade");

    const yr = Number(s.year);
    if (!/^\d{4}$/.test(String(s.year || "")) || yr < 1980 || yr > 2032) {
      errors.year = t("errYear");
    }

    const m = Number(s.marks);
    const maxM = s.marksType === "cgpa" ? 10 : 100;
    if (s.marks === "" || Number.isNaN(m) || m <= 0 || m > maxM) {
      errors.marks = t("errMarks");
    }

    state.errors = errors;
    return Object.keys(errors).length === 0;
  }

  function validateStudentStep3() {
    const errors = {};
    if (!(state.student.preferredLocations || []).length) {
      errors.prefLoc = rt("errPrefLoc");
    }
    state.errors = errors;
    return Object.keys(errors).length === 0;
  }

  function validateStudentStep4() {
    const errors = {};
    if (!(state.student.preferredSubcats || []).length) {
      errors.subcat = rt("errSubcat");
    }
    state.errors = errors;
    return Object.keys(errors).length === 0;
  }

  function validateInstStep1() {
    const errors = {};
    const inst = state.institute;
    const isSkill = inst.category === "skill_center";

    if (!inst.name.trim()) {
      errors.name = isSkill ? "Please enter the skill center name." : "Please enter the institute name.";
    }
    const yStr = String(inst.estYear || "").trim();
    const y = Number(yStr);
    if (!/^\d{4}$/.test(yStr) || Number.isNaN(y) || y < 1950 || y > 2027) {
      errors.estYear = "Enter a valid 4-digit year (1950–2027).";
    }
    if (!inst.address.trim()) {
      errors.address = isSkill ? "Please enter the center address." : "Please enter the institute address.";
    }
    const digits = inst.phone.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(digits)) {
      errors.phone = "Enter a valid 10-digit contact number.";
    }

    state.errors = errors;
    return Object.keys(errors).length === 0;
  }

  // ---- Event Delegation ----
  document.addEventListener("click", (ev) => {
    // Close trade dropdown when clicking outside
    if (
      state.tradePickerOpen &&
      !ev.target.closest("#trade-picker-wrap")
    ) {
      state.tradePickerOpen = false;
      render();
      return;
    }

    // Close institute/skill course dropdown when clicking outside
    if (
      state.instCatalogOpen &&
      !ev.target.closest("#inst-catalog-picker-wrap")
    ) {
      state.instCatalogOpen = false;
      render();
      return;
    }

    const actionEl = ev.target.closest("[data-action]");
    if (!actionEl) return;
    const action = actionEl.dataset.action;

    switch (action) {
      case "toggle-local-kb":
        if (window.YELLOWPIN_KB) {
          window.YELLOWPIN_KB.toggle(state.lang);
          const btn = document.querySelector("[data-action='toggle-local-kb']");
          if (btn) {
            const open = window.YELLOWPIN_KB.isOpen();
            btn.classList.toggle("active", open);
            btn.setAttribute("aria-pressed", String(open));
          }
        }
        break;
      case "go-role":
        go("role");
        break;
      case "choose-student":
        state.role = "student";
        go("student-subtype");
        break;
      case "go-student-subtype":
        go("student-subtype");
        break;
      case "choose-student-category": {
        const cat = actionEl.dataset.category; // "iti" | "skill"
        state.student.category = cat;
        if (cat === "skill") {
          state.student.itiType = "skill";
          if (!SKILL_COURSES.some((c) => c.id === Number(state.student.tradeId))) {
            state.student.tradeId = null;
          }
        } else {
          if (state.student.itiType === "skill") state.student.itiType = "gov";
          state.student.skillDuration = "";
          if (!WORKBOOK_TRADES.some((tr) => tr.id === Number(state.student.tradeId))) {
            state.student.tradeId = null;
          }
        }
        state.tradeSearch = "";
        state.tradePickerOpen = false;
        saveState();
        go("language");
        break;
      }
      case "choose-institute":
        state.role = "institute";
        state.lang = "en"; // Institute flow is always English
        go("inst-subtype");
        break;
      case "go-inst-subtype":
        go("inst-subtype");
        break;
      case "choose-inst-category":
        if (state.institute.category !== actionEl.dataset.category) {
          state.institute.selectedTrades = {};
          state.catalogDuration = "all";
          state.catalogType = "all";
          state.catalogSearch = "";
        }
        state.institute.category = actionEl.dataset.category;
        saveState();
        go("inst-step1");
        break;
      case "select-lang":
        state.lang = actionEl.dataset.lang;
        saveState();
        render();
        break;
      case "confirm-lang":
        go("student-step1");
        break;
      case "go-language":
        go("language");
        break;
      case "go-student-step1":
        go("student-step1");
        break;
      case "go-student-step2":
        go("student-step2");
        break;
      case "go-student-step3":
        go("student-step3");
        break;
      case "go-student-step4":
        go("student-step4");
        break;
      case "set-s-field": {
        const field = actionEl.dataset.field;
        const val = actionEl.dataset.val;
        if (field) {
          if (field === "itiType") {
            const wasSkill = state.student.itiType === "skill";
            const isNowSkill = val === "skill";
            state.student[field] = val;
            if (wasSkill !== isNowSkill) {
              if (!isNowSkill) state.student.skillDuration = "";
              const validPool = getStudentCatalogPool();
              if (!validPool.some((item) => item.id === Number(state.student.tradeId))) {
                state.student.tradeId = null;
              }
              state.tradeSearch = "";
              state.tradePickerOpen = false;
            }
          } else if (field === "skillDuration") {
            state.student.skillDuration = val;
            const validPool = getStudentCatalogPool();
            if (!validPool.some((item) => item.id === Number(state.student.tradeId))) {
              state.student.tradeId = null;
            }
            state.tradeSearch = "";
            state.tradePickerOpen = false;
            delete state.errors.skillDuration;
          } else {
            state.student[field] = val;
          }
          delete state.errors.marks;
          delete state.errors.trade;
          saveState();
          render();
        }
        break;
      }
      case "toggle-s-multi": {
        const field = actionEl.dataset.field;
        const val = actionEl.dataset.val;
        if (field) {
          const arr = Array.isArray(state.student[field]) ? state.student[field] : [];
          const idx = arr.indexOf(val);
          if (idx >= 0) arr.splice(idx, 1);
          else arr.push(val);
          state.student[field] = arr;
          delete state.errors.prefLoc;
          delete state.errors.subcat;
          saveState();
          render();
        }
        break;
      }
      case "remove-resume":
        state.student.resumeFile = null;
        saveState();
        render();
        break;
      case "open-resume":
        activeModal = { kind: "resume" };
        renderModal();
        break;
      case "download-resume":
        downloadSimpleResume();
        break;
      case "set-job-subcat":
        state.jobSubcatFilter = actionEl.dataset.subcat;
        render();
        break;
      case "set-age": {
        state.student.age = actionEl.dataset.age;
        delete state.errors.age;
        delete state.errors.consent;
        const input = document.getElementById("s-age");
        if (input) input.value = state.student.age;
        const slot = document.getElementById("age-feedback-slot");
        if (slot) slot.innerHTML = renderAgeFeedbackHTML();
        document.querySelectorAll("[data-action='set-age']").forEach((btn) => {
          btn.classList.toggle("active", btn.dataset.age === String(state.student.age));
        });
        saveState();
        break;
      }
      case "download-consent":
        downloadSampleConsentForm();
        break;
      case "remove-consent":
        state.student.consentFile = null;
        saveState();
        const slot = document.getElementById("age-feedback-slot");
        if (slot) slot.innerHTML = renderAgeFeedbackHTML();
        break;
      case "set-student-status":
        state.student.status = actionEl.dataset.status;
        saveState();
        render();
        break;
      case "set-marks-type":
        state.student.marksType = actionEl.dataset.type;
        state.student.marks = "";
        saveState();
        render();
        break;
      case "toggle-trade-picker":
        if (state.student.itiType === "skill" && !state.student.skillDuration) {
          state.errors.skillDuration = isRegional() ? t("tradeDuration") : "Please select a course duration first.";
          render();
          break;
        }
        state.tradePickerOpen = !state.tradePickerOpen;
        render();
        if (state.tradePickerOpen) {
          setTimeout(() => {
            const s = document.getElementById("trade-search-input");
            if (s) s.focus();
          }, 0);
        }
        break;
      case "pick-student-trade":
        state.student.tradeId = Number(actionEl.dataset.tradeId);
        state.tradePickerOpen = false;
        state.tradeSearch = "";
        delete state.errors.trade;
        saveState();
        render();
        break;
      case "set-job-tab":
        state.jobTab = actionEl.dataset.tab;
        render();
        break;
      case "reset-job-filters":
        state.jobSearch = "";
        state.jobTypeFilter = "all";
        state.jobSubcatFilter = "all";
        state.jobLocFilter = "all";
        state.jobJoinFilter = "all";
        state.jobTab = "matched";
        render();
        break;
      case "toggle-save-job": {
        const jid = actionEl.dataset.jobId;
        const idx = state.savedJobIds.indexOf(jid);
        if (idx >= 0) {
          state.savedJobIds.splice(idx, 1);
          showToast(t("toastRemoved"));
        } else {
          state.savedJobIds.push(jid);
          showToast(t("toastSaved"));
        }
        saveState();
        render();
        break;
      }
      case "apply-job": {
        const jid = actionEl.dataset.jobId;
        if (!state.appliedJobIds.includes(jid)) {
          state.appliedJobIds.push(jid);
          recordRecruiterApplication(jid);
          showToast(t("toastApplied"));
          saveState();
          render();
        }
        break;
      }
      case "view-job":
        activeModal = { kind: "job", jobId: actionEl.dataset.jobId };
        renderModal();
        break;
      case "close-modal":
        activeModal = null;
        renderModal();
        break;
      case "close-modal-backdrop":
        if (ev.target === actionEl) {
          activeModal = null;
          renderModal();
        }
        break;
      case "toggle-mh-dir":
        state.mhDirOpen = !state.mhDirOpen;
        render();
        break;
      case "pick-mh-college": {
        const mhId = Number(actionEl.dataset.mhId);
        const college = MH_ITIS.find((c) => c.id === mhId);
        if (college) {
          const digits = String(college.phone || "").replace(/\D/g, "");
          const mobile10 = digits.length >= 10 ? digits.slice(-10) : digits;
          state.institute.mhCollegeId = college.id;
          state.institute.name = college.name;
          state.institute.phone = mobile10;
          state.institute.address = college.fullAddress || college.address || "";
          state.institute.email = college.email || "";
          state.institute.dgtCode = college.code || "";
          state.institute.profileUrl = college.profileUrl || "";
          if (college.type === "gov" || college.type === "private") {
            state.institute.type = college.type;
          }
          delete state.errors.name;
          delete state.errors.phone;
          delete state.errors.address;
          state.mhDirOpen = false;
          saveState();
          showToast("Maharashtra ITI details auto-filled!");
          render();
        }
        break;
      }
      case "clear-mh-college":
        state.institute.mhCollegeId = null;
        state.institute.profileUrl = "";
        state.mhDirOpen = true;
        saveState();
        render();
        break;
      case "go-inst-step1":
        go("inst-step1");
        break;
      case "go-inst-step2":
        go("inst-step2");
        break;
      case "toggle-inst-catalog":
        state.instCatalogOpen = !state.instCatalogOpen;
        render();
        if (state.instCatalogOpen) {
          setTimeout(() => {
            const s = document.getElementById("catalog-search-input");
            if (s) s.focus();
          }, 0);
        }
        break;
      case "close-inst-catalog":
        state.instCatalogOpen = false;
        render();
        break;
      case "set-inst-type":
        state.institute.type = actionEl.dataset.type;
        saveState();
        render();
        break;
      case "toggle-inst-trade": {
        const id = Number(actionEl.dataset.tradeId);
        const isSkill = state.institute.category === "skill_center";
        const defaultAff = isSkill ? "NSDC/SSC" : "NCVT";
        const item = getTradeById(id);
        if (state.institute.selectedTrades[id]) {
          delete state.institute.selectedTrades[id];
        } else {
          state.institute.selectedTrades[id] = {
            seats: 24,
            affiliation: defaultAff,
            duration: isSkill ? getSkillDuration(item) : (item ? item.duration : "1 Year")
          };
        }
        delete state.errors.trades;
        saveState();
        const cat = document.getElementById("inst-catalog-list");
        const sum = document.getElementById("inst-selected-summary");
        const badge = document.getElementById("inst-selected-badge");
        if (cat && sum && badge) {
          cat.innerHTML = renderCatalogListHTML();
          sum.innerHTML = renderSelectedInstTradesHTML();
          const newCount = Object.keys(state.institute.selectedTrades).length;
          badge.textContent = `${newCount} Selected`;
          const doneBtn = document.querySelector("[data-action='close-inst-catalog']");
          if (doneBtn) doneBtn.innerHTML = `${ICONS.check} Done (${newCount} Selected)`;
          updateSelectAllBtn();
        } else {
          render();
        }
        break;
      }
      case "select-all-trades": {
        const isSkill = state.institute.category === "skill_center";
        const defaultAff = isSkill ? "NSDC/SSC" : "NCVT";
        const filtered = getFilteredCatalogTrades();
        filtered.forEach((tr) => {
          if (!state.institute.selectedTrades[tr.id]) {
            state.institute.selectedTrades[tr.id] = {
              seats: 24,
              affiliation: defaultAff,
              duration: isSkill ? getSkillDuration(tr) : tr.duration
            };
          }
        });
        delete state.errors.trades;
        saveState();
        showToast(`Selected all ${filtered.length} ${isSkill ? "courses" : "trades"}!`);
        render();
        break;
      }
      case "select-popular-trades": {
        const isSkill = state.institute.category === "skill_center";
        const defaultAff = isSkill ? "NSDC/SSC" : "NCVT";
        getCatalogPool().filter((tr) => tr.popular).forEach((tr) => {
          if (!state.institute.selectedTrades[tr.id]) {
            state.institute.selectedTrades[tr.id] = {
              seats: 24,
              affiliation: defaultAff,
              duration: isSkill ? getSkillDuration(tr) : tr.duration
            };
          }
        });
        delete state.errors.trades;
        saveState();
        render();
        break;
      }
      case "clear-inst-trades":
        state.institute.selectedTrades = {};
        saveState();
        render();
        break;
      case "finish-institute":
        if (Object.keys(state.institute.selectedTrades).length === 0) {
          const isSkill = state.institute.category === "skill_center";
          state.errors.trades = isSkill
            ? "Please select at least one course offered by your skill center."
            : "Please select at least one trade offered by your institute.";
          render();
          return;
        }
        go("inst-dashboard");
        break;
      case "open-post-drive":
        activeModal = { kind: "post-drive" };
        renderModal();
        break;
    }
  });

  document.addEventListener("input", (ev) => {
    const el = ev.target;
    if (!el) return;

    // Student step 1
    if (el.id === "s-name") state.student.name = el.value;
    if (el.id === "s-email") state.student.email = el.value;
    if (el.id === "s-age") {
      state.student.age = el.value;
      delete state.errors.age;
      delete state.errors.consent;
      const slot = document.getElementById("age-feedback-slot");
      if (slot) slot.innerHTML = renderAgeFeedbackHTML();
      document.querySelectorAll("[data-action='set-age']").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.age === String(el.value));
      });
    }
    if (el.id === "s-address") state.student.address = el.value;
    if (el.id === "s-phone") {
      el.value = el.value.replace(/\D/g, "").slice(0, 10);
      state.student.phone = el.value;
    }

    // Student step 2
    if (el.id === "s-college") state.student.college = el.value;
    if (el.id === "s-year") {
      el.value = el.value.replace(/\D/g, "").slice(0, 4);
      state.student.year = el.value;
    }
    if (el.id === "s-marks") state.student.marks = el.value;
    if (el.id === "trade-search-input") {
      state.tradeSearch = el.value;
      const listEl = document.getElementById("trade-options-list");
      if (listEl) listEl.innerHTML = renderTradeOptionsList();
    }

    // Jobs search
    if (el.id === "job-search-input") {
      state.jobSearch = el.value;
      const grid = document.getElementById("jobs-grid-slot");
      if (grid) grid.innerHTML = renderJobsGridHTML();
    }

    // Institute step 1
    if (el.id === "i-name") state.institute.name = el.value;
    if (el.id === "i-year") {
      el.value = el.value.replace(/\D/g, "").slice(0, 4);
      state.institute.estYear = el.value;
    }
    if (el.id === "i-phone") {
      el.value = el.value.replace(/\D/g, "").slice(0, 10);
      state.institute.phone = el.value;
    }
    if (el.id === "i-address") state.institute.address = el.value;
    if (el.id === "i-email") state.institute.email = el.value;
    if (el.id === "i-code") state.institute.dgtCode = el.value;

    // Maharashtra directory search
    if (el.id === "mh-dir-search-input") {
      state.mhDirSearch = el.value;
      const list = document.getElementById("mh-dir-list");
      const cnt = document.getElementById("mh-dir-count");
      if (list) list.innerHTML = renderMhDirListHTML();
      if (cnt) cnt.textContent = `${getFilteredMhItis().length} Maharashtra colleges found`;
    }

    // Institute catalog search & seats
    if (el.id === "catalog-search-input") {
      state.catalogSearch = el.value;
      const cat = document.getElementById("inst-catalog-list");
      if (cat) cat.innerHTML = renderCatalogListHTML();
      updateSelectAllBtn();
    }
    if (el.dataset.instSeat) {
      const id = Number(el.dataset.instSeat);
      if (state.institute.selectedTrades[id]) {
        state.institute.selectedTrades[id].seats = Math.max(1, Number(el.value) || 1);
      }
    }

    saveState();
  });

  document.addEventListener("change", (ev) => {
    const el = ev.target;
    if (!el) return;

    if (el.id === "global-lang-select") {
      state.lang = el.value;
      saveState();
      render();
      return;
    }

    if (el.id === "photo-file-input") {
      const file = el.files && el.files[0];
      if (!file || file.size > 5 * 1024 * 1024) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.student.photoData = String(reader.result || "");
        saveState();
        render();
      };
      reader.readAsDataURL(file);
      return;
    }

    if (el.id === "resume-file-input") {
      const file = el.files && el.files[0];
      if (!file || file.size > 5 * 1024 * 1024) return;
      state.student.resumeFile = { name: file.name, size: file.size };
      saveState();
      render();
      return;
    }

    if (el.id === "job-loc-filter") {
      state.jobLocFilter = el.value;
      const grid = document.getElementById("jobs-grid-slot");
      if (grid) grid.innerHTML = renderJobsGridHTML();
      return;
    }

    if (el.id === "job-join-filter") {
      state.jobJoinFilter = el.value;
      const grid = document.getElementById("jobs-grid-slot");
      if (grid) grid.innerHTML = renderJobsGridHTML();
      return;
    }

    if (el.id === "consent-file-input") {
      const file = el.files && el.files[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        state.errors.consent = "File size must be 5 MB or smaller.";
      } else {
        state.student.consentFile = { name: file.name, size: file.size };
        delete state.errors.consent;
      }
      saveState();
      const slot = document.getElementById("age-feedback-slot");
      if (slot) slot.innerHTML = renderAgeFeedbackHTML();
      return;
    }

    if (el.id === "s-year") {
      state.student.year = el.value;
      saveState();
    }

    if (el.id === "job-type-filter") {
      state.jobTypeFilter = el.value;
      const grid = document.getElementById("jobs-grid-slot");
      if (grid) grid.innerHTML = renderJobsGridHTML();
    }

    if (el.id === "mh-dir-district-filter") {
      state.mhDirDistrict = el.value;
      const list = document.getElementById("mh-dir-list");
      const cnt = document.getElementById("mh-dir-count");
      if (list) list.innerHTML = renderMhDirListHTML();
      if (cnt) cnt.textContent = `${getFilteredMhItis().length} Maharashtra colleges found`;
    }

    if (el.id === "mh-dir-type-filter") {
      state.mhDirType = el.value;
      const list = document.getElementById("mh-dir-list");
      const cnt = document.getElementById("mh-dir-count");
      if (list) list.innerHTML = renderMhDirListHTML();
      if (cnt) cnt.textContent = `${getFilteredMhItis().length} Maharashtra colleges found`;
    }

    if (el.id === "catalog-duration-filter") {
      state.catalogDuration = el.value;
      const cat = document.getElementById("inst-catalog-list");
      if (cat) cat.innerHTML = renderCatalogListHTML();
      updateSelectAllBtn();
    }

    if (el.id === "catalog-type-filter") {
      state.catalogType = el.value;
      const cat = document.getElementById("inst-catalog-list");
      if (cat) cat.innerHTML = renderCatalogListHTML();
      updateSelectAllBtn();
    }

    if (el.dataset.instDuration) {
      const id = Number(el.dataset.instDuration);
      if (state.institute.selectedTrades[id]) {
        state.institute.selectedTrades[id].duration = el.value;
        saveState();
        const cat = document.getElementById("inst-catalog-list");
        const sum = document.getElementById("inst-selected-summary");
        if (cat) cat.innerHTML = renderCatalogListHTML();
        if (sum) sum.innerHTML = renderSelectedInstTradesHTML();
      }
    }

    if (el.dataset.instAff) {
      const id = Number(el.dataset.instAff);
      if (state.institute.selectedTrades[id]) {
        state.institute.selectedTrades[id].affiliation = el.value;
        saveState();
      }
    }
  });

  document.addEventListener("submit", (ev) => {
    const form = ev.target;
    if (!form) return;

    if (form.id === "student-step1-form") {
      ev.preventDefault();
      if (!validateStudentStep1()) {
        render();
        return;
      }
      go("student-step2");
    }

    if (form.id === "student-step2-form") {
      ev.preventDefault();
      if (!validateStudentStep2()) {
        render();
        return;
      }
      if (state.student.category === "skill") {
        state.jobTab = "matched";
        state.jobSearch = "";
        state.jobSubcatFilter = "all";
        state.jobLocFilter = "all";
        state.jobJoinFilter = "all";
        state.jobTypeFilter = "all";
        go("student-jobs");
        return;
      }
      go("student-step3");
    }

    if (form.id === "student-step3-form") {
      ev.preventDefault();
      if (!validateStudentStep3()) {
        render();
        return;
      }
      go("student-step4");
    }

    if (form.id === "student-step4-form") {
      ev.preventDefault();
      if (!validateStudentStep4()) {
        render();
        return;
      }
      state.jobTab = "matched";
      state.jobSearch = "";
      state.jobSubcatFilter = "all";
      state.jobLocFilter = "all";
      state.jobJoinFilter = "all";
      state.jobTypeFilter = "all";
      go("student-jobs");
    }

    if (form.id === "inst-step1-form") {
      ev.preventDefault();
      if (!validateInstStep1()) {
        render();
        return;
      }
      go("inst-step2");
    }

    if (form.id === "post-drive-form") {
      ev.preventDefault();
      const title = document.getElementById("d-title").value.trim();
      const company = document.getElementById("d-company").value.trim();
      const salary = document.getElementById("d-salary").value.trim();
      const location = document.getElementById("d-location").value.trim();
      const tradeId = Number(document.getElementById("d-trade").value);
      const tr = getTradeById(tradeId);
      if (!title || !company || !salary || !location || !tr) return;

      state.customJobs.unshift({
        id: "inst_" + Date.now(),
        title,
        company,
        location,
        salary,
        type: "Campus Drive",
        experience: "Fresher / ITI Student",
        statusEligible: ["passout", "pursuing"],
        posted: "Just now",
        openings: 10,
        trades: [tr.name],
        sectors: [tr.sector],
        skills: [tr.name, "Workshop safety"],
        description: `Campus placement drive hosted by ${state.institute.name || (state.institute.category === "skill_center" ? "registered skill center" : "registered ITI institute")} for ${tr.name} students.`,
        isInstituteDrive: true
      });

      activeModal = null;
      saveState();
      showToast("Campus drive published!");
      render();
    }
  });

  // ---- Android / Browser Hardware Back Button Handler ----
  function getPreviousScreen() {
    switch (state.screen) {
      case "student-jobs":
        return state.student.category === "skill" ? "student-step2" : "student-step4";
      case "student-step4":
        return "student-step3";
      case "student-step3":
        return "student-step2";
      case "student-step2":
        return "student-step1";
      case "student-step1":
        return "language";
      case "language":
        return "student-subtype";
      case "student-subtype":
        return "role";
      case "inst-dashboard":
        return "inst-step2";
      case "inst-step2":
        return "inst-step1";
      case "inst-step1":
        return "inst-subtype";
      case "inst-subtype":
        return "role";
      case "role":
      default:
        return null;
    }
  }

  function handleBackNavigation() {
    // 1. Close open modal first
    if (activeModal) {
      activeModal = null;
      renderModal();
      return true;
    }
    // 2. Close open on-screen local keyboard
    if (window.YELLOWPIN_KB && window.YELLOWPIN_KB.isOpen()) {
      window.YELLOWPIN_KB.close();
      const kbBtn = document.querySelector("[data-action='toggle-local-kb']");
      if (kbBtn) {
        kbBtn.classList.remove("active");
        kbBtn.setAttribute("aria-pressed", "false");
      }
      return true;
    }
    // 3. Close open trade / course dropdown
    if (state.tradePickerOpen || state.instCatalogOpen) {
      state.tradePickerOpen = false;
      state.instCatalogOpen = false;
      render();
      return true;
    }
    // 4. Go back to exact previous step/screen
    const prev = getPreviousScreen();
    if (prev) {
      go(prev);
      return true;
    }
    // On home ("role") screen with nothing open -> let Android exit/minimize
    return false;
  }

  window.YELLOWPIN_HANDLE_BACK = handleBackNavigation;

  // Browser back-button support (syncs history stack cleanly)
  if (window.history && window.history.pushState) {
    try {
      window.history.replaceState({ screen: state.screen }, "", "#/" + state.screen);
    } catch {
      // Ignore file:// restrictions
    }
    window.addEventListener("popstate", () => {
      const handled = handleBackNavigation();
      if (handled) {
        try {
          window.history.pushState({ screen: state.screen }, "", "#/" + state.screen);
        } catch {
          // Ignore
        }
      }
    });
  }

  // Live cross-tab sync when recruiter posts/updates jobs in recruiter.html
  window.addEventListener("storage", (ev) => {
    if (ev.key === RECRUITER_JOBS_KEY && state.screen === "student-jobs") {
      render();
    }
  });

  // Initial render
  render();
})();
