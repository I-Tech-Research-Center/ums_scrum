const express = require("express");
const pool = require("../db"); // import pool directly

const router = express.Router();

// ✅ GET /api/students
router.get("/", async (req, res) => {
  try {
    const query = `
      SELECT a.id, a.name, l.level_name, s.specialty_name,
        (fi.amount_deposited + si.amount_deposited + ti.amount_deposited) AS total_paid,
        (fi.amount_left + si.amount_left + ti.amount_left) AS total_due
        FROM accounts a
        JOIN enrollment e ON e.student_id = a.id
        JOIN levels l ON e.level_id = l.id
        JOIN specialty s ON e.specialty_id = s.id
        JOIN student_fees sf ON sf.student_id = a.id
        JOIN first_installment fi ON fi.id = sf.first_installment_id
        JOIN second_installment si ON si.id = sf.second_installment_id
        JOIN third_installment ti ON ti.id = sf.third_installment_id
        WHERE a.role = 'student'
      ORDER BY a.id ASC
    `;

    const result = await pool.query(query); // ✅ use pool directly

    // Map data for frontend
    const payments = result.rows.map((p) => ({
      id: p.id,
      name: p.name,
      level_name: p.level_name,
      specialty_name: p.specialty_name,
      total_paid: p.total_paid,
      total_due: p.total_due,
      payment_status: p.total_due === 0 ? "Paid" : "Pending" ,
    }));

    res.json(payments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching payments details" });
  }
});

module.exports = router;
