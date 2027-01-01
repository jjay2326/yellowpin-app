/* =====================================================================
   YellowPin Recruiter Portal (Standalone Webpage — recruiter.html)
   - Posts jobs directly into the shared YellowPin student app feed
     (localStorage key: yellowpin_recruiter_jobs_v1)
   - Views all student applications strictly in English
     (transliterated offline via data/indic-translit.js)
   - Live cross-tab sync via storage event
   ===================================================================== */
(function () {
  "use strict";

  const RECRUITER_JOBS_KEY = "yellowpin_recruiter_jobs_v1";
  const APPLICATIONS_KEY = "yellowpin_applications_v1";
  const TRADES = window.YELLOWPIN_TRADES || [];
  const SKILL_COURSES = window.YELLOWPIN_SKILL_COURSES || [];
  const BASE_JOBS = window.YELLOWPIN_JOBS || [];
  const toEnglish = window.YELLOWPIN_TO_ENGLISH || ((s) => String(s || ""));

  const SUBCATS = [
    { value: "freshers", label: "ITI / Skill Freshers" },
    { value: "experienced", label: "Experienced Candidates" },
    { value: "apprenticeship", label: "Apprenticeship" },
    { value: "trainees", label: "Trainees" },
    { value: "contract_permanent", label: "Contract & Permanent Jobs" }
  ];

  const JOIN_OPTIONS = [
    { value: "immediate", label: "Immediate Joining" },
    { value: "7d", label: "Within 7 Days" },
    { value: "15d", label: "Within 15 Days" },
    { value: "30d", label: "30 Days Notice" },
    { value: "course", label: "After Course Completion" }
  ];

  const APP_STATUSES = ["New", "Shortlisted", "Interview", "Selected", "Rejected"];

  const ICONS = {
    pin: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#18181B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3" fill="#18181B"/></svg>`,
    plus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`,
    check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
    chevronDown: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
    download: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>`,
    edit: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>`,
    trash: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>`,
    mapPin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
    briefcase: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
    phone: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    externalLink: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`
  };

  function emptyForm() {
    return {
      editId: null,
      title: "",
      company: "",
      audience: "both", // "iti" | "skill" | "both"
      selectedNames: [], // Trade / Course English names
      selectedSectors: [],
      subcategory: "freshers",
      location: "",
      salary: "",
      experience: "Fresher / 0–1 yr",
      joining: "immediate",
      openings: "5",
      skills: "",
      description: ""
    };
  }

  let ui = {
    tab: "applications", // "applications" | "post" | "jobs"
    form: emptyForm(),
    pickerOpen: false,
    pickerSearch: "",
    appSearch: "",
    appJobFilter: "all",
    appTypeFilter: "all",
    appStatusFilter: "all",
    errors: {}
  };

  function esc(val) {
    return String(val == null ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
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
    }, 2600);
  }

  function loadRecruiterJobs() {
    try {
      const raw = localStorage.getItem(RECRUITER_JOBS_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveRecruiterJobs(list) {
    try {
      localStorage.setItem(RECRUITER_JOBS_KEY, JSON.stringify(list));
    } catch {
      // Ignore quota errors
    }
  }

  function loadApplications() {
    try {
      const raw = localStorage.getItem(APPLICATIONS_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveApplications(list) {
    try {
      localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(list));
    } catch {
      // Ignore quota errors
    }
  }

  function getCatalogForAudience(audience) {
    const map = new Map();
    const add = (item, kind) => {
      const key = item.name.toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          name: item.name,
          sector: item.sector,
          duration: item.duration,
          kind
        });
      }
    };
    if (audience === "iti" || audience === "both") {
      TRADES.forEach((t) => add(t, "ITI Trade"));
    }
    if (audience === "skill" || audience === "both") {
      SKILL_COURSES.forEach((c) => add(c, "Skill Course"));
    }
    return Array.from(map.values());
  }

  // Defensively ensure every candidate field displays strictly in English
  function normalizeAppEnglish(app) {
    return {
      ...app,
      candidateName: toEnglish(app.candidateName) || "Candidate",
      address: toEnglish(app.address),
      college: toEnglish(app.college),
      instituteType: toEnglish(app.instituteType),
      tradeOrCourse: toEnglish(app.tradeOrCourse),
      duration: toEnglish(app.duration),
      courseStatus: toEnglish(app.courseStatus),
      board: toEnglish(app.board),
      passingYear: toEnglish(app.passingYear),
      marks: toEnglish(app.marks),
      experience: toEnglish(app.experience),
      expectedSalary: toEnglish(app.expectedSalary),
      noticePeriod: toEnglish(app.noticePeriod),
      phone: toEnglish(app.phone).replace(/\D/g, ""),
      email: toEnglish(app.email),
      jobTitle: toEnglish(app.jobTitle),
      jobCompany: toEnglish(app.jobCompany),
      jobLocation: toEnglish(app.jobLocation),
      studentType: toEnglish(app.studentType) || "Student",
      resumeFileName: toEnglish(app.resumeFileName),
      preferredLocations: (app.preferredLocations || []).map((x) => toEnglish(x)),
      skills: (app.skills || []).map((x) => toEnglish(x))
    };
  }

  function formatDate(iso) {
    if (!iso) return "";
    try {
      const d = new Date(iso);
      return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    } catch {
      return "";
    }
  }

  function renderTopbar() {
    return `
      <header class="topbar">
        <div class="topbar-inner">
          <div class="brand" style="cursor:default;">
            <span class="brand-mark">${ICONS.pin}</span>
            <span class="brand-text">
              <span class="brand-name">Yellow<span>Pin</span> Recruiter</span>
              <span class="brand-sub">Employer Hiring Portal • English Only</span>
            </span>
          </div>
          <div class="topbar-actions">
            <a class="btn-ghost-sm" href="index.html" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">
              ${ICONS.externalLink} Open Student App
            </a>
            <button type="button" class="btn-dark btn-sm" data-action="go-tab" data-tab="post">
              ${ICONS.plus} Post Job
            </button>
          </div>
        </div>
      </header>
    `;
  }

  function renderPickerListHTML() {
    const q = ui.pickerSearch.trim().toLowerCase();
    const pool = getCatalogForAudience(ui.form.audience);
    const filtered = pool.filter((item) => {
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.sector.toLowerCase().includes(q) ||
        item.duration.toLowerCase().includes(q)
      );
    });

    if (filtered.length === 0) {
      return `<div class="field-hint" style="grid-column:1/-1; text-align:center; padding:18px;">No matching trades or courses found.</div>`;
    }

    return filtered
      .map((item) => {
        const active = ui.form.selectedNames.includes(item.name);
        return `
          <button
            type="button"
            class="catalog-item ${active ? "selected" : ""}"
            data-action="toggle-req-item"
            data-name="${esc(item.name)}"
            data-sector="${esc(item.sector)}"
          >
            <span class="catalog-checkbox">${active ? ICONS.check : ""}</span>
            <div class="catalog-item-body">
              <div class="catalog-item-name">${esc(item.name)}</div>
              <div class="catalog-item-tags">
                <span class="badge badge-yellow">${esc(item.duration)}</span>
                <span class="badge badge-neutral">${esc(item.sector)}</span>
                <span class="badge badge-soft-yellow">${esc(item.kind)}</span>
              </div>
            </div>
          </button>
        `;
      })
      .join("");
  }

  function renderPostJobTab() {
    const f = ui.form;
    const e = ui.errors;
    const pool = getCatalogForAudience(f.audience);
    const audLabel =
      f.audience === "iti"
        ? "Eligible ITI Trades"
        : f.audience === "skill"
        ? "Eligible Skill Courses"
        : "Eligible Trades / Courses";

    return `
      <div class="card">
        <div class="flex-between" style="margin-bottom:6px;">
          <div>
            <h1 class="page-title" style="font-size:1.45rem;">${f.editId ? "Edit Posted Job" : "Post a New Job"}</h1>
            <p class="page-subtitle">Jobs published here appear immediately in the YellowPin Student App feed.</p>
          </div>
          ${f.editId ? `<button type="button" class="btn-secondary btn-sm" data-action="cancel-edit">Cancel Edit</button>` : ""}
        </div>

        <form id="rec-post-job-form" class="form-stack" novalidate>
          <div class="form-row-2">
            <div class="field">
              <label class="field-label" for="r-title">Job Role Title <span class="req-star">*</span></label>
              <input id="r-title" class="input ${e.title ? "has-error" : ""}" type="text" value="${esc(f.title)}" placeholder="e.g. Junior Electrician / Solar Installer" />
              ${e.title ? `<div class="field-error">${esc(e.title)}</div>` : ""}
            </div>
            <div class="field">
              <label class="field-label" for="r-company">Company / Employer Name <span class="req-star">*</span></label>
              <input id="r-company" class="input ${e.company ? "has-error" : ""}" type="text" value="${esc(f.company)}" placeholder="e.g. Tata Power Solar" />
              ${e.company ? `<div class="field-error">${esc(e.company)}</div>` : ""}
            </div>
          </div>

          <div class="field">
            <span class="field-label">Target Audience <span class="req-star">*</span></span>
            <div class="rec-audience-grid">
              <button type="button" class="tap-btn ${f.audience === "iti" ? "active" : ""}" data-action="set-audience" data-val="iti">ITI Students</button>
              <button type="button" class="tap-btn ${f.audience === "skill" ? "active" : ""}" data-action="set-audience" data-val="skill">Skill Center Students</button>
              <button type="button" class="tap-btn ${f.audience === "both" ? "active" : ""}" data-action="set-audience" data-val="both">Both (ITI + Skill)</button>
            </div>
          </div>

          <div class="field">
            <div class="flex-between">
              <span class="field-label">${audLabel} (${pool.length} available) <span class="req-star">*</span></span>
              <span class="badge badge-yellow">${f.selectedNames.length} Selected</span>
            </div>

            <div class="inst-catalog-picker" id="rec-picker-wrap">
              <button
                type="button"
                class="inst-catalog-trigger ${ui.pickerOpen ? "open" : ""} ${e.trades ? "has-error" : ""}"
                data-action="toggle-rec-picker"
              >
                <span style="font-weight:${f.selectedNames.length ? "700" : "500"}; color:${f.selectedNames.length ? "var(--yp-ink)" : "var(--yp-muted)"};">
                  ${f.selectedNames.length ? `${f.selectedNames.length} selected` : `Select ${audLabel.toLowerCase()}...`}
                </span>
                <span class="inst-catalog-arrow">${ICONS.chevronDown}</span>
              </button>

              ${
                ui.pickerOpen
                  ? `
                <div class="inst-catalog-panel">
                  <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                    <input
                      id="rec-picker-search"
                      class="input"
                      style="flex:1; min-width:200px; padding:9px 12px;"
                      type="text"
                      value="${esc(ui.pickerSearch)}"
                      placeholder="Search trade, course, sector, or duration..."
                    />
                    <button type="button" class="quick-chip select-all-chip" data-action="rec-select-all">Select All Visible</button>
                    <button type="button" class="quick-chip" data-action="rec-clear-items">Clear</button>
                  </div>
                  <div class="catalog-list" id="rec-picker-list">${renderPickerListHTML()}</div>
                  <div class="inst-catalog-done-row">
                    <button type="button" class="btn-primary btn-sm" data-action="close-rec-picker">${ICONS.check} Done (${f.selectedNames.length} Selected)</button>
                  </div>
                </div>
              `
                  : ""
              }
            </div>

            ${
              f.selectedNames.length
                ? `
              <div class="rec-selected-tags">
                ${f.selectedNames
                  .slice(0, 14)
                  .map(
                    (nm) => `<span class="rec-tag-pill">${esc(nm)} <button type="button" class="rec-tag-remove" data-action="remove-req-item" data-name="${esc(nm)}" aria-label="Remove">×</button></span>`
                  )
                  .join("")}
                ${f.selectedNames.length > 14 ? `<span class="badge badge-neutral">+${f.selectedNames.length - 14} more</span>` : ""}
              </div>
            `
                : ""
            }
            ${e.trades ? `<div class="field-error">${esc(e.trades)}</div>` : ""}
          </div>

          <div class="form-row-2">
            <div class="field">
              <label class="field-label" for="r-location">Job Location <span class="req-star">*</span></label>
              <input id="r-location" class="input ${e.location ? "has-error" : ""}" type="text" value="${esc(f.location)}" placeholder="e.g. Pune, Maharashtra" />
              ${e.location ? `<div class="field-error">${esc(e.location)}</div>` : ""}
            </div>
            <div class="field">
              <label class="field-label" for="r-salary">Monthly Salary / Stipend <span class="req-star">*</span></label>
              <input id="r-salary" class="input ${e.salary ? "has-error" : ""}" type="text" value="${esc(f.salary)}" placeholder="e.g. Rs. 18,000 - 24,000 / mo" />
              ${e.salary ? `<div class="field-error">${esc(e.salary)}</div>` : ""}
            </div>
          </div>

          <div class="form-row-2">
            <div class="field">
              <label class="field-label" for="r-subcat">Job Category</label>
              <select id="r-subcat" class="select">
                ${SUBCATS.map((sc) => `<option value="${sc.value}" ${f.subcategory === sc.value ? "selected" : ""}>${esc(sc.label)}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label class="field-label" for="r-joining">Joining / Notice Requirement</label>
              <select id="r-joining" class="select">
                ${JOIN_OPTIONS.map((jo) => `<option value="${jo.value}" ${f.joining === jo.value ? "selected" : ""}>${esc(jo.label)}</option>`).join("")}
              </select>
            </div>
          </div>

          <div class="form-row-2">
            <div class="field">
              <label class="field-label" for="r-exp">Experience Required</label>
              <input id="r-exp" class="input" type="text" value="${esc(f.experience)}" placeholder="e.g. Fresher / 0-1 yr" />
            </div>
            <div class="field">
              <label class="field-label" for="r-openings">Number of Openings</label>
              <input id="r-openings" class="input" type="number" min="1" max="500" value="${esc(f.openings)}" />
            </div>
          </div>

          <div class="field">
            <label class="field-label" for="r-skills">Required Skills <span class="opt-tag">Comma-separated, optional</span></label>
            <input id="r-skills" class="input" type="text" value="${esc(f.skills)}" placeholder="e.g. Wiring, Safety, Multimeter" />
          </div>

          <div class="field">
            <label class="field-label" for="r-desc">Job Description <span class="opt-tag">Optional</span></label>
            <textarea id="r-desc" class="textarea" placeholder="Describe daily duties, shift timings, benefits, and interview process...">${esc(f.description)}</textarea>
          </div>

          <div class="form-actions">
            <button type="button" class="btn-secondary" data-action="reset-form">Reset Form</button>
            <button type="submit" class="btn-primary">${ICONS.plus} ${f.editId ? "Update Job" : "Publish Job to YellowPin App"}</button>
          </div>
        </form>
      </div>
    `;
  }

  function renderApplicationsTab(apps, recJobs) {
    const normalized = apps.map(normalizeAppEnglish);
    const allJobTitles = new Map();
    [...recJobs, ...BASE_JOBS].forEach((j) => {
      if (j && j.id) allJobTitles.set(j.id, toEnglish(j.title) + " — " + toEnglish(j.company));
    });
    normalized.forEach((a) => {
      if (a.jobId && !allJobTitles.has(a.jobId)) {
        allJobTitles.set(a.jobId, a.jobTitle + (a.jobCompany ? " — " + a.jobCompany : ""));
      }
    });

    const q = ui.appSearch.trim().toLowerCase();
    const filtered = normalized.filter((a) => {
      if (ui.appJobFilter !== "all" && a.jobId !== ui.appJobFilter) return false;
      if (ui.appTypeFilter !== "all" && a.studentType !== ui.appTypeFilter) return false;
      if (ui.appStatusFilter !== "all" && (a.status || "New") !== ui.appStatusFilter) return false;
      if (
        q &&
        !a.candidateName.toLowerCase().includes(q) &&
        !a.tradeOrCourse.toLowerCase().includes(q) &&
        !a.college.toLowerCase().includes(q) &&
        !a.phone.toLowerCase().includes(q) &&
        !a.address.toLowerCase().includes(q) &&
        !a.jobTitle.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return `
      <div class="card">
        <div class="flex-between" style="margin-bottom:14px;">
          <div>
            <h1 class="page-title" style="font-size:1.4rem;">Applications Received (${filtered.length})</h1>
            <p class="page-subtitle">All candidate names, addresses, and details are automatically converted to English for recruiters.</p>
          </div>
          ${
            filtered.length
              ? `<button type="button" class="btn-secondary btn-sm" data-action="export-csv">${ICONS.download} Export CSV (English)</button>`
              : ""
          }
        </div>

        <div class="search-filter-row cols-3" style="margin-bottom:16px; grid-template-columns: 1fr 180px 160px 140px;">
          <input id="rec-app-search" class="input" type="text" value="${esc(ui.appSearch)}" placeholder="Search name, phone, course, college..." />
          <select id="rec-app-job" class="select">
            <option value="all" ${ui.appJobFilter === "all" ? "selected" : ""}>All Jobs</option>
            ${Array.from(allJobTitles.entries())
              .map(([jid, label]) => `<option value="${esc(jid)}" ${ui.appJobFilter === jid ? "selected" : ""}>${esc(label)}</option>`)
              .join("")}
          </select>
          <select id="rec-app-type" class="select">
            <option value="all" ${ui.appTypeFilter === "all" ? "selected" : ""}>All Students</option>
            <option value="ITI Student" ${ui.appTypeFilter === "ITI Student" ? "selected" : ""}>ITI Student</option>
            <option value="Skill Center Student" ${ui.appTypeFilter === "Skill Center Student" ? "selected" : ""}>Skill Center Student</option>
          </select>
          <select id="rec-app-status" class="select">
            <option value="all" ${ui.appStatusFilter === "all" ? "selected" : ""}>All Status</option>
            ${APP_STATUSES.map((st) => `<option value="${st}" ${ui.appStatusFilter === st ? "selected" : ""}>${st}</option>`).join("")}
          </select>
        </div>

        ${
          filtered.length === 0
            ? `
          <div class="empty-state">
            <p style="font-weight:700; margin:0 0 6px;">No applications yet.</p>
            <p class="field-hint" style="margin:0 0 12px;">When a student applies for a job on YellowPin (in Hindi, Marathi, or any regional language), their profile will appear here in English.</p>
            <button type="button" class="btn-primary btn-sm" data-action="go-tab" data-tab="post">${ICONS.plus} Post a New Job</button>
          </div>
        `
            : `
          <div class="form-stack" style="margin-top:0; gap:12px;">
            ${filtered
              .map((a) => {
                const st = a.status || "New";
                const stCls = "status-" + st.toLowerCase();
                return `
                  <article class="rec-app-card">
                    <div class="rec-app-head">
                      <div>
                        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                          <h3 class="rec-app-name">${esc(a.candidateName)}</h3>
                          <span class="badge ${a.studentType === "Skill Center Student" ? "badge-soft-yellow" : "badge-yellow"}">${esc(a.studentType)}</span>
                          ${a.courseStatus ? `<span class="badge badge-neutral">${esc(a.courseStatus)}</span>` : ""}
                        </div>
                        <div class="field-hint" style="margin-top:3px;">
                          Applied for <strong>${esc(a.jobTitle)}</strong>${a.jobCompany ? " • " + esc(a.jobCompany) : ""}${a.appliedAt ? " • " + esc(formatDate(a.appliedAt)) : ""}
                        </div>
                      </div>
                      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                        <select class="rec-status-select ${stCls}" data-app-status-id="${esc(a.id)}" aria-label="Status for ${esc(a.candidateName)}">
                          ${APP_STATUSES.map((opt) => `<option value="${opt}" ${st === opt ? "selected" : ""}>${opt}</option>`).join("")}
                        </select>
                      </div>
                    </div>

                    <div class="rec-app-grid">
                      <div>
                        <span class="rec-app-label">Trade / Course</span>
                        <div class="rec-app-val">${esc(a.tradeOrCourse)}${a.duration ? " (" + esc(a.duration) + ")" : ""}</div>
                      </div>
                      <div>
                        <span class="rec-app-label">College / Skill Center</span>
                        <div class="rec-app-val">${esc(a.college || "—")}</div>
                      </div>
                      <div>
                        <span class="rec-app-label">Mobile &amp; Email</span>
                        <div class="rec-app-val">+91 ${esc(a.phone || "—")}${a.email ? "<br/><span class='field-hint'>" + esc(a.email) + "</span>" : ""}</div>
                      </div>
                      <div>
                        <span class="rec-app-label">Address</span>
                        <div class="rec-app-val">${esc(a.address || "—")}${a.age ? " • Age " + esc(a.age) : ""}</div>
                      </div>
                      <div>
                        <span class="rec-app-label">Academic Details</span>
                        <div class="rec-app-val">${esc(a.board || "—")}${a.passingYear ? " • " + esc(a.passingYear) : ""}${a.marks ? " • " + esc(a.marks) : ""}</div>
                      </div>
                      <div>
                        <span class="rec-app-label">Availability &amp; Salary</span>
                        <div class="rec-app-val">${esc(a.noticePeriod || a.experience || "—")}${a.expectedSalary ? " • Exp: " + esc(a.expectedSalary) : ""}</div>
                      </div>
                    </div>

                    ${
                      (a.skills || []).length || a.resumeFileName
                        ? `
                      <div class="flex-between">
                        <div class="banner-pills" style="margin-top:0;">
                          ${(a.skills || []).map((sk) => `<span class="badge badge-neutral">${esc(sk)}</span>`).join("")}
                        </div>
                        ${a.resumeFileName ? `<span class="badge badge-green">Resume: ${esc(a.resumeFileName)}</span>` : ""}
                      </div>
                    `
                        : ""
                    }
                  </article>
                `;
              })
              .join("")}
          </div>
        `
        }
      </div>
    `;
  }

  function renderManageJobsTab(recJobs, apps) {
    return `
      <div class="card">
        <div class="flex-between" style="margin-bottom:14px;">
          <div>
            <h1 class="page-title" style="font-size:1.4rem;">Manage Posted Jobs (${recJobs.length})</h1>
            <p class="page-subtitle">Active jobs are live immediately in the YellowPin Student App.</p>
          </div>
          <button type="button" class="btn-primary btn-sm" data-action="go-tab" data-tab="post">${ICONS.plus} Post New Job</button>
        </div>

        ${
          recJobs.length === 0
            ? `
          <div class="empty-state">
            <p style="font-weight:700; margin:0 0 8px;">No recruiter jobs posted yet.</p>
            <button type="button" class="btn-primary btn-sm" data-action="go-tab" data-tab="post">${ICONS.plus} Post Your First Job</button>
          </div>
        `
            : `
          <div class="jobs-grid">
            ${recJobs
              .map((j) => {
                const count = apps.filter((a) => a.jobId === j.id).length;
                const paused = j.status === "paused";
                return `
                  <article class="rec-job-card ${paused ? "paused" : ""}">
                    <div class="flex-between">
                      <span class="badge ${paused ? "badge-neutral" : "badge-green"}">${paused ? "Paused" : "Live on App"}</span>
                      <span class="badge badge-yellow">${count} ${count === 1 ? "Applicant" : "Applicants"}</span>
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
                    <div class="banner-pills" style="margin-top:0;">
                      ${(j.trades || []).slice(0, 4).map((tn) => `<span class="badge badge-neutral">${esc(tn)}</span>`).join("")}
                      ${(j.trades || []).length > 4 ? `<span class="badge badge-neutral">+${j.trades.length - 4} more</span>` : ""}
                    </div>
                    <div class="job-footer" style="margin-top:4px;">
                      <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        <button type="button" class="btn-secondary btn-sm" data-action="edit-job" data-job-id="${esc(j.id)}">${ICONS.edit} Edit</button>
                        <button type="button" class="btn-secondary btn-sm" data-action="toggle-pause-job" data-job-id="${esc(j.id)}">${paused ? "Resume" : "Pause"}</button>
                        <button type="button" class="btn-ghost-sm" style="color:var(--yp-danger);" data-action="delete-job" data-job-id="${esc(j.id)}">${ICONS.trash} Delete</button>
                      </div>
                    </div>
                  </article>
                `;
              })
              .join("")}
          </div>
        `
        }
      </div>
    `;
  }

  function render() {
    const root = document.getElementById("recruiter-app");
    if (!root) return;

    const recJobs = loadRecruiterJobs();
    const apps = loadApplications();
    const shortlisted = apps.filter((a) => ["Shortlisted", "Interview", "Selected"].includes(a.status)).length;
    const totalOpenings = recJobs
      .filter((j) => j.status !== "paused")
      .reduce((sum, j) => sum + (Number(j.openings) || 0), 0);

    let tabBody = "";
    if (ui.tab === "post") tabBody = renderPostJobTab();
    else if (ui.tab === "jobs") tabBody = renderManageJobsTab(recJobs, apps);
    else tabBody = renderApplicationsTab(apps, recJobs);

    root.innerHTML = `
      ${renderTopbar()}
      <main class="main-container">
        <div class="rec-kpi-grid">
          <div class="stat-card">
            <div class="stat-label">Posted Jobs</div>
            <div class="stat-value">${recJobs.length}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Total Applications</div>
            <div class="stat-value">${apps.length}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Shortlisted</div>
            <div class="stat-value">${shortlisted}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Open Positions</div>
            <div class="stat-value">${totalOpenings}</div>
          </div>
        </div>

        <div class="rec-tabs-bar">
          <button type="button" class="tab-btn ${ui.tab === "applications" ? "active" : ""}" data-action="go-tab" data-tab="applications">
            Applications <span class="tab-count">${apps.length}</span>
          </button>
          <button type="button" class="tab-btn ${ui.tab === "post" ? "active" : ""}" data-action="go-tab" data-tab="post">
            ${ICONS.plus} Post New Job
          </button>
          <button type="button" class="tab-btn ${ui.tab === "jobs" ? "active" : ""}" data-action="go-tab" data-tab="jobs">
            Manage Jobs <span class="tab-count">${recJobs.length}</span>
          </button>
        </div>

        ${tabBody}
      </main>
    `;
  }

  function exportApplicationsCSV() {
    const apps = loadApplications().map(normalizeAppEnglish);
    const headers = [
      "Candidate Name", "Student Type", "Phone", "Email", "Age", "Address",
      "Trade / Course", "Duration", "Course Status", "College / Skill Center",
      "Board", "Passing Year", "Marks", "Job Title", "Company", "Status",
      "Resume File", "Applied Date"
    ];
    const csvEsc = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const rows = apps.map((a) => [
      a.candidateName, a.studentType, a.phone ? "+91 " + a.phone : "", a.email,
      a.age, a.address, a.tradeOrCourse, a.duration, a.courseStatus, a.college,
      a.board, a.passingYear, a.marks, a.jobTitle, a.jobCompany, a.status || "New",
      a.resumeFileName, formatDate(a.appliedAt)
    ].map(csvEsc).join(","));
    const csv = [headers.map(csvEsc).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "YellowPin_Applicants_English.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Exported English CSV!");
  }

  // ---- Events ----
  document.addEventListener("click", (ev) => {
    if (ui.pickerOpen && !ev.target.closest("#rec-picker-wrap")) {
      ui.pickerOpen = false;
      render();
      return;
    }

    const el = ev.target.closest("[data-action]");
    if (!el) return;
    const action = el.dataset.action;

    if (action === "go-tab") {
      ui.tab = el.dataset.tab;
      ui.pickerOpen = false;
      render();
    } else if (action === "set-audience") {
      ui.form.audience = el.dataset.val;
      const valid = new Set(getCatalogForAudience(ui.form.audience).map((i) => i.name));
      ui.form.selectedNames = ui.form.selectedNames.filter((n) => valid.has(n));
      ui.pickerSearch = "";
      render();
    } else if (action === "toggle-rec-picker") {
      ui.pickerOpen = !ui.pickerOpen;
      render();
    } else if (action === "close-rec-picker") {
      ui.pickerOpen = false;
      render();
    } else if (action === "toggle-req-item") {
      const name = el.dataset.name;
      const sec = el.dataset.sector;
      const idx = ui.form.selectedNames.indexOf(name);
      if (idx >= 0) {
        ui.form.selectedNames.splice(idx, 1);
      } else {
        ui.form.selectedNames.push(name);
        if (sec && !ui.form.selectedSectors.includes(sec)) ui.form.selectedSectors.push(sec);
      }
      delete ui.errors.trades;
      render();
    } else if (action === "remove-req-item") {
      const name = el.dataset.name;
      ui.form.selectedNames = ui.form.selectedNames.filter((n) => n !== name);
      render();
    } else if (action === "rec-select-all") {
      const q = ui.pickerSearch.trim().toLowerCase();
      getCatalogForAudience(ui.form.audience)
        .filter((i) => !q || i.name.toLowerCase().includes(q) || i.sector.toLowerCase().includes(q) || i.duration.toLowerCase().includes(q))
        .forEach((i) => {
          if (!ui.form.selectedNames.includes(i.name)) ui.form.selectedNames.push(i.name);
          if (!ui.form.selectedSectors.includes(i.sector)) ui.form.selectedSectors.push(i.sector);
        });
      delete ui.errors.trades;
      render();
    } else if (action === "rec-clear-items") {
      ui.form.selectedNames = [];
      ui.form.selectedSectors = [];
      render();
    } else if (action === "reset-form" || action === "cancel-edit") {
      ui.form = emptyForm();
      ui.errors = {};
      ui.pickerOpen = false;
      render();
    } else if (action === "edit-job") {
      const job = loadRecruiterJobs().find((j) => j.id === el.dataset.jobId);
      if (!job) return;
      ui.form = {
        editId: job.id,
        title: job.title || "",
        company: job.company || "",
        audience: job.audience || "both",
        selectedNames: [...(job.trades || [])],
        selectedSectors: [...(job.sectors || [])],
        subcategory: job.subcategory || "freshers",
        location: job.location || "",
        salary: job.salary || "",
        experience: job.experience || "Fresher / 0–1 yr",
        joining: job.joining || "immediate",
        openings: String(job.openings || 5),
        skills: (job.skills || []).join(", "),
        description: job.description || ""
      };
      ui.tab = "post";
      ui.errors = {};
      render();
    } else if (action === "toggle-pause-job") {
      const list = loadRecruiterJobs();
      const job = list.find((j) => j.id === el.dataset.jobId);
      if (job) {
        job.status = job.status === "paused" ? "active" : "paused";
        saveRecruiterJobs(list);
        showToast(job.status === "paused" ? "Job paused on app." : "Job resumed on app!");
        render();
      }
    } else if (action === "delete-job") {
      const list = loadRecruiterJobs().filter((j) => j.id !== el.dataset.jobId);
      saveRecruiterJobs(list);
      showToast("Job deleted.");
      render();
    } else if (action === "export-csv") {
      exportApplicationsCSV();
    }
  });

  document.addEventListener("input", (ev) => {
    const el = ev.target;
    if (!el) return;
    if (el.id === "r-title") ui.form.title = el.value;
    if (el.id === "r-company") ui.form.company = el.value;
    if (el.id === "r-location") ui.form.location = el.value;
    if (el.id === "r-salary") ui.form.salary = el.value;
    if (el.id === "r-exp") ui.form.experience = el.value;
    if (el.id === "r-openings") ui.form.openings = el.value;
    if (el.id === "r-skills") ui.form.skills = el.value;
    if (el.id === "r-desc") ui.form.description = el.value;
    if (el.id === "rec-picker-search") {
      ui.pickerSearch = el.value;
      const listEl = document.getElementById("rec-picker-list");
      if (listEl) listEl.innerHTML = renderPickerListHTML();
    }
    if (el.id === "rec-app-search") {
      ui.appSearch = el.value;
      render();
      const s = document.getElementById("rec-app-search");
      if (s) {
        s.focus();
        if (s.setSelectionRange) s.setSelectionRange(s.value.length, s.value.length);
      }
    }
  });

  document.addEventListener("change", (ev) => {
    const el = ev.target;
    if (!el) return;
    if (el.id === "r-subcat") ui.form.subcategory = el.value;
    if (el.id === "r-joining") ui.form.joining = el.value;
    if (el.id === "rec-app-job") { ui.appJobFilter = el.value; render(); }
    if (el.id === "rec-app-type") { ui.appTypeFilter = el.value; render(); }
    if (el.id === "rec-app-status") { ui.appStatusFilter = el.value; render(); }
    if (el.dataset.appStatusId) {
      const list = loadApplications();
      const app = list.find((a) => a.id === el.dataset.appStatusId);
      if (app) {
        app.status = el.value;
        saveApplications(list);
        showToast("Applicant status updated to " + el.value);
        render();
      }
    }
  });

  document.addEventListener("submit", (ev) => {
    if (ev.target && ev.target.id === "rec-post-job-form") {
      ev.preventDefault();
      const f = ui.form;
      const errors = {};
      if (!f.title.trim()) errors.title = "Enter a job title.";
      if (!f.company.trim()) errors.company = "Enter a company name.";
      if (!f.selectedNames.length) errors.trades = "Select at least one trade or course.";
      if (!f.location.trim()) errors.location = "Enter a job location.";
      if (!f.salary.trim()) errors.salary = "Enter salary or stipend.";
      ui.errors = errors;
      if (Object.keys(errors).length > 0) {
        render();
        return;
      }

      const pool = getCatalogForAudience(f.audience);
      const sectorSet = new Set();
      f.selectedNames.forEach((nm) => {
        const found = pool.find((i) => i.name === nm);
        if (found && found.sector) sectorSet.add(found.sector);
      });

      const jobObj = {
        id: f.editId || "rec_" + Date.now(),
        title: toEnglish(f.title.trim()),
        company: toEnglish(f.company.trim()),
        audience: f.audience,
        location: toEnglish(f.location.trim()),
        salary: f.salary.trim(),
        type: f.subcategory === "apprenticeship" ? "Apprenticeship" : f.subcategory === "contract_permanent" ? "Full-time" : "Full-time",
        subcategory: f.subcategory,
        joining: f.joining,
        experience: f.experience.trim() || "Fresher",
        openings: Math.max(1, Number(f.openings) || 1),
        posted: "Just now",
        trades: [...f.selectedNames],
        sectors: Array.from(sectorSet),
        skills: f.skills.split(",").map((s) => s.trim()).filter(Boolean),
        description: f.description.trim() || `${f.company.trim()} is hiring ${f.title.trim()} candidates in ${f.location.trim()}.`,
        status: "active",
        isRecruiterPosted: true,
        createdAt: new Date().toISOString()
      };

      const list = loadRecruiterJobs();
      if (f.editId) {
        const idx = list.findIndex((j) => j.id === f.editId);
        if (idx >= 0) list[idx] = jobObj;
        else list.unshift(jobObj);
        showToast("Job updated on YellowPin App!");
      } else {
        list.unshift(jobObj);
        showToast("Job published live on YellowPin App!");
      }

      saveRecruiterJobs(list);
      ui.form = emptyForm();
      ui.errors = {};
      ui.pickerOpen = false;
      ui.tab = "jobs";
      render();
    }
  });

  // Live cross-tab sync when students apply from index.html
  window.addEventListener("storage", (ev) => {
    if (ev.key === APPLICATIONS_KEY || ev.key === RECRUITER_JOBS_KEY) {
      render();
    }
  });

  render();
})();
