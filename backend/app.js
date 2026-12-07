import express from 'express';
import cors from 'cors';
import carRoutes from './routes/carRoutes.js';
import authRoutes from './routes/authRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import { CORS_ORIGIN } from './config/env.js';
import { query } from './config/db.js';

const app = express();

app.use(cors({ origin: CORS_ORIGIN === '*' ? '*' : CORS_ORIGIN.split(',') }));
// Base64 data URLs are ~33% larger than the raw bytes, and the admin form can
// submit several images in one request, so allow enough room for multiple max
// size images (MAX_IMAGE_SIZE_BYTES each) after encoding.
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

app.get('/health', async (req, res) => {
  try {
    await query('SELECT 1');
    return res.status(200).json({ status: 'ok' });
  } catch (error) {
    return res.status(503).json({ status: 'error', error: error.message });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/cars', carRoutes);
app.use('/api/enquiries', enquiryRoutes);

export default app;
