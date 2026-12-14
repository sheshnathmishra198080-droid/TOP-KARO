import fs from 'node:fs';

export const VERIFICATION_STATUSES = [
  'VERIFIED AGAINST OFFICIAL SOURCE',
  'INDEPENDENTLY CROSS-CHECKED',
  'VERIFICATION PENDING',
  'OUTDATED',
  'SOURCE CONFLICT',
  'SUPPLEMENTARY CONTENT',
  'NOT OFFICIALLY CONFIRMED',
];

export function normalizeVerificationStatus(status, isOfficial = false) {
  const upper = String(status || '').trim().toUpperCase();
  if (VERIFICATION_STATUSES.includes(upper)) return upper;
  if (upper === 'PORTAL_REFERENCE' || (isOfficial && !upper)) return 'VERIFIED AGAINST OFFICIAL SOURCE';
  if (upper === 'UNOFFICIAL_CURATED') return 'INDEPENDENTLY CROSS-CHECKED';
  return 'VERIFICATION PENDING';
}

export function isSafeHttpUrl(url, allowRelative = false) {
  const val = String(url || '').trim();
  if (!val) return true;
  if (allowRelative && val.startsWith('/') && !val.startsWith('//')) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeSvg(svg) {
  const raw = String(svg || '');
  if (!raw.trim()) return '';
  // Strip executable tags, event handlers, and javascript: URIs
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<(iframe|object|embed|link|meta|base)[\s\S]*?>([\s\S]*?<\/\1>)?/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|xlink:href)\s*=\s*(["'])\s*(javascript:|data:text\/html)[^"']*\2/gi, '');
}

export function isPdfBuffer(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(5);
    const bytesRead = fs.readSync(fd, buf, 0, 5, 0);
    fs.closeSync(fd);
    return bytesRead === 5 && buf.toString('ascii') === '%PDF-';
  } catch {
    return false;
  }
}

export function securityHeadersMiddleware(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=15552000; includeSubDomains');
  }
  const isApiDownload = req.path.startsWith('/api/materials/') || req.path.startsWith('/api/planner/plans/') || req.path.startsWith('/api/sample-papers/');
  if (!isApiDownload) {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; frame-src 'self' blob:; object-src 'self' blob:; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'self';"
    );
  }
  next();
}

export function buildCorsOptions() {
  const configured = String(process.env.CORS_ORIGIN || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    origin(origin, cb) {
      // Allow same-origin / server-to-server / curl without Origin header
      if (!origin) return cb(null, true);
      if (configured.includes(origin)) return cb(null, true);
      if (
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:') ||
        origin === 'https://top-karo.onrender.com'
      ) {
        return cb(null, true);
      }
      if (process.env.NODE_ENV !== 'production') return cb(null, true);
      return cb(new Error('Origin not allowed by TOP KARO CORS policy'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Planner-Guest'],
    maxAge: 600,
  };
}

export function createRateLimiter({ windowMs = 60_000, max = 60, keyPrefix = 'global', message = 'Too many requests. Please slow down.' }) {
  const store = new Map();
  let lastPrune = Date.now();

  return (req, res, next) => {
    const now = Date.now();
    if (now - lastPrune > windowMs) {
      for (const [k, v] of store.entries()) {
        if (v.resetAt <= now) store.delete(k);
      }
      lastPrune = now;
    }

    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${ip}`;
    let entry = store.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      store.set(key, entry);
    }
    entry.count += 1;

    const remaining = Math.max(0, max - entry.count);
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (entry.count > max) {
      const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({ error: message, retryAfterSeconds: retryAfter });
    }
    next();
  };
}
