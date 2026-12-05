import bcrypt from 'bcrypt';
import { signToken } from '../config/auth.js';
import { query } from '../config/db.js';

const USER_COLUMNS = 'id, email, name, role, password_hash';

// POST /api/auth/login - Admin Login
export const loginAdmin = async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const { rows } = await query(
      `SELECT ${USER_COLUMNS} FROM users WHERE email = $1`,
      [String(email).trim().toLowerCase()],
    );
    const user = rows[0];

    if (!user || !(await bcrypt.compare(String(password), user.password_hash))) {
      return res.status(401).json({ error: 'Invalid login credentials' });
    }

    return res.status(200).json({
      message: 'Login successful!',
      token: signToken(user),
      user: {
        id: user.id,
        email: user.email,
        role: user.role || 'admin',
      },
    });
  } catch (error) {
    console.error('Error logging in:', error.message);
    return res.status(500).json({ error: error.message });
  }
};

// POST /api/auth/create-admin - Create Another Admin Account
export const createAdmin = async (req, res) => {
  const { email, password, name } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  if (String(password).length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  try {
    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (existing.rowCount > 0) {
      return res.status(400).json({ error: 'A user with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 12);
    const { rows } = await query(
      `INSERT INTO users (email, password_hash, name, role, email_confirmed_at)
       VALUES ($1, $2, $3, 'admin', now())
       RETURNING id, email, name, role`,
      [normalizedEmail, passwordHash, name || 'Admin'],
    );

    return res.status(201).json({
      message: 'Admin account created successfully!',
      user: {
        id: rows[0].id,
        email: rows[0].email,
        role: rows[0].role,
      },
    });
  } catch (error) {
    console.error('Error creating admin:', error.message);
    return res.status(500).json({ error: error.message });
  }
};
