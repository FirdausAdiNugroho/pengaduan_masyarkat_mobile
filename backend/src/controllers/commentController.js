const pool = require('../config/db');

const getComments = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT k.*, u.name as user_name, u.avatar, u.role
       FROM komentar k JOIN users u ON k.user_id = u.id
       WHERE k.laporan_id = ? ORDER BY k.created_at ASC`,
      [req.params.laporanId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const addComment = async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ message: 'Pesan tidak boleh kosong' });
  try {
    if (req.user.role === 'user') {
      const [rows] = await pool.query(
        'SELECT id FROM laporan WHERE id = ? AND user_id = ?',
        [req.params.laporanId, req.user.id]
      );
      if (rows.length === 0) return res.status(403).json({ message: 'Akses ditolak' });
    }
    const [result] = await pool.query(
      'INSERT INTO komentar (laporan_id, user_id, message) VALUES (?, ?, ?)',
      [req.params.laporanId, req.user.id, message]
    );
    res.status(201).json({ message: 'Komentar berhasil ditambahkan', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const deleteComment = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT user_id FROM komentar WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Komentar tidak ditemukan' });
    if (req.user.role === 'user' && rows[0].user_id !== req.user.id)
      return res.status(403).json({ message: 'Akses ditolak' });
    await pool.query('DELETE FROM komentar WHERE id = ?', [req.params.id]);
    res.json({ message: 'Komentar berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getComments, addComment, deleteComment };
