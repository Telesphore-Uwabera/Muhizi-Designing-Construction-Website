/**
 * Run: node scripts/build-seo-keywords.js
 * Writes js/seo-keywords-content.js (~1200+ industry phrases for meta keywords).
 */
const fs = require("fs");
const path = require("path");

const base = [
  "Muhizi Designing Construction",
  "MUHIZI Designing and Construction",
  "Muhizi construction Rwanda",
  "construction company Kigali",
  "architectural firm Rwanda",
  "civil engineering Kigali",
  "structural engineer Rwanda",
  "building permit Kigali",
  "project management construction Rwanda",
  "site supervision Kigali",
  "BOQ Rwanda",
  "building contractor East Africa",
  "commercial construction Kigali",
  "residential construction Rwanda",
  "infrastructure design Rwanda",
  "highway engineering Rwanda",
  "GIS mapping construction",
  "remote sensing Rwanda",
  "interior design Kigali",
  "landscape design Rwanda",
  "sustainable building Rwanda",
  "green construction East Africa",
  "construction materials supply Rwanda",
  "building materials delivery Kigali",
  "cement supply Rwanda",
  "aggregates delivery Kigali",
  "structural analysis software",
  "construction documentation Rwanda",
  "technical drawings Kigali",
  "Nyamirambo construction",
  "KN 2 Ave Kigali",
  "Kigali building design",
  "Rwanda civil works",
  "turnkey construction Rwanda",
  "design build Kigali",
  "construction consultancy Rwanda",
  "peer review engineering",
];

const services = [
  "architectural design",
  "building construction",
  "structural analysis",
  "project management",
  "building permits",
  "site supervision",
  "interior design",
  "GIS services",
  "highway design",
  "construction management",
  "BOQ preparation",
  "feasibility study construction",
  "renovation Kigali",
  "extension building Rwanda",
  "steel structure design",
  "concrete structure design",
  "foundation engineering",
  "seismic analysis",
  "quantity surveying",
  "contract administration",
  "health and safety site",
  "quality control construction",
  "construction scheduling",
  "cost estimation building",
  "3D architectural visualization",
  "as-built drawings",
  "shop drawings review",
  "value engineering construction",
  "drainage design",
  "road design Rwanda",
  "bridge engineering",
  "earthworks supervision",
  "material testing construction",
  "energy efficient buildings",
  "LEED oriented design Rwanda",
  "construction claims",
  "dispute resolution construction",
];

const locs = [
  "Kigali Rwanda",
  "Rwanda",
  "East Africa",
  "Kigali City",
  "Gasabo",
  "Kicukiro",
  "Nyarugenge",
  "Nyamirambo",
  "Southern Province Rwanda",
  "Northern Province Rwanda",
  "Eastern Province Rwanda",
  "Western Province Rwanda",
  "Gisenyi",
  "Huye",
  "Musanze",
  "Rubavu",
  "Rwamagana",
  "Muhanga",
  "Rusizi",
  "Kayonza",
  "Nyagatare",
];

const mods = [
  "professional",
  "licensed",
  "experienced",
  "trusted",
  "modern",
  "innovative",
  "reliable",
  "affordable quality",
  "commercial",
  "residential",
  "industrial",
  "institutional",
  "public infrastructure",
  "private development",
];

const phrases = new Set(base);

for (const s of services) {
  for (const l of locs) {
    phrases.add(`${s} ${l}`);
    phrases.add(`${l} ${s}`);
  }
}
for (const s of services) {
  for (const m of mods) {
    phrases.add(`${m} ${s} Rwanda`);
    phrases.add(`${m} ${s} Kigali`);
  }
}
for (let i = 0; i < services.length; i++) {
  for (let j = i + 1; j < Math.min(i + 8, services.length); j++) {
    phrases.add(`${services[i]} and ${services[j]} Kigali`);
  }
}

const verbs = ["hire", "best", "top", "leading", "expert", "local", "certified", "affordable"];
for (const v of verbs) {
  for (const s of services) {
    phrases.add(`${v} ${s} company Rwanda`);
    phrases.add(`${v} ${s} Kigali`);
  }
}

const years = ["2024", "2025", "2026"];
for (const y of years) {
  for (const s of services.slice(0, 15)) {
    phrases.add(`${s} Rwanda ${y}`);
  }
}

const arr = [...phrases].filter(Boolean).sort();
const TARGET = 1250;
const out = arr.slice(0, Math.max(TARGET, Math.min(arr.length, 1500))).join(",");

const dest = path.join(__dirname, "..", "js", "seo-keywords-content.js");
fs.writeFileSync(dest, `window.__MUHIZI_SEO_KEYWORDS=${JSON.stringify(out)};\n`);
console.log("Wrote", dest, "phrases:", out.split(",").length, "bytes:", fs.statSync(dest).size);
