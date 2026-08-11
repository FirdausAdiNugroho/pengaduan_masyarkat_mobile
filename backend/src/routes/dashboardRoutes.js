const router = require('express').Router();
const authenticate = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');
const { getUserDashboard, getAdminDashboard } = require('../controllers/dashboardController');

router.get('/user', authenticate, getUserDashboard);
router.get('/admin', authenticate, authorize('admin', 'superadmin'), getAdminDashboard);

module.exports = router;
