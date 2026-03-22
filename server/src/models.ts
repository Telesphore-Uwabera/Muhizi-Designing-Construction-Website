import mongoose from "mongoose";

const gallerySchema = new mongoose.Schema({
  caption: { type: String, required: true },
  description: { type: String, default: "" },
  /** Same non-empty slug on multiple uploads groups them into one project on the site */
  projectSlug: { type: String, default: null, index: true },
  /** Gallery filter / classification (e.g. Residential, Commercial) */
  category: { type: String, default: "", trim: true, index: true },
  url: { type: String, required: true },
  publicId: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
});

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now },
});

const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
});

export const GalleryModel =
  mongoose.models.Gallery ?? mongoose.model("Gallery", gallerySchema);
export const ContactModel =
  mongoose.models.Contact ?? mongoose.model("Contact", contactSchema);
export const AdminModel =
  mongoose.models.Admin ?? mongoose.model("Admin", adminSchema);
