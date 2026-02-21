// Authentication Routes
const express = require('express');
const router = express.Router();
const db = require('../config/db'); // Import our database connection

// ROUTE: Register a new Institute + Admin User
// Endpoint: POST http://localhost:3000/api/auth/register-institute
router.post('/register-institute', async (req, res) => {
    // 1. Get data from the frontend
    const { instituteName, adminName, mobile, password } = req.body;

    // Simple validation
    if (!instituteName || !adminName || !mobile || !password) {
        return res.status(400).json({ error: 'Please fill in all fields' });
    }

    try {
        // 2. Start a "Transaction" (All or Nothing)
        // We need to create an Institute AND a User. If one fails, both should fail.
        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            // A. Create the Institute
            const [instResult] = await connection.query(
                'INSERT INTO institutes (name) VALUES (?)',
                [instituteName]
            );
            const newInstituteId = instResult.insertId;

            // B. Create the Admin User linked to that Institute
            // Note: In a real app, we would hash the password here for security!
            await connection.query(
                'INSERT INTO users (institute_id, name, mobile, password_hash, role) VALUES (?, ?, ?, ?, ?)',
                [newInstituteId, adminName, mobile, password, 'admin']
            );

            // C. Commit the changes (Save everything)
            await connection.commit();
            
            res.json({ success: true, message: 'Institute registered successfully!' });

        } catch (err) {
            // If error, undo everything
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error during registration' });
    }
});

// ROUTE: Login User
// Endpoint: POST http://localhost:3000/api/auth/login
// router.post('/login', async (req, res) => {
//     const { mobile, password } = req.body;

//     if (!mobile || !password) {
//         return res.status(400).json({ error: 'Please provide mobile and password' });
//     }

//     try {
//         // 1. Find the user by Mobile Number
//         const [users] = await db.query(
//             'SELECT * FROM users WHERE mobile = ?',
//             [mobile]
//         );

//         // If no user found
//         if (users.length === 0) {
//             return res.status(401).json({ error: 'Invalid mobile or password' });
//         }

//         const user = users[0];

//         // 2. Check Password (Simple comparison for now)
//         // ⚠️ Security Note: In a real production app, we would use bcrypt.compare() here.
//         if (user.password_hash !== password) {
//             return res.status(401).json({ error: 'Invalid mobile or password' });
//         }

//         // 3. Login Success! Return user info (but NOT the password)
//         res.json({
//             success: true,
//             message: 'Login successful',
//             user: {
//                 id: user.id,
//                 name: user.name,
//                 role: user.role,
//                 institute_id: user.institute_id
//             }
//         });

//     } catch (error) {
//         console.error(error);
//         res.status(500).json({ error: 'Server error during login' });
//     }
// });


router.post('/login', async (req, res) => {
    // 1. We now expect the 'role' to be sent from the frontend!
    const { mobile, password, role } = req.body;

    if (!mobile || !password || !role) {
        return res.status(400).json({ error: 'Please provide mobile, password, and select a role' });
    }

    try {
        // 2. Update the SQL query to search for BOTH mobile and role
        const [users] = await db.query(
            'SELECT * FROM users WHERE mobile = ? AND role = ?', 
            [mobile, role]
        );

        if (users.length === 0) {
            return res.status(401).json({ error: 'Invalid mobile number or role' });
        }

        const user = users[0];

        // 3. Check password (In a real app, use bcrypt.compare here!)
        if (password !== user.password_hash) {
            return res.status(401).json({ error: 'Incorrect password' });
        }

        // 4. Send success and user data back
        res.json({
            success: true,
            user: {
                id: user.id,
                institute_id: user.institute_id,
                name: user.name,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error during login' });
    }
});




module.exports = router;