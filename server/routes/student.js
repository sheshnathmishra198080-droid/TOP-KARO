import express from 'express';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';

const router = express.Router();
router.use(requireAuth);

router.get('/dashboard', (req, res) => {
  const userId = req.user.id;

  const attempts = db
    .prepare(
      `SELECT qa.*, q.title AS quiz_title, c.id AS chapter_id, c.title AS chapter_title, c.slug AS chapter_slug,
              s.name AS subject_name, s.slug AS subject_slug, cl.name AS class_name, cl.slug AS class_slug
       FROM quiz_attempts qa
       JOIN quizzes q ON qa.quiz_id = q.id
       JOIN chapters c ON q.chapter_id = c.id
       JOIN subjects s ON c.subject_id = s.id
       JOIN classes cl ON s.class_id = cl.id
       WHERE qa.user_id = ?
       ORDER BY qa.id DESC
       LIMIT 30`
    )
    .all(userId);

  const chapterPerformance = {};
  for (const a of attempts) {
    const pct = a.total_marks > 0 ? (a.score / a.total_marks) * 100 : 0;
    if (!chapterPerformance[a.chapter_id]) {
      chapterPerformance[a.chapter_id] = {
        chapterId: a.chapter_id,
        chapterTitle: a.chapter_title,
        subjectName: a.subject_name,
        className: a.class_name,
        link: `/classes/${a.class_slug}/${a.subject_slug}/${a.chapter_slug}`,
        attempts: 0,
        sumPct: 0,
      };
    }
    chapterPerformance[a.chapter_id].attempts += 1;
    chapterPerformance[a.chapter_id].sumPct += pct;
  }

  const chapterStats = Object.values(chapterPerformance).map((ch) => ({
    ...ch,
    avgPercentage: Math.round((ch.sumPct / ch.attempts) * 10) / 10,
  }));

  const weakChapters = chapterStats.filter((c) => c.avgPercentage < 70).sort((a, b) => a.avgPercentage - b.avgPercentage);

  const avgScore =
    attempts.length > 0
      ? Math.round(
          (attempts.reduce((acc, a) => acc + (a.total_marks > 0 ? (a.score / a.total_marks) * 100 : 0), 0) /
            attempts.length) *
            10
        ) / 10
      : 0;

  const bookmarks = db
    .prepare('SELECT * FROM bookmarks WHERE user_id = ? ORDER BY id DESC')
    .all(userId);

  const recentViews = db
    .prepare(
      `SELECT rv.viewed_at, c.id AS chapter_id, c.chapter_number, c.title AS chapter_title, c.slug AS chapter_slug,
              s.name AS subject_name, s.slug AS subject_slug, cl.name AS class_name, cl.slug AS class_slug
       FROM recent_views rv
       JOIN chapters c ON rv.chapter_id = c.id
       JOIN subjects s ON c.subject_id = s.id
       JOIN classes cl ON s.class_id = cl.id
       WHERE rv.user_id = ?
       ORDER BY rv.viewed_at DESC
       LIMIT 10`
    )
    .all(userId);

  res.json({
    stats: {
      totalAttempts: attempts.length,
      avgScore,
      totalBookmarks: bookmarks.length,
      chaptersStudied: recentViews.length,
    },
    attempts,
    weakChapters,
    bookmarks,
    recentViews,
  });
});

router.get('/bookmarks', (req, res) => {
  const bookmarks = db
    .prepare('SELECT * FROM bookmarks WHERE user_id = ? ORDER BY id DESC')
    .all(req.user.id);
  res.json({ bookmarks });
});

router.post('/bookmarks/toggle', (req, res) => {
  const { itemType, itemId, title = '', linkPath = '' } = req.body || {};
  if (!itemType || !itemId) {
    return res.status(400).json({ error: 'itemType and itemId are required' });
  }
  const existing = db
    .prepare('SELECT id FROM bookmarks WHERE user_id = ? AND item_type = ? AND item_id = ?')
    .get(req.user.id, itemType, Number(itemId));

  if (existing) {
    db.prepare('DELETE FROM bookmarks WHERE id = ?').run(existing.id);
    return res.json({ bookmarked: false });
  }

  const ins = db
    .prepare('INSERT INTO bookmarks (user_id, item_type, item_id, title, link_path) VALUES (?, ?, ?, ?, ?)')
    .run(req.user.id, itemType, Number(itemId), String(title), String(linkPath));
  return res.status(201).json({ bookmarked: true, id: Number(ins.lastInsertRowid) });
});

export default router;
