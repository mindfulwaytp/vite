import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";
import { ALLOWED_TYPES, MAX_SOURCE_BYTES, encode } from "./uploadBlogImage";

// Provider photos are shown at 275×325 on cards and profiles. Saving at twice that
// keeps them sharp on high-density screens while staying around 50–100 KB.
export const PHOTO_FRAME = { width: 275, height: 325 };
const OUTPUT_SCALE = 2;

// Reads a chosen file into a bitmap with its EXIF rotation applied, so phone photos
// aren't sideways. Redrawing it to a canvas later also drops EXIF (including GPS).
export async function readPhoto(file) {
  if (!file) throw new Error("No file selected.");
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Please choose a JPEG, PNG, WebP, AVIF, or GIF image.");
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error("That image is very large. Please choose one under 25 MB.");
  }
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("That file could not be read as an image. HEIC photos from an iPhone may need converting to JPEG first.");
  }
}

/**
 * Crops the bitmap to the frame and uploads it.
 * @param bitmap from readPhoto
 * @param crop { x, y, width, height }: where the image sits relative to the
 *   PHOTO_FRAME-sized frame, in frame pixels (x and y are zero or negative).
 * @param providerId the provider's doc id, used in the file name
 * @returns the public URL of the uploaded photo
 */
export async function uploadProviderPhoto(bitmap, crop, providerId) {
  const canvas = document.createElement("canvas");
  canvas.width = PHOTO_FRAME.width * OUTPUT_SCALE;
  canvas.height = PHOTO_FRAME.height * OUTPUT_SCALE;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    bitmap,
    crop.x * OUTPUT_SCALE,
    crop.y * OUTPUT_SCALE,
    crop.width * OUTPUT_SCALE,
    crop.height * OUTPUT_SCALE
  );

  const { blob, ext, type } = await encode(canvas);

  // A new file name for every upload, so the long cache below never serves an old photo.
  const path = `providers/photos/${providerId}-${Date.now()}.${ext}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, blob, {
    contentType: type,
    cacheControl: "public, max-age=31536000, immutable",
  });
  return getDownloadURL(storageRef);
}
