const express = require("express");
const pool = require("../db"); // import pool directly

const router = express.Router();

// ✅ GET /api/students
router.get("/", async (req, res) => {
  try {
    const query = `
      SELECT a.id, a.name, a.number AS contact, a.email, a.status,
        e.level_id, l.level_name,
        e.specialty_id, s.specialty_name
      FROM accounts a
      LEFT JOIN enrollment e ON a.id = e.student_id
      LEFT JOIN levels l ON e.level_id = l.id
      LEFT JOIN specialty s ON e.specialty_id = s.id
      WHERE a.role = 'student'
      ORDER BY a.id ASC
    `;

    const result = await pool.query(query); // ✅ use pool directly
    
    // Map data for frontend
    const students = result.rows.map((s) => ({
      id: s.id,
      name: s.name,
      contact: s.contact,
      email: s.email,
      status: s.status,
      enrollment_status: s.level_id ? "enrolled" : "not enrolled",
      level_name: s.level_name || "Not Enrolled",
      specialty_name: s.specialty_name || "Not Enrolled",
    }));

    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching students" });
  }
});

// ✅ PATCH /api/students/:id/status
router.patch("/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // "active" or "blocked"

  if (!["active", "blocked"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  try {
    await pool.query(
      "UPDATE accounts SET status = $1 WHERE id = $2 AND role = 'student'",
      [status, id]
    );
    res.json({ message: `Student status updated to ${status}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating status" });
  }
});

module.exports = router;
