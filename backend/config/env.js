import dotenv from 'dotenv';

dotenv.config();

export function required(name) {
  const value = process.env[name];
  if (!value || !String(value).trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return String(value).trim();
}

export const NODE_ENV = process.env.NODE_ENV || 'development';
export const PORT = Number(process.env.PORT || 5000);
export const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';
export const JWT_SECRET = required('JWT_SECRET');
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';
export const JWT_ISSUER = 'breeze-carsale-backend';
export const PUBLIC_BASE_URL = (process.env.PUBLIC_BASE_URL || '').replace(/\/+$/, '');
export const IMAGE_URL_MODE = process.env.IMAGE_URL_MODE === 'relative' ? 'relative' : 'absolute';
export const MAX_IMAGE_SIZE_BYTES = Number(process.env.MAX_IMAGE_SIZE_BYTES || 5 * 1024 * 1024);

if (IMAGE_URL_MODE === 'absolute' && !PUBLIC_BASE_URL) {
  throw new Error('PUBLIC_BASE_URL is required when IMAGE_URL_MODE is absolute');
}
