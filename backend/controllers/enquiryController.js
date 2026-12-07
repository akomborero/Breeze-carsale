import { query } from '../config/db.js';

const LIST_COLUMNS = `
  id, full_name, email, phone, make, model, year, mileage,
  condition, asking_price, notes, status, created_at
`;

// POST /api/enquiries - public lead capture from the Sell Your Car form.
export const createEnquiry = async (req, res) => {
  const {
    fullName, email, phone, make, model,
    year, mileage, condition, askingPrice, notes,
  } = req.body || {};

  if (!fullName || !phone || !make || !model) {
    return res.status(400).json({
      error: 'Full name, phone, make and model are required.',
    });
  }

  try {
    const { rows } = await query(
      `INSERT INTO enquiries
        (full_name, email, phone, make, model, year, mileage, condition, asking_price, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id, status, created_at`,
      [
        String(fullName).trim(),
        email ? String(email).trim() : null,
        String(phone).trim(),
        String(make).trim(),
        String(model).trim(),
        year ? Number(year) : null,
        mileage ? Number(String(mileage).replace(/[^0-9.]/g, '')) : null,
        condition || null,
        askingPrice ? Number(askingPrice) : null,
        notes ? String(notes).trim() : null,
      ],
    );

    return res.status(201).json({
      message: 'Enquiry received. Our team will be in touch.',
      enquiry: rows[0],
    });
  } catch (error) {
    console.error('Error saving enquiry:', error.message);
    return res.status(500).json({ error: error.message });
  }
};

// GET /api/enquiries - admin-only list of captured leads.
export const listEnquiries = async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT ${LIST_COLUMNS} FROM enquiries ORDER BY created_at DESC LIMIT 200`,
    );
    return res.status(200).json(rows);
  } catch (error) {
    console.error('Error listing enquiries:', error.message);
    return res.status(500).json({ error: error.message });
  }
};
