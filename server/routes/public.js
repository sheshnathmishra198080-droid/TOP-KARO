import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { db, safeJsonParse, UPLOADS_DIR } from '../db.js';
import { optionalAuth } from '../auth.js';
import { streamMaterialPdf, streamSamplePaperPdf } from '../pdfGenerator.js';
import { isSafeHttpUrl, sanitizeSvg } from '../security.js';

const router = express.Router();

function resolveSafeUpload(filePath) {
  if (!filePath) return null;
  const resolved = path.resolve(UPLOADS_DIR, path.basename(filePath));
  if (!resolved.startsWith(UPLOADS_DIR) || !fs.existsSync(resolved)) return null;
  return resolved;
}

router.get('/home', (_req, res) => {
  const settingsRows = db.prepare('SELECT key, value FROM site_settings').all();
  const settings = Object.fromEntries(settingsRows.map((r) => [r.key, r.value]));

  const announcements = db
    .prepare('SELECT id, title, content, category, created_at FROM announcements WHERE is_active = 1 ORDER BY id DESC LIMIT 5')
    .all();

  const classes = db
    .prepare(
      `SELECT cl.*, COUNT(DISTINCT s.id) AS subject_count, COUNT(DISTINCT c.id) AS chapter_count
       FROM classes cl
       LEFT JOIN subjects s ON s.class_id = cl.id
       LEFT JOIN chapters c ON c.subject_id = s.id
       GROUP BY cl.id
       ORDER BY cl.sort_order, cl.number`
    )
    .all();

  const popularSubjects = db
    .prepare(
      `SELECT s.*, cl.name AS class_name, cl.slug AS class_slug, cl.number AS class_number,
              COUNT(c.id) AS chapter_count
       FROM subjects s
       JOIN classes cl ON s.class_id = cl.id
       LEFT JOIN chapters c ON c.subject_id = s.id
       WHERE s.is_popular = 1 AND cl.number IN (10, 12, 9, 8)
       GROUP BY s.id
       ORDER BY cl.number DESC, s.id ASC
       LIMIT 8`
    )
    .all();

  const popularChapters = db
    .prepare(
      `SELECT c.id, c.chapter_number, c.title, c.slug, c.summary, c.view_count, c.updated_at,
              s.name AS subject_name, s.slug AS subject_slug,
              cl.name AS class_name, cl.slug AS class_slug, cl.number AS class_number,
              (SELECT COUNT(*) FROM ncert_solutions ns WHERE ns.chapter_id = c.id) AS solution_count,
              (SELECT COUNT(*) FROM quizzes q WHERE q.chapter_id = c.id) AS quiz_count
       FROM chapters c
       JOIN subjects s ON c.subject_id = s.id
       JOIN classes cl ON s.class_id = cl.id
       WHERE c.is_popular = 1
       ORDER BY c.view_count DESC
       LIMIT 8`
    )
    .all();

  const latestMaterials = db
    .prepare(
      `SELECT m.*, c.title AS chapter_title, c.slug AS chapter_slug, c.chapter_number,
              s.name AS subject_name, s.slug AS subject_slug,
              cl.name AS class_name, cl.slug AS class_slug, cl.number AS class_number
       FROM study_materials m
       JOIN chapters c ON m.chapter_id = c.id
       JOIN subjects s ON c.subject_id = s.id
       JOIN classes cl ON s.class_id = cl.id
       WHERE m.material_type != 'ncert_textbook_pdf'
       ORDER BY c.is_popular DESC, m.id DESC
       LIMIT 8`
    )
    .all();

  const samplePapers = db
    .prepare(
      `SELECT sp.*, cl.name AS class_name, cl.slug AS class_slug, s.name AS subject_name, s.slug AS subject_slug
       FROM sample_papers sp
       JOIN classes cl ON sp.class_id = cl.id
       JOIN subjects s ON sp.subject_id = s.id
       ORDER BY sp.id DESC
       LIMIT 6`
    )
    .all();

  const quizzes = db
    .prepare(
      `SELECT q.id, q.title, q.time_limit_minutes, q.default_difficulty,
              c.title AS chapter_title, c.slug AS chapter_slug,
              s.name AS subject_name, s.slug AS subject_slug,
              cl.name AS class_name, cl.slug AS class_slug,
              COUNT(qq.id) AS question_count
       FROM quizzes q
       JOIN chapters c ON q.chapter_id = c.id
       JOIN subjects s ON c.subject_id = s.id
       JOIN classes cl ON s.class_id = cl.id
       LEFT JOIN quiz_questions qq ON qq.quiz_id = q.id
       WHERE q.is_published = 1
       GROUP BY q.id
       ORDER BY question_count DESC, q.id ASC
       LIMIT 6`
    )
    .all();

  const stats = {
    classes: db.prepare('SELECT COUNT(*) AS c FROM classes').get().c,
    subjects: db.prepare('SELECT COUNT(*) AS c FROM subjects').get().c,
    chapters: db.prepare('SELECT COUNT(*) AS c FROM chapters').get().c,
    materials: db.prepare('SELECT COUNT(*) AS c FROM study_materials').get().c,
    questions: db.prepare('SELECT COUNT(*) AS c FROM quiz_questions').get().c,
  };

  res.json({
    settings,
    announcements,
    classes,
    popularSubjects,
    popularChapters,
    latestMaterials,
    samplePapers,
    quizzes,
    stats,
  });
});

router.get('/classes', (_req, res) => {
  const classes = db
    .prepare(
      `SELECT cl.*, COUNT(DISTINCT s.id) AS subject_count, COUNT(DISTINCT c.id) AS chapter_count
       FROM classes cl
       LEFT JOIN subjects s ON s.class_id = cl.id
       LEFT JOIN chapters c ON c.subject_id = s.id
       GROUP BY cl.id
       ORDER BY cl.sort_order, cl.number`
    )
    .all();
  res.json({ classes });
});

router.get('/classes/:classSlug', (req, res) => {
  const cls = db.prepare('SELECT * FROM classes WHERE slug = ?').get(req.params.classSlug);
  if (!cls) return res.status(404).json({ error: 'Class not found' });

  const subjects = db
    .prepare(
      `SELECT s.*, COUNT(DISTINCT c.id) AS chapter_count,
              (SELECT COUNT(*) FROM study_materials sm JOIN chapters ch ON sm.chapter_id = ch.id WHERE ch.subject_id = s.id) AS material_count,
              (SELECT COUNT(*) FROM quizzes q JOIN chapters ch ON q.chapter_id = ch.id WHERE ch.subject_id = s.id) AS quiz_count
       FROM subjects s
       LEFT JOIN chapters c ON c.subject_id = s.id
       WHERE s.class_id = ?
       GROUP BY s.id
       ORDER BY s.is_elective ASC, s.is_popular DESC, s.id ASC`
    )
    .all(cls.id);

  const samplePapers = db
    .prepare(
      `SELECT sp.*, s.name AS subject_name, s.slug AS subject_slug
       FROM sample_papers sp
       JOIN subjects s ON sp.subject_id = s.id
       WHERE sp.class_id = ?
       ORDER BY sp.academic_year DESC, sp.id DESC`
    )
    .all(cls.id);

  res.json({ classInfo: cls, subjects, samplePapers });
});

router.get('/subjects/:classSlug/:subjectSlug', (req, res) => {
  const cls = db.prepare('SELECT * FROM classes WHERE slug = ?').get(req.params.classSlug);
  if (!cls) return res.status(404).json({ error: 'Class not found' });

  const subject = db
    .prepare('SELECT * FROM subjects WHERE class_id = ? AND slug = ?')
    .get(cls.id, req.params.subjectSlug);
  if (!subject) return res.status(404).json({ error: 'Subject not found' });

  const textbooks = db.prepare('SELECT * FROM textbooks WHERE subject_id = ?').all(subject.id);

  const chapters = db
    .prepare(
      `SELECT c.id, c.chapter_number, c.title, c.slug, c.summary, c.verification_status, c.academic_session, c.is_popular, c.view_count, c.updated_at,
              (SELECT COUNT(*) FROM study_materials m WHERE m.chapter_id = c.id) AS material_count,
              (SELECT COUNT(*) FROM ncert_solutions ns WHERE ns.chapter_id = c.id) AS solution_count,
              (SELECT COUNT(*) FROM revision_items ri WHERE ri.chapter_id = c.id) AS revision_count,
              (SELECT q.id FROM quizzes q WHERE q.chapter_id = c.id AND q.is_published = 1 LIMIT 1) AS quiz_id,
              (SELECT COUNT(*) FROM quiz_questions qq JOIN quizzes q ON qq.quiz_id = q.id WHERE q.chapter_id = c.id) AS quiz_question_count
       FROM chapters c
       WHERE c.subject_id = ?
       ORDER BY c.chapter_number, c.id`
    )
    .all(subject.id);

  const requestedSession = String(req.query.session || '').trim();
  const samplePapers = requestedSession
    ? db
        .prepare('SELECT * FROM sample_papers WHERE subject_id = ? AND academic_year = ? ORDER BY academic_year DESC, id DESC')
        .all(subject.id, requestedSession)
    : db.prepare('SELECT * FROM sample_papers WHERE subject_id = ? ORDER BY academic_year DESC, id DESC').all(subject.id);

  res.json({
    classInfo: cls,
    subject: {
      ...subject,
      syllabus: safeJsonParse(subject.syllabus_json, {}),
      learningObjectives: safeJsonParse(subject.learning_objectives_json, []),
      prerequisites: safeJsonParse(subject.prerequisites_json, []),
    },
    textbooks,
    chapters,
    samplePapers,
  });
});

router.get('/chapters/:classSlug/:subjectSlug/:chapterSlug', optionalAuth, (req, res) => {
  const cls = db.prepare('SELECT * FROM classes WHERE slug = ?').get(req.params.classSlug);
  if (!cls) return res.status(404).json({ error: 'Class not found' });

  const subject = db
    .prepare('SELECT * FROM subjects WHERE class_id = ? AND slug = ?')
    .get(cls.id, req.params.subjectSlug);
  if (!subject) return res.status(404).json({ error: 'Subject not found' });

  const chapter = db
    .prepare('SELECT * FROM chapters WHERE subject_id = ? AND slug = ?')
    .get(subject.id, req.params.chapterSlug);
  if (!chapter) return res.status(404).json({ error: 'Chapter not found' });

  db.prepare('UPDATE chapters SET view_count = view_count + 1 WHERE id = ?').run(chapter.id);
  if (req.user) {
    db.prepare(
      `INSERT INTO recent_views (user_id, chapter_id, viewed_at)
       VALUES (?, ?, datetime('now'))
       ON CONFLICT(user_id, chapter_id) DO UPDATE SET viewed_at = datetime('now')`
    ).run(req.user.id, chapter.id);
  }

  const textbook = chapter.textbook_id
    ? db.prepare('SELECT * FROM textbooks WHERE id = ?').get(chapter.textbook_id)
    : null;

  const materials = db
    .prepare('SELECT * FROM study_materials WHERE chapter_id = ? ORDER BY is_official DESC, id ASC')
    .all(chapter.id);

  const solutions = db
    .prepare('SELECT * FROM ncert_solutions WHERE chapter_id = ? ORDER BY sort_order, id')
    .all(chapter.id)
    .map((s) => ({
      ...s,
      steps: safeJsonParse(s.answer_steps_json, []),
    }));

  const revisionItems = db
    .prepare('SELECT * FROM revision_items WHERE chapter_id = ? ORDER BY sort_order, id')
    .all(chapter.id);

  const quiz = db
    .prepare(
      `SELECT q.*, COUNT(qq.id) AS question_count
       FROM quizzes q
       LEFT JOIN quiz_questions qq ON qq.quiz_id = q.id
       WHERE q.chapter_id = ? AND q.is_published = 1
       GROUP BY q.id
       LIMIT 1`
    )
    .get(chapter.id);

  const relatedChapters = db
    .prepare(
      `SELECT id, chapter_number, title, slug
       FROM chapters
       WHERE subject_id = ? AND id != ?
       ORDER BY ABS(chapter_number - ?) ASC
       LIMIT 4`
    )
    .all(subject.id, chapter.id, chapter.chapter_number);

  res.json({
    classInfo: cls,
    subject,
    textbook,
    chapter: {
      ...chapter,
      diagram_svg: sanitizeSvg(chapter.diagram_svg),
      explanation_levels: safeJsonParse(chapter.explanation_levels_json, {}),
      key_definitions: safeJsonParse(chapter.key_definitions_json, []),
      formulas_diagrams: safeJsonParse(chapter.formulas_diagrams_json, []),
      practice_exercises: safeJsonParse(chapter.practice_exercises_json, []),
    },
    materials,
    solutions: solutions.map((s) => ({ ...s, diagram_svg: sanitizeSvg(s.diagram_svg) })),
    revisionItems,
    quiz: quiz && quiz.question_count > 0 ? quiz : null,
    relatedChapters,
  });
});

router.get('/materials/:id', (req, res) => {
  const mat = db
    .prepare(
      `SELECT m.*, c.title AS chapter_title, c.slug AS chapter_slug, c.chapter_number,
              s.name AS subject_name, s.slug AS subject_slug,
              cl.name AS class_name, cl.slug AS class_slug
       FROM study_materials m
       JOIN chapters c ON m.chapter_id = c.id
       JOIN subjects s ON c.subject_id = s.id
       JOIN classes cl ON s.class_id = cl.id
       WHERE m.id = ?`
    )
    .get(req.params.id);
  if (!mat) return res.status(404).json({ error: 'Resource not found' });
  res.json({ material: mat });
});

router.get('/materials/:id/pdf', (req, res) => {
  const mat = db.prepare('SELECT * FROM study_materials WHERE id = ?').get(req.params.id);
  if (!mat) return res.status(404).json({ error: 'PDF resource not found' });

  const download = req.query.download === '1';
  db.prepare(
    download
      ? 'UPDATE study_materials SET download_count = download_count + 1 WHERE id = ?'
      : 'UPDATE study_materials SET view_count = view_count + 1 WHERE id = ?'
  ).run(mat.id);

  if (mat.file_path) {
    const safeFile = resolveSafeUpload(mat.file_path);
    if (safeFile) {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `${download ? 'attachment' : 'inline'}; filename="${path.basename(safeFile)}"`);
      return res.sendFile(safeFile);
    }
  }

  if (mat.is_generated_pdf) {
    return streamMaterialPdf(mat, res, download);
  }

  return res.status(404).json({
    error: 'This external official resource is hosted on the NCERT/CBSE portal rather than stored locally.',
    external_url: mat.external_url,
  });
});

router.get('/quick-revision', (req, res) => {
  const { classNumber, subjectSlug, category } = req.query;
  let sql = `
    SELECT ri.*, c.title AS chapter_title, c.slug AS chapter_slug, c.chapter_number,
           s.name AS subject_name, s.slug AS subject_slug,
           cl.name AS class_name, cl.slug AS class_slug, cl.number AS class_number
    FROM revision_items ri
    JOIN chapters c ON ri.chapter_id = c.id
    JOIN subjects s ON c.subject_id = s.id
    JOIN classes cl ON s.class_id = cl.id
    WHERE 1 = 1
  `;
  const params = [];
  if (classNumber) {
    sql += ' AND cl.number = ?';
    params.push(Number(classNumber));
  }
  if (subjectSlug) {
    sql += ' AND s.slug = ?';
    params.push(subjectSlug);
  }
  if (category && category !== 'all') {
    sql += ' AND ri.category = ?';
    params.push(category);
  }
  sql += ' ORDER BY cl.number DESC, c.is_popular DESC, ri.sort_order ASC LIMIT 120';

  const items = db.prepare(sql).all(...params);
  res.json({ items });
});

router.get('/sample-papers', (req, res) => {
  const { classNumber, subjectSlug, academicYear, paperType } = req.query;
  let sql = `
    SELECT sp.*, cl.name AS class_name, cl.slug AS class_slug, cl.number AS class_number,
           s.name AS subject_name, s.slug AS subject_slug
    FROM sample_papers sp
    JOIN classes cl ON sp.class_id = cl.id
    JOIN subjects s ON sp.subject_id = s.id
    WHERE 1 = 1
  `;
  const params = [];
  if (classNumber) {
    sql += ' AND cl.number = ?';
    params.push(Number(classNumber));
  }
  if (subjectSlug) {
    sql += ' AND s.slug = ?';
    params.push(subjectSlug);
  }
  if (academicYear) {
    sql += ' AND sp.academic_year = ?';
    params.push(academicYear);
  }
  if (paperType) {
    sql += ' AND sp.paper_type = ?';
    params.push(paperType);
  }
  sql += ' ORDER BY sp.academic_year DESC, sp.id DESC';

  const papers = db.prepare(sql).all(...params);
  res.json({ papers });
});

router.get('/sample-papers/:id/pdf', (req, res) => {
  const paper = db.prepare('SELECT * FROM sample_papers WHERE id = ?').get(req.params.id);
  if (!paper) return res.status(404).json({ error: 'Sample paper not found' });

  const download = req.query.download === '1';
  if (download) {
    db.prepare('UPDATE sample_papers SET download_count = download_count + 1 WHERE id = ?').run(paper.id);
  }

  if (paper.file_path) {
    const safeFile = resolveSafeUpload(paper.file_path);
    if (safeFile) {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `${download ? 'attachment' : 'inline'}; filename="${path.basename(safeFile)}"`);
      return res.sendFile(safeFile);
    }
  }

  if (paper.is_generated_pdf) {
    return streamSamplePaperPdf(paper, res, download);
  }

  return res.status(404).json({
    error: 'Official paper is linked externally on cbseacademic.nic.in.',
    external_url: paper.external_url,
  });
});

function parseSearchQuery(q) {
  const raw = String(q || '').trim().toLowerCase();
  const classMatch = raw.match(/\bclass\s*(1[0-2]|[1-9])\b/i) || raw.match(/\b(1[0-2]|[1-9])(?:th|st|nd|rd)?\b/);
  const detectedClass = classMatch ? Number(classMatch[1]) : null;
  const stopWords = new Set(['class', 'ncert', 'cbse', 'solutions', 'solution', 'notes', 'pdf', 'chapter', 'quiz', 'revision', 'important', 'questions', 'for', 'of', 'in', 'and', 'the']);
  const tokens = raw
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !stopWords.has(t) && t !== String(detectedClass));

  return { raw, detectedClass, tokens };
}

router.get('/search/suggest', (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.json({ suggestions: [] });
  const { detectedClass, tokens } = parseSearchQuery(q);
  const term = tokens[0] || q;
  const like = `%${term}%`;

  let sql = `
    SELECT c.title AS chapter_title, c.slug AS chapter_slug, s.name AS subject_name, s.slug AS subject_slug,
           cl.name AS class_name, cl.slug AS class_slug, cl.number AS class_number
    FROM chapters c
    JOIN subjects s ON c.subject_id = s.id
    JOIN classes cl ON s.class_id = cl.id
    WHERE (c.title LIKE ? OR s.name LIKE ? OR c.summary LIKE ?)
  `;
  const params = [like, like, like];
  if (detectedClass) {
    sql += ' AND cl.number = ?';
    params.push(detectedClass);
  }
  sql += ' ORDER BY c.is_popular DESC, c.view_count DESC LIMIT 8';

  const rows = db.prepare(sql).all(...params);
  res.json({ suggestions: rows });
});

router.get('/search', (req, res) => {
  const { q = '', classNumber = '', subject = '', resourceType = '' } = req.query;
  const { raw, detectedClass, tokens } = parseSearchQuery(q);
  const effClass = classNumber ? Number(classNumber) : detectedClass;

  const matchesTokens = (text) => {
    if (tokens.length === 0) return true;
    const hay = String(text || '').toLowerCase();
    return tokens.every((t) => hay.includes(t)) || tokens.some((t) => hay.includes(t));
  };

  const scoreMatch = (text, isPopular = 0) => {
    const hay = String(text || '').toLowerCase();
    let score = isPopular ? 2 : 0;
    if (raw && hay.includes(raw)) score += 10;
    for (const t of tokens) {
      if (hay.includes(t)) score += 4;
    }
    return score;
  };

  const results = {
    chapters: [],
    materials: [],
    solutions: [],
    revision: [],
    quizzes: [],
    samplePapers: [],
  };

  const buildWhere = (extraCond = '') => {
    const conds = [];
    const args = [];
    if (extraCond) conds.push(extraCond);
    if (effClass) {
      conds.push('cl.number = ?');
      args.push(effClass);
    }
    if (subject) {
      conds.push('s.slug = ?');
      args.push(String(subject));
    }
    return { whereSql: conds.length ? `WHERE ${conds.join(' AND ')}` : '', args };
  };

  // Chapters
  if (!resourceType || resourceType === 'all' || resourceType === 'chapters') {
    const w = buildWhere(tokens.length ? '(LOWER(c.title) LIKE ? OR LOWER(s.name) LIKE ? OR LOWER(c.summary) LIKE ?)' : '');
    const tLike = tokens.length ? `%${tokens[0]}%` : '';
    const args = tokens.length ? [tLike, tLike, tLike, ...w.args] : w.args;
    const chRows = db
      .prepare(
        `SELECT c.id, c.chapter_number, c.title, c.slug, c.summary, c.is_popular,
                s.name AS subject_name, s.slug AS subject_slug,
                cl.name AS class_name, cl.slug AS class_slug, cl.number AS class_number
         FROM chapters c
         JOIN subjects s ON c.subject_id = s.id
         JOIN classes cl ON s.class_id = cl.id
         ${w.whereSql}
         ORDER BY c.is_popular DESC, c.view_count DESC
         LIMIT 160`
      )
      .all(...args);

    results.chapters = chRows
      .filter((r) => matchesTokens(`${r.class_name} ${r.subject_name} ${r.title} ${r.summary}`))
      .map((r) => ({ ...r, _score: scoreMatch(`${r.class_name} ${r.subject_name} ${r.title}`, r.is_popular) }))
      .sort((a, b) => b._score - a._score)
      .slice(0, 20);
  }

  // Materials / PDFs
  if (!resourceType || resourceType === 'all' || resourceType === 'pdfs' || resourceType === 'notes') {
    const w = buildWhere(tokens.length ? '(LOWER(m.title) LIKE ? OR LOWER(c.title) LIKE ? OR LOWER(s.name) LIKE ?)' : '');
    const tLike = tokens.length ? `%${tokens[0]}%` : '';
    const args = tokens.length ? [tLike, tLike, tLike, ...w.args] : w.args;
    const matRows = db
      .prepare(
        `SELECT m.*, c.title AS chapter_title, c.slug AS chapter_slug, c.is_popular,
                s.name AS subject_name, s.slug AS subject_slug,
                cl.name AS class_name, cl.slug AS class_slug, cl.number AS class_number
         FROM study_materials m
         JOIN chapters c ON m.chapter_id = c.id
         JOIN subjects s ON c.subject_id = s.id
         JOIN classes cl ON s.class_id = cl.id
         ${w.whereSql}
         ORDER BY c.is_popular DESC, m.id ASC
         LIMIT 200`
      )
      .all(...args);

    results.materials = matRows
      .filter((r) => {
        if (resourceType === 'notes' && !['chapter_notes_pdf', 'quick_revision_pdf'].includes(r.material_type)) return false;
        return matchesTokens(`${r.class_name} ${r.subject_name} ${r.chapter_title} ${r.title} ${r.material_type}`);
      })
      .map((r) => ({ ...r, _score: scoreMatch(`${r.title} ${r.chapter_title} ${r.subject_name}`, r.is_popular) }))
      .sort((a, b) => b._score - a._score)
      .slice(0, 25);
  }

  // Solutions
  if (!resourceType || resourceType === 'all' || resourceType === 'solutions') {
    const w = buildWhere(tokens.length ? '(LOWER(c.title) LIKE ? OR LOWER(ns.question_text) LIKE ? OR LOWER(s.name) LIKE ?)' : '');
    const tLike = tokens.length ? `%${tokens[0]}%` : '';
    const args = tokens.length ? [tLike, tLike, tLike, ...w.args] : w.args;
    const solRows = db
      .prepare(
        `SELECT ns.*, c.title AS chapter_title, c.slug AS chapter_slug,
                s.name AS subject_name, s.slug AS subject_slug,
                cl.name AS class_name, cl.slug AS class_slug, cl.number AS class_number
         FROM ncert_solutions ns
         JOIN chapters c ON ns.chapter_id = c.id
         JOIN subjects s ON c.subject_id = s.id
         JOIN classes cl ON s.class_id = cl.id
         ${w.whereSql}
         ORDER BY c.is_popular DESC, ns.id ASC
         LIMIT 160`
      )
      .all(...args);

    results.solutions = solRows
      .filter((r) => matchesTokens(`${r.class_name} ${r.subject_name} ${r.chapter_title} ${r.question_text} ${r.final_answer}`))
      .map((r) => ({ ...r, _score: scoreMatch(`${r.chapter_title} ${r.question_text} ${r.subject_name}`, 1) }))
      .sort((a, b) => b._score - a._score)
      .slice(0, 20);
  }

  // Revision
  if (!resourceType || resourceType === 'all' || resourceType === 'revision') {
    const w = buildWhere(tokens.length ? '(LOWER(c.title) LIKE ? OR LOWER(ri.prompt) LIKE ? OR LOWER(s.name) LIKE ?)' : '');
    const tLike = tokens.length ? `%${tokens[0]}%` : '';
    const args = tokens.length ? [tLike, tLike, tLike, ...w.args] : w.args;
    const revRows = db
      .prepare(
        `SELECT ri.*, c.title AS chapter_title, c.slug AS chapter_slug,
                s.name AS subject_name, s.slug AS subject_slug,
                cl.name AS class_name, cl.slug AS class_slug, cl.number AS class_number
         FROM revision_items ri
         JOIN chapters c ON ri.chapter_id = c.id
         JOIN subjects s ON c.subject_id = s.id
         JOIN classes cl ON s.class_id = cl.id
         ${w.whereSql}
         ORDER BY c.is_popular DESC, ri.id ASC
         LIMIT 160`
      )
      .all(...args);

    results.revision = revRows
      .filter((r) => matchesTokens(`${r.class_name} ${r.subject_name} ${r.chapter_title} ${r.prompt} ${r.answer}`))
      .map((r) => ({ ...r, _score: scoreMatch(`${r.chapter_title} ${r.prompt} ${r.subject_name}`, 1) }))
      .sort((a, b) => b._score - a._score)
      .slice(0, 20);
  }

  // Quizzes
  if (!resourceType || resourceType === 'all' || resourceType === 'quizzes') {
    const w = buildWhere(
      tokens.length ? 'q.is_published = 1 AND (LOWER(q.title) LIKE ? OR LOWER(c.title) LIKE ? OR LOWER(s.name) LIKE ?)' : 'q.is_published = 1'
    );
    const tLike = tokens.length ? `%${tokens[0]}%` : '';
    const args = tokens.length ? [tLike, tLike, tLike, ...w.args] : w.args;
    const qzRows = db
      .prepare(
        `SELECT q.*, c.title AS chapter_title, c.slug AS chapter_slug,
                s.name AS subject_name, s.slug AS subject_slug,
                cl.name AS class_name, cl.slug AS class_slug, cl.number AS class_number,
                (SELECT COUNT(*) FROM quiz_questions qq WHERE qq.quiz_id = q.id) AS question_count
         FROM quizzes q
         JOIN chapters c ON q.chapter_id = c.id
         JOIN subjects s ON c.subject_id = s.id
         JOIN classes cl ON s.class_id = cl.id
         ${w.whereSql}
         ORDER BY c.is_popular DESC, q.id ASC
         LIMIT 120`
      )
      .all(...args);

    results.quizzes = qzRows
      .filter((r) => matchesTokens(`${r.class_name} ${r.subject_name} ${r.chapter_title} ${r.title}`))
      .map((r) => ({ ...r, _score: scoreMatch(`${r.title} ${r.chapter_title} ${r.subject_name}`, 1) }))
      .sort((a, b) => b._score - a._score)
      .slice(0, 15);
  }

  // Sample Papers
  if (!resourceType || resourceType === 'all' || resourceType === 'papers') {
    const w = buildWhere(tokens.length ? '(LOWER(sp.title) LIKE ? OR LOWER(s.name) LIKE ?)' : '');
    const tLike = tokens.length ? `%${tokens[0]}%` : '';
    const args = tokens.length ? [tLike, tLike, ...w.args] : w.args;
    const spRows = db
      .prepare(
        `SELECT sp.*, cl.name AS class_name, cl.slug AS class_slug, cl.number AS class_number,
                s.name AS subject_name, s.slug AS subject_slug
         FROM sample_papers sp
         JOIN classes cl ON sp.class_id = cl.id
         JOIN subjects s ON sp.subject_id = s.id
         ${w.whereSql}
         ORDER BY sp.academic_year DESC, sp.id DESC
         LIMIT 80`
      )
      .all(...args);

    results.samplePapers = spRows
      .filter((r) => matchesTokens(`${r.class_name} ${r.subject_name} ${r.title} ${r.paper_type}`))
      .map((r) => ({ ...r, _score: scoreMatch(`${r.title} ${r.subject_name}`, 1) }))
      .sort((a, b) => b._score - a._score)
      .slice(0, 15);
  }

  res.json({ query: q, detectedClass: effClass, results });
});

router.get('/sessions', (_req, res) => {
  const sessions = db.prepare('SELECT id, label, is_active FROM academic_sessions ORDER BY label DESC').all();
  res.json({ sessions });
});

router.get('/changelog', (_req, res) => {
  const announcements = db
    .prepare('SELECT id, title, content, category, created_at FROM announcements WHERE is_active = 1 ORDER BY id DESC LIMIT 10')
    .all();
  const resolvedFeedbackCount = db
    .prepare("SELECT COUNT(*) AS cnt FROM feedback_reports WHERE status IN ('resolved', 'reviewed')")
    .get().cnt;
  const recentAuditSummary = db
    .prepare(
      `SELECT entity_type, action, new_status, COUNT(*) AS count, MAX(created_at) AS last_updated
       FROM content_audit_logs
       GROUP BY entity_type, action, new_status
       ORDER BY last_updated DESC
       LIMIT 8`
    )
    .all();
  const activeVersion = db.prepare("SELECT value FROM site_settings WHERE key = 'curriculum_version'").get()?.value || '2026-27-ncf-v5';
  res.json({
    curriculumVersion: activeVersion,
    resolvedFeedbackCount,
    announcements,
    recentAuditSummary,
    milestones: [
      { version: '2026-27-ncf-v5', date: '2026-12-14', summary: 'Added CBSE Assertion-Reason & Case-Based quiz evaluation, Subject Syllabus Blueprints & Prerequisites, Classes 1–12 Practicals/Projects expansion, Dictionary/Quiz-Creator/Spreadsheet Lab tools, and saved Student Learning-Style engine.' },
      { version: '2026-27-ncf-v4', date: '2026-12-14', summary: 'Added Personal Academic Workspace, Mistake Notebook, Holistic Development Planner, Career Explorer, Offline PWA caching, DPDP Privacy controls, Content Provenance badges, and strict Security hardening.' },
      { version: '2026-27-ncf-v3', date: '2026-12-13', summary: 'Updated Class 7, 8 & 9 to NCF-SE 2026-27 textbooks (Ganita Manjari, Exploration, Understanding Society, Kaveri, Ganga) and separated Class 10 Maths Basic (241) vs Standard (041).' },
    ],
  });
});

router.get('/practicals', (req, res) => {
  const { classNumber = '', subjectSlug = '', category = '' } = req.query;
  let sql = 'SELECT * FROM practicals_catalog WHERE 1 = 1';
  const params = [];
  if (classNumber) {
    sql += ' AND class_number = ?';
    params.push(Number(classNumber));
  }
  if (subjectSlug) {
    sql += ' AND subject_slug = ?';
    params.push(String(subjectSlug));
  }
  if (category && category !== 'all') {
    sql += ' AND category = ?';
    params.push(String(category));
  }
  sql += ' ORDER BY class_number DESC, id ASC';
  const rows = db.prepare(sql).all(...params).map((r) => ({
    ...r,
    materials: safeJsonParse(r.materials_json, []),
    procedure: safeJsonParse(r.procedure_json, []),
    viva_questions: safeJsonParse(r.viva_questions_json, []),
  }));
  res.json({ practicals: rows });
});

const VALID_FEEDBACK_TYPES = new Set(['feedback', 'contact', 'broken_link', 'content_error', 'missing_chapter', 'accessibility', 'bug']);

router.post('/feedback', (req, res) => {
  const { type = 'feedback', name = 'Student', email = '', target_url = '', resource_id = null, message } = req.body || {};
  const cleanMsg = String(message || '').trim();
  if (!cleanMsg || cleanMsg.length < 5 || cleanMsg.length > 1500) {
    return res.status(400).json({ error: 'Please enter a valid message (5 to 1500 characters).' });
  }
  const safeType = VALID_FEEDBACK_TYPES.has(String(type)) ? String(type) : 'feedback';
  const cleanTarget = String(target_url || '').trim();
  if (cleanTarget && !isSafeHttpUrl(cleanTarget, true)) {
    return res.status(400).json({ error: 'Invalid target URL format.' });
  }
  const info = db
    .prepare(
      'INSERT INTO feedback_reports (type, name, email, target_url, resource_id, message) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(
      safeType,
      (String(name || '').trim() || 'Anonymous').slice(0, 80),
      String(email || '').trim().slice(0, 120),
      cleanTarget.slice(0, 300),
      resource_id && Number.isFinite(Number(resource_id)) ? Number(resource_id) : null,
      cleanMsg
    );

  res.status(201).json({ id: Number(info.lastInsertRowid), message: 'Thank you! Your report has been recorded.' });
});

export default router;
