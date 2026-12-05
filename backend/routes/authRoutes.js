import express from 'express';
import { loginAdmin, createAdmin } from '../controllers/authController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public route: Admin login
router.post('/login', loginAdmin);

// Protected route: Only authenticated admins can create other admins
router.post('/create-admin', requireAdmin, createAdmin);

export default router;