import multer from 'multer';
import { MAX_IMAGE_SIZE_BYTES } from '../config/env.js';

// Store uploaded files in memory as Buffers before writing them to Neon BYTEA.
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_IMAGE_SIZE_BYTES },
});
