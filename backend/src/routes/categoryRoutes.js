const router = require('express').Router();
const authenticate = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');
const { getAllCategories, createCategory, updateCategory, deleteCategory } = require('../controllers/categoryController');

router.get('/', authenticate, getAllCategories);
router.post('/', authenticate, authorize('admin', 'superadmin'), createCategory);
router.put('/:id', authenticate, authorize('admin', 'superadmin'), updateCategory);
router.delete('/:id', authenticate, authorize('superadmin'), deleteCategory);

module.exports = router;
