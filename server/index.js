import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { db, ROOT_DIR, UPLOADS_DIR } from './db.js';
import { ensureSeeded } from './seed.js';
import publicRoutes from './routes/public.js';
import quizRoutes from './routes/quizzes.js';
import authRoutes from './routes/auth.js';
import studentRoutes from './routes/student.js';
import adminRoutes from './routes/admin.js';
import plannerRoutes from './routes/planner.js';

ensureSeeded(false);

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'TOP KARO API', timestamp: new Date().toISOString() });
});

app.use('/api', publicRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/planner', plannerRoutes);

// SEO: Robots.txt and Dynamic Sitemap.xml
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send('User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: /sitemap.xml\n');
});

app.get('/sitemap.xml', (req, res) => {
  const host = `${req.protocol}://${req.get('host')}`;
  const staticUrls = ['/', '/classes', '/quick-revision', '/quizzes', '/sample-papers', '/planner', '/search', '/about', '/contact'];
  const classUrls = db.prepare('SELECT slug FROM classes ORDER BY number').all().map((c) => `/classes/${c.slug}`);
  const chapterUrls = db
    .prepare(
      `SELECT cl.slug AS class_slug, s.slug AS subject_slug, c.slug AS chapter_slug
       FROM chapters c
       JOIN subjects s ON c.subject_id = s.id
       JOIN classes cl ON s.class_id = cl.id`
    )
    .all()
    .map((r) => `/classes/${r.class_slug}/${r.subject_slug}/${r.chapter_slug}`);

  const allUrls = [...staticUrls, ...classUrls, ...chapterUrls];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allUrls
    .map((u) => `  <url><loc>${host}${u}</loc></url>`)
    .join('\n')}\n</urlset>`;
  res.type('application/xml').send(xml);
});

// API 404 fallback
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Serve built React app in production
const distDir = path.join(ROOT_DIR, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`TOP KARO backend running at http://127.0.0.1:${PORT}`);
});
