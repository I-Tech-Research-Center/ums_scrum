// routes/dashboardcards.js
const express = require("express");
const db = require("../db.js"); // PostgreSQL connection
const router = express.Router();

// ✅ Dashboard stats (already exists)
router.get("/stats/:userId", async (req, res) => {
  const { userId } = req.params;
  try {
    const enrolledResult = await db.query("SELECT COUNT(*) AS count FROM enrollment");
    const lecturersResult = await db.query("SELECT COUNT(*) AS count FROM accounts WHERE role='teacher'");
    const paymentsResult = await db.query("SELECT COUNT(*) AS count FROM student_fees");
    
    // Only unread messages for the current user
    const messagesResult = await db.query(
      `SELECT COUNT(*) AS count FROM messages WHERE reciever_id = $1 AND reciever_id = $1`,
      [Number(userId)]
    );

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


// ✅ Today's timetable
router.get("/timetable/today", async (req, res) => {
  try {
    // PostgreSQL day of week: 1 (Sunday) – 7 (Saturday)
    const todayId = new Date().getDay() || 7; 

    const timetableResult = await db.query(
      `SELECT c.course_name, ts.session_name, ts.time_shift, a.name AS lecturer_name
       FROM time_table t
       JOIN course c ON t.course_id = c.id
       JOIN days d ON t.day_id = d.id
       JOIN time_shift ts ON t.shift_id = ts.id
       JOIN lecturer_course lc ON c.id = lc.course_id
       JOIN accounts a ON a.id = lc.lecturer_id
       WHERE t.day_id = $1 AND t.status = 'current'`,
      [todayId]
    );

    res.json(timetableResult.rows);
  } catch (err) {
    console.error("Timetable fetch error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Activity logs
router.get("/activity/logs", async (req, res) => {
  try {
    const logsResult = await db.query(
      `SELECT l.id, a.name, l.action, l.page, l.logged_at
       FROM activity_logs l
       JOIN accounts a ON l.user_id = a.id
       ORDER BY l.logged_at DESC
       LIMIT 10`
    );

    res.json(logsResult.rows);
  } catch (err) {
    console.error("Activity logs fetch error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
