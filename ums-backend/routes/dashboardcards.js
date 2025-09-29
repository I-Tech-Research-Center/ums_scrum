// routes/dashboardcards.js
const express = require("express");
const db = require("../db.js"); // adjust path if needed

const router = express.Router();

router.get("/stats", async (req, res) => {
  try {
    // PostgreSQL queries
    const enrolledResult = await db.query(
      "SELECT COUNT(*) AS count FROM enrollment"
    );
    const lecturersResult = await db.query(
      "SELECT COUNT(*) AS count FROM accounts WHERE role='teacher' "
    );
    const paymentsResult = await db.query(
      "SELECT COUNT(*) AS count FROM student_fees"
    );
    const messagesResult = await db.query(
      "SELECT COUNT(*) AS count FROM messages"
    );
    // WHERE sender_id ='$1' OR reciever_id = '$1'

    res.json({
      enrolled: parseInt(enrolledResult.rows[0].count, 10) || 0,
      lecturers: parseInt(lecturersResult.rows[0].count, 10) || 0,
      payments: parseInt(paymentsResult.rows[0].count, 10) || 0,
      messages: parseInt(messagesResult.rows[0].count, 10) || 0,
    });
  } catch (err) {
    console.error("Dashboard stats error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router; // ✅ CommonJS export
