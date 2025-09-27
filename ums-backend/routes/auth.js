// backend/routes/auth.js
const express = require("express");
const { body, validationResult } = require("express-validator");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const db = require("../db");

const rateLimit = require("express-rate-limit");

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per 15 minutes
  message: "Too many attempts, please try again later",
});


const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
};

// Generate access token
function signAccessToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
  });
}

// Create refresh token
async function createRefreshToken(userId) {
  const token = crypto.randomBytes(64).toString("hex");
  const expiresDays = parseInt(
    process.env.REFRESH_TOKEN_EXPIRES_DAYS || "7",
    10
  );
  const expiresAt = new Date(Date.now() + expiresDays * 24 * 60 * 60 * 1000);

  await db.query(
    `INSERT INTO refresh_tokens (token, user_id, expiry_date) VALUES ($1, $2, $3)`,
    [token, userId, expiresAt]
  );

  return { token, expiresAt };
}

/**
 * REGISTER
 */
router.post(
  "/register",
  authLimiter,   // ← add it here
  body("email").isEmail(),
  body("password").isLength({ min: 8 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const {
      fullName,
      contact,
      email,
      dob,
      pob,
      sex,
      role,
      username,
      password,
    } = req.body;

    try {
      // Check if email already exists
      const exists = await db.query(
        "SELECT id FROM accounts WHERE email = $1",
        [email]
      );
      if (exists.rows.length)
        return res.status(400).json({ message: "Email already in use" });

      // Hash password
      const saltRounds = 12;
      const password_hash = await bcrypt.hash(password, saltRounds);
      const status = "active";
      // Insert user into accounts
      const insertRes = await db.query(
        `INSERT INTO accounts (name, number, role, email, date_of_birth, place_of_birth, sex, username, password, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'active') RETURNING id, name, email, role`,
        [
          fullName,
          contact,
          role,
          email,
          dob,
          pob,
          sex,
          username,
          password_hash,
        ]
      );

      const user = insertRes.rows[0];

      // Generate tokens
      const accessToken = signAccessToken(user.id);
      const { token: refreshToken, expiresAt } = await createRefreshToken(
        user.id
      );

      // Set cookies
      res.cookie("token", accessToken, {
        ...COOKIE_OPTIONS,
        maxAge: 15 * 60 * 1000,
      });
      res.cookie("refreshToken", refreshToken, {
        ...COOKIE_OPTIONS,
        maxAge: expiresAt - Date.now(),
      });

      return res.status(201).json({
        user: {
          id: user.id,
          username: user.username,
          fullName: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (err) {
      console.error("register error", err);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

/**
 * LOGIN
 */
router.post(
  "/login",
  authLimiter,
  body("email").isEmail(),
  body("password").exists(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;

    try {
      const userRes = await db.query(
        "SELECT id, name, email, password, role, username FROM accounts WHERE email = $1",
        [email]
      );

      if (!userRes.rows.length)
        return res.status(400).json({ message: "Invalid credentials" });

      const user = userRes.rows[0];
      const match = await bcrypt.compare(password, user.password);

      if (!match)
        return res.status(400).json({ message: "Invalid credentials" });

      // Generate tokens
      const accessToken = signAccessToken(user.id);
      const { token: refreshToken, expiresAt } = await createRefreshToken(
        user.id
      );

      res.cookie("token", accessToken, {
        ...COOKIE_OPTIONS,
        maxAge: 15 * 60 * 1000,
      });
      res.cookie("refreshToken", refreshToken, {
        ...COOKIE_OPTIONS,
        maxAge: expiresAt - Date.now(),
      });

      return res.json({
        user: {
          id: user.id,
          username: user.username,
          fullName: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (err) {
      console.error("login error", err);
      return res.status(500).json({ message: "Server error" });
    }
  }
);

/**
 * REFRESH TOKEN
 */
router.post("/refresh", async (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken)
      return res.status(401).json({ message: "No refresh token" });

    const tokenRes = await db.query(
      "SELECT id, user_id, expiry_date FROM refresh_tokens WHERE token = $1",
      [refreshToken]
    );
    if (!tokenRes.rows.length)
      return res.status(401).json({ message: "Invalid refresh token" });

    const tokenRow = tokenRes.rows[0];
    if (new Date(tokenRow.expiry_date) < new Date()) {
      await db.query("DELETE FROM refresh_tokens WHERE id = $1", [tokenRow.id]);
      return res.status(401).json({ message: "Refresh token expired" });
    }

    const newAccess = signAccessToken(tokenRow.user_id);
    res.cookie("token", newAccess, {
      ...COOKIE_OPTIONS,
      maxAge: 15 * 60 * 1000,
    });

    return res.json({ ok: true });
  } catch (err) {
    console.error("refresh error", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/**
 * LOGOUT
 */
router.post("/logout", async (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    if (refreshToken) {
      await db.query("DELETE FROM refresh_tokens WHERE token = $1", [
        refreshToken,
      ]);
    }
    res.clearCookie("token");
    res.clearCookie("refreshToken");
    return res.json({ ok: true });
  } catch (err) {
    console.error("logout error", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/**
 * AUTH MIDDLEWARE
 */
function authMiddleware(req, res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) return res.status(401).json({ message: "Not authenticated" });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch (err) {
    console.error("authMiddleware", err.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

/**
 * GET CURRENT USER
 */
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const userRes = await db.query(
      "SELECT id, name, email, role FROM accounts WHERE id = $1",
      [req.userId]
    );
    if (!userRes.rows.length)
      return res.status(404).json({ message: "User not found" });
    const u = userRes.rows[0];
    return res.json({
      user: { id: u.id, fullName: u.name, email: u.email, role: u.role },
    });
  } catch (err) {
    console.error("me error", err);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
