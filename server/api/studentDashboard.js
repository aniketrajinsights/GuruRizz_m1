const express = require('express');
const router = express.Router();
const db = require('../config/db');

// ROUTE: Get all dashboard data for a single student
// Endpoint: GET http://localhost:3000/api/student-dashboard/:user_id
router.get('/:user_id', async (req, res) => {
    try {
        const userId = req.params.user_id;

        // 1. Get Profile & Course Details
        const [studentInfo] = await db.query(`
            SELECT 
                u.name, u.mobile, 
                sd.roll_number, sd.course_id, 
                c.name as course_name, c.fees as total_fee
            FROM users u
            JOIN student_details sd ON u.id = sd.user_id
            JOIN courses c ON sd.course_id = c.id
            WHERE u.id = ?
        `, [userId]);

        if (studentInfo.length === 0) {
            return res.status(404).json({ error: 'Student details not found' });
        }

        const student = studentInfo[0];

        // 2. Get Total Fees Paid
        const [feeInfo] = await db.query(
            'SELECT IFNULL(SUM(amount), 0) as total_paid FROM fee_payments WHERE student_id = ?',
            [userId]
        );
        const totalPaid = feeInfo[0].total_paid;

        // 3. Get Attendance Summary
        const [attendanceInfo] = await db.query(`
            SELECT 
                COUNT(*) as total_days,
                SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as days_present
            FROM attendance 
            WHERE student_id = ?
        `, [userId]);

        const attendance = attendanceInfo[0];

        // Send everything back to the frontend!
        res.json({
            profile: student,
            fees: {
                total: student.total_fee,
                paid: totalPaid,
                due: student.total_fee - totalPaid
            },
            attendance: {
                total_days: attendance.total_days,
                days_present: attendance.days_present || 0
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to load dashboard data' });
    }
});

module.exports = router;