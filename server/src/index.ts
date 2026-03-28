import "dotenv/config";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import express from "express";
import session from "express-session";
import cookieParser from "cookie-parser";
import multer from "multer";
import bcrypt from "bcryptjs";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import nodemailer from "nodemailer";
import {
  connectDb,
  listGallery,
  listProjectsSummary,
  listGalleryCategories,
  getProjectById,
  addGalleryItem,
  removeGalleryItem,
  listContacts,
  addContact,
  removeContact,
  getAdmin,
  upsertAdmin,
  countContacts,
  countGallery,
} from "./store.js";

const __filename = fileURLToPath(import.meta.url);
const __serverDir = path.dirname(__filename);
const __root = path.resolve(__serverDir, "..", "..");
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024 },
});

function ensureCloudinary() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
    process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error(
      "Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env"
    );
  }
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });
}

async function ensureAdminUser() {
  const username = (process.env.ADMIN_USERNAME || process.env.ADMIN_EMAIL || "admin").trim();
  const existing = await getAdmin();
  if (existing) return;

  const plain = process.env.ADMIN_PASSWORD;
  if (!plain) {
    console.warn(
      "[muhizi] No admin in MongoDB and no ADMIN_PASSWORD — using default password 'changeme'. Change it immediately."
    );
  }
  const passwordHash = await bcrypt.hash(plain || "changeme", 10);
  await upsertAdmin({ username, passwordHash });
  console.log(`[muhizi] Created admin user "${username}" in MongoDB`);
}

declare module "express-session" {
  interface SessionData {
    admin?: boolean;
  }
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;
/** Origins allowed for browser API calls when static site is on another host (comma-separated). */
function parseCorsOrigins(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean);
}

const corsAllowList = parseCorsOrigins(process.env.CORS_ORIGIN || "");

function envTruthy(name: string): boolean {
  const v = String(process.env[name] ?? "").trim().toLowerCase();
  return v === "1" || v === "true" || v === "yes";
}

/** Optional: site slug from Netlify URL (e.g. muhizi). Allows *.netlify.app + deploy-preview URLs. */
const corsNetlifySite = (process.env.CORS_NETLIFY_SITE || "").trim().toLowerCase();

/** In production, also allow these frontends if Render env omits CORS_ORIGIN (set CORS_DISABLE_BUILTIN_DEFAULTS=1 to turn off). */
const corsBuiltinOriginsDisabled = envTruthy("CORS_DISABLE_BUILTIN_DEFAULTS");

const deployProductionLike =
  process.env.NODE_ENV === "production" ||
  String(process.env.RENDER ?? "").toLowerCase() === "true";

function builtInProductionOrigins(): readonly string[] {
  if (corsBuiltinOriginsDisabled || !deployProductionLike) return [];
  return [
    "https://www.muhizidesigningconstruction.rw",
    "https://muhizidesigningconstruction.rw",
    // Netlify host: canonical/OG use .rw via build inject; CORS still allows admin API from this origin.
    "https://muhizi.netlify.app",
  ];
}

function corsOriginAllowed(origin: string | undefined): origin is string {
  if (!origin) return false;
  if (corsAllowList.includes(origin)) return true;
  if (builtInProductionOrigins().includes(origin)) return true;
  if (deployProductionLike && !corsBuiltinOriginsDisabled) {
    if (/^https:\/\/[a-z0-9-]+--muhizi\.netlify\.app$/i.test(origin)) return true;
  }
  if (corsNetlifySite) {
    const safe = corsNetlifySite.replace(/[^a-z0-9-]/g, "");
    if (!safe) return false;
    if (origin === `https://${safe}.netlify.app`) return true;
    const preview = new RegExp(
      `^https://[a-z0-9-]+--${safe.replace(/-/g, "\\-")}\\.netlify\\.app$`,
      "i"
    );
    if (preview.test(origin)) return true;
  }
  return false;
}

/** Browse static pages locally without MongoDB; all /api/* respond with 503. */
const devStaticOnly = envTruthy("DEV_STATIC_ONLY");

app.set("trust proxy", 1);

function envStr(name: string): string {
  return String(process.env[name] ?? "").trim();
}

function envInt(name: string): number | undefined {
  const raw = envStr(name);
  if (!raw) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? Math.floor(n) : undefined;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function brevoSendEmail(args: {
  toEmail: string;
  toName?: string;
  subject: string;
  html: string;
  replyToEmail?: string;
  replyToName?: string;
}): Promise<void> {
  const apiKey = envStr("BREVO_API_KEY");
  if (!apiKey) throw new Error("Missing BREVO_API_KEY");

  const fromEmail = envStr("BREVO_FROM_EMAIL") || envStr("SMTP_FROM") || "no-reply@muhizi.local";
  const fromName = envStr("BREVO_FROM_NAME") || "Muhizi Designing & Construction";

  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { email: fromEmail, name: fromName },
      to: [{ email: args.toEmail, name: args.toName || args.toEmail }],
      replyTo: args.replyToEmail ? { email: args.replyToEmail, name: args.replyToName } : undefined,
      subject: args.subject,
      htmlContent: args.html,
    }),
  });

  if (!r.ok) {
    const text = await r.text().catch(() => "");
    throw new Error(`Brevo send failed: ${r.status} ${r.statusText}${text ? ` — ${text}` : ""}`);
  }
}

async function brevoUpsertContact(args: {
  email: string;
  attributes?: Record<string, unknown>;
  listId?: number;
}): Promise<void> {
  const apiKey = envStr("BREVO_API_KEY");
  if (!apiKey) throw new Error("Missing BREVO_API_KEY");

  const payload: Record<string, unknown> = {
    email: args.email,
    updateEnabled: true,
  };
  if (args.attributes) payload.attributes = args.attributes;
  if (typeof args.listId === "number") payload.listIds = [args.listId];

  const r = await fetch("https://api.brevo.com/v3/contacts", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify(payload),
  });

  // 201/204 typical; treat 409 as ok if Brevo returns that for existing contact (varies by API behavior).
  if (r.ok) return;
  if (r.status === 409) return;

  const text = await r.text().catch(() => "");
  throw new Error(`Brevo contact upsert failed: ${r.status} ${r.statusText}${text ? ` — ${text}` : ""}`);
}

/** Run CORS middleware whenever cross-origin browser clients are possible (env, Netlify slug, or production built-in list). */
const corsEnabled =
  corsAllowList.length > 0 ||
  Boolean(corsNetlifySite) ||
  (deployProductionLike && !corsBuiltinOriginsDisabled);

if (deployProductionLike && !corsEnabled) {
  console.warn(
    "[muhizi] CORS middleware disabled (CORS_DISABLE_BUILTIN_DEFAULTS=1 and no CORS_ORIGIN / CORS_NETLIFY_SITE)."
  );
}

if (corsEnabled) {
  app.use((req, res, next) => {
    const origin = req.get("origin");
    if (corsOriginAllowed(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
    }
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Accept, X-Requested-With"
    );
    if (req.method === "OPTIONS") return res.sendStatus(204);
    next();
  });
}

/** HTTPS on Render even when NODE_ENV is unset; SameSite=None requires Secure or browsers drop the cookie. */
const sessionCookieSecure =
  deployProductionLike || String(process.env.NODE_ENV).toLowerCase() === "production";
const sessionSameSite: "none" | "lax" =
  corsEnabled && sessionCookieSecure ? "none" : "lax";

app.use(cookieParser());
app.use(express.json());
app.use(
  session({
    name: "muhizi.sid",
    secret: process.env.SESSION_SECRET || "dev-only-change-me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: sessionCookieSecure,
      sameSite: sessionSameSite,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  })
);

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  if (!req.session.admin) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

if (devStaticOnly) {
  app.use("/api", (_req, res) => {
    res.status(503).json({
      error:
        "API unavailable in DEV_STATIC_ONLY mode. Set MONGODB_URI in server/.env and remove DEV_STATIC_ONLY to enable the API.",
    });
  });
}

/** Public API */
app.get("/api/gallery", async (_req, res, next) => {
  try {
    res.json({ items: await listGallery() });
  } catch (e) {
    next(e);
  }
});

app.get("/api/projects", async (req, res, next) => {
  try {
    const raw = Number(req.query.limit);
    const limit = Number.isFinite(raw) && raw > 0 ? Math.min(500, Math.floor(raw)) : 6;
    const category =
      typeof req.query.category === "string" ? req.query.category.trim() : "";
    const [projects, categories] = await Promise.all([
      listProjectsSummary({
        limit,
        category: category ? category : undefined,
      }),
      listGalleryCategories(),
    ]);
    res.json({ projects, categories });
  } catch (e) {
    next(e);
  }
});

app.get("/api/projects/:id", async (req, res, next) => {
  try {
    const raw = req.params.id;
    const id = typeof raw === "string" ? raw : raw[0];
    const project = await getProjectById(decodeURIComponent(id));
    if (!project) return res.status(404).json({ error: "Project not found" });
    res.json(project);
  } catch (e) {
    next(e);
  }
});

app.post("/api/contact", async (req, res, next) => {
  try {
    const { name, email, subject, message, phone } = req.body || {};
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: "name, email, subject, and message are required" });
    }
    const emailStr = String(email).trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr)) {
      return res.status(400).json({ error: "Invalid email" });
    }
    const item = await addContact({
      name: String(name).trim().slice(0, 200),
      email: emailStr.slice(0, 200),
      phone: phone ? String(phone).trim().slice(0, 80) : undefined,
      subject: String(subject).trim().slice(0, 500),
      message: String(message).trim().slice(0, 10000),
    });

    const notifyTo = envStr("BREVO_NOTIFY_EMAIL") || envStr("CONTACT_NOTIFY_EMAIL");
    const useBrevo = Boolean(envStr("BREVO_API_KEY"));

    const adminHtml = `<p><strong>New contact form submission</strong></p>
<p><strong>Name:</strong> ${escapeHtml(item.name)}</p>
<p><strong>Email:</strong> ${escapeHtml(item.email)}</p>
${item.phone ? `<p><strong>Phone:</strong> ${escapeHtml(item.phone)}</p>` : ""}
<p><strong>Subject:</strong> ${escapeHtml(item.subject)}</p>
<p><strong>Message:</strong><br/>${escapeHtml(item.message).replace(/\n/g, "<br/>")}</p>`;

    const siteUrl = envStr("PUBLIC_SITE_URL").split(",")[0].trim();
    const contactEmail = envStr("BREVO_FROM_EMAIL") || envStr("CONTACT_NOTIFY_EMAIL") || "muhizidesigningacademy@gmail.com";
    const contactPhone = envStr("PUBLIC_CONTACT_PHONE") || "+250 780 620 735";
    const contactAddress = envStr("PUBLIC_CONTACT_ADDRESS") || "Nyamirambo, KN 2 Ave, Kigali, Rwanda";
    const contactWhatsapp = envStr("PUBLIC_CONTACT_WHATSAPP_URL") || "https://wa.me/message/PG4P52HZ36YKP1";

    const userHtml = `<p>Dear ${escapeHtml(item.name)},</p>
<p>Thank you for contacting <strong>Muhizi Designing &amp; Construction</strong>. We have received your message and our team will review it shortly.</p>
<p><strong>Your message summary</strong></p>
<p><strong>Subject:</strong> ${escapeHtml(item.subject)}<br/>
<strong>Message:</strong><br/>${escapeHtml(item.message).replace(/\n/g, "<br/>")}</p>
<p>We typically respond within <strong>1 business day</strong>. If your request is urgent, you can reply to this email${siteUrl ? ` or visit our website: <a href="${escapeHtml(siteUrl)}">${escapeHtml(siteUrl)}</a>` : ""}.</p>
<hr style="border:0;border-top:1px solid rgba(0,0,0,0.12);margin:16px 0;" />
<p style="margin:0"><strong>Muhizi Designing &amp; Construction</strong></p>
<p style="margin:6px 0 0 0">
  <strong>Phone:</strong> <a href="tel:${escapeHtml(contactPhone.replace(/\s+/g, ""))}">${escapeHtml(contactPhone)}</a><br/>
  <strong>WhatsApp:</strong> <a href="${escapeHtml(contactWhatsapp)}">Chat with us</a><br/>
  <strong>Email:</strong> <a href="mailto:${escapeHtml(contactEmail)}">${escapeHtml(contactEmail)}</a><br/>
  <strong>Address:</strong> ${escapeHtml(contactAddress)}<br/>
  ${siteUrl ? `<strong>Website:</strong> <a href="${escapeHtml(siteUrl)}">${escapeHtml(siteUrl)}</a>` : ""}
</p>`;

    if (notifyTo) {
      if (useBrevo) {
        const listId = envInt("BREVO_CONTACT_LIST_ID");
        Promise.allSettled([
          brevoSendEmail({
            toEmail: notifyTo,
            subject: `New contact: ${item.subject}`,
            html: adminHtml,
            replyToEmail: item.email,
            replyToName: item.name,
          }),
          brevoSendEmail({
            toEmail: item.email,
            toName: item.name,
            subject: `We received your message: ${item.subject}`,
            html: userHtml,
          }),
          listId
            ? brevoUpsertContact({
                email: item.email,
                listId,
                attributes: {
                  FIRSTNAME: item.name,
                  SMS: item.phone || undefined,
                },
              })
            : Promise.resolve(),
        ]).then((settled) => {
          for (const s of settled) {
            if (s.status === "rejected") console.error("[muhizi] Brevo error", s.reason);
          }
        });
      } else if (process.env.SMTP_HOST) {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT) || 587,
          secure: process.env.SMTP_SECURE === "true",
          auth:
            process.env.SMTP_USER && process.env.SMTP_PASS
              ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
              : undefined,
        });
        Promise.allSettled([
          transporter.sendMail({
            from: process.env.SMTP_FROM || "no-reply@muhizi.local",
            to: notifyTo,
            replyTo: item.email,
            subject: `New contact: ${item.subject}`,
            html: adminHtml,
          }),
          transporter.sendMail({
            from: process.env.SMTP_FROM || "no-reply@muhizi.local",
            to: item.email,
            subject: `We received your message: ${item.subject}`,
            html: userHtml,
          }),
        ]).then((settled) => {
          for (const s of settled) {
            if (s.status === "rejected") console.error("[muhizi] SMTP error", s.reason);
          }
        });
      }
    }

    res.json({ ok: true, id: item.id });
  } catch (e) {
    next(e);
  }
});

/** Auth */
app.post("/api/auth/login", async (req, res, next) => {
  try {
    const { username, password } = req.body || {};
    const admin = await getAdmin();
    if (!admin) {
      return res.status(500).json({ error: "Admin not initialized" });
    }
    const loginUser = String(username || "").trim();
    const emailAlias = (process.env.ADMIN_EMAIL || "").trim();
    const usernameOk =
      loginUser === admin.username ||
      (emailAlias.length > 0 &&
        loginUser.toLowerCase() === emailAlias.toLowerCase());
    if (!loginUser || !password || !usernameOk) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const ok = await bcrypt.compare(String(password), admin.passwordHash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });
    req.session.regenerate((regenErr) => {
      if (regenErr) return next(regenErr);
      req.session.admin = true;
      res.json({ ok: true });
    });
  } catch (e) {
    next(e);
  }
});

app.post("/api/auth/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("muhizi.sid", {
      path: "/",
      httpOnly: true,
      secure: sessionCookieSecure,
      sameSite: sessionSameSite,
    });
    res.json({ ok: true });
  });
});

app.get("/api/auth/me", (req, res) => {
  res.json({ admin: Boolean(req.session.admin) });
});

/** Admin API */
app.post(
  "/api/admin/gallery",
  requireAdmin,
  (req, res, next) => {
    try {
      ensureCloudinary();
    } catch (e) {
      return res.status(500).json({ error: String(e) });
    }
    next();
  },
  upload.array("images", 40),
  async (req, res, next) => {
    try {
      const caption = String(req.body?.caption || "").trim();
      if (!caption) return res.status(400).json({ error: "caption required" });
      const files = req.files as Express.Multer.File[] | undefined;
      if (!files?.length) return res.status(400).json({ error: "At least one image file required" });

      const description = String(req.body?.description || "").trim();
      if (!description) {
        return res.status(400).json({ error: "Project description is required" });
      }
      const projectSlugRaw = String(req.body?.projectSlug || "").trim();
      if (!projectSlugRaw) {
        return res.status(400).json({ error: "Project group ID is required" });
      }
      const projectSlug = projectSlugRaw;
      const category = String(req.body?.category || "").trim();
      if (!category) {
        return res.status(400).json({ error: "Category is required" });
      }

      const folder = process.env.CLOUDINARY_FOLDER || "muhizi/gallery";
      const items: Awaited<ReturnType<typeof addGalleryItem>>[] = [];

      for (const file of files) {
        if (!file.buffer?.length) continue;
        const uploaded = await new Promise<UploadApiResponse>((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            {
              folder,
              resource_type: "image",
              eager: [{ format: "webp", quality: "auto:good" }],
              eager_async: false,
            },
            (err, result) => (err || !result ? reject(err) : resolve(result))
          );
          stream.end(file.buffer);
        });
        const webpUrl =
          uploaded.eager?.[0]?.secure_url ||
          cloudinary.url(uploaded.public_id, {
            secure: true,
            transformation: [{ format: "webp", quality: "auto:good" }],
          });
        const item = await addGalleryItem(caption, webpUrl, uploaded.public_id, {
          description,
          projectSlug,
          category,
        });
        items.push(item);
      }

      if (!items.length) {
        return res.status(400).json({ error: "No valid image files were uploaded" });
      }
      res.json({ items, count: items.length, item: items[0] });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Upload failed" });
    }
  }
);

app.delete("/api/admin/gallery/:id", requireAdmin, async (req, res, next) => {
  try {
    const id = typeof req.params.id === "string" ? req.params.id : req.params.id[0];
    const removed = await removeGalleryItem(id);
    if (!removed) return res.status(404).json({ error: "Not found" });
    if (
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    ) {
      try {
        cloudinary.config({
          cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
          api_key: process.env.CLOUDINARY_API_KEY,
          api_secret: process.env.CLOUDINARY_API_SECRET,
        });
        await cloudinary.uploader.destroy(removed.publicId);
      } catch {
        /* ignore */
      }
    }
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

app.get("/api/admin/contacts", requireAdmin, async (_req, res, next) => {
  try {
    res.json({ items: await listContacts() });
  } catch (e) {
    next(e);
  }
});

app.delete("/api/admin/contacts/:id", requireAdmin, async (req, res, next) => {
  try {
    const id = typeof req.params.id === "string" ? req.params.id : req.params.id[0];
    const removed = await removeContact(id);
    if (!removed) return res.status(404).json({ error: "Not found" });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

app.post("/api/admin/change-password", requireAdmin, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    const admin = await getAdmin();
    if (!admin) return res.status(500).json({ error: "No admin" });
    if (!currentPassword || !newPassword || String(newPassword).length < 8) {
      return res.status(400).json({ error: "currentPassword and newPassword (min 8 chars) required" });
    }
    const ok = await bcrypt.compare(String(currentPassword), admin.passwordHash);
    if (!ok) return res.status(401).json({ error: "Current password incorrect" });
    const passwordHash = await bcrypt.hash(String(newPassword), 10);
    await upsertAdmin({ ...admin, passwordHash });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

app.get("/api/admin/stats", requireAdmin, async (_req, res, next) => {
  try {
    res.json({
      requests: await countContacts(),
      gallery: await countGallery(),
    });
  } catch (e) {
    next(e);
  }
});

/** Static site + extensionless .html */
app.use((req, res, next) => {
  if (req.method !== "GET") return next();
  const p = req.path;
  if (p.includes("..")) return next();
  if (path.extname(p)) return next();
  if (p === "/" || p === "") {
    const indexFile = path.join(__root, "index.html");
    if (fs.existsSync(indexFile)) return res.sendFile(indexFile);
    return next();
  }
  const slug = p.replace(/^\//, "");
  if (!slug || slug.startsWith("api")) return next();
  const htmlPath = path.join(__root, `${slug}.html`);
  if (fs.existsSync(htmlPath)) return res.sendFile(htmlPath);
  next();
});

app.use(express.static(__root, { index: ["index.html"] }));

app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
);

async function main() {
  if (devStaticOnly) {
    console.warn(
      "[muhizi] DEV_STATIC_ONLY: skipping MongoDB. Serving static site only; all /api/* return 503."
    );
  } else {
    try {
      await connectDb();
      console.log("[muhizi] Connected to MongoDB");
    } catch (e) {
      console.error(e);
      process.exit(1);
    }
    await ensureAdminUser();
  }

  app.listen(PORT, () => {
    const site = process.env.PUBLIC_SITE_URL || "";
    console.log(`[muhizi] http://localhost:${PORT}${site ? ` (public: ${site})` : ""}`);
  });
}

main();
