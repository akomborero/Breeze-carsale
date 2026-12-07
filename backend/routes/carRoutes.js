import express from 'express';
import {
  createCar,
  getCars,
  getCarById,
  updateCar,
  deleteCar,
  uploadCarImage,
  getCarImage,
  searchCars,
  updateCarStatus,
  deleteCarImage,
} from '../controllers/carController.js';
import { listCarReviews, createCarReview } from '../controllers/reviewController.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Static/special routes must come before /:id routes.
router.get('/search', searchCars);
router.get('/', getCars);
router.post('/', createCar);
router.post('/upload', upload.single('image'), uploadCarImage);

// Image binary endpoints
router.get('/images/:imageId', getCarImage);
router.delete('/images/:imageId', deleteCarImage);

// Reviews for a vehicle (public read/write)
router.get('/:id/reviews', listCarReviews);
router.post('/:id/reviews', createCarReview);

// ID-specific endpoints
router.get('/:id', getCarById);
router.put('/:id', updateCar);
router.patch('/:id/status', updateCarStatus);
router.delete('/:id', deleteCar);

export default router;
