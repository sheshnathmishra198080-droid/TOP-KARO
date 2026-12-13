import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { DATA_DIR, db } from './db.js';

const SECRET_FILE = path.join(DATA_DIR, '.jwt_secret');

function loadJwtSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (fs.existsSync(SECRET_FILE)) {
    return fs.readFileSync(SECRET_FILE, 'utf8').trim();
  }
  const secret = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(SECRET_FILE, secret, { mode: 0o600 });
  return secret;
}

const JWT_SECRET = loadJwtSecret();

export function hashPassword(password) {
  return bcrypt.hashSync(password, 10);
}

export function verifyPassword(password, hash) {
  return bcrypt.compareSync(password, hash);
}

export function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function extractUserFromReq(req) {
  const header = req.headers.authorization || '';
  const queryToken = req.query?.token;
  let token = '';
  if (header.startsWith('Bearer ')) {
    token = header.slice(7).trim();
  } else if (typeof queryToken === 'string' && queryToken) {
    token = queryToken;
  }
  if (!token) return null;
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = db
      .prepare('SELECT id, name, email, role, preferred_class, created_at FROM users WHERE id = ?')
      .get(payload.id);
    return user || null;
  } catch {
    return null;
  }
}

export function optionalAuth(req, _res, next) {
  req.user = extractUserFromReq(req);
  next();
}

export function requireAuth(req, res, next) {
  const user = extractUserFromReq(req);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  req.user = user;
  next();
}

export function requireAdmin(req, res, next) {
  const user = extractUserFromReq(req);
  if (!user) {
    return res.status(401).json({ error: 'Admin authentication required' });
  }
  if (user.role !== 'admin') {
    return res.status(403).json({ error: 'Administrator privileges required' });
  }
  req.user = user;
  next();
}
