const router = require('express').Router();
const authenticate = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');
const { uploadLaporan } = require('../middlewares/uploadMiddleware');
const {
  createLaporan, getMyLaporan, getMyLaporanDetail,
  getAllLaporan, getLaporanDetail, updateLaporanStatus,
} = require('../controllers/laporanController');

// User
router.post('/', authenticate, uploadLaporan.single('attachment'), createLaporan);
router.get('/my', authenticate, getMyLaporan);
router.get('/my/:id', authenticate, getMyLaporanDetail);

// Admin & Superadmin
router.get('/', authenticate, authorize('admin', 'superadmin'), getAllLaporan);
router.get('/:id', authenticate, authorize('admin', 'superadmin'), getLaporanDetail);
router.patch('/:id/status', authenticate, authorize('admin', 'superadmin'), updateLaporanStatus);

module.exports = router;
