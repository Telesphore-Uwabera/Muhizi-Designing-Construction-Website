/**
 * Point HTML/CSS/JS references from assets/images/*.{jpg,jpeg,png} to .webp
 * and map test/img/tr*.jpg → hero webps. Run after convert-assets-webp.mjs.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const skipDirs = new Set(["node_modules", "vendor", "dist", ".git", ".snapshots"]);

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skipDirs.has(ent.name)) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, out);
    else if (/\.(html|css|js|md|json)$/.test(ent.name)) out.push(full);
  }
  return out;
}

function patchContent(s) {
  s = s.replace(
    /(https:\/\/www\.muhizidesigningconstruction\.rw\/assets\/images\/)(.+?)\.(jpg|jpeg|png|JPG|JPEG|PNG)(?=["'\s>]|$)/g,
    "$1$2.webp"
  );
  s = s.replace(
    /(\.\.\/)*(assets\/images\/)(.+?)\.(jpg|jpeg|png|JPG|JPEG|PNG)(?=["'\)\s>]|$)/g,
    (_, pref, mid, base) => `${pref || ""}${mid}${base}.webp`
  );
  s = s.replace(
    /(\/)assets\/images\/(.+?)\.(jpg|jpeg|png|JPG|JPEG|PNG)(?=["'\)\s]|$)/g,
    "$1assets/images/$2.webp"
  );
  const trMap = [
    ["tr1", "hero/699c32f051784"],
    ["tr2", "hero/6983238fcb343"],
    ["tr3", "hero/694c49d0e148d"],
    ["tr4", "hero/69a84878de119"],
    ["tr5", "hero/699c33253c948"],
  ];
  for (const [tr, hero] of trMap) {
    s = s.replace(
      new RegExp(`test/img/${tr}\\.(jpg|jpeg|png)`, "gi"),
      `assets/images/${hero}.webp`
    );
  }
  return s;
}

for (const file of walk(root)) {
  const rel = path.relative(root, file);
  if (rel.startsWith(`server${path.sep}node_modules`)) continue;
  if (rel.includes(`${path.sep}admin-panel${path.sep}assets${path.sep}vendor`)) continue;
  let s;
  try {
    s = fs.readFileSync(file, "utf8");
  } catch {
    continue;
  }
  const n = patchContent(s);
  if (n !== s) {
    fs.writeFileSync(file, n, "utf8");
    console.log("patched", rel);
  }
}
