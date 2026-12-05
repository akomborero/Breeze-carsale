import jwt from 'jsonwebtoken';
import { JWT_EXPIRES_IN, JWT_ISSUER, JWT_SECRET } from './env.js';

export function signToken(user) {
  return jwt.sign(
    {
      sub: String(user.id),
      email: user.email,
      role: user.role || 'admin',
      name: user.name || 'Admin',
    },
    JWT_SECRET,
    {
      expiresIn: JWT_EXPIRES_IN,
      issuer: JWT_ISSUER,
    },
  );
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET, { issuer: JWT_ISSUER });
}
