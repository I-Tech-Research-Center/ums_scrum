// backend server/index.js
require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

// Routes
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboardcards');
const studentsRoutes = require('./routes/studentsRoutes'); 
const teachersRoutes = require('./routes/teachersRoutes'); 
const paymentRoutes = require('./routes/paymentRoutes'); 

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: false }));


// CORS: allow frontend origin and credentials
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

// Basic rate limiter - tune for your needs
app.use(rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 200,
}));

// Root endpoint
app.get('/', (req, res) => {
  res.send('Backend is running! Go to /api/health or /api/auth');
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboardcards', dashboardRoutes);
app.use('/api/students', studentsRoutes);
app.use('/api/teachers', teachersRoutes);
app.use('/api/payment', paymentRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ ok: true }));

// Start server
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
 