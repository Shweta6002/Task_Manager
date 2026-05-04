const express = require('express');
const { getAllUsers, searchUsers, updateUserRole, deleteUser } = require('../controllers/userController');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/search', searchUsers);
router.get('/', requireRole('admin'), getAllUsers);
router.put('/:id/role', requireRole('admin'), updateUserRole);
router.delete('/:id', requireRole('admin'), deleteUser);

module.exports = router;