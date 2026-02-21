const express = require('express');
const router = express.Router();
const db = require('../config/db');

// ROUTE: Mark Attendance (Save/Update)
// Endpoint: POST http://localhost:3000/api/attendance/mark
router.post('/mark', async (req, res) => {
    const { date, attendance_data } = req.body; 
    // attendance_data will look like: [{ student_id: 1, status: 'present' }, { student_id: 2, status: 'absent' }]

    if (!date || !attendance_data || attendance_data.length === 0) {
        return res.status(400).json({ error: 'Invalid data' });
    }

    try {
        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            // Loop through each student and update their status
            for (const record of attendance_data) {
                // 1. Remove old status for this day (to prevent duplicates)
                await connection.query(
                    'DELETE FROM attendance WHERE student_id = ? AND date = ?',
                    [record.student_id, date]
                );

                // 2. Insert new status
                await connection.query(
                    'INSERT INTO attendance (student_id, date, status) VALUES (?, ?, ?)',
                    [record.student_id, date, record.status]
                );
            }

            await connection.commit();
            res.json({ success: true, message: 'Attendance marked successfully!' });

        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error while marking attendance' });
    }
});

// ROUTE: Fetch Attendance for a specific Date and Course
// Endpoint: GET http://localhost:3000/api/attendance/:course_id/:date
router.get('/:course_id/:date', async (req, res) => {
    try {
        const { course_id, date } = req.params;

        // We need to get ALL students in the course, 
        // AND their attendance status for that date (if it exists)
        const [rows] = await db.query(
            `SELECT 
                u.id AS student_id, 
                u.name, 
                sd.roll_number,
                a.status AS attendance_status
             FROM users u
             JOIN student_details sd ON u.id = sd.user_id
             LEFT JOIN attendance a ON u.id = a.student_id AND a.date = ?
             WHERE sd.course_id = ? AND u.role = 'student'`,
            [date, course_id]
        );

        res.json(rows);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch attendance' });
    }
});

module.exports = router;