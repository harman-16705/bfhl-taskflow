const Task = require('../models/Task');
const calculatePriorityScore = require('../utils/calculatePriorityScore');

/**
 * @desc    Create a new task
 * @route   POST /bfhl/tasks
 * @access  Public
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, importance, dueDate } = req.body;

    // Create the task (triggers Mongoose schema validation)
    const task = await Task.create({
      title,
      description,
      importance,
      dueDate
    });

    // Calculate dynamic priority score
    const taskObj = task.toObject();
    taskObj.priorityScore = calculatePriorityScore(
      taskObj.importance,
      taskObj.dueDate,
      taskObj.status
    );

    res.status(201).json({
      success: true,
      data: taskObj
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all tasks with optional filters, sorted by priorityScore DESC
 * @route   GET /bfhl/tasks
 * @access  Public
 */
const getTasks = async (req, res, next) => {
  try {
    const { status, minImportance } = req.query;
    const filterQuery = {};

    // 1. Apply status filter if present
    if (status) {
      filterQuery.status = status;
    }

    // 2. Apply minImportance filter if present
    if (minImportance) {
      const parsedImportance = parseInt(minImportance, 10);
      if (!isNaN(parsedImportance)) {
        filterQuery.importance = { $gte: parsedImportance };
      }
    }

    // Fetch tasks matching filters
    const tasks = await Task.find(filterQuery);

    // 3. Compute priorityScore dynamically for all fetched tasks
    const tasksWithScores = tasks.map((task) => {
      const taskObj = task.toObject();
      taskObj.priorityScore = calculatePriorityScore(
        taskObj.importance,
        taskObj.dueDate,
        taskObj.status
      );
      return taskObj;
    });

    // 4. Sort in-memory by priorityScore DESC
    tasksWithScores.sort((a, b) => b.priorityScore - a.priorityScore);

    res.status(200).json({
      success: true,
      count: tasksWithScores.length,
      data: tasksWithScores
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a task by ID
 * @route   PATCH /bfhl/tasks/:id
 * @access  Public
 */
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, importance, dueDate, status } = req.body;

    // Retrieve and update the task. Enforce Mongoose validations on modified fields.
    const task = await Task.findByIdAndUpdate(
      id,
      { title, description, importance, dueDate, status },
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Calculate dynamic priority score on updated task
    const taskObj = task.toObject();
    taskObj.priorityScore = calculatePriorityScore(
      taskObj.importance,
      taskObj.dueDate,
      taskObj.status
    );

    res.status(200).json({
      success: true,
      data: taskObj
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a task by ID
 * @route   DELETE /bfhl/tasks/:id
 * @access  Public
 */
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    const task = await Task.findByIdAndDelete(id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get aggregated tasks statistics
 * @route   GET /bfhl/tasks/stats
 * @access  Public
 * @note    Uses MongoDB Aggregation Pipeline ONLY ($facet, $group, $match, $cond)
 */
const getStats = async (req, res, next) => {
  try {
    const now = new Date();

    const statsResult = await Task.aggregate([
      {
        $facet: {
          // Sub-pipeline 1: Primary Metrics Summary
          summary: [
            {
              $group: {
                _id: null,
                totalTasks: { $sum: 1 },
                pendingTasks: {
                  $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                },
                completedTasks: {
                  $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
                },
                averageImportance: { $avg: '$importance' },
                overdueTasks: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $eq: ['$status', 'pending'] },
                          { $lt: ['$dueDate', now] }
                        ]
                      },
                      1,
                      0
                    ]
                  }
                }
              }
            }
          ],
          // Sub-pipeline 2: Group by Importance score
          importanceGroups: [
            {
              $group: {
                _id: '$importance',
                count: { $sum: 1 }
              }
            },
            {
              $sort: { _id: 1 }
            }
          ]
        }
      }
    ]);

    // Extract values safely, inserting fallback defaults if the database is empty
    const result = statsResult[0];
    const summary = result.summary[0] || {
      totalTasks: 0,
      pendingTasks: 0,
      completedTasks: 0,
      averageImportance: 0,
      overdueTasks: 0
    };

    const tasksByImportance = result.importanceGroups || [];

    res.status(200).json({
      success: true,
      data: {
        totalTasks: summary.totalTasks,
        pendingTasks: summary.pendingTasks,
        completedTasks: summary.completedTasks,
        averageImportance: parseFloat((summary.averageImportance || 0).toFixed(2)),
        overdueTasks: summary.overdueTasks,
        tasksByImportance
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  getStats
};
