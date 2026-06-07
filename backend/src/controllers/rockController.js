const pool = require('../models/db');

async function getAllRocks(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM rock_types ORDER BY display_order'
    );
    res.json({ success: true, rocks: rows });
  } catch (err) {
    next(err);
  }
}

async function getRockBySlug(req, res, next) {
  try {
    const { slug } = req.params;
    const [rows] = await pool.query(
      'SELECT * FROM rock_types WHERE slug = ?',
      [slug]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'ไม่พบข้อมูลหินชนิดนี้' });
    }
    res.json({ success: true, rock: rows[0] });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllRocks, getRockBySlug };
