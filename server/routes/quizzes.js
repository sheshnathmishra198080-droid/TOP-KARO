import express from 'express';
import { db, safeJsonParse } from '../db.js';
import { optionalAuth } from '../auth.js';

const router = express.Router();

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeText(val) {
  return String(val ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/²/g, '2')
    .replace(/³/g, '3')
    .replace(/−/g, '-');
}

function evaluateQuestion(qRow, userAnswer) {
  const correctAnswer = safeJsonParse(qRow.correct_answer_json, '');
  const maxMarks = Number(qRow.marks || 1);

  if (
    userAnswer === undefined ||
    userAnswer === null ||
    userAnswer === '' ||
    (typeof userAnswer === 'object' && Object.keys(userAnswer).length === 0)
  ) {
    return { status: 'unattempted', isCorrect: false, earnedMarks: 0, maxMarks, correctAnswer };
  }

  let isCorrect = false;
  if (qRow.question_type === 'numerical') {
    const uNum = Number(String(userAnswer).trim());
    const cNum = Number(String(correctAnswer).trim());
    isCorrect = Number.isFinite(uNum) && Number.isFinite(cNum) && Math.abs(uNum - cNum) <= 0.05;
  } else if (qRow.question_type === 'match_following') {
    if (typeof userAnswer === 'object' && typeof correctAnswer === 'object' && correctAnswer !== null) {
      const keys = Object.keys(correctAnswer);
      isCorrect = keys.length > 0 && keys.every((k) => normalizeText(userAnswer[k]) === normalizeText(correctAnswer[k]));
    }
  } else {
    isCorrect = normalizeText(userAnswer) === normalizeText(correctAnswer);
  }

  return {
    status: isCorrect ? 'correct' : 'incorrect',
    isCorrect,
    earnedMarks: isCorrect ? maxMarks : 0,
    maxMarks,
    correctAnswer,
  };
}

router.get('/', (req, res) => {
  const { classNumber, subjectSlug, chapterId, q = '' } = req.query;
  let sql = `
    SELECT q.id, q.chapter_id, q.title, q.description, q.default_difficulty, q.time_limit_minutes,
           c.title AS chapter_title, c.slug AS chapter_slug, c.chapter_number,
           s.name AS subject_name, s.slug AS subject_slug,
           cl.name AS class_name, cl.slug AS class_slug, cl.number AS class_number,
           COUNT(qq.id) AS question_count
    FROM quizzes q
    JOIN chapters c ON q.chapter_id = c.id
    JOIN subjects s ON c.subject_id = s.id
    JOIN classes cl ON s.class_id = cl.id
    LEFT JOIN quiz_questions qq ON qq.quiz_id = q.id
    WHERE q.is_published = 1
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
  if (chapterId) {
    sql += ' AND c.id = ?';
    params.push(Number(chapterId));
  }
  const search = String(q || '').trim();
  if (search) {
    const like = `%${search}%`;
    sql += ' AND (c.title LIKE ? OR s.name LIKE ? OR q.title LIKE ?)';
    params.push(like, like, like);
  }
  sql += ' GROUP BY q.id HAVING question_count > 0 ORDER BY cl.number DESC, c.is_popular DESC, c.chapter_number ASC, q.id ASC';

  const quizzes = db.prepare(sql).all(...params);
  res.json({ quizzes });
});

router.get('/:id', (req, res) => {
  const quiz = db
    .prepare(
      `SELECT q.*, c.title AS chapter_title, c.slug AS chapter_slug, c.chapter_number,
              s.name AS subject_name, s.slug AS subject_slug,
              cl.name AS class_name, cl.slug AS class_slug, cl.number AS class_number
       FROM quizzes q
       JOIN chapters c ON q.chapter_id = c.id
       JOIN subjects s ON c.subject_id = s.id
       JOIN classes cl ON s.class_id = cl.id
       WHERE q.id = ? AND q.is_published = 1`
    )
    .get(req.params.id);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

  const stats = db
    .prepare(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN difficulty = 'easy' THEN 1 ELSE 0 END) AS easy,
              SUM(CASE WHEN difficulty = 'medium' THEN 1 ELSE 0 END) AS medium,
              SUM(CASE WHEN difficulty = 'hard' THEN 1 ELSE 0 END) AS hard,
              SUM(CASE WHEN question_type = 'assertion_reason' THEN 1 ELSE 0 END) AS assertion_reason,
              SUM(CASE WHEN question_type = 'case_based' THEN 1 ELSE 0 END) AS case_based
       FROM quiz_questions WHERE quiz_id = ?`
    )
    .get(quiz.id);

  res.json({ quiz, questionStats: stats });
});

router.post('/:id/start', (req, res) => {
  const quiz = db.prepare('SELECT * FROM quizzes WHERE id = ? AND is_published = 1').get(req.params.id);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

  const { mode = 'practice', difficulty = 'all', count = 10, questionIds = null } = req.body || {};

  let rows = db.prepare('SELECT * FROM quiz_questions WHERE quiz_id = ?').all(quiz.id);

  if (Array.isArray(questionIds) && questionIds.length > 0) {
    const idSet = new Set(questionIds.map(Number));
    rows = rows.filter((r) => idSet.has(r.id));
  } else if (difficulty && difficulty !== 'all') {
    const filtered = rows.filter((r) => r.difficulty === difficulty);
    if (filtered.length > 0) rows = filtered;
  }

  // Deduplicate by question_text to ensure no duplicate questions within a quiz
  const seenText = new Set();
  const uniqueRows = [];
  for (const r of shuffleArray(rows)) {
    const key = normalizeText(r.question_text);
    if (!seenText.has(key)) {
      seenText.add(key);
      uniqueRows.push(r);
    }
  }

  const requestedCount = Math.min(Math.max(Number(count) || 10, 1), 30);
  const selected = uniqueRows.slice(0, requestedCount);

  const sanitizedQuestions = selected.map((q, index) => ({
    index: index + 1,
    id: q.id,
    question_type: q.question_type,
    difficulty: q.difficulty,
    question_text: q.question_text,
    options: safeJsonParse(q.options_json, []),
    marks: q.marks,
  }));

  const durationMinutes =
    mode === 'exam'
      ? Math.max(5, Math.ceil(sanitizedQuestions.length * 1.2))
      : Math.max(10, Math.ceil(sanitizedQuestions.length * 1.5));

  res.json({
    quizId: quiz.id,
    title: quiz.title,
    mode,
    difficulty,
    durationSeconds: durationMinutes * 60,
    questions: sanitizedQuestions,
  });
});

router.post('/:id/check-question', (req, res) => {
  const { questionId, answer } = req.body || {};
  const qRow = db
    .prepare('SELECT * FROM quiz_questions WHERE id = ? AND quiz_id = ?')
    .get(questionId, req.params.id);
  if (!qRow) return res.status(404).json({ error: 'Question not found' });

  const result = evaluateQuestion(qRow, answer);
  res.json({
    questionId: qRow.id,
    ...result,
    explanation: qRow.explanation,
  });
});

router.post('/:id/submit', optionalAuth, (req, res) => {
  const quiz = db
    .prepare(
      `SELECT q.*, c.id AS chapter_id, c.title AS chapter_title, s.name AS subject_name, cl.name AS class_name, cl.number AS class_number
       FROM quizzes q
       JOIN chapters c ON q.chapter_id = c.id
       JOIN subjects s ON c.subject_id = s.id
       JOIN classes cl ON s.class_id = cl.id
       WHERE q.id = ? AND q.is_published = 1`
    )
    .get(req.params.id);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

  const { mode = 'practice', difficulty = 'all', questionIds = [], answers = {}, timeTakenSeconds = 0 } = req.body || {};
  const uniqueQuestionIds = Array.isArray(questionIds)
    ? [...new Set(questionIds.map((x) => Number(x)).filter((x) => Number.isFinite(x) && x > 0))].slice(0, 30)
    : [];
  if (uniqueQuestionIds.length === 0) {
    return res.status(400).json({ error: 'No valid questions provided for evaluation' });
  }

  const allQuestions = db.prepare('SELECT * FROM quiz_questions WHERE quiz_id = ?').all(quiz.id);
  const qMap = new Map(allQuestions.map((q) => [q.id, q]));

  let totalMarks = 0;
  let score = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;

  const breakdown = [];
  const difficultyStats = {
    easy: { total: 0, correct: 0 },
    medium: { total: 0, correct: 0 },
    hard: { total: 0, correct: 0 },
  };

  for (const qId of uniqueQuestionIds) {
    const qRow = qMap.get(qId);
    if (!qRow) continue;

    const userAns = answers[qId] ?? answers[String(qId)];
    const evalRes = evaluateQuestion(qRow, userAns);

    totalMarks += evalRes.maxMarks;
    score += evalRes.earnedMarks;
    if (evalRes.status === 'correct') correctCount += 1;
    else if (evalRes.status === 'incorrect') incorrectCount += 1;
    else unattemptedCount += 1;

    if (difficultyStats[qRow.difficulty]) {
      difficultyStats[qRow.difficulty].total += 1;
      if (evalRes.isCorrect) difficultyStats[qRow.difficulty].correct += 1;
    }

    breakdown.push({
      questionId: qRow.id,
      question_type: qRow.question_type,
      difficulty: qRow.difficulty,
      question_text: qRow.question_text,
      options: safeJsonParse(qRow.options_json, []),
      userAnswer: userAns ?? null,
      correctAnswer: evalRes.correctAnswer,
      status: evalRes.status,
      isCorrect: evalRes.isCorrect,
      earnedMarks: evalRes.earnedMarks,
      maxMarks: evalRes.maxMarks,
      explanation: qRow.explanation,
    });
  }

  const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 1000) / 10 : 0;

  let attemptId = null;
  if (req.user) {
    const ins = db
      .prepare(
        `INSERT INTO quiz_attempts (user_id, quiz_id, mode, difficulty_filter, question_count, score, total_marks, correct_count, incorrect_count, unattempted_count, time_taken_seconds, answers_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        req.user.id,
        quiz.id,
        mode,
        difficulty,
        breakdown.length,
        score,
        totalMarks,
        correctCount,
        incorrectCount,
        unattemptedCount,
        Number(timeTakenSeconds) || 0,
        JSON.stringify(breakdown.map((b) => ({ id: b.questionId, status: b.status })))
      );
    attemptId = Number(ins.lastInsertRowid);
  }

  // Record incorrect answers into Mistake Notebook cleanly for adaptive retesting
  const guestKey = String(req.headers['x-planner-guest'] || '').trim();
  if (req.user || (guestKey && guestKey.length >= 6)) {
    const insMistake = db.prepare(
      `INSERT INTO mistake_notebook (user_id, guest_key, class_number, subject_name, chapter_id, chapter_title, question_id, question_text, user_answer, correct_answer, misconception_note, mastery_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'needs_review')`
    );
    const existsMistake = req.user
      ? db.prepare("SELECT id FROM mistake_notebook WHERE user_id = ? AND question_id = ? AND mastery_status != 'mastered' LIMIT 1")
      : db.prepare("SELECT id FROM mistake_notebook WHERE user_id IS NULL AND guest_key = ? AND question_id = ? AND mastery_status != 'mastered' LIMIT 1");

    for (const item of breakdown) {
      if (item.status !== 'incorrect') continue;
      const already = existsMistake.get(req.user ? req.user.id : guestKey, item.questionId);
      if (already) continue;
      insMistake.run(
        req.user ? req.user.id : null,
        req.user ? '' : guestKey,
        quiz.class_number || 10,
        quiz.subject_name,
        quiz.chapter_id,
        quiz.chapter_title,
        item.questionId,
        item.question_text.slice(0, 500),
        String(typeof item.userAnswer === 'object' ? JSON.stringify(item.userAnswer) : item.userAnswer || '').slice(0, 300),
        String(typeof item.correctAnswer === 'object' ? JSON.stringify(item.correctAnswer) : item.correctAnswer || '').slice(0, 300),
        String(item.explanation || '').slice(0, 500)
      );
    }
  }

  res.json({
    attemptId,
    quizTitle: quiz.title,
    chapterTitle: quiz.chapter_title,
    subjectName: quiz.subject_name,
    className: quiz.class_name,
    mode,
    totalQuestions: breakdown.length,
    correctCount,
    incorrectCount,
    unattemptedCount,
    score,
    totalMarks,
    percentage,
    timeTakenSeconds: Number(timeTakenSeconds) || 0,
    difficultyStats,
    breakdown,
  });
});

export default router;
