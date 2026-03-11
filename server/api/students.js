// const express = require('express');
// const router = express.Router();
// const db = require('../config/db');

// // ROUTE: Add a new student
// // Endpoint: POST http://localhost:3000/api/students/add
// router.post('/add', async (req, res) => {
//     const { institute_id, name, mobile, password, roll_number } = req.body;

//     if (!institute_id || !name || !mobile || !password || !roll_number) {
//         return res.status(400).json({ error: 'Please provide all student details' });
//     }

//     try {
//         const connection = await db.getConnection();
//         await connection.beginTransaction();

//         try {
//             // 1. Create the Login User
//             const [userResult] = await connection.query(
//                 'INSERT INTO users (institute_id, name, mobile, password_hash, role) VALUES (?, ?, ?, ?, ?)',
//                 [institute_id, name, mobile, password, 'student']
//             );

//             // Get the ID of the user we just created
//             const newUserId = userResult.insertId;

//             // 2. Add their Student Details
//             await connection.query(
//                 'INSERT INTO student_details (user_id, roll_number) VALUES (?, ?)',
//                 [newUserId, roll_number]
//             );

//             await connection.commit();
//             res.json({ success: true, message: 'Student registered successfully!' });

//         } catch (err) {
//             await connection.rollback();
//             throw err;
//         } finally {
//             connection.release();
//         }

//     } catch (error) {
//         console.error(error);
//         res.status(500).json({ error: 'Server error while adding student' });
//     }
// });

// module.exports = router;

const express = require("express");
const router = express.Router();
const db = require("../config/db");

// // ROUTE 1: Add a new student (Now saves course_id!)
// router.post('/add', async (req, res) => {
//     const { institute_id, name, mobile, password, roll_number, course_id } = req.body;

//     if (!institute_id || !name || !mobile || !password || !roll_number || !course_id) {
//         return res.status(400).json({ error: 'Please provide all details' });
//     }

//     try {
//         const connection = await db.getConnection();
//         await connection.beginTransaction();

//         try {
//             // A. Create User Login
//             const [userResult] = await connection.query(
//                 'INSERT INTO users (institute_id, name, mobile, password_hash, role) VALUES (?, ?, ?, ?, ?)',
//                 [institute_id, name, mobile, password, 'student']
//             );
//             const newUserId = userResult.insertId;

//             // B. Add Student Details (With Course ID!)
//             await connection.query(
//                 'INSERT INTO student_details (user_id, roll_number, course_id) VALUES (?, ?, ?)',
//                 [newUserId, roll_number, course_id]
//             );

//             await connection.commit();
//             res.json({ success: true, message: 'Student registered successfully!' });

//         } catch (err) {
//             await connection.rollback();
//             throw err;
//         } finally {
//             connection.release();
//         }

//     } catch (error) {
//         console.error(error);
//         res.status(500).json({ error: 'Server error' });
//     }
// });

// ROUTE 1: Add a new student AND their parent in one go!
router.post("/add", async (req, res) => {
  const {
    institute_id,
    course_id,
    name,
    roll_number,
    mobile,
    password,
    parent_name,
    parent_mobile,
    parent_password,
  } = req.body;

  // Check if ANY of the fields are missing
  if (
    !institute_id ||
    !name ||
    !mobile ||
    !password ||
    !roll_number ||
    !course_id ||
    !parent_name ||
    !parent_mobile ||
    !parent_password
  ) {
    return res
      .status(400)
      .json({ error: "Please provide all student and parent details" });
  }

  try {
    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
      // A. Create the Student User
      const [studentResult] = await connection.query(
        "INSERT INTO users (institute_id, name, mobile, password_hash, role) VALUES (?, ?, ?, ?, ?)",
        [institute_id, name, mobile, password, "student"],
      );
      const newStudentId = studentResult.insertId;

      // B. Add Student Details
      await connection.query(
        "INSERT INTO student_details (user_id, roll_number, course_id) VALUES (?, ?, ?)",
        [newStudentId, roll_number, course_id],
      );

      // C. Create the Parent User
      const [parentResult] = await connection.query(
        "INSERT INTO users (institute_id, name, mobile, password_hash, role) VALUES (?, ?, ?, ?, ?)",
        [institute_id, parent_name, parent_mobile, parent_password, "parent"],
      );
      const newParentId = parentResult.insertId;

      // D. Link them together in the mapping table!
      await connection.query(
        "INSERT INTO parent_student_mapping (parent_id, student_id) VALUES (?, ?)",
        [newParentId, newStudentId],
      );

      await connection.commit();
      res.json({
        success: true,
        message: "Student & Parent registered successfully!",
      });
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error while adding records" });
  }
});
// // ROUTE 2: Get Students by Course (Needed for Attendance!)
// // Endpoint: GET http://localhost:3000/api/students/course/:course_id
// router.get('/course/:course_id', async (req, res) => {
//     try {
//         const courseId = req.params.course_id;

//         // We join 'users' and 'student_details' to get the full picture
//         const [students] = await db.query(
//             `SELECT users.id, users.name, users.mobile, student_details.roll_number
//              FROM users
//              JOIN student_details ON users.id = student_details.user_id
//              WHERE student_details.course_id = ?`,
//             [courseId]
//         );

//         res.json(students);

//     } catch (error) {
//         console.error(error);
//         res.status(500).json({ error: 'Failed to fetch students' });
//     }
// });

// module.exports = router;

// ... existing imports and POST route ...

// ROUTE 2: Search & Filter Students
// Endpoint: GET http://localhost:3000/api/students/search?institute_id=1&query=Rahul&course_id=5
router.get("/search", async (req, res) => {
  try {
    const { institute_id, query, course_id } = req.query;

    // 1. Base Query
    let sql = `
            SELECT users.id, users.name, users.mobile, student_details.roll_number, courses.name as course_name
            FROM users 
            JOIN student_details ON users.id = student_details.user_id 
            LEFT JOIN courses ON student_details.course_id = courses.id
            WHERE users.institute_id = ? AND users.role = 'student'
        `;

    const params = [institute_id];

    // 2. Add Name/Mobile Search if provided
    if (query) {
      sql += ` AND (users.name LIKE ? OR users.mobile LIKE ? OR student_details.roll_number LIKE ?)`;
      const searchTerm = `%${query}%`; // % allows partial matching
      params.push(searchTerm, searchTerm, searchTerm);
    }

    // 3. Add Course Filter if provided
    if (course_id) {
      sql += ` AND student_details.course_id = ?`;
      params.push(course_id);
    }

    const [students] = await db.query(sql, params);
    res.json(students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch students" });
  }
});

// ROUTE 3: Get Student Profile for Dashboard
// Endpoint: GET http://localhost:3000/api/students/dashboard/:id
router.get("/dashboard/:id", async (req, res) => {
  try {
    const [student] = await db.query(
      `
            SELECT u.name, u.mobile, sd.roll_number, sd.course_id, c.name as course_name 
            FROM users u
            JOIN student_details sd ON u.id = sd.user_id
            JOIN courses c ON sd.course_id = c.id
            WHERE u.id = ? AND u.role = 'student'
        `,
      [req.params.id],
    );

    if (student.length === 0) {
      return res.status(404).json({ error: "Student not found" });
    }

    res.json({ profile: student[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch student dashboard data" });
  }
});

module.exports = router;
