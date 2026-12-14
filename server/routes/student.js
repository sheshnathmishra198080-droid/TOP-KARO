import express from 'express';
import { db, safeJsonParse } from '../db.js';
import { requireAuth } from '../auth.js';
import { isSafeHttpUrl } from '../security.js';

const router = express.Router();
router.use(requireAuth);

const VALID_BOOKMARK_TYPES = new Set(['chapter', 'material', 'question', 'solution', 'quiz', 'sample_paper', 'practical']);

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
  if (!itemType || !itemId || !VALID_BOOKMARK_TYPES.has(String(itemType))) {
    return res.status(400).json({ error: 'Valid itemType and itemId are required' });
  }
  const cleanLink = String(linkPath || '').trim();
  if (cleanLink && !isSafeHttpUrl(cleanLink, true)) {
    return res.status(400).json({ error: 'Invalid linkPath URL' });
  }
  const numId = Number(itemId);
  if (!Number.isFinite(numId)) {
    return res.status(400).json({ error: 'Numeric itemId is required' });
  }

  const existing = db
    .prepare('SELECT id FROM bookmarks WHERE user_id = ? AND item_type = ? AND item_id = ?')
    .get(req.user.id, itemType, numId);

  if (existing) {
    db.prepare('DELETE FROM bookmarks WHERE id = ?').run(existing.id);
    return res.json({ bookmarked: false });
  }

  const ins = db
    .prepare('INSERT INTO bookmarks (user_id, item_type, item_id, title, link_path) VALUES (?, ?, ?, ?, ?)')
    .run(req.user.id, itemType, numId, String(title).slice(0, 180), cleanLink.slice(0, 300));
  return res.status(201).json({ bookmarked: true, id: Number(ins.lastInsertRowid) });
});

router.get('/export', (req, res) => {
  const userId = req.user.id;
  const payload = {
    exportedAt: new Date().toISOString(),
    platform: 'TOP KARO Educational Platform (DPDP Personal Data Export)',
    profile: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      preferred_class: req.user.preferred_class,
      consent_accepted_at: req.user.consent_accepted_at,
      is_minor_account: Boolean(req.user.is_minor_account),
      guardian_email: req.user.guardian_email,
      created_at: req.user.created_at,
    },
    bookmarks: db.prepare('SELECT item_type, item_id, title, link_path, created_at FROM bookmarks WHERE user_id = ?').all(userId),
    quizAttempts: db.prepare('SELECT quiz_id, mode, difficulty_filter, question_count, score, total_marks, correct_count, incorrect_count, time_taken_seconds, created_at FROM quiz_attempts WHERE user_id = ?').all(userId),
    recentViews: db.prepare('SELECT chapter_id, viewed_at FROM recent_views WHERE user_id = ?').all(userId),
    assignments: db.prepare('SELECT class_number, subject_name, chapter_title, task_category, title, description, due_date, priority, status, created_at FROM student_assignments WHERE user_id = ?').all(userId),
    mistakeNotebook: db.prepare('SELECT class_number, subject_name, chapter_title, question_text, user_answer, correct_answer, misconception_note, mastery_status, created_at FROM mistake_notebook WHERE user_id = ?').all(userId),
    holisticGoals: db.prepare('SELECT domain, goal_title, frequency, reflection_note, progress_percent, status, created_at FROM holistic_goals WHERE user_id = ?').all(userId),
    studyAssets: db.prepare('SELECT asset_type, subject_name, title, content_json, updated_at FROM student_study_assets WHERE user_id = ?').all(userId).map((a) => ({ ...a, content: safeJsonParse(a.content_json, {}) })),
    studyProfiles: db.prepare('SELECT class_number, board, academic_session, exam_type, target_exam_date, math_level, hindi_course, explanation_level, selected_subjects_json, updated_at FROM study_profiles WHERE user_id = ?').all(userId),
  };

  res.setHeader('Content-Disposition', `attachment; filename="topkaro-student-data-${userId}.json"`);
  res.json(payload);
});

export default router;
