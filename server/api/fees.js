const express = require('express');
const router = express.Router();
const db = require('../config/db');

// ROUTE 1: Record a new payment
// Endpoint: POST http://localhost:3000/api/fees/pay
router.post('/pay', async (req, res) => {
    const { student_id, amount, date, remarks } = req.body;

    if (!student_id || !amount || !date) {
        return res.status(400).json({ error: 'Please provide all payment details' });
    }

    try {
        await db.query(
            'INSERT INTO fee_payments (student_id, amount, payment_date, remarks) VALUES (?, ?, ?, ?)',
            [student_id, amount, date, remarks]
        );
        res.json({ success: true, message: 'Payment recorded successfully!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error while recording fee' });
    }
});

// ROUTE 2: Get Fee Status for ALL Students in an Institute
// Endpoint: GET http://localhost:3000/api/fees/status/:institute_id
router.get('/status/:institute_id', async (req, res) => {
    try {
        const { institute_id } = req.params;

        // This powerful query does 3 things:
        // 1. Gets Student Info
        // 2. Gets Course Fee
        // 3. SUMs up all payments made by that student (IFNULL handles cases with 0 payments)
        const sql = `
            SELECT 
                users.id as student_id,
                users.name,
                users.mobile,
                courses.name as course_name,
                courses.fees as total_fee,
                IFNULL(SUM(fee_payments.amount), 0) as total_paid
            FROM users
            JOIN student_details ON users.id = student_details.user_id
            JOIN courses ON student_details.course_id = courses.id
            LEFT JOIN fee_payments ON users.id = fee_payments.student_id
            WHERE users.institute_id = ? AND users.role = 'student'
            GROUP BY users.id
        `;

        const [rows] = await db.query(sql, [institute_id]);

        // Calculate "Remaining Due" for each student before sending
        const data = rows.map(row => ({
            ...row,
            remaining_due: row.total_fee - row.total_paid,
            status: (row.total_fee - row.total_paid) <= 0 ? 'Paid' : 'Pending'
        }));

        res.json(data);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch fee status' });
    }
});

module.exports = router;