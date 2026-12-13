import express from 'express';
import { db } from '../db.js';
import { hashPassword, requireAuth, signToken, verifyPassword } from '../auth.js';

const router = express.Router();

router.post('/register', (req, res) => {
  const { name, email, password, preferredClass = 10 } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const pref = Math.min(12, Math.max(1, Number(preferredClass) || 10));
  const info = db
    .prepare('INSERT INTO users (name, email, password_hash, role, preferred_class) VALUES (?, ?, ?, ?, ?)')
    .run(String(name).trim(), normalizedEmail, hashPassword(password), 'student', pref);

  const user = db
    .prepare('SELECT id, name, email, role, preferred_class, created_at FROM users WHERE id = ?')
    .get(info.lastInsertRowid);

  const token = signToken(user);
  res.status(201).json({ token, user });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail);
  if (!userRow || !verifyPassword(password, userRow.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const user = {
    id: userRow.id,
    name: userRow.name,
    email: userRow.email,
    role: userRow.role,
    preferred_class: userRow.preferred_class,
    created_at: userRow.created_at,
  };
  const token = signToken(user);
  res.json({ token, user });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

router.patch('/me', requireAuth, (req, res) => {
  const { name, preferredClass } = req.body || {};
  const nextName = name ? String(name).trim() : req.user.name;
  const nextClass = preferredClass ? Math.min(12, Math.max(1, Number(preferredClass))) : req.user.preferred_class;

  db.prepare('UPDATE users SET name = ?, preferred_class = ? WHERE id = ?').run(nextName, nextClass, req.user.id);
  const updated = db
    .prepare('SELECT id, name, email, role, preferred_class, created_at FROM users WHERE id = ?')
    .get(req.user.id);

  res.json({ user: updated });
});

export default router;
