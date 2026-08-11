const router = require('express').Router();
const authenticate = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');
const { uploadAvatar } = require('../middlewares/uploadMiddleware');
const { getProfile, updateProfile, updatePassword, getAllUsers, updateUserRole, deleteUser } = require('../controllers/userController');

router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, uploadAvatar.single('avatar'), updateProfile);
router.put('/profile/password', authenticate, updatePassword);

router.get('/', authenticate, authorize('superadmin'), getAllUsers);
router.patch('/:id/role', authenticate, authorize('superadmin'), updateUserRole);
router.delete('/:id', authenticate, authorize('superadmin'), deleteUser);

module.exports = router;
