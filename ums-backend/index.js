const express = require('express');
const cors = require('cors');
const pool = require("./db");
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());


app.use(cors({
  origin: ["http://localhost:3000"], // your frontend dev server
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));


app.get("/api/db-test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({ success: true, time: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/', (req, res) => {
  res.send('Backend is running!');
});

app.listen(PORT, () => console.log(`Backend running on port ${PORT} 🚀`));