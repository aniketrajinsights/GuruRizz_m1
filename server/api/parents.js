const express = require('express');
const router = express.Router();
const db = require('../config/db');

// // ROUTE 1: Register a Parent and Link to Student
// // Endpoint: POST http://localhost:3000/api/parents/add
// router.post('/add', async (req, res) => {
//     const { institute_id, parent_name, parent_mobile, password, student_id } = req.body;

//     if (!institute_id || !parent_name || !parent_mobile || !password || !student_id) {
//         return res.status(400).json({ error: 'Please provide all details' });
//     }

//     try {
//         const connection = await db.getConnection();
//         await connection.beginTransaction();

//         try {
//             // 1. Create the Parent User Login
//             const [userResult] = await connection.query(
//                 'INSERT INTO users (institute_id, name, mobile, password_hash, role) VALUES (?, ?, ?, ?, ?)',
//                 [institute_id, parent_name, parent_mobile, password, 'parent']
//             );
//             const newParentId = userResult.insertId;

//             // 2. Link the Parent to the Student
//             await connection.query(
//                 'INSERT INTO parent_student_mapping (parent_id, student_id) VALUES (?, ?)',
//                 [newParentId, student_id]
//             );

//             await connection.commit();
//             res.json({ success: true, message: 'Parent registered and linked successfully!' });

//         } catch (err) {
//             await connection.rollback();
//             throw err;
//         } finally {
//             connection.release();
//         }

//     } catch (error) {
//         console.error(error);
//         res.status(500).json({ error: 'Server error while adding parent' });
//     }
// });

// ROUTE 2: Get Dashboard Data for a Parent
// Endpoint: GET http://localhost:3000/api/parents/dashboard/:parent_id
router.get('/dashboard/:parent_id', async (req, res) => {
    try {
        const parentId = req.params.parent_id;

        // 1. Find the student linked to this parent
        const [mapping] = await db.query(
            'SELECT student_id FROM parent_student_mapping WHERE parent_id = ?',
            [parentId]
        );

        if (mapping.length === 0) {
            return res.status(404).json({ error: 'No student linked to this parent.' });
        }

        const studentId = mapping[0].student_id;

        // 2. Fetch that student's details (Reusing our dashboard logic!)
        const [studentInfo] = await db.query(`
            SELECT u.name, sd.roll_number, c.name as course_name, c.fees as total_fee
            FROM users u
            JOIN student_details sd ON u.id = sd.user_id
            JOIN courses c ON sd.course_id = c.id
            WHERE u.id = ?
        `, [studentId]);

        // 3. Fetch Fees Paid
        const [feeInfo] = await db.query(
            'SELECT IFNULL(SUM(amount), 0) as total_paid FROM fee_payments WHERE student_id = ?',
            [studentId]
        );

        // 4. Fetch Attendance
        const [attendanceInfo] = await db.query(`
            SELECT 
                COUNT(*) as total_days,
                SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as days_present
            FROM attendance 
            WHERE student_id = ?
        `, [studentId]);

        // Send the combined report card back to the parent!
        res.json({
            child_profile: studentInfo[0],
            fees: {
                total: studentInfo[0].total_fee,
                paid: feeInfo[0].total_paid,
                due: studentInfo[0].total_fee - feeInfo[0].total_paid
            },
            attendance: {
                total_days: attendanceInfo[0].total_days,
                days_present: attendanceInfo[0].days_present || 0
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch parent dashboard' });
    }
});

module.exports = router;