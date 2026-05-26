const express = require('express');
const router = express.Router();
const validateObjectId = require('../middleware/validateObjectId');
const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  getStats
} = require('../controllers/taskController');

// 1. Statistics route (must reside before parameter routes to prevent capture)
router.route('/stats').get(getStats);

// 2. Base resource routes (/bfhl/tasks)
router.route('/')
  .post(createTask)
  .get(getTasks);

// 3. ID-specific routes (/bfhl/tasks/:id)
router.route('/:id')
  .patch(validateObjectId, updateTask)
  .delete(validateObjectId, deleteTask);

module.exports = router;
