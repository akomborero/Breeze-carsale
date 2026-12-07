import { query } from '../config/db.js';

const REVIEW_COLUMNS = 'id, car_id, full_name, rating, comment, created_at';

// GET /api/cars/:id/reviews - public reviews for one vehicle.
export const listCarReviews = async (req, res) => {
  const { id } = req.params;

  try {
    const { rows } = await query(
      `SELECT ${REVIEW_COLUMNS} FROM car_reviews
       WHERE car_id = $1 ORDER BY created_at DESC`,
      [id],
    );
    return res.status(200).json(rows);
  } catch (error) {
    console.error('Error listing reviews:', error.message);
    return res.status(500).json({ error: error.message });
  }
};

// POST /api/cars/:id/reviews - add a review to a vehicle.
export const createCarReview = async (req, res) => {
  const { id } = req.params;
  const { fullName, email, rating, comment } = req.body || {};

  const numericRating = Number(rating);
  const cleanComment = typeof comment === 'string' ? comment.trim() : '';

  if (!fullName || !cleanComment || !Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({
      error: 'Name, a rating from 1 to 5, and a comment are required.',
    });
  }

  try {
    const { rowCount } = await query('SELECT id FROM cars WHERE id = $1', [id]);
    if (rowCount === 0) {
      return res.status(404).json({ error: 'Vehicle not found.' });
    }

    const { rows } = await query(
      `INSERT INTO car_reviews (car_id, full_name, email, rating, comment)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING ${REVIEW_COLUMNS}`,
      [id, String(fullName).trim(), email ? String(email).trim() : null, numericRating, cleanComment],
    );

    return res.status(201).json({
      message: 'Thank you. Your review has been published.',
      review: rows[0],
    });
  } catch (error) {
    console.error('Error saving review:', error.message);
    return res.status(500).json({ error: error.message });
  }
};
