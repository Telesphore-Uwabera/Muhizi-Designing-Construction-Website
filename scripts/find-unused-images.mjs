/**
 * List or delete WebP/images under assets/images that are never referenced in project text files.
 * Usage: node scripts/find-unused-images.mjs        # print only
 *        node scripts/find-unused-images.mjs --delete
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const imagesRoot = path.join(root, "assets", "images");
const doDelete = process.argv.includes("--delete");

const skipDirs = new Set([
  "node_modules",
  "vendor",
  "dist",
  ".git",
  ".snapshots",
]);

const textExts = new Set([
  ".html",
  ".css",
  ".js",
  ".json",
  ".md",
  ".xml",
  ".txt",
  ".svg",
  ".mjs",
]);

const imageExt = /\.(webp|png|jpe?g|gif|svg|ico)$/i;

function walkImages(dir, base = "") {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${ent.name}` : ent.name;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkImages(full, rel));
    else if (imageExt.test(ent.name) || ent.name === ".DS_Store")
      out.push({ full, rel: rel.replace(/\\/g, "/") });
  }
  return out;
}

function collectTextFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skipDirs.has(ent.name)) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) collectTextFiles(full, out);
    else if (textExts.has(path.extname(ent.name).toLowerCase())) out.push(full);
  }
  return out;
}

function buildHaystack() {
  const files = collectTextFiles(root);
  const parts = [];
  for (const f of files) {
    try {
      parts.push(fs.readFileSync(f, "utf8"));
    } catch {
      /* skip */
    }
  }
  return parts.join("\n");
}

function isReferenced(rel, haystack) {
  const forward = `assets/images/${rel}`;
  const abs = `https://www.muhizidesigningconstruction.rw/assets/images/${rel}`;
  const absPath = `/assets/images/${rel}`;
  const encoded = forward.replace(/ /g, "%20");
  if (haystack.includes(forward)) return true;
  if (haystack.includes(abs)) return true;
  if (haystack.includes(absPath)) return true;
  if (encoded !== forward && haystack.includes(encoded)) return true;
  return false;
}

const haystack = buildHaystack();
const images = walkImages(imagesRoot);
const unused = [];

for (const { full, rel } of images) {
  if (!isReferenced(rel, haystack)) unused.push({ full, rel });
}

if (!unused.length) {
  console.log("No unused images under assets/images.");
  process.exit(0);
}

console.log(`Unused (${unused.length}):`);
for (const u of unused) console.log(" ", u.rel);

if (doDelete) {
  for (const u of unused) {
    fs.unlinkSync(u.full);
    console.log("Deleted", u.rel);
  }
  console.log("Done.");
} else {
  console.log("\nRun with --delete to remove these files.");
}
