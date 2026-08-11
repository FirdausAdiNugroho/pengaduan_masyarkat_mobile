const pool = require('../config/db');

const getUserDashboard = async (req, res) => {
  try {
    const [[stats]] = await pool.query(
      `SELECT COUNT(*) as total,
        SUM(status = 'pending') as pending,
        SUM(status = 'proses') as proses,
        SUM(status = 'selesai') as selesai,
        SUM(status = 'ditolak') as ditolak
       FROM laporan WHERE user_id = ?`,
      [req.user.id]
    );
    const [recent] = await pool.query(
      `SELECT l.id, l.ticket_number, l.title, l.status, l.created_at, c.name as category
       FROM laporan l LEFT JOIN categories c ON l.category_id = c.id
       WHERE l.user_id = ? ORDER BY l.created_at DESC LIMIT 5`,
      [req.user.id]
    );
    res.json({ stats, recent });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getAdminDashboard = async (req, res) => {
  try {
    const [[stats]] = await pool.query(
      `SELECT COUNT(*) as total,
        SUM(status = 'pending') as pending,
        SUM(status = 'proses') as proses,
        SUM(status = 'selesai') as selesai,
        SUM(status = 'ditolak') as ditolak
       FROM laporan`
    );
    const [[userStats]] = await pool.query(
      `SELECT COUNT(*) as total_users,
        SUM(role = 'user') as total_user,
        SUM(role = 'admin') as total_admin
       FROM users`
    );
    const [byCategory] = await pool.query(
      `SELECT c.name as category, COUNT(l.id) as total
       FROM categories c LEFT JOIN laporan l ON l.category_id = c.id
       GROUP BY c.id, c.name`
    );
    const [recent] = await pool.query(
      `SELECT l.id, l.ticket_number, l.title, l.status, l.priority, l.created_at,
       u.name as reporter_name, c.name as category
       FROM laporan l
       JOIN users u ON l.user_id = u.id
       LEFT JOIN categories c ON l.category_id = c.id
       ORDER BY l.created_at DESC LIMIT 10`
    );
    res.json({ stats, userStats, byCategory, recent });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getUserDashboard, getAdminDashboard };
