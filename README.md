# LessTaxi Mini HR & Attendance Management System

A full-stack HR and attendance management application for LessTaxi. It provides secure role-based access for administrators and employees, employee account management, attendance tracking, attendance history, and monthly attendance reports.

## Project Overview

LessTaxi helps organizations maintain employee accounts and record employee working sessions.

### Administrator

- Sign in securely.
- Create, view, search, edit, and deactivate employee accounts.
- View employee attendance reports for a selected month.
- Review daily sessions, individual session durations, and monthly totals.

### Employee

- Sign in securely.
- Replace a temporary password after the first login.
- Check in and check out.
- Support multiple attendance sessions during the same day.
- View personal attendance history.

## Implemented Features

- JWT authentication and role-based authorization.
- bcrypt password hashing and forced temporary-password replacement.
- Active/inactive employee account handling.
- Employee creation with a one-time temporary password response.
- Employee search by name or employee ID.
- Department filtering on the Employee Management page.
- Employee editing and account deactivation.
- Employee check-in and check-out.
- Prevention of duplicate active check-in sessions.
- Multiple attendance sessions per employee per day.
- Employee dashboard with current attendance status and today's summary.
- Employee attendance history with date-range filtering.
- Admin monthly attendance reports.
- CSV export for attendance reports.
- Responsive React dashboard layout with desktop sidebar and mobile drawer.

## Technology Stack

### Frontend

- React
- Vite
- React Router
- Tailwind CSS
- Inter and Manrope fonts

### Backend

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- dotenv
- CORS

## Project Structure

```text
HR-Attendance-Management-System/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   │   ├── Attendance.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── app.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── config/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── Documentation/
├── System-Design/
└── README.md
```

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB Atlas cluster or a MongoDB database
- A modern browser

## Installation and Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd HR-Attendance-Management-System
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 4. Configure Environment Variables

Create `backend/.env` using the variables described below.

Create `frontend/.env` if the backend API URL differs from the default.

### 5. Start the Backend

```bash
cd ../backend
npm run dev
```

The backend defaults to `http://localhost:5000`.

### 6. Start the Frontend

Open another terminal:

```bash
cd frontend
npm run dev
```

Vite will print the frontend development URL, normally `http://localhost:5173`.

## Environment Variables

### Backend: `backend/.env`

```env
PORT=5000
MONGODB_URI=<mongodb-connection-string>
JWT_SECRET=<secure-random-jwt-secret>
JWT_EXPIRES_IN=1d
```

- `PORT`: Backend server port.
- `MONGODB_URI`: MongoDB Atlas or MongoDB connection string.
- `JWT_SECRET`: Secret used to sign and verify JWTs.
- `JWT_EXPIRES_IN`: JWT lifetime, for example `1d`.

### Frontend: `frontend/.env`

```env
VITE_API_URL=http://localhost:5000/api/v1
```

- `VITE_API_URL`: Base URL for backend API requests.

Never commit `.env` files or real credentials to Git.

## API Documentation

All authenticated requests use:

```http
Authorization: Bearer <jwt-token>
```

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/login` | Public | Authenticate a user and return a JWT and basic user details. |
| `POST` | `/api/v1/auth/change-password` | Authenticated | Replace the current password and clear `mustChangePassword`. |
| `POST` | `/api/v1/auth/logout` | Authenticated | Return logout success; the client removes the stored token. |

### Employees

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/v1/employees` | Admin | Return employee accounts. |
| `GET` | `/api/v1/employees?search=<name>` | Admin | Search employees by name. |
| `GET` | `/api/v1/employees/:id` | Admin | Return one employee without the password hash. |
| `POST` | `/api/v1/employees` | Admin | Create an employee and return a temporary password once. |
| `PUT` | `/api/v1/employees/:id` | Admin | Update employee details. |
| `PATCH` | `/api/v1/employees/:id/deactivate` | Admin | Deactivate an employee without deleting records. |

### Attendance

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/attendance/check-in` | Employee | Create an attendance session using the JWT user identity. |
| `PATCH` | `/api/v1/attendance/check-out` | Employee | Complete the employee's active attendance session. |
| `GET` | `/api/v1/attendance/today` | Employee | Return the authenticated employee's sessions for today. |
| `GET` | `/api/v1/attendance/history?page=<page>&limit=<limit>` | Employee | Return paginated previous and current attendance records. |

### Reports

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/v1/reports/attendance?employeeId=<id>&month=YYYY-MM` | Admin | Return an employee's grouped monthly attendance report. |

## Database Design

### User Collection

The `User` model stores:

- Employee ID for employee accounts.
- Full name, email, phone, department, and designation.
- bcrypt password hash.
- Role: `admin` or `employee`.
- `mustChangePassword`.
- `isActive`.
- Automatic `createdAt` and `updatedAt` timestamps.

Employee email addresses are unique. Employee IDs are unique where present.

### Attendance Collection

The `Attendance` model stores:

- Employee ObjectId reference to `User`.
- Server-generated check-in timestamp.
- Nullable check-out timestamp.
- Automatic timestamps.

An employee may have multiple attendance records. A partial unique index prevents more than one open attendance session with a null check-out for one employee.

## Screenshots

Add application screenshots here after capturing them:

- Login page
- Admin dashboard
- Employee management
- Attendance reports
- Employee dashboard
- Attendance history
- Change password

## Testing

No automated test suite is currently included.

### Manual Testing

1. Start MongoDB, the backend, and the frontend.
2. Sign in with a valid admin account.
3. Create an employee and securely record the temporary password returned once.
4. Sign out and sign in as the employee using the temporary password.
5. Complete the forced password-change flow.
6. Check in and verify the employee dashboard status.
7. Check out and verify session duration.
8. Create another session and verify multiple sessions per day are supported.
9. View employee history and filter by date.
10. As an admin, view the employee in Employee Management and generate a monthly attendance report.
11. Verify an employee cannot access admin routes or another employee's data.
12. Deactivate an employee and verify the account cannot authenticate.

For automated testing, recommended tools include Jest or Vitest for unit/API tests and Playwright for browser flows.

## Author

- **Name:** Add your name
- **GitHub:** Add your GitHub profile URL

## License

Add the applicable project license.
