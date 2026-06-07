const pool = require('../models/db');

async function checkStudent(req, res, next) {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      'SELECT id, student_id, name FROM students WHERE student_id = ?',
      [id]
    );
    if (rows.length === 0) {
      return res.json({ exists: false });
    }
    res.json({ exists: true, student: rows[0] });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { student_id } = req.body;
    if (!student_id) {
      return res.status(400).json({ success: false, message: 'กรุณากรอกรหัสนักเรียน' });
    }
    const [rows] = await pool.query(
      'SELECT id, student_id, name FROM students WHERE student_id = ?',
      [student_id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'ไม่พบรหัสนักเรียน กรุณาสมัครใหม่' });
    }
    res.json({ success: true, student: rows[0] });
  } catch (err) {
    next(err);
  }
}

async function register(req, res, next) {
  try {
    const { student_id, name } = req.body;
    if (!student_id || !name) {
      return res.status(400).json({ success: false, message: 'กรุณากรอกข้อมูลให้ครบ' });
    }
    const [existing] = await pool.query(
      'SELECT id FROM students WHERE student_id = ?',
      [student_id]
    );
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'รหัสนักเรียนนี้มีในระบบแล้ว' });
    }
    const [result] = await pool.query(
      'INSERT INTO students (student_id, name) VALUES (?, ?)',
      [student_id, name]
    );
    const student = { id: result.insertId, student_id, name };
    res.status(201).json({ success: true, student });
  } catch (err) {
    next(err);
  }
}

module.exports = { checkStudent, login, register };
