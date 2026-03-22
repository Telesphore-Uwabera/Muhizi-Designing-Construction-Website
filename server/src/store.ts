import mongoose from "mongoose";
import { GalleryModel, ContactModel, AdminModel } from "./models.js";

export type GalleryItem = {
  id: string;
  caption: string;
  description: string;
  projectSlug: string | null;
  url: string;
  publicId: string;
  uploadedAt: string;
};

export type ProjectSummary = {
  id: string;
  title: string;
  previewUrls: string[];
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
  url: string;
  publicId: string;
  uploadedAt: Date;
}): GalleryItem {
  return {
    id: doc._id.toString(),
    caption: doc.caption,
    description: doc.description || "",
    projectSlug: doc.projectSlug?.trim() ? doc.projectSlug.trim() : null,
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
  return rows.map((r) =>
    toGalleryItem({
      _id: r._id as mongoose.Types.ObjectId,
      caption: r.caption as string,
      description: (r as { description?: string }).description,
      projectSlug: (r as { projectSlug?: string | null }).projectSlug,
      url: r.url as string,
      publicId: r.publicId as string,
      uploadedAt: r.uploadedAt as Date,
    })
  );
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

/** Latest N projects (by most recent upload in each group). */
export async function listProjectsSummary(limit = 6): Promise<ProjectSummary[]> {
  const rows = (await GalleryModel.find().lean()) as unknown as GalleryDocLean[];
  const groups = groupGalleryRows(rows);
  type Acc = ProjectSummary & { _updated: number };
  const list: Acc[] = [];
  for (const items of groups.values()) {
    items.sort(
      (a, b) =>
        new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime()
    );
    const rep = items[0];
    const urls = items.map((i) => i.url);
    let previewUrls = [...urls];
    while (previewUrls.length < 4) {
      previewUrls = previewUrls.concat(urls);
    }
    previewUrls = previewUrls.slice(0, 12);
    const updated = Math.max(
      ...items.map((i) => new Date(i.uploadedAt).getTime())
    );
    list.push({
      id: rep._id.toString(),
      title: rep.caption,
      previewUrls,
      _updated: updated,
    });
  }
  list.sort((a, b) => b._updated - a._updated);
  return list.slice(0, limit).map(({ _updated, ...p }) => p);
}

export async function getProjectById(id: string): Promise<ProjectDetail | null> {
  if (!mongoose.isValidObjectId(id)) return null;
  const doc = (await GalleryModel.findById(id).lean()) as GalleryDocLean | null;
  if (!doc) return null;
  const slug = doc.projectSlug?.trim();
  let items: GalleryDocLean[];
  if (slug) {
    items = (await GalleryModel.find({ projectSlug: slug })
      .sort({ uploadedAt: 1 })
      .lean()) as unknown as GalleryDocLean[];
  } else {
    items = [doc];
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
      url: i.url,
      caption: i.caption,
    })),
  };
}

export async function addGalleryItem(
  caption: string,
  url: string,
  publicId: string,
  options?: { description?: string; projectSlug?: string | null }
): Promise<GalleryItem> {
  const description = (options?.description || "").trim();
  const slugRaw = options?.projectSlug?.trim();
  const projectSlug = slugRaw || null;
  const doc = await GalleryModel.create({
    caption,
    description,
    projectSlug,
    url,
    publicId,
  });
  return toGalleryItem(doc);
}

export async function removeGalleryItem(id: string): Promise<GalleryItem | null> {
  if (!mongoose.isValidObjectId(id)) return null;
  const doc = (await GalleryModel.findByIdAndDelete(id).lean()) as GalleryDocLean | null;
  if (!doc) return null;
  return toGalleryItem({
    _id: doc._id,
    caption: doc.caption,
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
  const username = process.env.ADMIN_USERNAME || "admin";
  const doc = (await AdminModel.findOne({ username }).lean()) as AdminDocLean | null;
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
