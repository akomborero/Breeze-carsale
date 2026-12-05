import { createHash } from 'node:crypto';
import { query } from '../config/db.js';
import {
  assertValidImage,
  buildImageUrl,
  extractImageId,
  parseImageDataUrl,
} from '../config/images.js';

const CAR_COLUMNS = 'c.id, c.make, c.model, c.year, c.price, c.mileage, c.description, c.status, c.created_at';
const RETURN_COLUMNS = 'id, make, model, year, price, mileage, description, status, created_at';

const IMAGES_AGGREGATE = `
  COALESCE(
    json_agg(
      json_build_object(
        'id', ci.id,
        'image_url', ci.image_url,
        'is_primary', ci.is_primary
      ) ORDER BY ci.id
    ) FILTER (WHERE ci.id IS NOT NULL),
    '[]'::json
  ) AS car_images
`;

function publicCar(row) {
  return {
    ...row,
    price: row.price === null || row.price === undefined ? row.price : Number(row.price),
  };
}

function publicCars(rows) {
  return rows.map(publicCar);
}

// Persist decoded image bytes in Neon's car_images BYTEA column, then build the
// public URL from the generated id. Shared by the standalone upload endpoint
// and by createCar (which now accepts base64 data URLs directly).
async function storeImageBytes({ mimeType, buffer }, { carId = null, isPrimary = false } = {}) {
  const sha256 = createHash('sha256').update(buffer).digest('hex');

  const { rows } = await query(
    `INSERT INTO car_images
      (car_id, image_url, is_primary, image_data, image_mime_type, image_size_bytes, image_sha256)
     VALUES (NULL, '', false, $1, $2, $3, $4)
     RETURNING id`,
    [buffer, mimeType, buffer.length, sha256],
  );

  const imageId = rows[0].id;
  const imageUrl = buildImageUrl(imageId);
  await query('UPDATE car_images SET image_url = $1 WHERE id = $2', [imageUrl, imageId]);

  if (carId !== null) {
    const linked = await query(
      `UPDATE car_images SET car_id = $1, is_primary = $2
       WHERE id = $3 RETURNING id, image_url, is_primary`,
      [carId, isPrimary, imageId],
    );
    return linked.rows[0];
  }

  return { id: imageId, image_url: imageUrl, is_primary: isPrimary };
}

// GET /api/cars - Get all car listings
export const getCars = async (req, res) => {
  try {
    const { rows } = await query(`
      SELECT ${CAR_COLUMNS}, ${IMAGES_AGGREGATE}
      FROM cars c
      LEFT JOIN car_images ci ON ci.car_id = c.id
      GROUP BY ${CAR_COLUMNS}
      ORDER BY c.created_at DESC
    `);

    return res.status(200).json(publicCars(rows));
  } catch (error) {
    console.error('Error fetching cars:', error.message);
    return res.status(500).json({ error: error.message });
  }
};

// GET /api/cars/:id - Fetch single car details with images
export const getCarById = async (req, res) => {
  const { id } = req.params;

  try {
    const { rows } = await query(`
      SELECT ${CAR_COLUMNS}, ${IMAGES_AGGREGATE}
      FROM cars c
      LEFT JOIN car_images ci ON ci.car_id = c.id
      WHERE c.id = $1
      GROUP BY ${CAR_COLUMNS}
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Car listing not found' });
    }

    return res.status(200).json(publicCar(rows[0]));
  } catch (error) {
    console.error('Error fetching car:', error.message);
    return res.status(500).json({ error: error.message });
  }
};

// POST /api/cars - Create a new car listing with optional initial images
export const createCar = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        error: 'Invalid or empty request body. Ensure "Content-Type: application/json" is set in headers.',
      });
    }

    const { make, model, year, price, mileage, description, status, images } = req.body;

    if (!make || !model || !year || !price || mileage === undefined) {
      return res.status(400).json({
        error: 'Missing required fields. Please provide: make, model, year, price, mileage.',
      });
    }

    const { rows: carRows } = await query(
      `INSERT INTO cars (make, model, year, price, mileage, description, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING ${RETURN_COLUMNS}`,
      [
        make,
        model,
        Number(year),
        Number(price),
        Number(mileage),
        description || '',
        status || 'available',
      ],
    );
    const newCar = publicCar(carRows[0]);

    let addedImages = [];
    let imageError = null;

    if (images && Array.isArray(images) && images.length > 0) {
      const problems = [];

      for (let index = 0; index < images.length; index += 1) {
        const entry = images[index];
        const reference = entry && typeof entry === 'object' ? entry.image_url : entry;

        // Primary flow: the admin frontend sends raw base64 data URLs. Decode,
        // validate and persist them instead of silently dropping them.
        const decoded = parseImageDataUrl(reference);
        if (decoded) {
          const validationError = assertValidImage({
            mimetype: decoded.mimeType,
            size: decoded.buffer.length,
            buffer: decoded.buffer,
          });
          if (validationError) {
            problems.push(`Image at position ${index}: ${validationError}`);
            continue;
          }

          try {
            const saved = await storeImageBytes(decoded, {
              carId: newCar.id,
              isPrimary: index === 0,
            });
            addedImages.push(saved);
          } catch (error) {
            problems.push(`Image at position ${index} failed to save: ${error.message}`);
          }
          continue;
        }

        // Backwards-compatible flow: reference an image previously uploaded
        // through POST /api/cars/upload (numeric id or image_url).
        const imageId = extractImageId(reference);

        if (imageId === null) {
          problems.push(`Invalid image reference at position ${index}`);
          continue;
        }

        const { rows } = await query(
          `UPDATE car_images
           SET car_id = $1, is_primary = $2
           WHERE id = $3 AND car_id IS NULL
           RETURNING id, image_url, is_primary`,
          [newCar.id, index === 0, imageId],
        );

        if (rows.length > 0) {
          addedImages.push(rows[0]);
        } else {
          problems.push(`Image ${imageId} was not found or is already attached`);
        }
      }

      if (problems.length > 0) imageError = problems.join('; ');
    }

    if (imageError) {
      return res.status(201).json({
        message: 'Car created, but images failed to save.',
        car: { ...newCar, images: addedImages },
        imageError,
      });
    }

    return res.status(201).json({
      message: 'Car listing created successfully!',
      car: { ...newCar, images: addedImages },
    });
  } catch (error) {
    console.error('Unexpected error creating car:', error);
    return res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
};

// PUT /api/cars/:id - Update every detail of an existing listing, including
// its gallery: remove photos, add new ones, and choose the primary photo.
export const updateCar = async (req, res) => {
  const { id } = req.params;
  const {
    make, model, year, price, mileage, description, status,
    images, removeImageIds, primaryImageId,
  } = req.body || {};

  try {
    const { rows } = await query(
      `UPDATE cars
       SET make = $1, model = $2, year = $3, price = $4, mileage = $5,
           description = $6, status = $7
       WHERE id = $8
       RETURNING ${RETURN_COLUMNS}`,
      [make, model, Number(year), Number(price), Number(mileage), description || '', status || 'available', id],
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Car not found or failed to update' });
    }

    const carId = rows[0].id;
    const problems = [];
    const hasImageEdits = (
      (Array.isArray(images) && images.length > 0)
      || (Array.isArray(removeImageIds) && removeImageIds.length > 0)
      || (primaryImageId !== undefined && primaryImageId !== null && primaryImageId !== '')
    );

    // Remove selected photos belonging to this vehicle only.
    if (hasImageEdits && Array.isArray(removeImageIds) && removeImageIds.length > 0) {
      const ids = removeImageIds.map(Number).filter((value) => Number.isInteger(value) && value > 0);
      if (ids.length > 0) {
        await query('DELETE FROM car_images WHERE car_id = $1 AND id = ANY($2::int[])', [carId, ids]);
      }
    }

    // Append new photos sent as base64 data URLs by the admin editor.
    if (hasImageEdits && Array.isArray(images)) {
      for (let index = 0; index < images.length; index += 1) {
        const entry = images[index];
        const reference = entry && typeof entry === 'object' ? entry.image_url : entry;
        const decoded = parseImageDataUrl(reference);

        if (!decoded) {
          problems.push(`Image at position ${index}: unsupported format`);
          continue;
        }

        const validationError = assertValidImage({
          mimetype: decoded.mimeType,
          size: decoded.buffer.length,
          buffer: decoded.buffer,
        });
        if (validationError) {
          problems.push(`Image at position ${index}: ${validationError}`);
          continue;
        }

        try {
          await storeImageBytes(decoded, { carId, isPrimary: false });
        } catch (error) {
          problems.push(`Image at position ${index} failed to save: ${error.message}`);
        }
      }
    }

    let imageRows = [];

    if (hasImageEdits) {
      // Choose the primary photo, or guarantee one exists after edits.
      const chosenId = primaryImageId === undefined || primaryImageId === null || primaryImageId === ''
        ? null
        : Number(primaryImageId);

      if (chosenId !== null && Number.isInteger(chosenId)) {
        const { rowCount } = await query(
          'SELECT id FROM car_images WHERE id = $1 AND car_id = $2',
          [chosenId, carId],
        );
        if (rowCount === 0) {
          problems.push('The selected primary photo does not belong to this vehicle.');
        } else {
          await query('UPDATE car_images SET is_primary = false WHERE car_id = $1', [carId]);
          await query('UPDATE car_images SET is_primary = true WHERE id = $1', [chosenId]);
        }
      } else {
        await query(
          `UPDATE car_images SET is_primary = true
           WHERE id = (
             SELECT id FROM car_images WHERE car_id = $1 ORDER BY id LIMIT 1
           )
           AND NOT EXISTS (
             SELECT 1 FROM car_images WHERE car_id = $1 AND is_primary = true
           )`,
          [carId],
        );
      }

      const { rows } = await query(
        'SELECT id, image_url, is_primary FROM car_images WHERE car_id = $1 ORDER BY id',
        [carId],
      );
      imageRows = rows;
    }

    const updatedCar = {
      ...publicCar(rows[0]),
      images: imageRows,
      car_images: imageRows,
    };

    return res.status(200).json({
      message: problems.length ? 'Vehicle updated with some image warnings.' : 'Vehicle updated successfully!',
      car: updatedCar,
      ...(problems.length ? { imageError: problems.join('; ') } : {}),
    });
  } catch (error) {
    console.error('Error updating car:', error.message);
    return res.status(500).json({ error: error.message });
  }
};

// DELETE /api/cars/:id - Delete a car; ON DELETE CASCADE removes images and bytes
export const deleteCar = async (req, res) => {
  const { id } = req.params;

  try {
    await query('DELETE FROM cars WHERE id = $1', [id]);
    return res.status(200).json({ message: 'Car listing deleted successfully' });
  } catch (error) {
    console.error('Error deleting car:', error.message);
    return res.status(500).json({ error: error.message });
  }
};

// POST /api/cars/upload - Store an image as BYTEA in Neon
export const uploadCarImage = async (req, res) => {
  try {
    const file = req.file;
    const validationError = assertValidImage(file);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const fileExt = file.originalname.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const path = `cars/${fileName}`;

    const saved = await storeImageBytes({ mimeType: file.mimetype, buffer: file.buffer });

    return res.status(200).json({
      message: 'Image uploaded successfully!',
      imageUrl: saved.image_url,
      path,
    });
  } catch (error) {
    console.error('Error uploading image:', error.message);
    return res.status(500).json({ error: error.message });
  }
};

// GET /api/cars/images/:imageId - Serve image bytes from Neon
export const getCarImage = async (req, res) => {
  const imageId = Number(req.params.imageId);

  if (!Number.isInteger(imageId) || imageId <= 0) {
    return res.status(404).json({ error: 'Image not found' });
  }

  try {
    const { rows } = await query(
      `SELECT image_data, image_mime_type, image_sha256
       FROM car_images WHERE id = $1`,
      [imageId],
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Image not found' });
    }

    const image = rows[0];
    return res
      .status(200)
      .set('Content-Type', image.image_mime_type)
      .set('ETag', `"${image.image_sha256}"`)
      .set('Cache-Control', 'public, max-age=31536000, immutable')
      .send(image.image_data);
  } catch (error) {
    console.error('Error fetching image:', error.message);
    return res.status(500).json({ error: error.message });
  }
};

// GET /api/cars/search - Filter cars
export const searchCars = async (req, res) => {
  const { make, maxPrice, minYear, maxMileage, status } = req.query;

  try {
    const conditions = [];
    const params = [];

    if (make) {
      params.push(`%${make}%`);
      conditions.push(`c.make ILIKE $${params.length}`);
    }
    if (maxPrice) {
      params.push(Number(maxPrice));
      conditions.push(`c.price <= $${params.length}`);
    }
    if (minYear) {
      params.push(Number(minYear));
      conditions.push(`c.year >= $${params.length}`);
    }
    if (maxMileage) {
      params.push(Number(maxMileage));
      conditions.push(`c.mileage <= $${params.length}`);
    }
    if (status) {
      params.push(status);
      conditions.push(`c.status = $${params.length}`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const { rows } = await query(`
      SELECT ${CAR_COLUMNS}, ${IMAGES_AGGREGATE}
      FROM cars c
      LEFT JOIN car_images ci ON ci.car_id = c.id
      ${where}
      GROUP BY ${CAR_COLUMNS}
    `, params);

    return res.status(200).json(publicCars(rows));
  } catch (error) {
    console.error('Error searching cars:', error.message);
    return res.status(500).json({ error: error.message });
  }
};

// PATCH /api/cars/:id/status - Quickly update car status
export const updateCarStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};

  if (!status) {
    return res.status(400).json({ error: 'Please provide a status field ' });
  }

  try {
    const { rows } = await query(
      `UPDATE cars SET status = $1 WHERE id = $2 RETURNING ${RETURN_COLUMNS}`,
      [status, id],
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Car not found' });
    }

    return res.status(200).json({
      message: `Car status updated to ${status}`,
      car: publicCar(rows[0]),
    });
  } catch (error) {
    console.error('Error updating cars status:', error.message);
    return res.status(500).json({ error: error.message });
  }
};

// DELETE /api/cars/images/:imageId - Delete one image row and its bytes
export const deleteCarImage = async (req, res) => {
  const { imageId } = req.params;

  try {
    await query('DELETE FROM car_images WHERE id = $1', [imageId]);
    return res.status(200).json({ message: 'Car image deleted successfully.' });
  } catch (error) {
    console.error('Error deleting car image:', error.message);
    return res.status(500).json({ error: error.message });
  }
};
