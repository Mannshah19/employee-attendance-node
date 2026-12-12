# Employee Attendance API

REST API for managing faculty authentication and daily attendance records, built with Node.js, Express, and MongoDB.

## Tech Stack

- Node.js & Express
- MongoDB & Mongoose
- JSON Web Tokens (`jsonwebtoken`)
- Password hashing (`bcryptjs`)
- Environment config (`dotenv`)

## Project Structure

```text
.
├── config/
│   └── db.js
├── controllers/
│   ├── attendanceController.js
│   └── authController.js
├── middleware/
│   └── auth.js
├── models/
│   ├── Attendance.js
│   └── Faculty.js
├── routes/
│   ├── attendanceRoutes.js
│   └── authRoutes.js
├── .env
├── package.json
└── server.js
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure `.env` in the project root:

```env
MONGO_URI=mongodb://127.0.0.1:27017/attendance_db
PORT=8000
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
```

3. Start the server:

```bash
npm run dev
```

For production:

```bash
npm start
```

The server runs on `http://localhost:8000` by default.

## Authentication

Protected routes require a Bearer token in the `Authorization` header:

```text
Authorization: Bearer <token>
```

## API Endpoints

### Auth (`/api/auth`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a faculty account |
| `POST` | `/api/auth/login` | Public | Login and receive a JWT token |
| `GET` | `/api/auth/profile` | Protected | Get the logged-in faculty profile |

**Register body (`POST /api/auth/register`)**

```json
{
  "name": "Dr. John Doe",
  "email": "john@college.edu",
  "password": "Password123",
  "confirmPassword": "Password123",
  "department": "Computer Science",
  "designation": "Professor"
}
```

**Login body (`POST /api/auth/login`)**

```json
{
  "email": "john@college.edu",
  "password": "Password123"
}
```

### Attendance (`/api/attendance`)

All attendance endpoints require a valid JWT token. Duplicate entries for the same faculty and date (`YYYY-MM-DD`) are rejected with `409 Conflict`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/attendance/mark` | Protected | Mark attendance (defaults to today) |
| `PUT` | `/api/attendance/checkout` | Protected | Set check-out time for today |
| `GET` | `/api/attendance/today` | Protected | Get today's attendance |
| `GET` | `/api/attendance` | Protected | Get attendance with optional filters |
| `GET` | `/api/attendance/:id` | Protected | Get a single attendance record |
| `PUT` | `/api/attendance/:id` | Protected | Update an attendance record |
| `DELETE` | `/api/attendance/:id` | Protected | Delete an attendance record |

**Mark attendance body (`POST /api/attendance/mark`)**

```json
{
  "status": "Present",
  "remarks": "On time"
}
```

Allowed `status` values: `Present`, `Absent`, `Late`, `Half-Day`, `Leave`. You can also pass an explicit `"date": "YYYY-MM-DD"`.

**Filtering (`GET /api/attendance`)**

- Exact date: `/api/attendance?date=2026-12-12`
- Date range: `/api/attendance?startDate=2026-12-01&endDate=2026-12-31`
- Status: `/api/attendance?status=Present`
- Admin faculty filter: `/api/attendance?facultyId=<id>`
