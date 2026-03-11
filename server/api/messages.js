// const express = require("express");
// const router = express.Router();
// const db = require("../config/db");

// // ROUTE: Send a message
// // POST http://localhost:3000/api/messages/send
// router.post("/send", async (req, res) => {
//   const { sender_id, receiver_id, message_text } = req.body;

//   if (!sender_id || !receiver_id || !message_text) {
//     return res.status(400).json({ error: "Missing message details" });
//   }

//   try {
//     await db.query(
//       "INSERT INTO messages (sender_id, receiver_id, message_text) VALUES (?, ?, ?)",
//       [sender_id, receiver_id, message_text],
//     );
//     res.json({ success: true, message: "Message sent!" });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Failed to send message" });
//   }
// });

// module.exports = router;

const express = require("express");
const router = express.Router();
const db = require("../config/db");

// ROUTE 1: Send a new message
// POST http://localhost:3000/api/messages/send
router.post("/send", async (req, res) => {
  const { sender_id, receiver_id, message_text } = req.body;

  if (!sender_id || !receiver_id || !message_text) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    await db.query(
      `
            INSERT INTO messages (sender_id, receiver_id, message_text) 
            VALUES (?, ?, ?)
        `,
      [sender_id, receiver_id, message_text],
    );

    res.json({ success: true, message: "Message sent successfully!" });
  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ error: "Failed to send message" });
  }
});

module.exports = router;
