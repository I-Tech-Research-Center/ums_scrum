const express = require("express");
const pool = require("../db");
const router = express.Router();

// ================================
// GET all teachers with details + their assigned courses
// ================================
router.get("/", async (req, res) => {
  try {
    const query = `
      SELECT 
        a.id, 
        a.name, 
        a.number AS contact, 
        a.email, 
        a.status,
        COUNT(c.id) AS course_count,  -- count of assigned courses
        COALESCE(
          json_agg(
            json_build_object(
              'id', c.id,
              'course_name', c.course_name,
              'course_number', c.course_number,
              'credit', c.credit,
              'hours_assigned', lc.hours_assigned
            )
          ) FILTER (WHERE c.id IS NOT NULL), '[]'
        ) AS courses
      FROM accounts a
      LEFT JOIN lecturer_course lc ON a.id = lc.lecturer_id
      LEFT JOIN course c ON lc.course_id = c.id
      WHERE a.role = 'teacher'
      GROUP BY a.id, a.name, a.number, a.email, a.status
      ORDER BY a.id ASC;
    `;

    const result = await pool.query(query);

    const teachers = result.rows.map((t) => ({
      id: t.id,
      name: t.name,
      contact: t.contact,
      email: t.email,
      status: t.status,
      enrollment_status: t.course_count > 0 ? "enrolled" : "not enrolled",
      course_count: parseInt(t.course_count, 10), // ensure integer
      courses: t.courses, // full array of assigned courses including hours_assigned
    }));

    res.json(teachers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching teachers" });
  }
});

// ================================
// PATCH: Update teacher account status
// ================================
router.patch("/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!["active", "blocked"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  try {
    await pool.query(
      "UPDATE accounts SET status = $1 WHERE id = $2 AND role = 'teacher'",
      [status, id]
    );
    res.json({ message: `Teacher account updated to ${status}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating teacher status" });
  }
});

// ================================
// GET courses assigned to a specific teacher
// ================================
router.get("/:id/courses", async (req, res) => {
  const { id } = req.params;

  try {
    const query = `
      SELECT c.id, c.course_name, c.course_number, c.credit, lc.hours_assigned
      FROM lecturer_course lc
      JOIN course c ON lc.course_id = c.id
      WHERE lc.lecturer_id = $1
    `;

    const result = await pool.query(query, [id]);
    res.json(result.rows); // return array directly with hours_assigned
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching teacher's courses" });
  }
});

module.exports = router;
