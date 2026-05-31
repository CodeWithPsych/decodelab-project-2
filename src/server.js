/**
 * TaskFlow Backend API
 * A RESTful API for managing users and tasks
 * Built with Node.js + Express
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const userRoutes = require('./routes/users');
const taskRoutes = require('./routes/tasks');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { requestLogger } = require('./middleware/logger');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── MIDDLEWARE ───────────────────────────────────────────
app.use(helmet());                        // Security headers
app.use(cors());                          // Cross-origin requests
app.use(express.json());                  // Parse JSON bodies
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);                   // Log every request

// ─── HEALTH CHECK ─────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    name: 'TaskFlow API',
    version: '1.0.0',
    status: 'running',
    timestamp: new Date().toISOString(),
    endpoints: {
      users: '/api/users',
      tasks: '/api/tasks',
      health: '/api/health',
    },
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime().toFixed(2) + 's',
    memory: process.memoryUsage().heapUsed,
    timestamp: new Date().toISOString(),
  });
});

// ─── ROUTES ───────────────────────────────────────────────
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);

// ─── ERROR HANDLING ───────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── START ────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 TaskFlow API running on http://localhost:${PORT}`);
  console.log(`📋 Endpoints: /api/users  /api/tasks  /api/health\n`);
});

module.exports = app;
