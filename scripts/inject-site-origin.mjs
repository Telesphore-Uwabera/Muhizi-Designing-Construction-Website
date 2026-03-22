/**
 * Replaces __MUHIZI_SITE_ORIGIN__ in root *.html (canonical, og:url, og:image, twitter:image).
 * Netlify sets URL; we map the default Netlify hostname to the public production domain.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const PLACEHOLDER = "__MUHIZI_SITE_ORIGIN__";
const PUBLIC_ORIGIN = "https://www.muhizidesigningconstruction.rw";

function resolveSiteOrigin() {
  const explicit = (process.env.MUHIZI_CANONICAL_ORIGIN || "").trim().replace(/\/$/, "");
  if (explicit) return explicit;
  const raw =
    process.env.URL ||
    process.env.DEPLOY_PRIME_URL ||
    process.env.DEPLOY_URL ||
    PUBLIC_ORIGIN;
  let s = String(raw).trim().replace(/\/$/, "") || PUBLIC_ORIGIN;
  try {
    const url = new URL(s.startsWith("http") ? s : `https://${s}`);
    if (url.hostname.toLowerCase() === "muhizi.netlify.app") {
      return PUBLIC_ORIGIN.replace(/\/$/, "");
    }
  } catch {
    /* keep s */
  }
  return s;
}

const siteOrigin = resolveSiteOrigin();

const htmlFiles = fs.readdirSync(root).filter((f) => f.endsWith(".html"));

let touched = 0;
for (const name of htmlFiles) {
  const fp = path.join(root, name);
  let s = fs.readFileSync(fp, "utf8");
  if (!s.includes(PLACEHOLDER)) continue;
  const next = s.split(PLACEHOLDER).join(siteOrigin);
  if (next !== s) {
    fs.writeFileSync(fp, next, "utf8");
    touched += 1;
    console.log(`[inject-site-origin] ${name} ← ${siteOrigin}`);
  }
}

if (touched === 0) {
  console.log("[inject-site-origin] No placeholders found (already injected?).");
} else {
  console.log(`[inject-site-origin] Updated ${touched} file(s).`);
}
