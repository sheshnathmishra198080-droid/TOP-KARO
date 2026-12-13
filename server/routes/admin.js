import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { db, DB_PATH, UPLOADS_DIR } from '../db.js';
import { requireAdmin } from '../auth.js';

const router = express.Router();
router.use(requireAdmin);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const safe = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    cb(null, safe);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

router.get('/overview', (_req, res) => {
  const stats = {
    classes: db.prepare('SELECT COUNT(*) AS c FROM classes').get().c,
    subjects: db.prepare('SELECT COUNT(*) AS c FROM subjects').get().c,
    chapters: db.prepare('SELECT COUNT(*) AS c FROM chapters').get().c,
    materials: db.prepare('SELECT COUNT(*) AS c FROM study_materials').get().c,
    solutions: db.prepare('SELECT COUNT(*) AS c FROM ncert_solutions').get().c,
    revisionItems: db.prepare('SELECT COUNT(*) AS c FROM revision_items').get().c,
    quizzes: db.prepare('SELECT COUNT(*) AS c FROM quizzes').get().c,
    questions: db.prepare('SELECT COUNT(*) AS c FROM quiz_questions').get().c,
    samplePapers: db.prepare('SELECT COUNT(*) AS c FROM sample_papers').get().c,
    students: db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'student'").get().c,
    attempts: db.prepare('SELECT COUNT(*) AS c FROM quiz_attempts').get().c,
    openReports: db.prepare("SELECT COUNT(*) AS c FROM feedback_reports WHERE status = 'open'").get().c,
  };

  const sessions = db.prepare('SELECT * FROM academic_sessions ORDER BY id DESC').all();
  const announcements = db.prepare('SELECT * FROM announcements ORDER BY id DESC').all();
  const settingsRows = db.prepare('SELECT key, value FROM site_settings').all();
  const settings = Object.fromEntries(settingsRows.map((r) => [r.key, r.value]));
  const students = db
    .prepare("SELECT id, name, email, role, preferred_class, created_at FROM users ORDER BY id DESC LIMIT 50")
    .all();
  const reports = db.prepare('SELECT * FROM feedback_reports ORDER BY id DESC LIMIT 50').all();

  res.json({ stats, sessions, announcements, settings, students, reports });
});

// Classes
router.post('/classes', (req, res) => {
  const { number, name, stage, description = '' } = req.body || {};
  if (!number || !name || !stage) return res.status(400).json({ error: 'number, name, and stage are required' });
  const slug = slugify(name);
  const info = db
    .prepare('INSERT INTO classes (number, name, slug, stage, description, sort_order) VALUES (?, ?, ?, ?, ?, ?)')
    .run(Number(number), name, slug, stage, description, Number(number));
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

router.put('/classes/:id', (req, res) => {
  const { name, stage, description = '' } = req.body || {};
  db.prepare('UPDATE classes SET name = ?, stage = ?, description = ? WHERE id = ?').run(
    name,
    stage,
    description,
    req.params.id
  );
  res.json({ ok: true });
});

// Subjects
router.post('/subjects', (req, res) => {
  const { classId, name, code = '', stream = 'Common', description = '', isElective = false } = req.body || {};
  if (!classId || !name) return res.status(400).json({ error: 'classId and name are required' });
  const slug = slugify(name);
  const info = db
    .prepare(
      'INSERT INTO subjects (class_id, name, slug, code, stream, description, is_elective) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    .run(Number(classId), name, slug, code, stream, description, isElective ? 1 : 0);
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

router.delete('/subjects/:id', (req, res) => {
  db.prepare('DELETE FROM subjects WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Chapters
router.post('/chapters', (req, res) => {
  const { subjectId, chapterNumber, title, summary = '', isPopular = false } = req.body || {};
  if (!subjectId || !title) return res.status(400).json({ error: 'subjectId and title are required' });
  const slug = slugify(title);
  const info = db
    .prepare(
      'INSERT INTO chapters (subject_id, chapter_number, title, slug, summary, is_popular) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(Number(subjectId), Number(chapterNumber) || 1, title, slug, summary, isPopular ? 1 : 0);
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

router.put('/chapters/:id', (req, res) => {
  const { title, chapterNumber, summary, isPopular } = req.body || {};
  db.prepare('UPDATE chapters SET title = ?, chapter_number = ?, summary = ?, is_popular = ?, updated_at = date(\'now\') WHERE id = ?').run(
    title,
    Number(chapterNumber) || 1,
    summary || '',
    isPopular ? 1 : 0,
    req.params.id
  );
  res.json({ ok: true });
});

router.delete('/chapters/:id', (req, res) => {
  db.prepare('DELETE FROM chapters WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Study Materials (Upload PDF or External URL or Generated PDF)
router.post('/materials', upload.single('pdf'), (req, res) => {
  const {
    chapterId,
    materialType = 'chapter_notes_pdf',
    title,
    description = '',
    sourceAttribution = 'TOP KARO Admin Upload',
    isOfficial = '0',
    externalUrl = '',
    isGeneratedPdf = '1',
  } = req.body || {};

  if (!chapterId || !title) {
    return res.status(400).json({ error: 'chapterId and title are required' });
  }

  const filePath = req.file ? req.file.filename : '';
  const hasExternal = Boolean(externalUrl && externalUrl.trim());
  const genPdf = filePath || hasExternal ? 0 : isGeneratedPdf === '1' || isGeneratedPdf === true ? 1 : 0;

  const info = db
    .prepare(
      `INSERT INTO study_materials (chapter_id, material_type, title, description, source_attribution, is_official, verification_status, file_path, external_url, is_generated_pdf)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      Number(chapterId),
      materialType,
      title,
      description,
      sourceAttribution,
      isOfficial === '1' || isOfficial === true ? 1 : 0,
      filePath ? 'verified' : hasExternal ? 'portal_reference' : 'unofficial_curated',
      filePath,
      externalUrl.trim(),
      genPdf
    );

  res.status(201).json({ id: Number(info.lastInsertRowid), filePath });
});

router.delete('/materials/:id', (req, res) => {
  const mat = db.prepare('SELECT file_path FROM study_materials WHERE id = ?').get(req.params.id);
  if (mat?.file_path) {
    const p = path.resolve(UPLOADS_DIR, path.basename(mat.file_path));
    if (p.startsWith(UPLOADS_DIR) && fs.existsSync(p)) {
      fs.unlinkSync(p);
    }
  }
  db.prepare('DELETE FROM study_materials WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Sample Papers
router.post('/sample-papers', upload.single('pdf'), (req, res) => {
  const {
    classId,
    subjectId,
    academicYear = '2025-26',
    paperType = 'sample_paper',
    title,
    description = '',
    sourceAttribution = 'TOP KARO Admin Paper',
    isOfficial = '0',
    externalUrl = '',
  } = req.body || {};

  if (!classId || !subjectId || !title) {
    return res.status(400).json({ error: 'classId, subjectId, and title are required' });
  }

  const filePath = req.file ? req.file.filename : '';
  const genPdf = filePath || externalUrl ? 0 : 1;

  const info = db
    .prepare(
      `INSERT INTO sample_papers (class_id, subject_id, academic_year, paper_type, title, description, source_attribution, is_official, file_path, external_url, is_generated_pdf)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      Number(classId),
      Number(subjectId),
      academicYear,
      paperType,
      title,
      description,
      sourceAttribution,
      isOfficial === '1' || isOfficial === true ? 1 : 0,
      filePath,
      externalUrl.trim(),
      genPdf
    );
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

router.delete('/sample-papers/:id', (req, res) => {
  db.prepare('DELETE FROM sample_papers WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Solutions
router.post('/solutions', (req, res) => {
  const { chapterId, exerciseName = 'NCERT Exercise', questionNumber = 'Q1', difficulty = 'medium', questionText, steps = [], finalAnswer = '' } = req.body || {};
  if (!chapterId || !questionText) return res.status(400).json({ error: 'chapterId and questionText required' });
  const info = db
    .prepare(
      `INSERT INTO ncert_solutions (chapter_id, exercise_name, question_number, difficulty, question_text, answer_steps_json, final_answer)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(Number(chapterId), exerciseName, questionNumber, difficulty, questionText, JSON.stringify(steps), finalAnswer);
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

router.put('/solutions/:id', (req, res) => {
  const { exerciseName, questionNumber, difficulty, questionText, steps = [], finalAnswer = '' } = req.body || {};
  db.prepare(
    `UPDATE ncert_solutions SET exercise_name = ?, question_number = ?, difficulty = ?, question_text = ?, answer_steps_json = ?, final_answer = ? WHERE id = ?`
  ).run(exerciseName, questionNumber, difficulty, questionText, JSON.stringify(steps), finalAnswer, req.params.id);
  res.json({ ok: true });
});

router.delete('/solutions/:id', (req, res) => {
  db.prepare('DELETE FROM ncert_solutions WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Quick Revision
router.post('/revision', (req, res) => {
  const { chapterId, category = 'very_short', prompt, answer, extraNote = '' } = req.body || {};
  if (!chapterId || !prompt || !answer) return res.status(400).json({ error: 'chapterId, prompt, and answer required' });
  const info = db
    .prepare('INSERT INTO revision_items (chapter_id, category, prompt, answer, extra_note) VALUES (?, ?, ?, ?, ?)')
    .run(Number(chapterId), category, prompt, answer, extraNote);
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

router.delete('/revision/:id', (req, res) => {
  db.prepare('DELETE FROM revision_items WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Quizzes & Questions
router.post('/quizzes', (req, res) => {
  const { chapterId, title, description = '', defaultDifficulty = 'medium', timeLimitMinutes = 15 } = req.body || {};
  if (!chapterId || !title) return res.status(400).json({ error: 'chapterId and title required' });
  const info = db
    .prepare(
      'INSERT INTO quizzes (chapter_id, title, description, default_difficulty, time_limit_minutes, is_published) VALUES (?, ?, ?, ?, ?, 1)'
    )
    .run(Number(chapterId), title, description, defaultDifficulty, Number(timeLimitMinutes) || 15);
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

router.get('/quizzes/:id/questions', (req, res) => {
  const questions = db.prepare('SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY id DESC').all(req.params.id);
  res.json({ questions });
});

router.post('/quizzes/:id/questions', (req, res) => {
  const {
    questionType = 'mcq',
    difficulty = 'medium',
    questionText,
    options = [],
    correctAnswer,
    explanation = '',
    marks = 1,
  } = req.body || {};

  if (!questionText || correctAnswer === undefined) {
    return res.status(400).json({ error: 'questionText and correctAnswer required' });
  }

  const info = db
    .prepare(
      `INSERT INTO quiz_questions (quiz_id, question_type, difficulty, question_text, options_json, correct_answer_json, explanation, marks, is_verified)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
    )
    .run(
      Number(req.params.id),
      questionType,
      difficulty,
      questionText,
      JSON.stringify(options),
      JSON.stringify(correctAnswer),
      explanation,
      Number(marks) || 1
    );
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

router.delete('/questions/:id', (req, res) => {
  db.prepare('DELETE FROM quiz_questions WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Settings, Sessions, Announcements, Feedback
router.put('/settings', (req, res) => {
  const entries = Object.entries(req.body || {});
  const stmt = db.prepare("INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))");
  for (const [k, v] of entries) {
    stmt.run(k, String(v));
  }
  res.json({ ok: true });
});

router.post('/sessions', (req, res) => {
  const { label } = req.body || {};
  if (!label) return res.status(400).json({ error: 'Session label required' });
  const info = db.prepare('INSERT INTO academic_sessions (label, is_active) VALUES (?, 0)').run(String(label).trim());
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

router.post('/sessions/:id/activate', (req, res) => {
  db.exec('UPDATE academic_sessions SET is_active = 0');
  db.prepare('UPDATE academic_sessions SET is_active = 1 WHERE id = ?').run(req.params.id);
  const sess = db.prepare('SELECT label FROM academic_sessions WHERE id = ?').get(req.params.id);
  if (sess) {
    db.prepare("INSERT OR REPLACE INTO site_settings (key, value) VALUES ('active_session', ?)").run(sess.label);
  }
  res.json({ ok: true });
});

router.post('/announcements', (req, res) => {
  const { title, content, category = 'General' } = req.body || {};
  if (!title || !content) return res.status(400).json({ error: 'title and content required' });
  const info = db
    .prepare('INSERT INTO announcements (title, content, category, is_active) VALUES (?, ?, ?, 1)')
    .run(title, content, category);
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

router.delete('/announcements/:id', (req, res) => {
  db.prepare('DELETE FROM announcements WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

router.patch('/feedback/:id', (req, res) => {
  const { status = 'resolved' } = req.body || {};
  db.prepare('UPDATE feedback_reports SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ ok: true });
});

router.get('/backup', (_req, res) => {
  if (!fs.existsSync(DB_PATH)) return res.status(404).json({ error: 'Database file missing' });
  res.download(DB_PATH, `topkaro-backup-${new Date().toISOString().slice(0, 10)}.db`);
});

export default router;
