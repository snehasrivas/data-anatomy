import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb, saveDb } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import dotenv from 'dotenv'; dotenv.config();

const router = Router();
const SALT_ROUNDS = 12;

/**
 * Generate an access token (short-lived, returned in response body).
 */
function generateAccessToken(user) {
  const secret = process.env.JWT_SECRET || 'my_super_secret_access_key_12345';
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  );
}

/**
 * Generate a refresh token (long-lived, stored in httpOnly cookie).
 */
function generateRefreshToken(user) {
  const refreshSecret = process.env.JWT_REFRESH_SECRET || 'my_super_secret_refresh_key_67890';
  return jwt.sign(
    { id: user.id },
    refreshSecret,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
}
/**
 * Set the refresh token as an httpOnly cookie.
 */
function setRefreshCookie(res, token) {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  });
}

/**
 * Helper: query a single row from sql.js
 */
function queryOne(sql, params = []) {
  const db = getDb();
  const stmt = db.prepare(sql);
  stmt.bind(params);
  let row = null;
  if (stmt.step()) {
    const columns = stmt.getColumnNames();
    const values = stmt.get();
    row = {};
    columns.forEach((col, i) => { row[col] = values[i]; });
  }
  stmt.free();
  return row;
}

// ─── POST /auth/register ────────────────────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    // Validate name
    const trimmedName = name.trim();
    if (trimmedName.length < 1 || trimmedName.length > 100) {
      return res.status(400).json({ error: 'Name must be between 1 and 100 characters' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address' });
    }

    // Validate password
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long' });
    }

    // Check if email already exists
    const existing = queryOne('SELECT id FROM users WHERE email = ? COLLATE NOCASE', [email.toLowerCase()]);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    // Hash password and create user
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const db = getDb();
    db.run(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [trimmedName, email.toLowerCase(), passwordHash]
    );
    saveDb();

    // Get the created user
    const user = queryOne('SELECT id, name, email, created_at FROM users WHERE email = ? COLLATE NOCASE', [email.toLowerCase()]);

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    setRefreshCookie(res, refreshToken);

    res.status(201).json({
      message: 'Account created successfully',
      accessToken,
      user: { id: user.id, name: user.name, email: user.email, createdAt: user.created_at },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'An unexpected error occurred. Please try again.' });
  }
});

// ─── POST /auth/login ───────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const user = queryOne('SELECT * FROM users WHERE email = ? COLLATE NOCASE', [email.toLowerCase()]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Verify password
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    setRefreshCookie(res, refreshToken);

    res.json({
      message: 'Login successful',
      accessToken,
      user: { id: user.id, name: user.name, email: user.email, createdAt: user.created_at },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'An unexpected error occurred. Please try again.' });
  }
});

// ─── POST /auth/logout ──────────────────────────────────────────────────────
router.post('/logout', (_req, res) => {
  res.clearCookie('refreshToken', { path: '/' });
  res.json({ message: 'Logged out successfully' });
});

// ─── GET /auth/me ────────────────────────────────────────────────────────────
router.get('/me', requireAuth, (req, res) => {
  const user = queryOne('SELECT id, name, email, created_at FROM users WHERE id = ?', [req.user.id]);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json({
    user: { id: user.id, name: user.name, email: user.email, createdAt: user.created_at },
  });
});

// ─── POST /auth/refresh ─────────────────────────────────────────────────────
// 3. Fixed Refresh Verification
router.post('/refresh', (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) {
    return res.status(401).json({ error: 'No refresh token provided' });
  }

  try {
    const refreshSecret = process.env.JWT_REFRESH_SECRET || 'my_super_secret_refresh_key_67890';
    const decoded = jwt.verify(token, refreshSecret);
    const user = queryOne('SELECT id, name, email, created_at FROM users WHERE id = ?', [decoded.id]);

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    const accessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);
    setRefreshCookie(res, newRefreshToken);

    res.json({ accessToken });
  } catch (err) {
    res.clearCookie('refreshToken', { path: '/' });
    return res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
});

// ─── POST /auth/forgot-password ─────────────────────────────────────────────
router.post('/forgot-password', (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address' });
  }

  // Check if user exists (but always return success to prevent email enumeration)
  const user = queryOne('SELECT id FROM users WHERE email = ? COLLATE NOCASE', [email.toLowerCase()]);

  if (user) {
    // TODO: Generate password reset token and send email
    console.log(`Password reset requested for user ${user.id} (${email})`);
  }

  res.json({
    message: 'If an account with that email exists, we\'ve sent password reset instructions.',
  });
});

export default router;
