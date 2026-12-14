import express from 'express';
import { db, safeJsonParse } from '../db.js';
import { hashPassword, requireAuth, signToken, verifyPassword } from '../auth.js';

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const DEFAULT_PREFERENCES = {
  explanationLevel: 'standard',
  explanationStyle: 'detailed',
  teachingOrder: 'step-by-step',
  learningApproach: 'concept-first',
  supportMode: 'balanced',
  sessionDuration: 45,
  reminderFrequency: 'daily',
};

function sanitizePreferences(raw) {
  const obj = typeof raw === 'object' && raw !== null ? raw : {};
  return {
    explanationLevel: ['beginner', 'standard', 'detailed', 'advanced'].includes(obj.explanationLevel)
      ? obj.explanationLevel
      : DEFAULT_PREFERENCES.explanationLevel,
    explanationStyle: ['concise', 'detailed'].includes(obj.explanationStyle)
      ? obj.explanationStyle
      : DEFAULT_PREFERENCES.explanationStyle,
    teachingOrder: ['step-by-step', 'overview-first'].includes(obj.teachingOrder)
      ? obj.teachingOrder
      : DEFAULT_PREFERENCES.teachingOrder,
    learningApproach: ['concept-first', 'examples-first', 'practice-first'].includes(obj.learningApproach)
      ? obj.learningApproach
      : DEFAULT_PREFERENCES.learningApproach,
    supportMode: ['balanced', 'visual', 'text'].includes(obj.supportMode)
      ? obj.supportMode
      : DEFAULT_PREFERENCES.supportMode,
    sessionDuration: [25, 35, 45, 60].includes(Number(obj.sessionDuration)) ? Number(obj.sessionDuration) : 45,
    reminderFrequency: ['daily', 'weekly', 'exam_only', 'off'].includes(obj.reminderFrequency)
      ? obj.reminderFrequency
      : DEFAULT_PREFERENCES.reminderFrequency,
  };
}

function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    preferred_class: row.preferred_class,
    consent_accepted_at: row.consent_accepted_at || '',
    is_minor_account: Boolean(row.is_minor_account ?? 1),
    guardian_email: row.guardian_email || '',
    preferences: sanitizePreferences(safeJsonParse(row.preferences_json, {})),
    created_at: row.created_at,
  };
}

router.post('/register', (req, res) => {
  const { name, email, password, preferredClass = 10, consentAccepted = false, isMinorAccount = true, guardianEmail = '' } = req.body || {};
  const cleanName = String(name || '').trim();
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const cleanGuardian = String(guardianEmail || '').trim().toLowerCase();

  if (!cleanName || cleanName.length < 2 || cleanName.length > 80) {
    return res.status(400).json({ error: 'Please enter a valid name (2–80 characters).' });
  }
  if (!EMAIL_RE.test(normalizedEmail) || normalizedEmail.length > 120) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!password || String(password).length < 8 || !/[a-zA-Z]/.test(String(password)) || !/\d/.test(String(password))) {
    return res.status(400).json({ error: 'Password must be at least 8 characters with letters and numbers.' });
  }
  if (!consentAccepted) {
    return res.status(400).json({ error: 'Privacy & child-safety consent confirmation is required to create an account.' });
  }
  if (cleanGuardian && !EMAIL_RE.test(cleanGuardian)) {
    return res.status(400).json({ error: 'Parent/guardian email format is invalid.' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const parsedClass = Number(preferredClass);
  const pref = Number.isFinite(parsedClass) ? Math.min(12, Math.max(1, Math.round(parsedClass))) : 10;
  const info = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, role, preferred_class, consent_accepted_at, is_minor_account, guardian_email)
       VALUES (?, ?, ?, 'student', ?, datetime('now'), ?, ?)`
    )
    .run(cleanName, normalizedEmail, hashPassword(password), pref, isMinorAccount ? 1 : 0, cleanGuardian);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  const token = signToken(user);
  res.status(201).json({ token, user: sanitizeUser(user) });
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

  const token = signToken(userRow);
  res.json({ token, user: sanitizeUser(userRow) });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

router.patch('/me', requireAuth, (req, res) => {
  const { name, preferredClass, guardianEmail, preferences } = req.body || {};
  const nextName = name && String(name).trim().length >= 2 ? String(name).trim().slice(0, 80) : req.user.name;
  const parsedClass = Number(preferredClass);
  const nextClass =
    preferredClass !== undefined && Number.isFinite(parsedClass)
      ? Math.min(12, Math.max(1, Math.round(parsedClass)))
      : req.user.preferred_class;
  const cleanGuardian =
    guardianEmail !== undefined ? String(guardianEmail || '').trim().toLowerCase() : req.user.guardian_email || '';
  if (cleanGuardian && !EMAIL_RE.test(cleanGuardian)) {
    return res.status(400).json({ error: 'Parent/guardian email format is invalid.' });
  }
  const currentPrefs = safeJsonParse(req.user.preferences_json, {});
  const nextPrefs = preferences !== undefined ? sanitizePreferences({ ...currentPrefs, ...preferences }) : sanitizePreferences(currentPrefs);

  db.prepare('UPDATE users SET name = ?, preferred_class = ?, guardian_email = ?, preferences_json = ? WHERE id = ?').run(
    nextName,
    nextClass,
    cleanGuardian,
    JSON.stringify(nextPrefs),
    req.user.id
  );
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: sanitizeUser(updated) });
});

router.post('/change-password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current password and new password are required.' });
  }
  if (String(newPassword).length < 8 || !/[a-zA-Z]/.test(String(newPassword)) || !/\d/.test(String(newPassword))) {
    return res.status(400).json({ error: 'New password must be at least 8 characters with letters and numbers.' });
  }
  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!userRow || !verifyPassword(currentPassword, userRow.password_hash)) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }
  db.prepare('UPDATE users SET password_hash = ?, token_version = token_version + 1 WHERE id = ?').run(
    hashPassword(newPassword),
    req.user.id
  );
  const refreshed = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ ok: true, token: signToken(refreshed), message: 'Password updated and previous sessions invalidated.' });
});

router.delete('/me', requireAuth, (req, res) => {
  const { password, confirmText } = req.body || {};
  if (confirmText !== 'DELETE') {
    return res.status(400).json({ error: 'Type DELETE to confirm permanent account removal.' });
  }
  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!userRow || !password || !verifyPassword(password, userRow.password_hash)) {
    return res.status(401).json({ error: 'Valid password is required to delete your account.' });
  }
  db.exec('BEGIN');
  try {
    db.prepare('DELETE FROM student_assignments WHERE user_id = ?').run(req.user.id);
    db.prepare('DELETE FROM mistake_notebook WHERE user_id = ?').run(req.user.id);
    db.prepare('DELETE FROM holistic_goals WHERE user_id = ?').run(req.user.id);
    db.prepare('DELETE FROM student_study_assets WHERE user_id = ?').run(req.user.id);
    db.prepare('DELETE FROM users WHERE id = ?').run(req.user.id);
    db.exec('COMMIT');
    res.json({ ok: true, message: 'Your account and all associated personal data have been permanently deleted.' });
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
});

export default router;
