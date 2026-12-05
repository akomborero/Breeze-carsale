import { IMAGE_URL_MODE, MAX_IMAGE_SIZE_BYTES, PUBLIC_BASE_URL } from './env.js';

export const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export function buildImageUrl(id) {
  const path = `/api/cars/images/${id}`;
  if (IMAGE_URL_MODE === 'relative') return path;
  return `${PUBLIC_BASE_URL}${path}`;
}

export function extractImageId(value) {
  if (typeof value === 'number' && Number.isInteger(value)) return value;
  if (typeof value !== 'string') return null;

  const fromApiPath = value.match(/\/api\/cars\/images\/(\d+)/);
  if (fromApiPath) return Number(fromApiPath[1]);

  const trailing = value.trim().match(/(?:^|\/)(\d+)\/?$/);
  if (trailing) return Number(trailing[1]);

  return null;
}

export function assertValidImage(file) {
  if (!file) return 'No image file provided';
  if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
    return 'Only JPEG, PNG, WebP and GIF images are allowed';
  }
  if (!Number.isFinite(file.size) || file.size <= 0) {
    return 'Invalid image file';
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `Image exceeds maximum size of ${MAX_IMAGE_SIZE_BYTES} bytes`;
  }
  return null;
}

// The admin frontend submits images as data URLs (FileReader.readAsDataURL).
// Parse them into raw bytes so they can be persisted in Neon BYTEA storage.
// Returns null for anything that is not a base64 data URL so callers can fall
// back to the legacy "pre-uploaded image reference" flow.
export function parseImageDataUrl(value) {
  if (typeof value !== 'string') return null;

  const match = value.trim().match(
    /^data:([a-zA-Z0-9.+-]+\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]*)$/,
  );
  if (!match) return null;

  const [, mimeType, base64Payload] = match;
  const buffer = Buffer.from(base64Payload.replace(/\s/g, ''), 'base64');
  if (buffer.length === 0) return null;

  return { mimeType, buffer };
}
