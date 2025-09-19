// db.js
require("dotenv").config(); // Load environment variables from .env
const { Pool } = require("pg");

// Create a new PostgreSQL pool using env variables
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  max: 20,           // max number of clients in pool
  idleTimeoutMillis: 30000, // close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // return an error after 2 seconds if connection fails
});

// Test the connection immediately
pool.connect((err, client, release) => {
  if (err) {
    console.error("❌ Failed to connect to the database:", err.stack);
    process.exit(1); // Stop the app if DB connection fails
  } else {
    console.log("✅ PostgreSQL connected successfully");
  }
  release(); // Release the client back to the pool
});

// Optional: Log all errors emitted by the pool
pool.on("error", (err, client) => {
  console.error("Unexpected error on idle PostgreSQL client:", err);
  process.exit(-1);
});

module.exports = pool;
