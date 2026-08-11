const router = require('express').Router({ mergeParams: true });
const authenticate = require('../middlewares/authMiddleware');
const { getComments, addComment, deleteComment } = require('../controllers/commentController');

router.get('/', authenticate, getComments);
router.post('/', authenticate, addComment);
router.delete('/:id', authenticate, deleteComment);

module.exports = router;
