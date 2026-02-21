// Main Node Server Entry Point
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware (Tools we need)
app.use(cors()); // Allow frontend to talk to backend
app.use(bodyParser.json()); // Allow us to read JSON data

// Import Routes
const authRoutes = require('./api/auth');
const courseRoutes = require('./api/courses');
const studentRoutes = require('./api/students'); // 👈 1. Add this Import
const attendanceRoutes = require('./api/attendance');
const feeRoutes = require('./api/fees');
const materialRoutes = require('./api/materials');
const studentDashboardRoutes = require('./api/studentDashboard');
const adminDashboardRoutes = require('./api/adminDashboard');
const parentRoutes = require('./api/parents');

// Use Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/materials',materialRoutes);
app.use('/api/student-dashboard', studentDashboardRoutes);
app.use('/api/admin-dashboard', adminDashboardRoutes);
app.use('/api/parents', parentRoutes);

// Serve Frontend Files (So we can see the website!)
// This points to your 'public' folder
app.use(express.static(path.join(__dirname, '../public')));

// Start the Server
app.listen(PORT, () => {
    console.log(`-----------------------------------------`);
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
    console.log(`-----------------------------------------`);
});

// // Import Routes
// const authRoutes = require('./api/auth');
// const courseRoutes = require('./api/courses'); // 👈 Add this line

// // Use Routes
// app.use('/api/auth', authRoutes);
// app.use('/api/courses', courseRoutes); // 👈 Add this line