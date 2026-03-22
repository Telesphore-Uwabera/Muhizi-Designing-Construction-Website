/**
 * One-time / maintenance: convert raster images under assets/images to WebP.
 * Usage (from repo root): npm install && node scripts/convert-assets-webp.mjs
 * Requires: sharp (see devDependencies in package.json).
 * After running, search/replace HTML/CSS references from .jpg/.jpeg to .webp
 * for files that were converted, then remove originals if you no longer need them.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const imagesDir = path.join(root, "assets", "images");

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.error("Install sharp first: npm install");
  process.exit(1);
}

const exts = new Set([".jpg", ".jpeg", ".png"]);

async function walk(dir) {
  const names = await fs.promises.readdir(dir, { withFileTypes: true });
  for (const ent of names) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      await walk(full);
      continue;
    }
    const ext = path.extname(ent.name).toLowerCase();
    if (!exts.has(ext)) continue;
    const out = full.slice(0, -ext.length) + ".webp";
    if (fs.existsSync(out)) continue;
    await sharp(full).webp({ quality: 82 }).toFile(out);
    console.log("Wrote", path.relative(root, out));
  }
}

await walk(imagesDir);
console.log("Done. Update page references to .webp where needed, then delete old files if appropriate.");
