import express from 'express';
import { db, safeJsonParse } from '../db.js';
import { optionalAuth } from '../auth.js';

const router = express.Router();
router.use(optionalAuth);

const VALID_ASSIGNMENT_CATEGORIES = new Set(['homework', 'assignment', 'project', 'practical', 'viva']);
const VALID_ASSIGNMENT_STATUS = new Set(['pending', 'in_progress', 'completed']);
const VALID_PRIORITIES = new Set(['low', 'medium', 'high']);
const VALID_HOLISTIC_DOMAINS = new Set([
  'intellectual',
  'communication',
  'creative',
  'emotional_social',
  'physical',
  'ethical_civic',
  'environmental',
  'practical_life',
  'career_readiness',
]);
const VALID_ASSET_TYPES = new Set(['note', 'flashcard_deck', 'mindmap', 'custom_quiz']);

function getActorScope(req) {
  if (req.user) {
    return { whereSql: 'user_id = ?', param: req.user.id, userId: req.user.id, guestKey: '' };
  }
  const guest = String(req.headers['x-planner-guest'] || req.query.guestKey || '').trim();
  if (!guest || guest.length < 6 || guest.length > 80) return null;
  return { whereSql: "user_id IS NULL AND guest_key = ?", param: guest, userId: null, guestKey: guest };
}

function requireScope(req, res) {
  const scope = getActorScope(req);
  if (!scope) {
    res.status(400).json({ error: 'Account login or valid guest workspace header is required.' });
    return null;
  }
  return scope;
}

// ---------- Academic Organizer (Homework, Assignments, Projects, Practicals) ----------
router.get('/assignments', (req, res) => {
  const scope = requireScope(req, res);
  if (!scope) return;
  const rows = db
    .prepare(`SELECT * FROM student_assignments WHERE ${scope.whereSql} ORDER BY CASE WHEN status = 'completed' THEN 1 ELSE 0 END, due_date ASC, id DESC`)
    .all(scope.param);
  res.json({ assignments: rows });
});

router.post('/assignments', (req, res) => {
  const scope = requireScope(req, res);
  if (!scope) return;
  const {
    classNumber = req.user?.preferred_class || 10,
    subjectName = 'General',
    chapterTitle = '',
    taskCategory = 'homework',
    title,
    description = '',
    dueDate = '',
    priority = 'medium',
  } = req.body || {};

  const cleanTitle = String(title || '').trim();
  if (!cleanTitle || cleanTitle.length > 160) {
    return res.status(400).json({ error: 'Assignment title is required (max 160 chars).' });
  }
  const cat = VALID_ASSIGNMENT_CATEGORIES.has(taskCategory) ? taskCategory : 'homework';
  const prio = VALID_PRIORITIES.has(priority) ? priority : 'medium';
  const clsNum = Math.min(12, Math.max(1, Number(classNumber) || 10));

  const ins = db
    .prepare(
      `INSERT INTO student_assignments (user_id, guest_key, class_number, subject_name, chapter_title, task_category, title, description, due_date, priority, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`
    )
    .run(
      scope.userId,
      scope.guestKey,
      clsNum,
      String(subjectName || 'General').slice(0, 80),
      String(chapterTitle || '').slice(0, 120),
      cat,
      cleanTitle,
      String(description || '').slice(0, 800),
      String(dueDate || '').slice(0, 20),
      prio
    );

  const row = db.prepare('SELECT * FROM student_assignments WHERE id = ?').get(ins.lastInsertRowid);
  res.status(201).json({ assignment: row });
});

router.patch('/assignments/:id', (req, res) => {
  const scope = requireScope(req, res);
  if (!scope) return;
  const existing = db
    .prepare(`SELECT * FROM student_assignments WHERE id = ? AND ${scope.whereSql}`)
    .get(Number(req.params.id), scope.param);
  if (!existing) return res.status(404).json({ error: 'Assignment not found' });

  const { status, title, dueDate, priority, description } = req.body || {};
  const nextStatus = status && VALID_ASSIGNMENT_STATUS.has(status) ? status : existing.status;
  const nextPriority = priority && VALID_PRIORITIES.has(priority) ? priority : existing.priority;
  const nextTitle = title ? String(title).trim().slice(0, 160) : existing.title;
  const nextDue = dueDate !== undefined ? String(dueDate).slice(0, 20) : existing.due_date;
  const nextDesc = description !== undefined ? String(description).slice(0, 800) : existing.description;

  db.prepare(
    "UPDATE student_assignments SET status = ?, priority = ?, title = ?, due_date = ?, description = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(nextStatus, nextPriority, nextTitle, nextDue, nextDesc, existing.id);

  res.json({ assignment: db.prepare('SELECT * FROM student_assignments WHERE id = ?').get(existing.id) });
});

router.delete('/assignments/:id', (req, res) => {
  const scope = requireScope(req, res);
  if (!scope) return;
  const info = db
    .prepare(`DELETE FROM student_assignments WHERE id = ? AND ${scope.whereSql}`)
    .run(Number(req.params.id), scope.param);
  if (info.changes === 0) return res.status(404).json({ error: 'Assignment not found' });
  res.json({ ok: true });
});

// ---------- Mistake Notebook ----------
router.get('/mistakes', (req, res) => {
  const scope = requireScope(req, res);
  if (!scope) return;
  const mistakes = db
    .prepare(`SELECT * FROM mistake_notebook WHERE ${scope.whereSql} ORDER BY CASE WHEN mastery_status = 'mastered' THEN 1 ELSE 0 END, id DESC LIMIT 120`)
    .all(scope.param);
  res.json({ mistakes });
});

router.post('/mistakes', (req, res) => {
  const scope = requireScope(req, res);
  if (!scope) return;
  const {
    classNumber = req.user?.preferred_class || 10,
    subjectName = 'General',
    chapterId = null,
    chapterTitle = '',
    questionText,
    userAnswer = '',
    correctAnswer = '',
    misconceptionNote = '',
  } = req.body || {};

  const cleanQ = String(questionText || '').trim();
  if (!cleanQ) return res.status(400).json({ error: 'Question or concept description is required.' });

  const ins = db
    .prepare(
      `INSERT INTO mistake_notebook (user_id, guest_key, class_number, subject_name, chapter_id, chapter_title, question_text, user_answer, correct_answer, misconception_note, mastery_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'needs_review')`
    )
    .run(
      scope.userId,
      scope.guestKey,
      Math.min(12, Math.max(1, Number(classNumber) || 10)),
      String(subjectName || 'General').slice(0, 80),
      chapterId ? Number(chapterId) : null,
      String(chapterTitle || '').slice(0, 120),
      cleanQ.slice(0, 500),
      String(userAnswer || '').slice(0, 300),
      String(correctAnswer || '').slice(0, 300),
      String(misconceptionNote || '').slice(0, 500)
    );
  res.status(201).json({ mistake: db.prepare('SELECT * FROM mistake_notebook WHERE id = ?').get(ins.lastInsertRowid) });
});

router.patch('/mistakes/:id', (req, res) => {
  const scope = requireScope(req, res);
  if (!scope) return;
  const existing = db
    .prepare(`SELECT * FROM mistake_notebook WHERE id = ? AND ${scope.whereSql}`)
    .get(Number(req.params.id), scope.param);
  if (!existing) return res.status(404).json({ error: 'Mistake entry not found' });

  const { masteryStatus, misconceptionNote, incrementRetest } = req.body || {};
  const allowedMastery = new Set(['needs_review', 'practiced', 'mastered']);
  const nextStatus = masteryStatus && allowedMastery.has(masteryStatus) ? masteryStatus : existing.mastery_status;
  const nextNote = misconceptionNote !== undefined ? String(misconceptionNote).slice(0, 500) : existing.misconception_note;
  const nextRetest = incrementRetest ? existing.retested_count + 1 : existing.retested_count;

  db.prepare('UPDATE mistake_notebook SET mastery_status = ?, misconception_note = ?, retested_count = ? WHERE id = ?').run(
    nextStatus,
    nextNote,
    nextRetest,
    existing.id
  );
  res.json({ mistake: db.prepare('SELECT * FROM mistake_notebook WHERE id = ?').get(existing.id) });
});

router.delete('/mistakes/:id', (req, res) => {
  const scope = requireScope(req, res);
  if (!scope) return;
  const info = db.prepare(`DELETE FROM mistake_notebook WHERE id = ? AND ${scope.whereSql}`).run(Number(req.params.id), scope.param);
  if (info.changes === 0) return res.status(404).json({ error: 'Mistake entry not found' });
  res.json({ ok: true });
});

// ---------- Holistic Development Goals (Voluntary, Non-Competitive) ----------
router.get('/holistic-goals', (req, res) => {
  const scope = requireScope(req, res);
  if (!scope) return;
  const goals = db.prepare(`SELECT * FROM holistic_goals WHERE ${scope.whereSql} ORDER BY id DESC`).all(scope.param);
  res.json({ goals });
});

router.post('/holistic-goals', (req, res) => {
  const scope = requireScope(req, res);
  if (!scope) return;
  const { domain = 'intellectual', goalTitle, frequency = 'weekly', reflectionNote = '' } = req.body || {};
  const cleanTitle = String(goalTitle || '').trim();
  if (!cleanTitle || cleanTitle.length > 160) {
    return res.status(400).json({ error: 'Personal goal title is required (max 160 chars).' });
  }
  const safeDomain = VALID_HOLISTIC_DOMAINS.has(domain) ? domain : 'intellectual';
  const ins = db
    .prepare(
      `INSERT INTO holistic_goals (user_id, guest_key, domain, goal_title, frequency, reflection_note, progress_percent, status)
       VALUES (?, ?, ?, ?, ?, ?, 0, 'active')`
    )
    .run(scope.userId, scope.guestKey, safeDomain, cleanTitle, String(frequency || 'weekly').slice(0, 30), String(reflectionNote || '').slice(0, 600));
  res.status(201).json({ goal: db.prepare('SELECT * FROM holistic_goals WHERE id = ?').get(ins.lastInsertRowid) });
});

router.patch('/holistic-goals/:id', (req, res) => {
  const scope = requireScope(req, res);
  if (!scope) return;
  const existing = db
    .prepare(`SELECT * FROM holistic_goals WHERE id = ? AND ${scope.whereSql}`)
    .get(Number(req.params.id), scope.param);
  if (!existing) return res.status(404).json({ error: 'Holistic goal not found' });

  const { progressPercent, reflectionNote, status } = req.body || {};
  const nextPct =
    progressPercent !== undefined && Number.isFinite(Number(progressPercent))
      ? Math.min(100, Math.max(0, Math.round(Number(progressPercent))))
      : existing.progress_percent;
  const nextReflection = reflectionNote !== undefined ? String(reflectionNote).slice(0, 600) : existing.reflection_note;
  const nextStatus = status === 'completed' || status === 'active' ? status : nextPct >= 100 ? 'completed' : existing.status;

  db.prepare(
    "UPDATE holistic_goals SET progress_percent = ?, reflection_note = ?, status = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(nextPct, nextReflection, nextStatus, existing.id);
  res.json({ goal: db.prepare('SELECT * FROM holistic_goals WHERE id = ?').get(existing.id) });
});

router.delete('/holistic-goals/:id', (req, res) => {
  const scope = requireScope(req, res);
  if (!scope) return;
  const info = db.prepare(`DELETE FROM holistic_goals WHERE id = ? AND ${scope.whereSql}`).run(Number(req.params.id), scope.param);
  if (info.changes === 0) return res.status(404).json({ error: 'Holistic goal not found' });
  res.json({ ok: true });
});

// ---------- Notes, Custom Flashcard Decks & Mind-Maps ----------
router.get('/study-assets', (req, res) => {
  const scope = requireScope(req, res);
  if (!scope) return;
  const { assetType = '' } = req.query;
  let sql = `SELECT * FROM student_study_assets WHERE ${scope.whereSql}`;
  const params = [scope.param];
  if (assetType && VALID_ASSET_TYPES.has(assetType)) {
    sql += ' AND asset_type = ?';
    params.push(assetType);
  }
  sql += ' ORDER BY updated_at DESC, id DESC';
  const assets = db.prepare(sql).all(...params).map((a) => ({ ...a, content: safeJsonParse(a.content_json, {}) }));
  res.json({ assets });
});

router.post('/study-assets', (req, res) => {
  const scope = requireScope(req, res);
  if (!scope) return;
  const { assetType = 'note', subjectName = 'General', chapterId = null, title, content = {} } = req.body || {};
  const cleanTitle = String(title || '').trim();
  if (!cleanTitle || cleanTitle.length > 160) return res.status(400).json({ error: 'Title is required (max 160 chars).' });
  const safeType = VALID_ASSET_TYPES.has(assetType) ? assetType : 'note';

  const ins = db
    .prepare(
      `INSERT INTO student_study_assets (user_id, guest_key, asset_type, subject_name, chapter_id, title, content_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(scope.userId, scope.guestKey, safeType, String(subjectName || 'General').slice(0, 80), chapterId ? Number(chapterId) : null, cleanTitle, JSON.stringify(content));
  const row = db.prepare('SELECT * FROM student_study_assets WHERE id = ?').get(ins.lastInsertRowid);
  res.status(201).json({ asset: { ...row, content: safeJsonParse(row.content_json, {}) } });
});

router.delete('/study-assets/:id', (req, res) => {
  const scope = requireScope(req, res);
  if (!scope) return;
  const info = db
    .prepare(`DELETE FROM student_study_assets WHERE id = ? AND ${scope.whereSql}`)
    .run(Number(req.params.id), scope.param);
  if (info.changes === 0) return res.status(404).json({ error: 'Study asset not found' });
  res.json({ ok: true });
});

export default router;
