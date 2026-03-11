const express = require("express");
const router = express.Router();
const db = require("../config/db");

// ROUTE 1: Fetch students by course_id for grading
// GET http://localhost:3000/api/marks/students/:course_id
router.get("/students/:course_id", async (req, res) => {
  try {
    const [students] = await db.query(
      `
            SELECT u.id, u.name, sd.roll_number
            FROM users u
            JOIN student_details sd ON u.id = sd.user_id
            WHERE sd.course_id = ? AND u.role = 'student'
            ORDER BY u.name ASC
        `,
      [req.params.course_id],
    );

    res.json(students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch students" });
  }
});

// // ROUTE 2: Save exam marks to the database
// // POST http://localhost:3000/api/marks/save
// router.post("/save", async (req, res) => {
//   try {
//     const { testName, testDate, maxMarks, courseId, marksData } = req.body;

//     // Loop through the array of student marks and insert each one
//     const insertPromises = marksData.map((data) => {
//       return db.query(
//         `
//                 INSERT INTO exam_results
//                 (student_id, course_id, test_name, test_date, max_marks, marks_obtained)
//                 VALUES (?, ?, ?, ?, ?, ?)
//             `,
//         [
//           data.student_id,
//           courseId,
//           testName,
//           testDate,
//           maxMarks,
//           data.marks_obtained,
//         ],
//       );
//     });

//     await Promise.all(insertPromises); // Wait for all grades to save

//     res.json({ success: true, message: "All marks saved!" });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Failed to save marks" });
//   }
// });

router.post("/save", async (req, res) => {
  try {
    const { testName, testDate, maxMarks, courseId, marksData } = req.body;

    const insertPromises = marksData.map((data) => {
      return db.query(
        `
        INSERT INTO exam_results 
        (student_id, course_id, test_name, test_date, max_marks, marks_obtained) 
        VALUES (?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE marks_obtained = VALUES(marks_obtained)
        `,
        [
          data.student_id,
          courseId,
          testName,
          testDate,
          maxMarks,
          data.marks_obtained,
        ],
      );
    });

    await Promise.all(insertPromises);
    res.json({ success: true, message: "Marks updated successfully!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to save/update marks" });
  }
});

// ROUTE 3: Fetch grades for a specific student
// GET http://localhost:3000/api/marks/student/:student_id
router.get("/student/:student_id", async (req, res) => {
  try {
    const [grades] = await db.query(
      `
            
            SELECT er.test_name, er.test_date, er.max_marks, er.marks_obtained, c.name AS course_name
            FROM exam_results er
            JOIN courses c ON er.course_id = c.id
            WHERE er.student_id = ?
            ORDER BY er.test_date DESC
        `,
      [req.params.student_id],
    );

    res.json(grades);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch grades" });
  }
});

// ROUTE 4: Fetch existing marks for a specific class and test
// GET http://localhost:3000/api/marks/existing/:course_id/:test_name
router.get("/existing/:course_id/:test_name", async (req, res) => {
  try {
    const { course_id, test_name } = req.params;

    const [existingMarks] = await db.query(
      `
            SELECT student_id, marks_obtained 
            FROM exam_results 
            WHERE course_id = ? AND test_name = ?
        `,
      [course_id, test_name],
    );

    res.json(existingMarks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch existing marks" });
  }
});

// ROUTE 5: Fetch unique test names for a specific class
// GET http://localhost:3000/api/marks/tests/:course_id
router.get("/tests/:course_id", async (req, res) => {
  try {
    const { course_id } = req.params;

    const [tests] = await db.query(
      `
            SELECT DISTINCT test_name, test_date, max_marks 
            FROM exam_results 
            WHERE course_id = ?
            ORDER BY test_date DESC
        `,
      [course_id],
    );

    res.json(tests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch test list" });
  }
});

// ROUTE: Fetch grades for a parent's child using the mapping table
// GET http://localhost:3000/api/marks/parent/:parent_id
router.get("/parent/:parent_id", async (req, res) => {
  try {
    const { parent_id } = req.params;

    const [grades] = await db.query(
      `
            SELECT 
                er.test_name, 
                er.test_date, 
                er.max_marks, 
                er.marks_obtained, 
                c.name AS course_name 
            FROM exam_results er
            JOIN courses c ON er.course_id = c.id
            JOIN parent_student_mapping psm ON er.student_id = psm.student_id
            WHERE psm.parent_id = ?
            ORDER BY er.test_date DESC
        `,
      [parent_id],
    );

    res.json(grades);
  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ error: "Failed to fetch child grades" });
  }
});
module.exports = router;
