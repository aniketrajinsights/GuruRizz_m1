const express = require("express");
const router = express.Router();
const db = require("../config/db");

// ROUTE 1: Fetch all notifications for a specific user
// GET http://localhost:3000/api/notifications/:user_id
router.get("/:user_id", async (req, res) => {
  try {
    const [notifications] = await db.query(
      "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC",
      [req.params.user_id],
    );
    res.json(notifications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

// ROUTE: Fetch broadcast history for the Admin
// GET http://localhost:3000/api/notifications/admin/history
router.get("/admin/history", async (req, res) => {
  try {
    // This query groups by the message text so the admin sees 1 row per broadcast,
    // and counts how many users received it!
    // const [history] = await db.query(`
    //   SELECT message, MIN(created_at) as sent_at, COUNT(user_id) as recipient_count
    //   FROM notifications
    //   GROUP BY message
    //   ORDER BY sent_at DESC
    // `);
    // Updated Admin History Query to include read_count
    const [history] = await db.query(`
      SELECT 
        message, 
        MIN(created_at) as sent_at, 
        COUNT(user_id) as recipient_count,
        SUM(is_read) as read_count 
      FROM notifications 
      GROUP BY message 
      ORDER BY sent_at DESC
    `);
    res.json(history);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch broadcast history" });
  }
});

// ROUTE 2: Mark a specific notification as read
// PUT http://localhost:3000/api/notifications/read/:id
router.put("/read/:id", async (req, res) => {
  try {
    await db.query("UPDATE notifications SET is_read = TRUE WHERE id = ?", [
      req.params.id,
    ]);
    res.json({ success: true, message: "Marked as read" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update notification" });
  }
});
// ROUTE: Mark all notifications for a user as read
// PUT http://localhost:3000/api/notifications/read-all/:user_id
router.put("/read-all/:user_id", async (req, res) => {
  try {
    await db.query(
      "UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE",
      [req.params.user_id],
    );
    res.json({ success: true, message: "All marked as read" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update notifications" });
  }
});

// ROUTE 3: Send a message to specific groups (Admin)
// POST http://localhost:3000/api/notifications/send
router.post("/send", async (req, res) => {
  try {
    const { audience, target_id, message } = req.body;
    let targetUsers = []; // This will hold the final list of user IDs

    // 1. Determine the audience and find their user IDs
    if (audience === "single_student") {
      targetUsers = [target_id];
    } else if (audience === "only_parents") {
      const [parents] = await db.query(
        "SELECT id FROM users WHERE role = 'parent'",
      );
      targetUsers = parents.map((p) => p.id);
    } else if (audience === "all_classes") {
      const [everyone] = await db.query(
        "SELECT id FROM users WHERE role IN ('student', 'parent')",
      );
      targetUsers = everyone.map((u) => u.id);
    }
    // ... We will add your advanced filters right here next! ...
    else if (audience === "single_class") {
      // Find all students enrolled in this specific course_id
      const [students] = await db.query(
        "SELECT user_id FROM student_details WHERE course_id = ?",
        [target_id],
      );
      targetUsers = students.map((s) => s.user_id);
    } else if (audience === "low_marks") {
      // Find students who scored less than 40% on any test
      const [strugglingStudents] = await db.query(
        "SELECT DISTINCT student_id FROM exam_results WHERE (marks_obtained / max_marks) < 0.4",
      );
      targetUsers = strugglingStudents.map((s) => s.student_id);
    } else if (audience === "unpaid_fees") {
      // Find students whose total payments are less than their course fees
      const [unpaidStudents] = await db.query(`
        SELECT sd.user_id 
        FROM student_details sd
        JOIN courses c ON sd.course_id = c.id
        LEFT JOIN fee_payments fp ON sd.user_id = fp.student_id
        GROUP BY sd.user_id, c.fees
        HAVING IFNULL(SUM(fp.amount), 0) < c.fees
      `);
      targetUsers = unpaidStudents.map((s) => s.user_id);
    } else if (audience === "students_and_parents") {
      // Grab everyone who is either a student or a parent
      const [both] = await db.query(
        "SELECT id FROM users WHERE role IN ('student', 'parent')",
      );
      targetUsers = both.map((u) => u.id);
    }

    if (targetUsers.length === 0) {
      return res.status(404).json({ error: "No users found for this filter." });
    }

    // 2. Insert the message into the notifications table for everyone in targetUsers
    const insertPromises = targetUsers.map((user_id) => {
      return db.query(
        "INSERT INTO notifications (user_id, message) VALUES (?, ?)",
        [user_id, message],
      );
    });

    await Promise.all(insertPromises); // Wait for all messages to save

    res.json({
      success: true,
      message: `Sent to ${targetUsers.length} users!`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to send messages" });
  }
});

module.exports = router;
