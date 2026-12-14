import express from 'express';
import crypto from 'node:crypto';
import { db, safeJsonParse } from '../db.js';
import { optionalAuth, requireAuth } from '../auth.js';
import {
  addDaysISO,
  analyzeWeaknesses,
  answerStudyAssistantQuery,
  computeDailyAvailability,
  generateFollowUpQuestions,
  generatePersonalizedPlan,
  getAiProviderStatus,
  recalculateMissedTask,
  todayISO,
} from '../plannerEngine.js';
import { streamStudyPlanPdf } from '../plannerPdf.js';

const router = express.Router();
router.use(optionalAuth);

function getGuestKey(req) {
  return String(req.headers['x-planner-guest'] || req.query.guestKey || '').trim();
}

function findProfileForReq(req) {
  const guestKey = getGuestKey(req);
  if (req.user) {
    const byUser = db
      .prepare('SELECT * FROM study_profiles WHERE user_id = ? ORDER BY updated_at DESC, id DESC LIMIT 1')
      .get(req.user.id);
    if (byUser) return byUser;
  }
  if (guestKey) {
    // Prevent unauthenticated guest keys from accessing claimed user accounts
    return db.prepare('SELECT * FROM study_profiles WHERE guest_key = ? AND user_id IS NULL LIMIT 1').get(guestKey);
  }
  return null;
}

function loadFullState(profile, reqUser) {
  if (!profile) {
    return {
      hasProfile: false,
      providerStatus: getAiProviderStatus(),
    };
  }

  const activePlan = db
    .prepare('SELECT * FROM study_plans WHERE profile_id = ? AND is_active = 1 ORDER BY version DESC, id DESC LIMIT 1')
    .get(profile.id);

  const planVersions = db
    .prepare('SELECT id, version, title, is_active, engine_mode, created_at FROM study_plans WHERE profile_id = ? ORDER BY version DESC, id DESC')
    .all(profile.id);

  const chapterProgress = db
    .prepare('SELECT * FROM chapter_progress WHERE profile_id = ? ORDER BY subject_name ASC, chapter_number ASC, id ASC')
    .all(profile.id)
    .map((cp) => ({
      ...cp,
      tasks: safeJsonParse(cp.tasks_json, {
        concept: false,
        ncert: false,
        notes: false,
        revision: false,
        practice: false,
        test: false,
      }),
    }));

  const tasks = activePlan
    ? db
        .prepare('SELECT * FROM planner_tasks WHERE plan_id = ? ORDER BY task_date ASC, start_time ASC, id ASC')
        .all(activePlan.id)
    : [];

  const revisions = db
    .prepare('SELECT * FROM revision_schedule WHERE profile_id = ? ORDER BY scheduled_date ASC, id ASC')
    .all(profile.id);

  const quizAttempts = reqUser
    ? db
        .prepare(
          `SELECT qa.*, q.title AS quiz_title, c.title AS chapter_title, c.slug AS chapter_slug,
                  s.name AS subject_name, s.slug AS subject_slug, cl.slug AS class_slug
           FROM quiz_attempts qa
           JOIN quizzes q ON qa.quiz_id = q.id
           JOIN chapters c ON q.chapter_id = c.id
           JOIN subjects s ON c.subject_id = s.id
           JOIN classes cl ON s.class_id = cl.id
           WHERE qa.user_id = ?
           ORDER BY qa.id DESC LIMIT 25`
        )
        .all(reqUser.id)
    : [];

  const missedTasks = tasks.filter((t) => t.status === 'missed');
  const weaknessAnalysis = analyzeWeaknesses(profile, chapterProgress, quizAttempts, missedTasks);

  const availableQuizzes = db
    .prepare(
      `SELECT q.id, q.title, c.title AS chapter_title, s.name AS subject_name, cl.number AS class_number,
              COUNT(qq.id) AS question_count
       FROM quizzes q
       JOIN chapters c ON q.chapter_id = c.id
       JOIN subjects s ON c.subject_id = s.id
       JOIN classes cl ON s.class_id = cl.id
       LEFT JOIN quiz_questions qq ON qq.quiz_id = q.id
       WHERE cl.number = ? AND q.is_published = 1
       GROUP BY q.id
       HAVING question_count > 0`
    )
    .all(profile.class_number);

  const messages = db
    .prepare('SELECT id, role, message, created_at FROM planner_messages WHERE profile_id = ? ORDER BY id ASC LIMIT 60')
    .all(profile.id);

  return {
    hasProfile: true,
    providerStatus: getAiProviderStatus(),
    profile: {
      ...profile,
      upcoming_tests: safeJsonParse(profile.upcoming_tests_json, []),
      selected_subjects: safeJsonParse(profile.selected_subjects_json, []),
      strong_subjects: safeJsonParse(profile.strong_subjects_json, []),
      weak_subjects: safeJsonParse(profile.weak_subjects_json, []),
      difficult_chapters: safeJsonParse(profile.difficult_chapters_json, []),
      coaching_slots: safeJsonParse(profile.coaching_slots_json, []),
      other_commitments: safeJsonParse(profile.other_commitments_json, []),
      resources: safeJsonParse(profile.resources_json, []),
      followup_answers: safeJsonParse(profile.followup_answers_json, {}),
    },
    activePlan: activePlan
      ? {
          id: activePlan.id,
          version: activePlan.version,
          title: activePlan.title,
          engine_mode: activePlan.engine_mode,
          created_at: activePlan.created_at,
          analysis: safeJsonParse(activePlan.analysis_json, {}),
          roadmap: safeJsonParse(activePlan.roadmap_json, {}),
          subjectStrategies: safeJsonParse(activePlan.subject_strategies_json, []),
          dailyTimetable: safeJsonParse(activePlan.daily_timetable_json, []),
          weeklyTimetable: safeJsonParse(activePlan.weekly_timetable_json, []),
          monthlyTimetable: safeJsonParse(activePlan.monthly_timetable_json, []),
          calendar: safeJsonParse(activePlan.calendar_json, []),
        }
      : null,
    planVersions,
    chapterProgress,
    tasks,
    revisions,
    weaknessAnalysis,
    availableQuizzes,
    messages,
  };
}

router.get('/provider-status', (_req, res) => {
  res.json(getAiProviderStatus());
});

router.get('/curriculum/:classNumber', (req, res) => {
  const classNum = Math.min(12, Math.max(1, Number(req.params.classNumber) || 10));
  const cls = db.prepare('SELECT * FROM classes WHERE number = ?').get(classNum);
  if (!cls) return res.status(404).json({ error: 'Class not found' });

  const subjects = db
    .prepare('SELECT id, name, slug, code, stream, is_elective FROM subjects WHERE class_id = ? ORDER BY is_elective ASC, id ASC')
    .all(cls.id);

  const subjectsWithChapters = subjects.map((s) => {
    const chapters = db
      .prepare('SELECT id, chapter_number, title, slug FROM chapters WHERE subject_id = ? ORDER BY chapter_number ASC, id ASC')
      .all(s.id);
    return { ...s, chapters };
  });

  res.json({ classInfo: cls, subjects: subjectsWithChapters });
});

router.post('/onboarding/followups', (req, res) => {
  const { profile = {}, chapterStatuses = [] } = req.body || {};
  const normalizedProfile = {
    ...profile,
    weak_subjects_json: JSON.stringify(profile.weak_subjects || []),
    strong_subjects_json: JSON.stringify(profile.strong_subjects || []),
    coaching_slots_json: JSON.stringify(profile.coaching_slots || []),
    other_commitments_json: JSON.stringify(profile.other_commitments || []),
  };
  const result = generateFollowUpQuestions(normalizedProfile, chapterStatuses);
  res.json(result);
});

router.get('/state', (req, res) => {
  const profile = findProfileForReq(req);
  res.json(loadFullState(profile, req.user));
});

router.post('/claim-guest', requireAuth, (req, res) => {
  const guestKey = getGuestKey(req) || req.body?.guestKey;
  if (!guestKey) return res.json({ claimed: false });
  const existingUserProfile = db.prepare('SELECT id FROM study_profiles WHERE user_id = ?').get(req.user.id);
  if (existingUserProfile) return res.json({ claimed: false, reason: 'User already has a saved study profile' });

  const rotatedKey = `claimed-${crypto.randomUUID()}`;
  const info = db
    .prepare("UPDATE study_profiles SET user_id = ?, guest_key = ?, updated_at = datetime('now') WHERE guest_key = ? AND user_id IS NULL")
    .run(req.user.id, rotatedKey, guestKey);
  if (info.changes > 0) {
    db.prepare('UPDATE student_assignments SET user_id = ?, guest_key = ? WHERE guest_key = ? AND user_id IS NULL').run(req.user.id, '', guestKey);
    db.prepare('UPDATE mistake_notebook SET user_id = ?, guest_key = ? WHERE guest_key = ? AND user_id IS NULL').run(req.user.id, '', guestKey);
    db.prepare('UPDATE holistic_goals SET user_id = ?, guest_key = ? WHERE guest_key = ? AND user_id IS NULL').run(req.user.id, '', guestKey);
    db.prepare('UPDATE student_study_assets SET user_id = ?, guest_key = ? WHERE guest_key = ? AND user_id IS NULL').run(req.user.id, '', guestKey);
  }
  res.json({ claimed: info.changes > 0 });
});

router.delete('/guest', (req, res) => {
  const guestKey = getGuestKey(req);
  if (!guestKey || guestKey.length < 6) {
    return res.status(400).json({ error: 'Valid guest workspace key required.' });
  }
  db.exec('BEGIN');
  try {
    db.prepare('DELETE FROM study_profiles WHERE guest_key = ? AND user_id IS NULL').run(guestKey);
    db.prepare('DELETE FROM student_assignments WHERE guest_key = ? AND user_id IS NULL').run(guestKey);
    db.prepare('DELETE FROM mistake_notebook WHERE guest_key = ? AND user_id IS NULL').run(guestKey);
    db.prepare('DELETE FROM holistic_goals WHERE guest_key = ? AND user_id IS NULL').run(guestKey);
    db.prepare('DELETE FROM student_study_assets WHERE guest_key = ? AND user_id IS NULL').run(guestKey);
    db.exec('COMMIT');
    res.json({ ok: true, message: 'All local guest workspace data has been cleared from the server.' });
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
});

function persistPlanForProfile(profile, chapterRows, quizAttempts, titlePrefix = 'Personalized Study Plan') {
  const generated = generatePersonalizedPlan(profile, chapterRows, quizAttempts, todayISO());
  const provider = getAiProviderStatus();

  const lastVer =
    db.prepare('SELECT COALESCE(MAX(version), 0) AS maxv FROM study_plans WHERE profile_id = ?').get(profile.id)?.maxv || 0;
  const nextVer = lastVer + 1;

  db.prepare('UPDATE study_plans SET is_active = 0 WHERE profile_id = ?').run(profile.id);

  const planIns = db
    .prepare(
      `INSERT INTO study_plans (profile_id, version, title, is_active, engine_mode, analysis_json, roadmap_json, subject_strategies_json, daily_timetable_json, weekly_timetable_json, monthly_timetable_json, calendar_json)
       VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      profile.id,
      nextVer,
      `${titlePrefix} — Class ${profile.class_number}`,
      provider.provider,
      JSON.stringify(generated.analysis),
      JSON.stringify(generated.roadmap),
      JSON.stringify(generated.subjectStrategies),
      JSON.stringify(generated.dailyTimetable),
      JSON.stringify(generated.weeklyTimetable),
      JSON.stringify(generated.monthlyTimetable),
      JSON.stringify(generated.calendar)
    );

  const planId = Number(planIns.lastInsertRowid);

  const insTask = db.prepare(
    `INSERT INTO planner_tasks (plan_id, profile_id, task_date, start_time, end_time, duration_minutes, task_type, subject_name, chapter_title, title, outcome, status, reason)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`
  );
  for (const t of generated.initialTasks) {
    insTask.run(
      planId,
      profile.id,
      t.task_date,
      t.start_time,
      t.end_time,
      t.duration_minutes,
      t.task_type,
      t.subject_name,
      t.chapter_title,
      t.title,
      t.outcome,
      t.reason
    );
  }

  // Replace pending future spaced revisions cleanly while keeping completed ones
  db.prepare("DELETE FROM revision_schedule WHERE profile_id = ? AND status = 'pending'").run(profile.id);
  const insRev = db.prepare(
    `INSERT INTO revision_schedule (profile_id, chapter_progress_id, subject_name, chapter_title, scheduled_date, focus_type, duration_minutes, priority_reason, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`
  );
  for (const r of generated.initialRevisions) {
    insRev.run(
      profile.id,
      r.chapter_progress_id,
      r.subject_name,
      r.chapter_title,
      r.scheduled_date,
      r.focus_type,
      r.duration_minutes,
      r.priority_reason
    );
  }

  return planId;
}

router.post('/generate', (req, res) => {
  const { profileInput = {}, chapterStatuses = [], guestKey: bodyGuestKey } = req.body || {};

  const selectedSubjects = Array.isArray(profileInput.selected_subjects) ? profileInput.selected_subjects : [];
  if (selectedSubjects.length === 0) {
    return res.status(400).json({ error: 'Please select at least one subject to build a personalized plan.' });
  }
  if (!profileInput.target_exam_date) {
    return res.status(400).json({ error: 'Please specify a target examination date.' });
  }

  const guestKey = getGuestKey(req) || bodyGuestKey || crypto.randomUUID();
  let existing = findProfileForReq(req);
  if (!existing && guestKey) {
    existing = db.prepare('SELECT * FROM study_profiles WHERE guest_key = ? AND user_id IS NULL').get(guestKey);
  }

  const difficultChapters = chapterStatuses.filter((c) => c.difficulty === 'hard').map((c) => c.chapter_title);
  const clampInt = (v, def, min, max) => {
    const n = Number(v);
    return v !== undefined && Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : def;
  };
  const clampFloat = (v, def, min, max) => {
    const n = Number(v);
    return v !== undefined && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
  };

  const fields = {
    class_number: clampInt(profileInput.class_number, 10, 1, 12),
    board: String(profileInput.board || 'CBSE').slice(0, 40),
    academic_session: String(profileInput.academic_session || '2026-27').slice(0, 20),
    medium: String(profileInput.medium || 'English').slice(0, 30),
    exam_type: String(profileInput.exam_type || 'Board Examination').slice(0, 80),
    target_exam_date: String(profileInput.target_exam_date).slice(0, 20),
    upcoming_tests_json: JSON.stringify(profileInput.upcoming_tests || []),
    selected_subjects_json: JSON.stringify(selectedSubjects),
    subject_combinations_note: String(profileInput.subject_combinations_note || '').slice(0, 400),
    strong_subjects_json: JSON.stringify(profileInput.strong_subjects || []),
    weak_subjects_json: JSON.stringify(profileInput.weak_subjects || []),
    difficult_chapters_json: JSON.stringify(difficultChapters),
    previous_performance_note: String(profileInput.previous_performance_note || '').slice(0, 400),
    revision_level: String(profileInput.revision_level || 'partial'),
    wake_time: String(profileInput.wake_time || '06:00').slice(0, 10),
    sleep_time: String(profileInput.sleep_time || '22:30').slice(0, 10),
    school_start: String(profileInput.school_start || '08:00').slice(0, 10),
    school_end: String(profileInput.school_end || '14:00').slice(0, 10),
    travel_minutes: clampInt(profileInput.travel_minutes, 0, 0, 240),
    coaching_slots_json: JSON.stringify(profileInput.coaching_slots || []),
    homework_minutes: clampInt(profileInput.homework_minutes, 45, 0, 360),
    meal_break_minutes: clampInt(profileInput.meal_break_minutes, 50, 20, 180),
    weekend_extra_hours: clampFloat(profileInput.weekend_extra_hours, 2, 0, 10),
    other_commitments_json: JSON.stringify(profileInput.other_commitments || []),
    preferred_time: String(profileInput.preferred_time || 'evening'),
    session_length_minutes: clampInt(profileInput.session_length_minutes, 45, 20, 90),
    learning_style: String(profileInput.learning_style || 'practice'),
    needs_more_revision: profileInput.needs_more_revision ? 1 : 0,
    struggles_concentration: profileInput.struggles_concentration ? 1 : 0,
    needs_basics_help: profileInput.needs_basics_help ? 1 : 0,
    subject_rotation: String(profileInput.subject_rotation || 'rotate'),
    target_granularity: String(profileInput.target_granularity || 'daily'),
    custom_requirements: String(profileInput.custom_requirements || '').slice(0, 1000),
    resources_json: JSON.stringify(profileInput.resources || ['NCERT textbooks']),
    followup_answers_json: JSON.stringify(profileInput.followup_answers || {}),
    math_level: profileInput.math_level === 'basic' ? 'basic' : 'standard',
    hindi_course: profileInput.hindi_course === 'B' ? 'B' : 'A',
    explanation_level: ['beginner', 'standard', 'detailed', 'advanced'].includes(profileInput.explanation_level)
      ? profileInput.explanation_level
      : 'standard',
    teaching_order: profileInput.teaching_order === 'overview-first' ? 'overview-first' : 'step-by-step',
    example_preference: profileInput.example_preference === 'theory-first' ? 'theory-first' : 'examples-first',
    target_score: clampInt(profileInput.target_score, 95, 50, 100),
    reminder_frequency: ['daily', 'every_2_days', 'weekly'].includes(profileInput.reminder_frequency)
      ? profileInput.reminder_frequency
      : 'daily',
  };

  let profileId;
  db.exec('BEGIN');
  try {
    if (existing) {
      profileId = existing.id;
      db.prepare(
        `UPDATE study_profiles SET
          user_id = COALESCE(user_id, ?), class_number = ?, board = ?, academic_session = ?, medium = ?,
          exam_type = ?, target_exam_date = ?, upcoming_tests_json = ?, selected_subjects_json = ?,
          subject_combinations_note = ?, strong_subjects_json = ?, weak_subjects_json = ?,
          difficult_chapters_json = ?, previous_performance_note = ?, revision_level = ?,
          wake_time = ?, sleep_time = ?, school_start = ?, school_end = ?, travel_minutes = ?,
          coaching_slots_json = ?, homework_minutes = ?, meal_break_minutes = ?, weekend_extra_hours = ?,
          other_commitments_json = ?, preferred_time = ?, session_length_minutes = ?, learning_style = ?,
          needs_more_revision = ?, struggles_concentration = ?, needs_basics_help = ?, subject_rotation = ?,
          target_granularity = ?, custom_requirements = ?, resources_json = ?, followup_answers_json = ?,
          math_level = ?, hindi_course = ?, explanation_level = ?, teaching_order = ?, example_preference = ?,
          target_score = ?, reminder_frequency = ?,
          updated_at = datetime('now')
        WHERE id = ?`
      ).run(
        req.user?.id || null,
        fields.class_number,
        fields.board,
        fields.academic_session,
        fields.medium,
        fields.exam_type,
        fields.target_exam_date,
        fields.upcoming_tests_json,
        fields.selected_subjects_json,
        fields.subject_combinations_note,
        fields.strong_subjects_json,
        fields.weak_subjects_json,
        fields.difficult_chapters_json,
        fields.previous_performance_note,
        fields.revision_level,
        fields.wake_time,
        fields.sleep_time,
        fields.school_start,
        fields.school_end,
        fields.travel_minutes,
        fields.coaching_slots_json,
        fields.homework_minutes,
        fields.meal_break_minutes,
        fields.weekend_extra_hours,
        fields.other_commitments_json,
        fields.preferred_time,
        fields.session_length_minutes,
        fields.learning_style,
        fields.needs_more_revision,
        fields.struggles_concentration,
        fields.needs_basics_help,
        fields.subject_rotation,
        fields.target_granularity,
        fields.custom_requirements,
        fields.resources_json,
        fields.followup_answers_json,
        fields.math_level,
        fields.hindi_course,
        fields.explanation_level,
        fields.teaching_order,
        fields.example_preference,
        fields.target_score,
        fields.reminder_frequency,
        profileId
      );
    } else {
      const ins = db
        .prepare(
          `INSERT INTO study_profiles (
            user_id, guest_key, class_number, board, academic_session, medium, exam_type, target_exam_date,
            upcoming_tests_json, selected_subjects_json, subject_combinations_note, strong_subjects_json,
            weak_subjects_json, difficult_chapters_json, previous_performance_note, revision_level,
            wake_time, sleep_time, school_start, school_end, travel_minutes, coaching_slots_json,
            homework_minutes, meal_break_minutes, weekend_extra_hours, other_commitments_json,
            preferred_time, session_length_minutes, learning_style, needs_more_revision,
            struggles_concentration, needs_basics_help, subject_rotation, target_granularity,
            custom_requirements, resources_json, followup_answers_json,
            math_level, hindi_course, explanation_level, teaching_order, example_preference, target_score, reminder_frequency
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          req.user?.id || null,
          guestKey,
          fields.class_number,
          fields.board,
          fields.academic_session,
          fields.medium,
          fields.exam_type,
          fields.target_exam_date,
          fields.upcoming_tests_json,
          fields.selected_subjects_json,
          fields.subject_combinations_note,
          fields.strong_subjects_json,
          fields.weak_subjects_json,
          fields.difficult_chapters_json,
          fields.previous_performance_note,
          fields.revision_level,
          fields.wake_time,
          fields.sleep_time,
          fields.school_start,
          fields.school_end,
          fields.travel_minutes,
          fields.coaching_slots_json,
          fields.homework_minutes,
          fields.meal_break_minutes,
          fields.weekend_extra_hours,
          fields.other_commitments_json,
          fields.preferred_time,
          fields.session_length_minutes,
          fields.learning_style,
          fields.needs_more_revision,
          fields.struggles_concentration,
          fields.needs_basics_help,
          fields.subject_rotation,
          fields.target_granularity,
          fields.custom_requirements,
          fields.resources_json,
          fields.followup_answers_json,
          fields.math_level,
          fields.hindi_course,
          fields.explanation_level,
          fields.teaching_order,
          fields.example_preference,
          fields.target_score,
          fields.reminder_frequency
        );
      profileId = Number(ins.lastInsertRowid);
    }

    // Sync chapter_progress rows cleanly
    const upsertChapter = db.prepare(
      `INSERT INTO chapter_progress (profile_id, chapter_id, subject_name, chapter_number, chapter_title, status, difficulty, next_revision_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(profile_id, subject_name, chapter_title) DO UPDATE SET
         status = excluded.status,
         difficulty = excluded.difficulty`
    );

    const allowedSet = new Set(selectedSubjects.map((s) => s.toLowerCase()));
    // Remove subjects unchecked during customization
    const existingRows = db.prepare('SELECT id, subject_name FROM chapter_progress WHERE profile_id = ?').all(profileId);
    for (const r of existingRows) {
      if (!allowedSet.has(r.subject_name.toLowerCase())) {
        db.prepare('DELETE FROM chapter_progress WHERE id = ?').run(r.id);
      }
    }

    for (const ch of chapterStatuses) {
      if (!ch.subject_name || !ch.chapter_title) continue;
      if (!allowedSet.has(ch.subject_name.toLowerCase())) continue;
      const nextRev = ch.difficulty === 'hard' ? addDaysISO(todayISO(), 2) : addDaysISO(todayISO(), 4);
      upsertChapter.run(
        profileId,
        ch.chapter_id || null,
        ch.subject_name,
        Number(ch.chapter_number) || 1,
        ch.chapter_title,
        ch.status || 'not_started',
        ch.difficulty || 'moderate',
        nextRev
      );
    }

    const savedProfile = db.prepare('SELECT * FROM study_profiles WHERE id = ?').get(profileId);
    const savedChapters = db
      .prepare('SELECT * FROM chapter_progress WHERE profile_id = ? ORDER BY subject_name, chapter_number')
      .all(profileId);
    const quizAttempts = req.user
      ? db.prepare('SELECT * FROM quiz_attempts WHERE user_id = ? ORDER BY id DESC LIMIT 20').all(req.user.id)
      : [];

    persistPlanForProfile(savedProfile, savedChapters, quizAttempts);

    // Add initial assistant greeting in planner_messages if none
    const msgCount = db.prepare('SELECT COUNT(*) AS c FROM planner_messages WHERE profile_id = ?').get(profileId).c;
    if (msgCount === 0) {
      db.prepare('INSERT INTO planner_messages (profile_id, role, message) VALUES (?, ?, ?)').run(
        profileId,
        'assistant',
        `Your personalized ${savedProfile.board} Class ${savedProfile.class_number} study strategy is ready! Ask me anything about today's timetable, revision priorities, missed targets, or exam preparation.`
      );
    }

    db.exec('COMMIT');

    const finalProfile = db.prepare('SELECT * FROM study_profiles WHERE id = ?').get(profileId);
    res.status(201).json({ guestKey, ...loadFullState(finalProfile, req.user) });
  } catch (err) {
    db.exec('ROLLBACK');
    console.error('Planner generate error:', err);
    res.status(500).json({ error: err.message || 'Failed to generate study plan' });
  }
});

router.patch('/profile', (req, res) => {
  const profile = findProfileForReq(req);
  if (!profile) return res.status(404).json({ error: 'No study profile found. Complete onboarding first.' });

  const updates = req.body || {};
  const clampInt = (v, def, min, max) => {
    const n = Number(v);
    return v !== undefined && Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : def;
  };
  const clampFloat = (v, def, min, max) => {
    const n = Number(v);
    return v !== undefined && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
  };

  const nextWake = updates.wake_time || profile.wake_time;
  const nextSleep = updates.sleep_time || profile.sleep_time;
  const nextSchoolStart = updates.school_start !== undefined ? updates.school_start : profile.school_start;
  const nextSchoolEnd = updates.school_end !== undefined ? updates.school_end : profile.school_end;
  const nextTravel = clampInt(updates.travel_minutes, profile.travel_minutes, 0, 240);
  const nextHw = clampInt(updates.homework_minutes, profile.homework_minutes, 0, 360);
  const nextWeekend = clampFloat(updates.weekend_extra_hours, profile.weekend_extra_hours, 0, 10);
  const nextExamDate = updates.target_exam_date || profile.target_exam_date;
  const nextPrefTime = updates.preferred_time || profile.preferred_time;
  const nextSessionLen = clampInt(updates.session_length_minutes, profile.session_length_minutes, 20, 90);
  const nextStyle = updates.learning_style || profile.learning_style;
  const nextRotation = updates.subject_rotation || profile.subject_rotation;
  const nextCustomReq = updates.custom_requirements !== undefined ? String(updates.custom_requirements).slice(0, 1000) : profile.custom_requirements;
  const nextMathLevel = updates.math_level === 'basic' || updates.math_level === 'standard' ? updates.math_level : profile.math_level || 'standard';
  const nextHindiCourse = updates.hindi_course === 'A' || updates.hindi_course === 'B' ? updates.hindi_course : profile.hindi_course || 'A';
  const nextExpLevel = ['beginner', 'standard', 'detailed', 'advanced'].includes(updates.explanation_level) ? updates.explanation_level : profile.explanation_level || 'standard';
  const nextTeachOrder = updates.teaching_order === 'overview-first' || updates.teaching_order === 'step-by-step' ? updates.teaching_order : profile.teaching_order || 'step-by-step';
  const nextExPref = updates.example_preference === 'theory-first' || updates.example_preference === 'examples-first' ? updates.example_preference : profile.example_preference || 'examples-first';
  const nextTargetScore = clampInt(updates.target_score, profile.target_score || 95, 50, 100);
  const nextReminderFreq = ['daily', 'every_2_days', 'weekly'].includes(updates.reminder_frequency) ? updates.reminder_frequency : profile.reminder_frequency || 'daily';

  const nextWeak = updates.weak_subjects ? JSON.stringify(updates.weak_subjects) : profile.weak_subjects_json;
  const nextStrong = updates.strong_subjects ? JSON.stringify(updates.strong_subjects) : profile.strong_subjects_json;
  const nextTests = updates.upcoming_tests ? JSON.stringify(updates.upcoming_tests) : profile.upcoming_tests_json;
  const nextCoaching = updates.coaching_slots ? JSON.stringify(updates.coaching_slots) : profile.coaching_slots_json;
  const nextSubjects = updates.selected_subjects ? JSON.stringify(updates.selected_subjects) : profile.selected_subjects_json;

  db.prepare(
    `UPDATE study_profiles SET
      wake_time = ?, sleep_time = ?, school_start = ?, school_end = ?, travel_minutes = ?,
      homework_minutes = ?, weekend_extra_hours = ?, target_exam_date = ?, preferred_time = ?,
      session_length_minutes = ?, learning_style = ?, subject_rotation = ?, custom_requirements = ?,
      math_level = ?, hindi_course = ?, explanation_level = ?, teaching_order = ?, example_preference = ?,
      target_score = ?, reminder_frequency = ?,
      weak_subjects_json = ?, strong_subjects_json = ?, upcoming_tests_json = ?,
      coaching_slots_json = ?, selected_subjects_json = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    nextWake,
    nextSleep,
    nextSchoolStart,
    nextSchoolEnd,
    nextTravel,
    nextHw,
    nextWeekend,
    nextExamDate,
    nextPrefTime,
    nextSessionLen,
    nextStyle,
    nextRotation,
    nextCustomReq,
    nextMathLevel,
    nextHindiCourse,
    nextExpLevel,
    nextTeachOrder,
    nextExPref,
    nextTargetScore,
    nextReminderFreq,
    nextWeak,
    nextStrong,
    nextTests,
    nextCoaching,
    nextSubjects,
    profile.id
  );

  // If new subjects were added during customization, seed their CBSE chapters into chapter_progress
  if (Array.isArray(updates.selected_subjects)) {
    const cls = db.prepare('SELECT id FROM classes WHERE number = ?').get(profile.class_number);
    if (cls) {
      const insCh = db.prepare(
        `INSERT OR IGNORE INTO chapter_progress (profile_id, chapter_id, subject_name, chapter_number, chapter_title, status, difficulty)
         VALUES (?, ?, ?, ?, ?, 'not_started', 'moderate')`
      );
      for (const sName of updates.selected_subjects) {
        const subjRow = db.prepare('SELECT id, name FROM subjects WHERE class_id = ? AND lower(name) = lower(?)').get(cls.id, sName);
        if (subjRow) {
          const chs = db.prepare('SELECT id, chapter_number, title FROM chapters WHERE subject_id = ?').all(subjRow.id);
          chs.forEach((c) => insCh.run(profile.id, c.id, subjRow.name, c.chapter_number, c.title));
        }
      }
    }
  }

  const updatedProfile = db.prepare('SELECT * FROM study_profiles WHERE id = ?').get(profile.id);
  const chapters = db.prepare('SELECT * FROM chapter_progress WHERE profile_id = ?').all(profile.id);
  const quizAttempts = req.user
    ? db.prepare('SELECT * FROM quiz_attempts WHERE user_id = ? ORDER BY id DESC LIMIT 20').all(req.user.id)
    : [];

  persistPlanForProfile(updatedProfile, chapters, quizAttempts, 'Updated Personalized Plan');
  res.json(loadFullState(updatedProfile, req.user));
});

router.put('/timetable', (req, res) => {
  const profile = findProfileForReq(req);
  if (!profile) return res.status(404).json({ error: 'Profile not found' });
  const { dailyTimetable } = req.body || {};
  if (!Array.isArray(dailyTimetable)) return res.status(400).json({ error: 'dailyTimetable array required' });

  const activePlan = db
    .prepare('SELECT * FROM study_plans WHERE profile_id = ? AND is_active = 1 ORDER BY version DESC LIMIT 1')
    .get(profile.id);
  if (!activePlan) return res.status(404).json({ error: 'Active plan not found' });

  db.prepare('UPDATE study_plans SET daily_timetable_json = ? WHERE id = ?').run(JSON.stringify(dailyTimetable), activePlan.id);
  res.json(loadFullState(profile, req.user));
});

router.post('/plans/:id/restore', (req, res) => {
  const profile = findProfileForReq(req);
  if (!profile) return res.status(404).json({ error: 'Profile not found' });
  const target = db.prepare('SELECT * FROM study_plans WHERE id = ? AND profile_id = ?').get(req.params.id, profile.id);
  if (!target) return res.status(404).json({ error: 'Plan version not found' });

  db.prepare('UPDATE study_plans SET is_active = 0 WHERE profile_id = ?').run(profile.id);
  db.prepare('UPDATE study_plans SET is_active = 1 WHERE id = ?').run(target.id);
  res.json(loadFullState(profile, req.user));
});

router.get('/plans/:id/pdf', (req, res) => {
  const requester = findProfileForReq(req);
  if (!requester) return res.status(401).json({ error: 'Authentication or matching study profile required.' });
  const plan = db.prepare('SELECT * FROM study_plans WHERE id = ? AND profile_id = ?').get(req.params.id, requester.id);
  if (!plan) return res.status(404).json({ error: 'Study plan not found or unauthorized' });
  return streamStudyPlanPdf(requester, plan, res, 'full');
});

router.get('/plans/:id/weekly-pdf', (req, res) => {
  const requester = findProfileForReq(req);
  if (!requester) return res.status(401).json({ error: 'Authentication or matching study profile required.' });
  const plan = db.prepare('SELECT * FROM study_plans WHERE id = ? AND profile_id = ?').get(req.params.id, requester.id);
  if (!plan) return res.status(404).json({ error: 'Study plan not found or unauthorized' });
  return streamStudyPlanPdf(requester, plan, res, 'weekly');
});

router.get('/plans/:id/share', (req, res) => {
  const requester = findProfileForReq(req);
  if (!requester) return res.status(401).json({ error: 'Authentication or matching study profile required.' });
  const plan = db.prepare('SELECT * FROM study_plans WHERE id = ? AND profile_id = ?').get(req.params.id, requester.id);
  if (!plan) return res.status(404).json({ error: 'Study plan not found or unauthorized' });
  res.json({
    profile: {
      class_number: requester.class_number,
      board: requester.board,
      academic_session: requester.academic_session,
      exam_type: requester.exam_type,
      target_exam_date: requester.target_exam_date,
    },
    title: plan.title,
    version: plan.version,
    created_at: plan.created_at,
    analysis: safeJsonParse(plan.analysis_json, {}),
    dailyTimetable: safeJsonParse(plan.daily_timetable_json, []),
    weeklyTimetable: safeJsonParse(plan.weekly_timetable_json, []),
  });
});

router.patch('/chapters/:progressId', (req, res) => {
  const profile = findProfileForReq(req);
  if (!profile) return res.status(404).json({ error: 'Profile not found' });

  const cp = db.prepare('SELECT * FROM chapter_progress WHERE id = ? AND profile_id = ?').get(req.params.progressId, profile.id);
  if (!cp) return res.status(404).json({ error: 'Chapter progress record not found' });

  const { status, difficulty, tasks, notes } = req.body || {};
  const validStatuses = new Set(['not_started', 'learning', 'first_revision', 'practice_done', 'test_completed', 'fully_revised']);
  const validDiffs = new Set(['easy', 'moderate', 'hard']);
  const nextStatus = status && validStatuses.has(status) ? status : cp.status;
  const nextDifficulty = difficulty && validDiffs.has(difficulty) ? difficulty : cp.difficulty;
  const nextTasks = tasks && typeof tasks === 'object' ? JSON.stringify(tasks) : cp.tasks_json;
  const nextNotes = notes !== undefined ? String(notes).slice(0, 2000) : cp.notes;

  // Spaced revision interval adjustment based on status & difficulty
  let nextInterval = cp.revision_interval_days || 2;
  if (nextStatus === 'learning') nextInterval = 1;
  else if (nextStatus === 'first_revision') nextInterval = nextDifficulty === 'hard' ? 2 : 4;
  else if (nextStatus === 'practice_done') nextInterval = nextDifficulty === 'hard' ? 4 : 7;
  else if (nextStatus === 'test_completed') nextInterval = nextDifficulty === 'hard' ? 5 : 10;
  else if (nextStatus === 'fully_revised') nextInterval = 21;

  const nextRevDate = addDaysISO(todayISO(), nextInterval);

  db.prepare(
    `UPDATE chapter_progress SET
      status = ?, difficulty = ?, tasks_json = ?, notes = ?,
      last_studied_at = datetime('now'), revision_interval_days = ?, next_revision_date = ?
     WHERE id = ?`
  ).run(nextStatus, nextDifficulty, nextTasks, nextNotes, nextInterval, nextRevDate, cp.id);

  // Sync or insert into revision_schedule
  const pendingRev = db
    .prepare("SELECT id FROM revision_schedule WHERE chapter_progress_id = ? AND status = 'pending' LIMIT 1")
    .get(cp.id);
  if (pendingRev) {
    db.prepare('UPDATE revision_schedule SET scheduled_date = ?, priority_reason = ? WHERE id = ?').run(
      nextRevDate,
      `Adjusted for ${nextStatus.replace(/_/g, ' ')} (${nextDifficulty})`,
      pendingRev.id
    );
  } else {
    db.prepare(
      `INSERT INTO revision_schedule (profile_id, chapter_progress_id, subject_name, chapter_title, scheduled_date, focus_type, duration_minutes, priority_reason, status)
       VALUES (?, ?, ?, ?, ?, 'full_recap', ?, ?, 'pending')`
    ).run(
      profile.id,
      cp.id,
      cp.subject_name,
      cp.chapter_title,
      nextRevDate,
      nextDifficulty === 'hard' ? 35 : 25,
      `Next spaced repetition (+${nextInterval} days)`
    );
  }

  // Update active plan's completion percentage analysis
  const activePlan = db
    .prepare('SELECT * FROM study_plans WHERE profile_id = ? AND is_active = 1 ORDER BY version DESC LIMIT 1')
    .get(profile.id);
  if (activePlan) {
    const allCh = db.prepare('SELECT * FROM chapter_progress WHERE profile_id = ?').all(profile.id);
    const statusWeight = {
      not_started: 0,
      learning: 0.25,
      first_revision: 0.5,
      practice_done: 0.75,
      test_completed: 0.9,
      fully_revised: 1.0,
    };
    const wSum = allCh.reduce((acc, c) => acc + (statusWeight[c.status] || 0), 0);
    const analysis = safeJsonParse(activePlan.analysis_json, {});
    analysis.completionPct = allCh.length > 0 ? Math.round((wSum / allCh.length) * 100) : 0;
    analysis.fullyDone = allCh.filter((c) => ['test_completed', 'fully_revised'].includes(c.status)).length;
    analysis.partiallyDone = allCh.filter((c) => ['learning', 'first_revision', 'practice_done'].includes(c.status)).length;
    analysis.notStarted = allCh.filter((c) => c.status === 'not_started').length;
    db.prepare('UPDATE study_plans SET analysis_json = ? WHERE id = ?').run(JSON.stringify(analysis), activePlan.id);
  }

  res.json(loadFullState(profile, req.user));
});

router.post('/chapters/add', (req, res) => {
  const profile = findProfileForReq(req);
  if (!profile) return res.status(404).json({ error: 'Profile not found' });
  const { subjectName, chapterNumber = 1, chapterTitle, difficulty = 'moderate' } = req.body || {};
  if (!subjectName || !chapterTitle) return res.status(400).json({ error: 'subjectName and chapterTitle required' });

  db.prepare(
    `INSERT OR IGNORE INTO chapter_progress (profile_id, subject_name, chapter_number, chapter_title, status, difficulty, next_revision_date)
     VALUES (?, ?, ?, ?, 'not_started', ?, ?)`
  ).run(profile.id, subjectName, Number(chapterNumber) || 1, chapterTitle.trim(), difficulty, addDaysISO(todayISO(), 3));

  res.status(201).json(loadFullState(profile, req.user));
});

router.patch('/tasks/:taskId', (req, res) => {
  const profile = findProfileForReq(req);
  if (!profile) return res.status(404).json({ error: 'Profile not found' });

  const task = db.prepare('SELECT * FROM planner_tasks WHERE id = ? AND profile_id = ?').get(req.params.taskId, profile.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  const { status, missedAction } = req.body || {};

  if (status === 'completed') {
    db.prepare("UPDATE planner_tasks SET status = 'completed', completed_at = datetime('now') WHERE id = ?").run(task.id);
    return res.json({ adjustment: null, state: loadFullState(profile, req.user) });
  }

  if (status === 'pending') {
    db.prepare("UPDATE planner_tasks SET status = 'pending', completed_at = NULL WHERE id = ?").run(task.id);
    return res.json({ adjustment: null, state: loadFullState(profile, req.user) });
  }

  if (status === 'missed') {
    db.prepare("UPDATE planner_tasks SET status = 'missed' WHERE id = ?").run(task.id);
    const allTasks = db.prepare('SELECT * FROM planner_tasks WHERE plan_id = ?').all(task.plan_id);
    const adjustment = recalculateMissedTask(profile, task, missedAction || 'reschedule_next_buffer', allTasks);

    if (adjustment.createdTasks.length > 0) {
      const ins = db.prepare(
        `INSERT INTO planner_tasks (plan_id, profile_id, task_date, start_time, end_time, duration_minutes, task_type, subject_name, chapter_title, title, outcome, status, reason)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`
      );
      for (const nt of adjustment.createdTasks) {
        ins.run(
          task.plan_id,
          profile.id,
          nt.task_date,
          nt.start_time,
          nt.end_time,
          nt.duration_minutes,
          nt.task_type,
          nt.subject_name,
          nt.chapter_title,
          nt.title,
          nt.outcome,
          nt.reason
        );
      }
      db.prepare("UPDATE planner_tasks SET status = 'rescheduled' WHERE id = ?").run(task.id);
    }

    // Log assistant message explaining the plan adjustment
    db.prepare('INSERT INTO planner_messages (profile_id, role, message) VALUES (?, ?, ?)').run(
      profile.id,
      'assistant',
      `Missed Target Adjusted: ${adjustment.message} (${adjustment.tradeoffNote})`
    );

    return res.json({ adjustment, state: loadFullState(profile, req.user) });
  }

  return res.status(400).json({ error: 'Invalid status' });
});

router.patch('/revisions/:revId', (req, res) => {
  const profile = findProfileForReq(req);
  if (!profile) return res.status(404).json({ error: 'Profile not found' });

  const rev = db.prepare('SELECT * FROM revision_schedule WHERE id = ? AND profile_id = ?').get(req.params.revId, profile.id);
  if (!rev) return res.status(404).json({ error: 'Revision item not found' });

  const { status = 'done', confidence = 'good' } = req.body || {};
  if (!['pending', 'done', 'skipped'].includes(status)) {
    return res.status(400).json({ error: 'Invalid revision status' });
  }
  const safeConfidence = ['hard', 'good', 'easy'].includes(confidence) ? confidence : 'good';
  db.prepare('UPDATE revision_schedule SET status = ? WHERE id = ?').run(status, rev.id);

  if (status === 'done') {
    const nextInterval = safeConfidence === 'hard' ? 2 : safeConfidence === 'easy' ? 12 : 6;
    const nextDate = addDaysISO(todayISO(), nextInterval);
    db.prepare(
      `INSERT INTO revision_schedule (profile_id, chapter_progress_id, subject_name, chapter_title, scheduled_date, focus_type, duration_minutes, priority_reason, status)
       VALUES (?, ?, ?, ?, ?, ?, 20, ?, 'pending')`
    ).run(
      profile.id,
      rev.chapter_progress_id,
      rev.subject_name,
      rev.chapter_title,
      nextDate,
      rev.focus_type,
      `Next spaced cycle (+${nextInterval}d after ${safeConfidence} recall)`
    );
  }

  res.json(loadFullState(profile, req.user));
});

router.post('/sync-quiz', (req, res) => {
  const profile = findProfileForReq(req);
  if (!profile) return res.json({ synced: false });

  const { subjectName, chapterTitle, percentage } = req.body || {};
  if (!subjectName || !chapterTitle || percentage === undefined) {
    return res.status(400).json({ error: 'subjectName, chapterTitle, and percentage required' });
  }

  const cp = db
    .prepare('SELECT * FROM chapter_progress WHERE profile_id = ? AND lower(subject_name) = lower(?) AND lower(chapter_title) = lower(?)')
    .get(profile.id, subjectName, chapterTitle);

  if (!cp) return res.json({ synced: false });

  const pct = Number(percentage);
  const nextStatus = pct >= 80 && cp.status !== 'fully_revised' ? 'test_completed' : cp.status === 'not_started' ? 'learning' : cp.status;
  const nextDifficulty = pct < 55 ? 'hard' : pct >= 85 ? 'easy' : cp.difficulty;
  const nextInterval = pct < 60 ? 2 : pct >= 85 ? 12 : 5;
  const nextRevDate = addDaysISO(todayISO(), nextInterval);

  db.prepare(
    `UPDATE chapter_progress SET
      quiz_avg_score = ?, status = ?, difficulty = ?, revision_interval_days = ?, next_revision_date = ?, last_studied_at = datetime('now')
     WHERE id = ?`
  ).run(pct, nextStatus, nextDifficulty, nextInterval, nextRevDate, cp.id);

  // Schedule immediate targeted revision if score < 65%
  if (pct < 65) {
    db.prepare(
      `INSERT INTO revision_schedule (profile_id, chapter_progress_id, subject_name, chapter_title, scheduled_date, focus_type, duration_minutes, priority_reason, status)
       VALUES (?, ?, ?, ?, ?, 'weak_concept', 35, ?, 'pending')`
    ).run(
      profile.id,
      cp.id,
      cp.subject_name,
      cp.chapter_title,
      nextRevDate,
      `Quiz score ${pct}% — targeted concept & mistake review scheduled`
    );
  }

  res.json({ synced: true, nextRevisionDate: nextRevDate, state: loadFullState(profile, req.user) });
});

router.post('/assistant', async (req, res) => {
  const profile = findProfileForReq(req);
  if (!profile) return res.status(404).json({ error: 'Please complete your study onboarding first so I can advise you personally.' });

  const { question } = req.body || {};
  const cleanQ = String(question || '').trim().slice(0, 800);
  if (!cleanQ) return res.status(400).json({ error: 'Please enter a question.' });

  const state = loadFullState(profile, req.user);
  const activePlanRow = db
    .prepare('SELECT * FROM study_plans WHERE profile_id = ? AND is_active = 1 ORDER BY version DESC LIMIT 1')
    .get(profile.id);

  const today = todayISO();
  const todayTasks = state.tasks.filter((t) => t.task_date === today);

  db.prepare('INSERT INTO planner_messages (profile_id, role, message) VALUES (?, ?, ?)').run(
    profile.id,
    'user',
    cleanQ
  );

  const aiResult = await answerStudyAssistantQuery(cleanQ, {
    profile,
    plan: activePlanRow,
    chapters: state.chapterProgress,
    todayTasks,
    revisions: state.revisions,
    weaknesses: state.weaknessAnalysis,
  });

  db.prepare('INSERT INTO planner_messages (profile_id, role, message, metadata_json) VALUES (?, ?, ?, ?)').run(
    profile.id,
    'assistant',
    aiResult.reply,
    JSON.stringify({ engineUsed: aiResult.engineUsed })
  );

  const messages = db
    .prepare('SELECT id, role, message, created_at FROM planner_messages WHERE profile_id = ? ORDER BY id ASC LIMIT 60')
    .all(profile.id);

  res.json({ reply: aiResult.reply, engineUsed: aiResult.engineUsed, messages });
});

export default router;
