# Stellar Attendance - Backend API

Backend server for the Stellar Attendance application built with Node.js, Express, and MongoDB.

## Features

- JWT Authentication
- User Management (CRUD)
- Attendance Tracking with Photo Upload
- Leave/Permission Requests
- Notice Management
- Role-based Access Control (Admin/Employee)
- File Upload Support
- MongoDB Database

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (already created with defaults)

3. Make sure MongoDB is running locally or update `MONGODB_URI` in `.env`

## Database Setup

Seed the database with initial users:
```bash
npm run seed
```

This creates:
- Admin: username=`admin`, password=`admin`
- Employee: username=`employee`, password=`password`

## Running the Server

Development mode (with auto-restart):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

Server will run on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)

### Users (Admin only)
- `GET /api/users` - Get all employees
- `POST /api/users` - Create employee
- `PUT /api/users/:id` - Update employee
- `DELETE /api/users/:id` - Delete employee

### Attendance
- `GET /api/attendance` - Get attendance records
- `GET /api/attendance/stats` - Get statistics
- `POST /api/attendance/clockin` - Clock in (with photo upload)
- `PUT /api/attendance/:id/clockout` - Clock out (with photo upload)

### Requests
- `GET /api/requests` - Get requests
- `POST /api/requests` - Create request
- `PUT /api/requests/:id` - Update request status (admin only)
- `DELETE /api/requests/:id` - Delete request

### Notices (Admin only for create/delete)
- `GET /api/notices` - Get all notices
- `POST /api/notices` - Create notice
- `DELETE /api/notices/:id` - Delete notice

## Environment Variables

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/stellar-attendance
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads/photos
```

## Project Structure

```
src/
├── config/
│   └── database.js       # MongoDB connection
├── models/
│   ├── User.js          # User model
│   ├── Attendance.js    # Attendance model
│   ├── Request.js       # Request model
│   └── Notice.js        # Notice model
├── controllers/
│   ├── authController.js
│   ├── userController.js
│   ├── attendanceController.js
│   ├── requestController.js
│   └── noticeController.js
├── routes/
│   ├── auth.js
│   ├── users.js
│   ├── attendance.js
│   ├── requests.js
│   └── notices.js
├── middleware/
│   ├── auth.js          # JWT authentication
│   └── upload.js        # File upload config
├── seed.js              # Database seeder
└── server.js            # Main server file
```

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Role-based access control
- File type validation
- File size limits
- CORS enabled
- Helmet security headers

## License

ISC
