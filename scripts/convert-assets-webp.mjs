/**
 * Convert raster images under assets/images (and test/img if present) to WebP, then remove originals.
 * PNG with alpha → lossless WebP; JPEG → quality 82.
 * Skips conversion if .webp already exists (still tries to remove stale source).
 * Usage: npm run convert-webp
 * KEEP_ORIGINALS=1 — do not delete sources after conversion.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const dirs = [
  path.join(root, "assets", "images"),
  path.join(root, "test", "img"),
].filter((d) => fs.existsSync(d));

const keepOriginals = process.env.KEEP_ORIGINALS === "1";
const exts = new Set([".jpg", ".jpeg", ".png"]);

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.error("Install sharp first: npm install");
  process.exit(1);
}

async function unlinkWithRetry(filePath) {
  for (let i = 0; i < 8; i++) {
    try {
      await fs.promises.unlink(filePath);
      console.log("Removed", path.relative(root, filePath));
      return;
    } catch (e) {
      if (e.code === "EBUSY" || e.code === "EPERM") {
        await new Promise((r) => setTimeout(r, 500));
        continue;
      }
      console.warn("Could not remove", path.relative(root, filePath), e.message);
      return;
    }
  }
  console.warn("Still locked, leaving", path.relative(root, filePath));
}

async function convertOne(full) {
  const ext = path.extname(full).toLowerCase();
  if (!exts.has(ext)) return;
  const out = full.slice(0, -ext.length) + ".webp";
  let opts = { quality: 82, effort: 5 };
  if (ext === ".png") {
    const meta = await sharp(full).metadata();
    opts = meta.hasAlpha ? { lossless: true } : { quality: 85, effort: 5 };
  }
  if (!fs.existsSync(out)) {
    await sharp(full).webp(opts).toFile(out);
    console.log("Wrote", path.relative(root, out));
  }
  if (!keepOriginals && fs.existsSync(full)) {
    await unlinkWithRetry(full);
  }
}

async function walk(dir) {
  const names = await fs.promises.readdir(dir, { withFileTypes: true });
  for (const ent of names) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      await walk(full);
      continue;
    }
    await convertOne(full);
  }
}

for (const d of dirs) {
  await walk(d);
}
console.log(keepOriginals ? "Done (originals kept)." : "Done.");
