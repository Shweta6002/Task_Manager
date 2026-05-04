const express = require('express');
const { body } = require('express-validator');
const {
  getTasks, createTask, getTask,
  updateTask, deleteTask, addComment, getDashboardStats
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/dashboard/stats', getDashboardStats);

router.route('/')
  .get(getTasks)
  .post([
    body('title').trim().notEmpty().withMessage('Task title is required'),
    body('project').notEmpty().withMessage('Project is required')
  ], createTask);

router.route('/:id')
  .get(getTask)
  .put(updateTask)
  .delete(deleteTask);

router.post('/:id/comments', addComment);

module.exports = router;