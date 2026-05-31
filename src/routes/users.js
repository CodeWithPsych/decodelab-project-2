/**
 * User Routes
 * GET  /api/users         → list all users
 * GET  /api/users/:id     → get user by ID
 * POST /api/users         → create a new user
 * PUT  /api/users/:id     → update a user
 * DELETE /api/users/:id  → delete a user
 */

const express = require('express');
const router = express.Router();
const { body, param, validationResult } = require('express-validator');
const store = require('../models/store');

// ─── Validation Rules ──────────────────────────────────────
const userValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Must be a valid email address')
    .normalizeEmail(),

  body('role')
    .optional()
    .isIn(['admin', 'user', 'moderator'])
    .withMessage('Role must be admin, user, or moderator'),
];

// ─── Helper: check validation errors ─────────────────────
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

// ─── GET /api/users ───────────────────────────────────────
router.get('/', (req, res) => {
  const { role, search } = req.query;
  let result = [...store.users];

  // Filter by role
  if (role) result = result.filter(u => u.role === role);

  // Search by name or email
  if (search) {
    const q = search.toLowerCase();
    result = result.filter(u =>
      u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }

  res.json({
    success: true,
    count: result.length,
    data: result,
  });
});

// ─── GET /api/users/:id ───────────────────────────────────
router.get('/:id', (req, res) => {
  const user = store.users.find(u => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  // Include user's tasks
  const tasks = store.tasks.filter(t => t.userId === user.id);
  res.json({ success: true, data: { ...user, tasks } });
});

// ─── POST /api/users ──────────────────────────────────────
router.post('/', userValidation, validate, (req, res) => {
  const { name, email, role = 'user' } = req.body;

  // Check duplicate email
  if (store.users.find(u => u.email === email)) {
    return res.status(409).json({
      success: false,
      message: 'A user with this email already exists',
    });
  }

  const newUser = {
    id: store.generateId(),
    name,
    email,
    role,
    createdAt: new Date().toISOString(),
  };

  store.users.push(newUser);

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: newUser,
  });
});

// ─── PUT /api/users/:id ───────────────────────────────────
router.put('/:id', [
  body('name').optional().trim().isLength({ min: 2, max: 50 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('role').optional().isIn(['admin', 'user', 'moderator']),
], validate, (req, res) => {
  const idx = store.users.findIndex(u => u.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  const { name, email, role } = req.body;
  if (email && store.users.find((u, i) => u.email === email && i !== idx)) {
    return res.status(409).json({ success: false, message: 'Email already in use' });
  }

  store.users[idx] = {
    ...store.users[idx],
    ...(name && { name }),
    ...(email && { email }),
    ...(role && { role }),
    updatedAt: new Date().toISOString(),
  };

  res.json({ success: true, message: 'User updated', data: store.users[idx] });
});

// ─── DELETE /api/users/:id ────────────────────────────────
router.delete('/:id', (req, res) => {
  const idx = store.users.findIndex(u => u.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  const deleted = store.users.splice(idx, 1)[0];
  res.json({ success: true, message: 'User deleted', data: deleted });
});

module.exports = router;
