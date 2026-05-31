# TaskFlow Backend API

A simple, well-structured REST API built with **Node.js + Express**.

## Quick Start

```bash
npm install
npm start          # production
npm run dev        # development with auto-reload (nodemon)
```

Server runs on: `http://localhost:3000`

---

## Project Structure

```
src/
├── server.js              # Entry point, middleware setup
├── models/
│   └── store.js           # In-memory data store (replace with DB)
├── routes/
│   ├── users.js           # User CRUD endpoints
│   └── tasks.js           # Task CRUD endpoints
└── middleware/
    ├── errorHandler.js    # 404 + global error handler
    └── logger.js          # Request logger
```

---

## API Reference

### Root
| Method | Endpoint      | Description          |
|--------|---------------|----------------------|
| GET    | `/`           | API info & endpoints |
| GET    | `/api/health` | Health check         |

### Users `/api/users`
| Method | Endpoint          | Description              |
|--------|-------------------|--------------------------|
| GET    | `/api/users`      | List all users           |
| GET    | `/api/users/:id`  | Get user + their tasks   |
| POST   | `/api/users`      | Create user              |
| PUT    | `/api/users/:id`  | Update user              |
| DELETE | `/api/users/:id`  | Delete user              |

**Query params for GET /api/users:**
- `?role=admin` — filter by role
- `?search=alice` — search by name or email

**POST body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "role": "user"
}
```

### Tasks `/api/tasks`
| Method | Endpoint          | Description           |
|--------|-------------------|-----------------------|
| GET    | `/api/tasks`      | List all tasks        |
| GET    | `/api/tasks/stats`| Completion statistics |
| GET    | `/api/tasks/:id`  | Get single task       |
| POST   | `/api/tasks`      | Create task           |
| PUT    | `/api/tasks/:id`  | Update task           |
| DELETE | `/api/tasks/:id`  | Delete task           |

**Query params for GET /api/tasks:**
- `?status=todo` — filter by status
- `?priority=urgent` — filter by priority
- `?userId=u1` — filter by user

**POST body:**
```json
{
  "title": "Review PR #42",
  "description": "Check code quality and tests",
  "status": "todo",
  "priority": "high",
  "userId": "u1",
  "dueDate": "2026-06-15"
}
```

---

## Validation Rules

| Field       | Rules                                          |
|-------------|------------------------------------------------|
| `name`      | Required, 2–50 characters                     |
| `email`     | Required, valid email format, unique           |
| `role`      | Optional: `admin` \| `user` \| `moderator`    |
| `title`     | Required, 3–100 characters                    |
| `status`    | `todo` \| `in-progress` \| `done` \| `cancelled` |
| `priority`  | `low` \| `medium` \| `high` \| `urgent`       |
| `dueDate`   | ISO 8601 date string (YYYY-MM-DD)             |
| `userId`    | Required, must reference existing user        |

---

## Response Format

All responses follow a consistent shape:

**Success:**
```json
{
  "success": true,
  "count": 3,
  "data": [ ... ]
}
```

**Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Must be a valid email address" }
  ]
}
```

---

## Status Codes Used

| Code | Meaning               |
|------|-----------------------|
| 200  | OK                    |
| 201  | Created               |
| 400  | Bad Request / Validation Error |
| 404  | Not Found             |
| 409  | Conflict (duplicate)  |
| 500  | Internal Server Error |

---

## To connect a real database

Replace `src/models/store.js` with a database client:

**MongoDB (Mongoose):**
```bash
npm install mongoose
```

**PostgreSQL (Prisma):**
```bash
npm install prisma @prisma/client
npx prisma init
```
