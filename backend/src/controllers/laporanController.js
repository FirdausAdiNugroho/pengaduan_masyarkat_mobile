const pool = require('../config/db');

const generateTicket = () => {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
  return `RPT-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
};

const createLaporan = async (req, res) => {
  const { title, description, category_id, priority, location } = req.body;
  const attachment = req.file ? req.file.filename : null;
  if (!title || !description || !category_id)
    return res.status(400).json({ message: 'Judul, deskripsi, dan kategori wajib diisi' });

  try {
    const ticket = generateTicket();
    const [result] = await pool.query(
      'INSERT INTO laporan (ticket_number, user_id, title, description, category_id, priority, location, attachment) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [ticket, req.user.id, title, description, category_id, priority || 'sedang', location || null, attachment]
    );
    res.status(201).json({ message: 'Laporan berhasil dibuat', ticketNumber: ticket, laporanId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getMyLaporan = async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;
  let query = `SELECT l.id, l.ticket_number, l.title, c.name as category, l.status, l.priority, l.created_at
    FROM laporan l LEFT JOIN categories c ON l.category_id = c.id WHERE l.user_id = ?`;
  const params = [req.user.id];
  if (status) { query += ' AND l.status = ?'; params.push(status); }
  query += ' ORDER BY l.created_at DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), Number(offset));

  try {
    const [rows] = await pool.query(query, params);
    const [[{ total }]] = await pool.query(
      'SELECT COUNT(*) as total FROM laporan WHERE user_id = ?' + (status ? ' AND status = ?' : ''),
      status ? [req.user.id, status] : [req.user.id]
    );
    res.json({ data: rows, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getMyLaporanDetail = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT l.*, c.name as category_name, u.name as handler_name
       FROM laporan l
       LEFT JOIN categories c ON l.category_id = c.id
       LEFT JOIN users u ON l.handled_by = u.id
       WHERE l.id = ? AND l.user_id = ?`,
      [req.params.id, req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Laporan tidak ditemukan' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getAllLaporan = async (req, res) => {
  const { status, category_id, page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;
  let query = `SELECT l.id, l.ticket_number, l.title, c.name as category, l.status, l.priority, l.created_at,
    u.name as reporter_name FROM laporan l
    JOIN users u ON l.user_id = u.id
    LEFT JOIN categories c ON l.category_id = c.id WHERE 1=1`;
  const params = [];
  if (status) { query += ' AND l.status = ?'; params.push(status); }
  if (category_id) { query += ' AND l.category_id = ?'; params.push(category_id); }
  query += ' ORDER BY l.created_at DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), Number(offset));

  try {
    const [rows] = await pool.query(query, params);
    let countQuery = 'SELECT COUNT(*) as total FROM laporan WHERE 1=1';
    const countParams = [];
    if (status) { countQuery += ' AND status = ?'; countParams.push(status); }
    if (category_id) { countQuery += ' AND category_id = ?'; countParams.push(category_id); }
    const [[{ total }]] = await pool.query(countQuery, countParams);
    res.json({ data: rows, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getLaporanDetail = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT l.*, c.name as category_name,
       u.name as reporter_name, u.email as reporter_email, u.phone as reporter_phone,
       h.name as handler_name FROM laporan l
       JOIN users u ON l.user_id = u.id
       LEFT JOIN categories c ON l.category_id = c.id
       LEFT JOIN users h ON l.handled_by = h.id
       WHERE l.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Laporan tidak ditemukan' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const updateLaporanStatus = async (req, res) => {
  const { status, admin_note, priority } = req.body;
  const validStatus = ['pending', 'proses', 'selesai', 'ditolak'];
  if (status && !validStatus.includes(status))
    return res.status(400).json({ message: 'Status tidak valid' });

  try {
    const fields = [];
    const params = [];
    if (status) { fields.push('status = ?'); params.push(status); }
    if (admin_note !== undefined) { fields.push('admin_note = ?'); params.push(admin_note); }
    if (priority) { fields.push('priority = ?'); params.push(priority); }
    fields.push('handled_by = ?');
    params.push(req.user.id);
    params.push(req.params.id);
    await pool.query(`UPDATE laporan SET ${fields.join(', ')} WHERE id = ?`, params);
    res.json({ message: 'Laporan berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { createLaporan, getMyLaporan, getMyLaporanDetail, getAllLaporan, getLaporanDetail, updateLaporanStatus };
