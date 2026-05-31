/**
 * Task Routes
 * GET  /api/tasks            → list all tasks (with filters)
 * GET  /api/tasks/:id        → get task by ID
 * POST /api/tasks            → create a new task
 * PUT  /api/tasks/:id        → update task (status, priority, etc.)
 * DELETE /api/tasks/:id      → delete a task
 * GET  /api/tasks/stats      → task summary statistics
 */

const express = require('express');
const router = express.Router();
const { body, query, validationResult } = require('express-validator');
const store = require('../models/store');

// ─── Validation Rules ──────────────────────────────────────
const taskValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 100 }).withMessage('Title must be 3–100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description max 500 characters'),

  body('status')
    .optional()
    .isIn(['todo', 'in-progress', 'done', 'cancelled'])
    .withMessage('Status must be: todo | in-progress | done | cancelled'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be: low | medium | high | urgent'),

  body('userId')
    .notEmpty().withMessage('userId is required')
    .custom(id => {
      if (!store.users.find(u => u.id === id)) {
        throw new Error('User does not exist');
      }
      return true;
    }),

  body('dueDate')
    .optional()
    .isISO8601().withMessage('dueDate must be a valid date (YYYY-MM-DD)'),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// ─── GET /api/tasks/stats ─────────────────────────────────
// Must be defined BEFORE /:id to avoid route conflict
router.get('/stats', (req, res) => {
  const tasks = store.tasks;
  const stats = {
    total: tasks.length,
    byStatus: {
      todo: tasks.filter(t => t.status === 'todo').length,
      'in-progress': tasks.filter(t => t.status === 'in-progress').length,
      done: tasks.filter(t => t.status === 'done').length,
      cancelled: tasks.filter(t => t.status === 'cancelled').length,
    },
    byPriority: {
      urgent: tasks.filter(t => t.priority === 'urgent').length,
      high: tasks.filter(t => t.priority === 'high').length,
      medium: tasks.filter(t => t.priority === 'medium').length,
      low: tasks.filter(t => t.priority === 'low').length,
    },
    completionRate: tasks.length
      ? Math.round((tasks.filter(t => t.status === 'done').length / tasks.length) * 100) + '%'
      : '0%',
  };

  res.json({ success: true, data: stats });
});

// ─── GET /api/tasks ───────────────────────────────────────
router.get('/', (req, res) => {
  const { status, priority, userId } = req.query;
  let result = [...store.tasks];

  if (status)   result = result.filter(t => t.status === status);
  if (priority) result = result.filter(t => t.priority === priority);
  if (userId)   result = result.filter(t => t.userId === userId);

  // Attach user info
  const enriched = result.map(t => ({
    ...t,
    user: store.users.find(u => u.id === t.userId) || null,
  }));

  res.json({ success: true, count: enriched.length, data: enriched });
});

// ─── GET /api/tasks/:id ───────────────────────────────────
router.get('/:id', (req, res) => {
  const task = store.tasks.find(t => t.id === req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }
  const user = store.users.find(u => u.id === task.userId);
  res.json({ success: true, data: { ...task, user } });
});

// ─── POST /api/tasks ──────────────────────────────────────
router.post('/', taskValidation, validate, (req, res) => {
  const { title, description = '', status = 'todo', priority = 'medium', userId, dueDate } = req.body;

  const newTask = {
    id: store.generateId(),
    title,
    description,
    status,
    priority,
    userId,
    dueDate: dueDate || null,
    createdAt: new Date().toISOString(),
  };

  store.tasks.push(newTask);

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: newTask,
  });
});

// ─── PUT /api/tasks/:id ───────────────────────────────────
router.put('/:id', [
  body('title').optional().trim().isLength({ min: 3, max: 100 }),
  body('status').optional().isIn(['todo', 'in-progress', 'done', 'cancelled']),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('dueDate').optional().isISO8601(),
], validate, (req, res) => {
  const idx = store.tasks.findIndex(t => t.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }

  const { title, description, status, priority, dueDate } = req.body;
  store.tasks[idx] = {
    ...store.tasks[idx],
    ...(title !== undefined && { title }),
    ...(description !== undefined && { description }),
    ...(status !== undefined && { status }),
    ...(priority !== undefined && { priority }),
    ...(dueDate !== undefined && { dueDate }),
    updatedAt: new Date().toISOString(),
  };

  res.json({ success: true, message: 'Task updated', data: store.tasks[idx] });
});

// ─── DELETE /api/tasks/:id ────────────────────────────────
router.delete('/:id', (req, res) => {
  const idx = store.tasks.findIndex(t => t.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }
  const deleted = store.tasks.splice(idx, 1)[0];
  res.json({ success: true, message: 'Task deleted', data: deleted });
});

module.exports = router;
