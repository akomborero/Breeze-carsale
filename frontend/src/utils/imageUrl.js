// Normalize vehicle image URLs so older records (and cached/prerendered data)
// still display after the backend host changes.
export const API_BASE_URL = 'https://breeze-carsale.onrender.com';

const LEGACY_HOSTS = [
  'https://breeze-carsale-backend.onrender.com',
  'https://smart-ar-backend.onrender.com',
];

export function normalizeImageUrl(value) {
  // A freshly posted car returns its photos as objects ({ image_url, ... }),
  // while listings return plain URL strings — accept both.
  if (value && typeof value === 'object') {
    value = value.image_url || value.url || value.path || value.secure_url || '';
  }
  if (typeof value !== 'string') return '';
  const src = value.trim();
  if (!src) return '';

  for (const host of LEGACY_HOSTS) {
    if (src.startsWith(host)) return `${API_BASE_URL}${src.slice(host.length)}`;
  }

  if (src.startsWith('/')) return `${API_BASE_URL}${src}`;

  return src;
}
