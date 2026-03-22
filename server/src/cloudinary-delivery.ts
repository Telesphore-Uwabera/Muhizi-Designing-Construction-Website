import { v2 as cloudinary } from "cloudinary";

export function configureCloudinaryFromEnv(): boolean {
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME;
  const api_key = process.env.CLOUDINARY_API_KEY;
  const api_secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud_name || !api_key || !api_secret) return false;
  cloudinary.config({ cloud_name, api_key, api_secret });
  return true;
}

/** WebP delivery for Cloudinary assets; unchanged for non-Cloudinary URLs. */
export function webpDeliveryUrl(storedUrl: string, publicId: string): string {
  if (!publicId || !storedUrl || !String(storedUrl).includes("res.cloudinary.com")) {
    return storedUrl;
  }
  if (!configureCloudinaryFromEnv()) return storedUrl;
  try {
    return cloudinary.url(publicId, {
      secure: true,
      transformation: [{ quality: "auto:good", format: "webp" }],
    });
  } catch {
    return storedUrl;
  }
}
