# YellowPin — ITI & Skill Center Portal + Android App

YellowPin connects **ITI Students**, **Skill Center Students**, **ITI Institutes**, and **Skill Development Centers** across India in a clean white-and-yellow mobile-first interface.

## What's Inside
- **Jobseeker & Institute App (`index.html`)** — packaged into the **Android APK**:
  - **Role Selection:** Jobseeker vs Institute (mobile single-column alignment).
  - **Jobseeker Flow:** Choose **ITI Student** (4-step form, 56 Excel Master trades, NCVT/SCVT, written passing year & marks, resume upload) or **Skill Center Student** (simple 2-step form, duration-first 3/6/9/12-month **85 Skill India courses**, completed/pursuing → apply directly).
  - **10 Indian Languages** with zero stray English words in the 8 pure regional scripts + optional on-screen **`⌨` local language keyboard** for laptops.
  - **Institute Flow (English only):** Choose **ITI Institute** (71 CTS trades, Select All, 946 Maharashtra DVET college autocomplete) or **Skill Development Center** (85 Skill India courses, 3/6/9/12 months).
  - **Automatic Translations:** Recruiter jobs posted in English render in the student's selected language; student applications typed in any regional script convert to English for recruiters.
- **Separate Recruiter Web Portal (`recruiter.html`)** — web only (NOT bundled into the Android APK):
  - Post, edit, pause, or delete jobs for ITI and/or Skill Center students.
  - View all applicants strictly in **English** with status pipeline & CSV export.

## Download & Install the Android APK (GitHub Actions)
Every push to `main` (or manual click in **Actions → Build YellowPin Android APK → Run workflow**) builds:
- **`YellowPin-Jobseeker-Institute.apk`**
  1. Open the repo's **Releases** tab (or **Actions → latest run → Artifacts**).
  2. Download **`YellowPin-Jobseeker-Institute.apk`** on your Android phone.
  3. Tap the APK to install (allow "Install from unknown sources" if prompted).

## Local Build Scripts
```bash
# Bundle Jobseeker & Institute files into www/
npm run prepare:www

# Sync into Capacitor Android project (requires Android Studio / Java 21 locally)
npm install
npm run android:init
npm run cap:sync
```
