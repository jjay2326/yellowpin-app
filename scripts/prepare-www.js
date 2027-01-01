/* =====================================================================
   Copies ONLY the Jobseeker & Institute app assets into www/
   for Android APK packaging (recruiter.html / recruiter.js stay separate
   as the standalone recruiter web portal).
   ===================================================================== */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "www");

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const filesToCopy = ["index.html", "styles.css", "app.js", "manifest.json", "icon.svg"];
for (const file of filesToCopy) {
  const src = path.join(root, file);
  if (!fs.existsSync(src)) {
    throw new Error("Missing required app file: " + file);
  }
  fs.copyFileSync(src, path.join(outDir, file));
}

// Copy data/ folder recursively
const srcData = path.join(root, "data");
const outData = path.join(outDir, "data");
fs.cpSync(srcData, outData, { recursive: true });

// Verify recruiter portal is excluded from Android bundle
if (fs.existsSync(path.join(outDir, "recruiter.html")) || fs.existsSync(path.join(outDir, "recruiter.js"))) {
  throw new Error("Recruiter portal files must not be included in the Android bundle!");
}

const copiedData = fs.readdirSync(outData);
console.log("Prepared www/ for YellowPin Android App:");
console.log("  Files:", filesToCopy.join(", "));
console.log("  Data modules:", copiedData.join(", "));
