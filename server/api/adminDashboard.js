const express = require('express');
const router = express.Router();
const db = require('../config/db');

// ROUTE: Get Admin Dashboard Stats
// Endpoint: GET http://localhost:3000/api/admin-dashboard/stats/:institute_id
router.get('/stats/:institute_id', async (req, res) => {
    try {
        const instituteId = req.params.institute_id;

        // 1. Count Total Students
        const [studentData] = await db.query(
            "SELECT COUNT(*) as count FROM users WHERE role = 'student' AND institute_id = ?", 
            [instituteId]
        );
        const totalStudents = studentData[0].count;

        // 2. Count Total Courses
        const [courseData] = await db.query(
            "SELECT COUNT(*) as count FROM courses WHERE institute_id = ?", 
            [instituteId]
        );
        const totalCourses = courseData[0].count;

        // 3. Calculate Pending Fees
        // A. What is the total expected fee from all enrolled students?
        const [expectedData] = await db.query(`
            SELECT IFNULL(SUM(c.fees), 0) as total_expected
            FROM users u
            JOIN student_details sd ON u.id = sd.user_id
            JOIN courses c ON sd.course_id = c.id
            WHERE u.institute_id = ? AND u.role = 'student'
        `, [instituteId]);

        // B. How much has actually been paid so far?
        const [paidData] = await db.query(`
            SELECT IFNULL(SUM(fp.amount), 0) as total_paid
            FROM fee_payments fp
            JOIN users u ON fp.student_id = u.id
            WHERE u.institute_id = ?
        `, [instituteId]);

        const pendingFees = expectedData[0].total_expected - paidData[0].total_paid;

        res.json({
            total_students: totalStudents,
            total_courses: totalCourses,
            pending_fees: pendingFees
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch dashboard stats' });
    }
});

module.exports = router;