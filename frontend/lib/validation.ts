export const MAX_IMAGE_SIZE = 4 * 1024 * 1024;
export const ALLOWED_TYPES = ["image/jpeg", "image/png"];

/**
 * Validate an image file for type and size.
 * Returns `null` if the file is valid, otherwise a human‑readable error string.
 */
export function validateImage(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return "Only JPEG or PNG images are allowed.";
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return `Image must be smaller than ${MAX_IMAGE_SIZE / (1024 * 1024)} MB.`;
  }
  return null;
}
