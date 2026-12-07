import express from 'express';
import { createEnquiry, listEnquiries } from '../controllers/enquiryController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', createEnquiry);
router.get('/', requireAdmin, listEnquiries);

export default router;
