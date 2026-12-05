import { verifyToken } from '../config/auth.js';

export const requireAdmin = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized. No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = verifyToken(token);

    if (payload.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden. Admin role required.' });
    }

    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      user_metadata: { role: payload.role, name: payload.name },
    };
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
};
