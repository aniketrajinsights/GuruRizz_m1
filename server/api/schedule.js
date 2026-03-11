const express = require("express");
const router = express.Router();
const db = require("../config/db");

// ==========================================
// 🌴 HOLIDAY ROUTES
// ==========================================

// 1. POST: Admin adds a new holiday
router.post("/holidays", async (req, res) => {
  const { institute_id, holiday_date, reason } = req.body;
  if (!institute_id || !holiday_date || !reason)
    return res.status(400).json({ error: "Missing details" });

  try {
    await db.query(
      "INSERT INTO holidays (institute_id, holiday_date, reason) VALUES (?, ?, ?)",
      [institute_id, holiday_date, reason],
    );
    res.json({ success: true, message: "Holiday added successfully!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// 2. GET: Fetch all holidays for the calendar
router.get("/holidays/:institute_id", async (req, res) => {
  try {
    const [holidays] = await db.query(
      "SELECT * FROM holidays WHERE institute_id = ? ORDER BY holiday_date ASC",
      [req.params.institute_id],
    );
    res.json(holidays);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// ==========================================
// ⏰ TIME-TABLE ROUTES
// ==========================================

// 3. POST: Admin adds a new class schedule
router.post("/timetable", async (req, res) => {
  const { institute_id, course_id, class_date, start_time, end_time } =
    req.body;
  if (!institute_id || !course_id || !class_date || !start_time || !end_time) {
    return res.status(400).json({ error: "Missing details" });
  }

  if (start_time >= end_time) {
    return res
      .status(400)
      .json({ error: "Start time must be before end time!" });
  }

  // Guard 2: The Double Booking Fix
  const [existingClasses] = await db.query(
    `SELECT id FROM time_table 
             WHERE course_id = ? AND class_date = ? 
             AND (start_time < ? AND end_time > ?)`,
    [course_id, class_date, end_time, start_time],
  );

  if (existingClasses.length > 0) {
    return res.status(400).json({
      error:
        "Overlapping class! A class is already scheduled during this time for this course.",
    });
  }

  try {
    await db.query(
      "INSERT INTO time_table (institute_id, course_id, class_date, start_time, end_time) VALUES (?, ?, ?, ?, ?)",
      [institute_id, course_id, class_date, start_time, end_time],
    );
    res.json({ success: true, message: "Class scheduled successfully!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// 4. GET: Fetch timetable for a specific student's course
router.get("/timetable/:course_id", async (req, res) => {
  try {
    const [schedule] = await db.query(
      "SELECT * FROM time_table WHERE course_id = ? ORDER BY class_date ASC, start_time ASC",
      [req.params.course_id],
    );
    res.json(schedule);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// 5. GET: Fetch today's timetable for the Admin (For QR Generation)
// Endpoint: GET http://localhost:3000/api/schedule/today/:institute_id
router.get("/today/:institute_id", async (req, res) => {
  try {
    // This gets today's date in 'YYYY-MM-DD' format to match MySQL
    const today = new Date().toISOString().split("T")[0];

    const [schedule] = await db.query(
      `SELECT t.*, c.name as course_name 
             FROM time_table t
             JOIN courses c ON t.course_id = c.id
             WHERE t.institute_id = ? AND t.class_date = ?
             ORDER BY t.start_time ASC`,
      [req.params.institute_id, today],
    );
    res.json(schedule);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// 6. GET: Search timetable by date and course
// Endpoint: GET http://localhost:3000/api/schedule/search?institute_id=1&date=2023-10-25&course_id=2
router.get("/search", async (req, res) => {
  try {
    const { institute_id, date, course_id } = req.query;

    // Start with the base query
    let sql = `
            SELECT t.*, c.name as course_name 
            FROM time_table t
            JOIN courses c ON t.course_id = c.id
            WHERE t.institute_id = ?
        `;
    const params = [institute_id];

    // If a date was provided, add it to the filter
    if (date) {
      sql += ` AND t.class_date = ?`;
      params.push(date);
    }

    // If a course was provided, add it to the filter
    if (course_id) {
      sql += ` AND t.course_id = ?`;
      params.push(course_id);
    }

    sql += ` ORDER BY t.class_date DESC, t.start_time ASC`;

    const [schedule] = await db.query(sql, params);
    res.json(schedule);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error during search" });
  }
});

// 6. GET: Search timetable by date and course
// Endpoint: GET http://localhost:3000/api/schedule/search?institute_id=1&date=2023-10-25&course_id=2
router.get("/search", async (req, res) => {
  try {
    const { institute_id, date, course_id } = req.query;

    // Start with the base query
    let sql = `
            SELECT t.*, c.name as course_name 
            FROM time_table t
            JOIN courses c ON t.course_id = c.id
            WHERE t.institute_id = ?
        `;
    const params = [institute_id];

    // If a date was provided, add it to the filter
    if (date) {
      sql += ` AND t.class_date = ?`;
      params.push(date);
    }

    // If a course was provided, add it to the filter
    if (course_id) {
      sql += ` AND t.course_id = ?`;
      params.push(course_id);
    }

    sql += ` ORDER BY t.class_date DESC, t.start_time ASC`;

    const [schedule] = await db.query(sql, params);
    res.json(schedule);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error during search" });
  }
});
module.exports = router;
