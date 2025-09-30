// utils/logger.js
const db = require("../db"); // adjust path if needed

async function logActivity(userId, page, action, details = null, ip = null, browser = null) {
  try {
    await db.query(
      `INSERT INTO activity_logs (user_id, page, action, details, ip_address, browser_info)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId, page, action, details, ip, browser]
    );
  } catch (err) {
    console.error("Error logging activity:", err);
  }
}

module.exports = logActivity;
