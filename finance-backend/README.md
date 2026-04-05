# Finance Data Processing and Access Control Backend

A RESTful backend API for a finance dashboard system with role-based access control, built with Node.js, Express, and SQLite.

---

## Tech Stack

| Layer      | Choice                  | Reason                                      |
|------------|-------------------------|---------------------------------------------|
| Runtime    | Node.js                 | Widely used, async-friendly                 |
| Framework  | Express                 | Minimal, flexible, easy to structure        |
| Database   | SQLite (better-sqlite3) | No setup required, file-based, fast         |
| Auth       | JWT                     | Stateless, easy to test                     |
| Validation | Zod                     | Schema-first, great error messages          |
| Hashing    | bcryptjs                | Industry standard for password hashing      |

---

## Setup

### 1. Clone and install

```bash
git clone <your-repo-url>
cd finance-backend
npm install
```

### 2. Configure environment

Create a `.env` file in the root:

```env
PORT=3000
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRES_IN=7d
DB_PATH=./finance.db
NODE_ENV=development
```

### 3. Start the server

```bash
# Development (auto-restart)
npm run dev

# Production
npm start
```

The server starts at `http://localhost:3000`.
A `finance.db` file is created automatically on first run.

### 4. Default admin account

```
Email:    admin@finance.com
Password: admin123
```

---

## Project Structure

```
finance-backend/
├── src/
│   ├── config/
│   │   ├── db.js              # Database connection
│   │   └── initDb.js          # Schema creation + seed
│   ├── controllers/           # Handle req/res, call services
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   ├── transactionController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── auth.js            # JWT verification
│   │   ├── roleGuard.js       # Role-based access control
│   │   └── validate.js        # Zod input validation
│   ├── models/                # All SQL queries live here
│   │   ├── transaction.js
│   │   └── user.js
│   ├── routes/                # Route definitions
│   │   ├── auth.js
│   │   ├── dashboard.js
│   │   ├── transactions.js
│   │   └── users.js
│   ├── services/              # Business logic
│   │   ├── authService.js
│   │   ├── dashboardService.js
│   │   ├── transactionService.js
│   │   └── userService.js
│   ├── utils/
│   │   ├── errors.js          # Custom error classes
│   │   └── validators.js      # Zod schemas
│   └── app.js                 # Express app setup
├── .env
├── package.json
├── README.md
└── server.js                  # Entry point
```

---

## Role Permissions

| Action                         | Viewer | Analyst | Admin |
|--------------------------------|--------|---------|-------|
| Login / view own profile       | ✅     | ✅      | ✅    |
| View own transactions          | ✅     | ✅      | ✅    |
| View dashboard summary         | ✅     | ✅      | ✅    |
| View recent activity           | ✅     | ✅      | ✅    |
| Create / update transactions   | ❌     | ✅      | ✅    |
| Delete transactions            | ❌     | ✅      | ✅    |
| View category / trend data     | ❌     | ✅      | ✅    |
| View all users                 | ❌     | ❌      | ✅    |
| Create / delete users          | ❌     | ❌      | ✅    |
| View all transactions (global) | ❌     | ❌      | ✅    |

---

## Assumptions Made

- A user can only have one role at a time (viewer / analyst / admin)
- Viewers can read their own transactions but cannot create or modify any
- Analysts can create, update, and soft-delete their own transactions
- Admins have full access across all users and records
- Deleting a transaction is a soft delete — data is retained, marked `is_deleted = 1`
- Amounts are always stored as positive numbers; the `type` field determines income vs expense
- Dates must follow `YYYY-MM-DD` format
- Dashboard data is scoped to the requesting user unless the requester is an admin

---

## API Reference

All protected routes require this header:

```
Authorization: Bearer <token>
```

All responses follow this shape:

```json
{ "success": true,  "data": { ... } }
{ "success": false, "error": "message" }
```

---

### Auth

#### `POST /api/auth/register`

Register a new user. Role defaults to `viewer`.

**Body:**
```json
{
  "name": "Partha",
  "email": "partha@example.com",
  "password": "secret123",
  "role": "analyst"
}
```

**Response `201`:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 2,
      "name": "Partha",
      "email": "partha@example.com",
      "role": "analyst",
      "status": "active"
    },
    "token": "eyJhbGci..."
  }
}
```

---

#### `POST /api/auth/login`

**Body:**
```json
{
  "email": "admin@finance.com",
  "password": "admin123"
}
```

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "user": { "id": 1, "name": "Super Admin", "role": "admin" },
    "token": "eyJhbGci..."
  }
}
```

---

#### `GET /api/auth/me` 🔒

Returns the currently authenticated user's profile.

---

### Users 🔒

#### `GET /api/users` — Admin only

Returns a paginated list of all users.

Query params: `page`, `limit`

**Response:**
```json
{
  "success": true,
  "data": {
    "rows": [{ "id": 1, "name": "Super Admin", "role": "admin", "status": "active" }],
    "total": 1,
    "page": 1,
    "limit": 20
  }
}
```

---

#### `POST /api/users` — Admin only

Create a new user directly.

**Body:**
```json
{
  "name": "John Viewer",
  "email": "john@example.com",
  "password": "pass123",
  "role": "viewer"
}
```

---

#### `GET /api/users/:id` — Analyst+

Get a single user by ID.

---

#### `PATCH /api/users/:id` — Self or Admin

Update user fields. Non-admins can only update their own `name` and `email`. Admins can also update `role` and `status`.

**Body (any subset):**
```json
{
  "name": "New Name",
  "role": "analyst",
  "status": "inactive"
}
```

---

#### `DELETE /api/users/:id` — Admin only

Permanently delete a user. Admins cannot delete themselves.

---

### Transactions 🔒

#### `GET /api/transactions`

Returns transactions. Admins see all; others see only their own.

**Query params:**

| Param       | Example      | Description               |
|-------------|--------------|---------------------------|
| `type`      | `income`     | Filter by income/expense  |
| `category`  | `salary`     | Filter by category        |
| `date_from` | `2024-01-01` | Start date (YYYY-MM-DD)   |
| `date_to`   | `2024-12-31` | End date (YYYY-MM-DD)     |
| `page`      | `1`          | Page number               |
| `limit`     | `20`         | Results per page          |

---

#### `GET /api/transactions/:id`

Get a single transaction. Non-admins cannot access other users' records.

---

#### `POST /api/transactions` — Analyst+

**Body:**
```json
{
  "amount": 5000,
  "type": "income",
  "category": "salary",
  "date": "2024-04-01",
  "notes": "April salary"
}
```

**Response `201`:**
```json
{
  "success": true,
  "data": {
    "transaction": {
      "id": 1,
      "user_id": 2,
      "amount": 5000,
      "type": "income",
      "category": "salary",
      "date": "2024-04-01",
      "notes": "April salary"
    }
  }
}
```

---

#### `PATCH /api/transactions/:id` — Analyst+

Update any subset of fields. Non-admins can only update their own transactions.

**Body (any subset):**
```json
{
  "amount": 5500,
  "notes": "Updated amount"
}
```

---

#### `DELETE /api/transactions/:id` — Analyst+

Soft deletes the record. Data is retained in the DB with `is_deleted = 1`.

---

### Dashboard 🔒

All dashboard data is scoped to the requesting user unless they are an admin.

#### `GET /api/dashboard`

Returns the full dashboard in one call — summary, categories, trends, and recent activity.

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_income": 15000,
      "total_expenses": 8000,
      "net_balance": 7000,
      "total_transactions": 12
    },
    "category_totals": [
      { "category": "salary", "type": "income", "total": 15000, "count": 3 }
    ],
    "monthly_trends": [
      { "month": "2024-01", "income": 5000, "expenses": 2000 }
    ],
    "recent_activity": [
      { "id": 12, "amount": 200, "type": "expense", "category": "food", "date": "2024-04-05" }
    ]
  }
}
```

---

#### `GET /api/dashboard/summary`

Returns total income, total expenses, net balance, and transaction count.

---

#### `GET /api/dashboard/recent?limit=5`

Returns the most recent transactions. Default limit is 5.

---

#### `GET /api/dashboard/categories` — Analyst+

Returns totals grouped by category and type.

---

#### `GET /api/dashboard/trends?months=6` — Analyst+

Returns monthly income vs expenses for the last N months. Default is 6.

---

## Error Responses

| Status | Meaning                                    |
|--------|--------------------------------------------|
| 400    | Validation failed — check `details` array  |
| 401    | Not authenticated or token expired         |
| 403    | Authenticated but not authorized           |
| 404    | Resource not found                         |
| 409    | Conflict — e.g. email already exists       |
| 500    | Unexpected server error                    |

**Validation error example:**
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    { "field": "amount", "message": "Amount must be positive" },
    { "field": "date",   "message": "Date must be YYYY-MM-DD" }
  ]
}
```

---

## Design Decisions

**Why SQLite?**
No external database setup needed. `better-sqlite3` is synchronous and extremely fast for this scale. The `.db` file can be inspected visually using DB Browser for SQLite.

**Why soft delete?**
Financial records should never be permanently erased — this is standard practice in finance systems. Deleted records stay in the DB with `is_deleted = 1` and are filtered out of all queries automatically.

**Why JWT?**
Stateless auth fits a REST API well. No session store needed. The token carries the user's role so middleware can make access decisions without an extra DB call.

**Why Zod?**
Schemas serve as both runtime validation and implicit documentation. Error messages are structured and consistent out of the box, and unknown fields are stripped automatically.

**Why a service layer?**
Keeps controllers thin — they only handle req/res. All business logic lives in services, making it testable in isolation without spinning up an HTTP server.