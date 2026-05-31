/**
 * In-memory data store
 * In production, replace this with a real database (MongoDB, PostgreSQL, etc.)
 */

const { v4: uuidv4 } = require('uuid');

// Seed data
const users = [
  {
    id: 'u1',
    name: 'Alice Johnson',
    email: 'alice@example.com',
    role: 'admin',
    createdAt: new Date('2026-01-10').toISOString(),
  },
  {
    id: 'u2',
    name: 'Bob Smith',
    email: 'bob@example.com',
    role: 'user',
    createdAt: new Date('2026-02-14').toISOString(),
  },
  {
    id: 'u3',
    name: 'Carol White',
    email: 'carol@example.com',
    role: 'user',
    createdAt: new Date('2026-03-01').toISOString(),
  },
];

const tasks = [
  {
    id: 't1',
    title: 'Design new landing page',
    description: 'Create mockups in Figma for the new homepage',
    status: 'in-progress',
    priority: 'high',
    userId: 'u1',
    dueDate: '2026-06-01',
    createdAt: new Date().toISOString(),
  },
  {
    id: 't2',
    title: 'Fix login bug',
    description: 'Users report OAuth redirect fails on mobile',
    status: 'todo',
    priority: 'urgent',
    userId: 'u2',
    dueDate: '2026-05-31',
    createdAt: new Date().toISOString(),
  },
  {
    id: 't3',
    title: 'Write API documentation',
    description: 'Document all endpoints with request/response examples',
    status: 'todo',
    priority: 'medium',
    userId: 'u1',
    dueDate: '2026-06-10',
    createdAt: new Date().toISOString(),
  },
];

module.exports = {
  users,
  tasks,
  generateId: () => uuidv4(),
};
