import mongoose from "mongoose";
import { GalleryModel, ContactModel, AdminModel } from "./models.js";
import { webpDeliveryUrl } from "./cloudinary-delivery.js";

export type GalleryItem = {
  id: string;
  caption: string;
  description: string;
  projectSlug: string | null;
  category: string;
  url: string;
  publicId: string;
  uploadedAt: string;
};

export type ProjectSummary = {
  id: string;
  title: string;
  previewUrls: string[];
  projectSlug: string | null;
  category: string;
};

export type ProjectDetail = {
  id: string;
  title: string;
  description: string;
  images: { id: string; url: string; caption: string }[];
};

export type ContactItem = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  submittedAt: string;
};

export type AdminRecord = {
  username: string;
  passwordHash: string;
};

export async function connectDb(): Promise<void> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error(
      "Set MONGODB_URI in server/.env (MongoDB Atlas URI). For local static preview without DB, use DEV_STATIC_ONLY=1."
    );
  }
  await mongoose.connect(uri);
}

type GalleryDocLean = {
  _id: mongoose.Types.ObjectId;
  caption: string;
  description?: string;
  projectSlug?: string | null;
  category?: string;
  url: string;
  publicId: string;
  uploadedAt: Date;
};

type ContactDocLean = {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  submittedAt: Date;
};

type AdminDocLean = {
  username: string;
  passwordHash: string;
};

function toGalleryItem(doc: {
  _id: mongoose.Types.ObjectId;
  caption: string;
  description?: string;
  projectSlug?: string | null;
  category?: string;
  url: string;
  publicId: string;
  uploadedAt: Date;
}): GalleryItem {
  return {
    id: doc._id.toString(),
    caption: doc.caption,
    description: doc.description || "",
    projectSlug: doc.projectSlug?.trim() ? doc.projectSlug.trim() : null,
    category: (doc.category || "").trim(),
    url: doc.url,
    publicId: doc.publicId,
    uploadedAt: doc.uploadedAt.toISOString(),
  };
}

function toContactItem(doc: {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  submittedAt: Date;
}): ContactItem {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    phone: doc.phone,
    subject: doc.subject,
    message: doc.message,
    submittedAt: doc.submittedAt.toISOString(),
  };
}

export async function listGallery(): Promise<GalleryItem[]> {
  const rows = await GalleryModel.find().sort({ uploadedAt: -1 }).lean();
  return rows.map((r) => {
    const item = toGalleryItem({
      _id: r._id as mongoose.Types.ObjectId,
      caption: r.caption as string,
      description: (r as { description?: string }).description,
      projectSlug: (r as { projectSlug?: string | null }).projectSlug,
      category: (r as { category?: string }).category,
      url: r.url as string,
      publicId: r.publicId as string,
      uploadedAt: r.uploadedAt as Date,
    });
    return { ...item, url: webpDeliveryUrl(item.url, item.publicId) };
  });
}

export async function listGalleryCategories(): Promise<string[]> {
  const vals = await GalleryModel.distinct("category");
  const out = new Set<string>();
  for (const v of vals) {
    const s = String(v ?? "").trim();
    if (s) out.add(s);
  }
  return [...out].sort((a, b) => a.localeCompare(b));
}

function groupGalleryRows(
  rows: GalleryDocLean[]
): Map<string, GalleryDocLean[]> {
  const groups = new Map<string, GalleryDocLean[]>();
  for (const row of rows) {
    const slug = row.projectSlug?.trim();
    const key = slug || String(row._id);
    const arr = groups.get(key) || [];
    arr.push(row);
    groups.set(key, arr);
  }
  return groups;
}

export type ListProjectsOpts = { limit?: number; category?: string };

/** Latest projects (by most recent upload in each group), optional category filter. */
export async function listProjectsSummary(
  opts: ListProjectsOpts = {}
): Promise<ProjectSummary[]> {
  const limit =
    typeof opts.limit === "number" && opts.limit > 0
      ? Math.min(500, Math.floor(opts.limit))
      : 6;
  const categoryWant = (opts.category || "").trim().toLowerCase();

  const rows = (await GalleryModel.find().lean()) as unknown as GalleryDocLean[];
  const groups = groupGalleryRows(rows);
  type Acc = ProjectSummary & { _updated: number; previewPublicIds: string[] };
  const list: Acc[] = [];
  for (const items of groups.values()) {
    items.sort(
      (a, b) =>
        new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime()
    );
    const rep = items[0];
    const urls = items.map((i) => i.url);
    const pids = items.map((i) => i.publicId);
    let previewUrls = [...urls];
    let previewPublicIds = [...pids];
    while (previewUrls.length < 4) {
      previewUrls = previewUrls.concat(urls);
      previewPublicIds = previewPublicIds.concat(pids);
    }
    previewUrls = previewUrls.slice(0, 12);
    previewPublicIds = previewPublicIds.slice(0, 12);
    const updated = Math.max(
      ...items.map((i) => new Date(i.uploadedAt).getTime())
    );
    const category =
      items.map((i) => (i.category || "").trim()).find((c) => c) || "";
    const slugVal = rep.projectSlug?.trim() || null;
    list.push({
      id: rep._id.toString(),
      title: rep.caption,
      previewUrls,
      previewPublicIds,
      projectSlug: slugVal,
      category,
      _updated: updated,
    });
  }
  let filtered = list;
  if (categoryWant && categoryWant !== "all") {
    if (categoryWant === "__empty__") {
      filtered = list.filter((p) => !(p.category || "").trim());
    } else {
      filtered = list.filter(
        (p) => (p.category || "").trim().toLowerCase() === categoryWant
      );
    }
  }
  filtered.sort((a, b) => b._updated - a._updated);
  return filtered.slice(0, limit).map(({ _updated, previewPublicIds, ...p }) => ({
    ...p,
    previewUrls: p.previewUrls.map((url, i) =>
      webpDeliveryUrl(url, previewPublicIds[i] || "")
    ),
  }));
}

/** Resolve by Mongo id or by project group slug (when id is not a 24-char ObjectId). */
export async function getProjectById(idOrSlug: string): Promise<ProjectDetail | null> {
  const t = idOrSlug.trim();
  if (!t) return null;

  let items: GalleryDocLean[];

  if (mongoose.isValidObjectId(t)) {
    const doc = (await GalleryModel.findById(t).lean()) as GalleryDocLean | null;
    if (!doc) return null;
    const slug = doc.projectSlug?.trim();
    if (slug) {
      items = (await GalleryModel.find({ projectSlug: slug })
        .sort({ uploadedAt: 1 })
        .lean()) as unknown as GalleryDocLean[];
    } else {
      items = [doc];
    }
  } else {
    items = (await GalleryModel.find({ projectSlug: t })
      .sort({ uploadedAt: 1 })
      .lean()) as unknown as GalleryDocLean[];
    if (!items.length) return null;
  }

  const first = items[0];
  const description =
    items.map((i) => (i.description || "").trim()).find((d) => d) || "";
  return {
    id: first._id.toString(),
    title: first.caption,
    description,
    images: items.map((i) => ({
      id: i._id.toString(),
      url: webpDeliveryUrl(i.url, i.publicId),
      caption: i.caption,
    })),
  };
}

export async function addGalleryItem(
  caption: string,
  url: string,
  publicId: string,
  options?: {
    description?: string;
    projectSlug?: string | null;
    category?: string;
  }
): Promise<GalleryItem> {
  const description = (options?.description || "").trim();
  const slugRaw = options?.projectSlug?.trim();
  const projectSlug = slugRaw || null;
  const category = (options?.category || "").trim();
  const doc = await GalleryModel.create({
    caption,
    description,
    projectSlug,
    category,
    url,
    publicId,
  });
  const item = toGalleryItem(doc);
  return { ...item, url: webpDeliveryUrl(item.url, item.publicId) };
}

export async function removeGalleryItem(id: string): Promise<GalleryItem | null> {
  if (!mongoose.isValidObjectId(id)) return null;
  const doc = (await GalleryModel.findByIdAndDelete(id).lean()) as GalleryDocLean | null;
  if (!doc) return null;
  return toGalleryItem({
    _id: doc._id,
    caption: doc.caption,
    description: doc.description,
    projectSlug: doc.projectSlug,
    category: doc.category,
    url: doc.url,
    publicId: doc.publicId,
    uploadedAt: doc.uploadedAt,
  });
}

export async function listContacts(): Promise<ContactItem[]> {
  const rows = await ContactModel.find().sort({ submittedAt: -1 }).lean();
  return rows.map((r) =>
    toContactItem({
      _id: r._id as mongoose.Types.ObjectId,
      name: r.name,
      email: r.email,
      phone: r.phone,
      subject: r.subject,
      message: r.message,
      submittedAt: r.submittedAt as Date,
    })
  );
}

export async function addContact(
  fields: Omit<ContactItem, "id" | "submittedAt">
): Promise<ContactItem> {
  const doc = await ContactModel.create({
    ...fields,
    submittedAt: new Date(),
  });
  return toContactItem(doc);
}

export async function removeContact(id: string): Promise<ContactItem | null> {
  if (!mongoose.isValidObjectId(id)) return null;
  const doc = (await ContactModel.findByIdAndDelete(id).lean()) as ContactDocLean | null;
  if (!doc) return null;
  return toContactItem({
    _id: doc._id,
    name: doc.name,
    email: doc.email,
    phone: doc.phone,
    subject: doc.subject,
    message: doc.message,
    submittedAt: doc.submittedAt,
  });
}

export async function getAdmin(): Promise<AdminRecord | null> {
  const preferred = (process.env.ADMIN_USERNAME || process.env.ADMIN_EMAIL || "admin").trim();
  let doc = (await AdminModel.findOne({ username: preferred }).lean()) as AdminDocLean | null;
  if (!doc) {
    doc = (await AdminModel.findOne().sort({ _id: 1 }).lean()) as AdminDocLean | null;
  }
  if (!doc) return null;
  return { username: doc.username, passwordHash: doc.passwordHash };
}

export async function upsertAdmin(record: AdminRecord): Promise<void> {
  await AdminModel.findOneAndUpdate(
    { username: record.username },
    {
      $set: { passwordHash: record.passwordHash },
      $setOnInsert: { username: record.username },
    },
    { upsert: true, new: true }
  );
}

export async function countContacts(): Promise<number> {
  return ContactModel.countDocuments();
}

export async function countGallery(): Promise<number> {
  return GalleryModel.countDocuments();
}
