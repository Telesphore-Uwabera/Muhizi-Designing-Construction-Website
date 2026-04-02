/**
 * Re-encode WebP files under assets/images for smaller transfer (lossy, quality ~80).
 * Optionally cap max width (default 1920) for huge hero shots.
 * Usage: npm run recompress-webp
 * DRY_RUN=1 — log only, no writes
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const imagesRoot = path.join(root, "assets", "images");
const dryRun = process.env.DRY_RUN === "1";
const maxW = Number(process.env.MAX_WIDTH || 1920) || 1920;

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.error("Install devDependencies: npm install");
  process.exit(1);
}

async function processFile(full) {
  const buf = await fs.promises.readFile(full);
  const meta = await sharp(buf).metadata();
  let pipeline = sharp(buf);
  if (meta.width && meta.width > maxW) {
    pipeline = pipeline.resize(maxW, null, { withoutEnlargement: true, fit: "inside" });
  }
  const out = await pipeline.webp({ quality: 80, effort: 5 }).toBuffer();
  if (out.length >= buf.length * 0.98) {
    console.log("Skip (no gain):", path.relative(root, full));
    return;
  }
  if (dryRun) {
    console.log("Would write", path.relative(root, full), `(${Math.round(buf.length / 1024)}KB → ~${Math.round(out.length / 1024)}KB)`);
    return;
  }
  await fs.promises.writeFile(full, out);
  console.log("Optimized", path.relative(root, full), `(${Math.round(buf.length / 1024)}KB → ${Math.round(out.length / 1024)}KB)`);
}

async function walk(dir) {
  if (!fs.existsSync(dir)) {
    console.warn("Missing folder:", dir);
    return;
  }
  const names = await fs.promises.readdir(dir, { withFileTypes: true });
  for (const ent of names) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      await walk(full);
      continue;
    }
    if (ent.name.toLowerCase().endsWith(".webp")) {
      await processFile(full).catch((e) => console.warn(full, e.message));
    }
  }
}

await walk(imagesRoot);
console.log("Done.");
