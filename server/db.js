import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT_DIR = path.resolve(__dirname, '..');
export const DATA_DIR = path.join(ROOT_DIR, 'data');
export const UPLOADS_DIR = path.join(ROOT_DIR, 'uploads');
export const DB_PATH = path.join(DATA_DIR, 'topkaro.db');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS academic_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      label TEXT NOT NULL UNIQUE,
      is_active INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      number INTEGER NOT NULL UNIQUE,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      stage TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      class_id INTEGER NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      slug TEXT NOT NULL,
      code TEXT NOT NULL DEFAULT '',
      stream TEXT NOT NULL DEFAULT 'Common',
      description TEXT NOT NULL DEFAULT '',
      icon TEXT NOT NULL DEFAULT 'BookOpen',
      is_elective INTEGER NOT NULL DEFAULT 0,
      is_popular INTEGER NOT NULL DEFAULT 0,
      UNIQUE(class_id, slug)
    );

    CREATE TABLE IF NOT EXISTS textbooks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      publisher TEXT NOT NULL DEFAULT 'NCERT',
      edition_session TEXT NOT NULL DEFAULT '2026-27',
      official_portal_url TEXT NOT NULL DEFAULT 'https://ncert.nic.in/textbook.php',
      description TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS chapters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      textbook_id INTEGER REFERENCES textbooks(id) ON DELETE SET NULL,
      chapter_number INTEGER NOT NULL,
      title TEXT NOT NULL,
      slug TEXT NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      key_definitions_json TEXT NOT NULL DEFAULT '[]',
      formulas_diagrams_json TEXT NOT NULL DEFAULT '[]',
      practice_exercises_json TEXT NOT NULL DEFAULT '[]',
      diagram_svg TEXT NOT NULL DEFAULT '',
      is_popular INTEGER NOT NULL DEFAULT 0,
      view_count INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (date('now')),
      UNIQUE(subject_id, slug)
    );

    CREATE TABLE IF NOT EXISTS study_materials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      chapter_id INTEGER NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
      material_type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      source_attribution TEXT NOT NULL DEFAULT 'TOP KARO Editorial (Unofficial Study Material)',
      is_official INTEGER NOT NULL DEFAULT 0,
      verification_status TEXT NOT NULL DEFAULT 'unofficial_curated',
      file_path TEXT NOT NULL DEFAULT '',
      external_url TEXT NOT NULL DEFAULT '',
      is_generated_pdf INTEGER NOT NULL DEFAULT 1,
      view_count INTEGER NOT NULL DEFAULT 0,
      download_count INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (date('now'))
    );

    CREATE TABLE IF NOT EXISTS ncert_solutions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      chapter_id INTEGER NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
      exercise_name TEXT NOT NULL DEFAULT 'In-Text & Exercise Questions',
      question_number TEXT NOT NULL DEFAULT 'Q1',
      difficulty TEXT NOT NULL DEFAULT 'medium',
      question_text TEXT NOT NULL,
      answer_steps_json TEXT NOT NULL DEFAULT '[]',
      final_answer TEXT NOT NULL DEFAULT '',
      diagram_svg TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS revision_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      chapter_id INTEGER NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      prompt TEXT NOT NULL,
      answer TEXT NOT NULL,
      extra_note TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS sample_papers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      class_id INTEGER NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      academic_year TEXT NOT NULL DEFAULT '2025-26',
      paper_type TEXT NOT NULL DEFAULT 'sample_paper',
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      questions_json TEXT NOT NULL DEFAULT '[]',
      source_attribution TEXT NOT NULL DEFAULT 'TOP KARO Practice Set (CBSE Pattern)',
      is_official INTEGER NOT NULL DEFAULT 0,
      file_path TEXT NOT NULL DEFAULT '',
      external_url TEXT NOT NULL DEFAULT '',
      is_generated_pdf INTEGER NOT NULL DEFAULT 1,
      download_count INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (date('now'))
    );

    CREATE TABLE IF NOT EXISTS quizzes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      chapter_id INTEGER NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      default_difficulty TEXT NOT NULL DEFAULT 'medium',
      time_limit_minutes INTEGER NOT NULL DEFAULT 15,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS quiz_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quiz_id INTEGER NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
      question_type TEXT NOT NULL DEFAULT 'mcq',
      difficulty TEXT NOT NULL DEFAULT 'medium',
      question_text TEXT NOT NULL,
      options_json TEXT NOT NULL DEFAULT '[]',
      correct_answer_json TEXT NOT NULL,
      explanation TEXT NOT NULL DEFAULT '',
      marks INTEGER NOT NULL DEFAULT 1,
      is_verified INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student',
      preferred_class INTEGER DEFAULT 10,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      quiz_id INTEGER NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
      mode TEXT NOT NULL DEFAULT 'practice',
      difficulty_filter TEXT NOT NULL DEFAULT 'all',
      question_count INTEGER NOT NULL,
      score REAL NOT NULL DEFAULT 0,
      total_marks REAL NOT NULL DEFAULT 0,
      correct_count INTEGER NOT NULL DEFAULT 0,
      incorrect_count INTEGER NOT NULL DEFAULT 0,
      unattempted_count INTEGER NOT NULL DEFAULT 0,
      time_taken_seconds INTEGER NOT NULL DEFAULT 0,
      answers_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      item_type TEXT NOT NULL,
      item_id INTEGER NOT NULL,
      title TEXT NOT NULL DEFAULT '',
      link_path TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, item_type, item_id)
    );

    CREATE TABLE IF NOT EXISTS recent_views (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      chapter_id INTEGER NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
      viewed_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, chapter_id)
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'General',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS feedback_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL DEFAULT 'feedback',
      name TEXT NOT NULL DEFAULT 'Anonymous',
      email TEXT NOT NULL DEFAULT '',
      target_url TEXT NOT NULL DEFAULT '',
      resource_id INTEGER,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_subjects_class ON subjects(class_id);
    CREATE INDEX IF NOT EXISTS idx_chapters_subject ON chapters(subject_id);
    CREATE INDEX IF NOT EXISTS idx_materials_chapter ON study_materials(chapter_id);
    CREATE INDEX IF NOT EXISTS idx_solutions_chapter ON ncert_solutions(chapter_id);
    CREATE INDEX IF NOT EXISTS idx_revision_chapter ON revision_items(chapter_id);
    CREATE INDEX IF NOT EXISTS idx_quizzes_chapter ON quizzes(chapter_id);
    CREATE INDEX IF NOT EXISTS idx_quiz_questions_quiz ON quiz_questions(quiz_id);
    CREATE INDEX IF NOT EXISTS idx_attempts_user ON quiz_attempts(user_id);
    CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_id);

    -- TOP KARO Personal AI Study Planner Tables
    CREATE TABLE IF NOT EXISTS study_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      guest_key TEXT NOT NULL UNIQUE,
      class_number INTEGER NOT NULL DEFAULT 10,
      board TEXT NOT NULL DEFAULT 'CBSE',
      academic_session TEXT NOT NULL DEFAULT '2026-27',
      medium TEXT NOT NULL DEFAULT 'English',
      exam_type TEXT NOT NULL DEFAULT 'Board Examination',
      target_exam_date TEXT NOT NULL,
      upcoming_tests_json TEXT NOT NULL DEFAULT '[]',
      selected_subjects_json TEXT NOT NULL DEFAULT '[]',
      subject_combinations_note TEXT NOT NULL DEFAULT '',
      strong_subjects_json TEXT NOT NULL DEFAULT '[]',
      weak_subjects_json TEXT NOT NULL DEFAULT '[]',
      difficult_chapters_json TEXT NOT NULL DEFAULT '[]',
      previous_performance_note TEXT NOT NULL DEFAULT '',
      revision_level TEXT NOT NULL DEFAULT 'partial',
      wake_time TEXT NOT NULL DEFAULT '06:00',
      sleep_time TEXT NOT NULL DEFAULT '22:30',
      school_start TEXT NOT NULL DEFAULT '08:00',
      school_end TEXT NOT NULL DEFAULT '14:00',
      travel_minutes INTEGER NOT NULL DEFAULT 30,
      coaching_slots_json TEXT NOT NULL DEFAULT '[]',
      homework_minutes INTEGER NOT NULL DEFAULT 45,
      meal_break_minutes INTEGER NOT NULL DEFAULT 60,
      weekend_extra_hours REAL NOT NULL DEFAULT 2.5,
      other_commitments_json TEXT NOT NULL DEFAULT '[]',
      preferred_time TEXT NOT NULL DEFAULT 'evening',
      session_length_minutes INTEGER NOT NULL DEFAULT 45,
      learning_style TEXT NOT NULL DEFAULT 'practice',
      needs_more_revision INTEGER NOT NULL DEFAULT 1,
      struggles_concentration INTEGER NOT NULL DEFAULT 0,
      needs_basics_help INTEGER NOT NULL DEFAULT 0,
      subject_rotation TEXT NOT NULL DEFAULT 'rotate',
      target_granularity TEXT NOT NULL DEFAULT 'daily',
      custom_requirements TEXT NOT NULL DEFAULT '',
      resources_json TEXT NOT NULL DEFAULT '[]',
      followup_answers_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS study_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      profile_id INTEGER NOT NULL REFERENCES study_profiles(id) ON DELETE CASCADE,
      version INTEGER NOT NULL DEFAULT 1,
      title TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      engine_mode TEXT NOT NULL DEFAULT 'algorithmic',
      analysis_json TEXT NOT NULL DEFAULT '{}',
      roadmap_json TEXT NOT NULL DEFAULT '{}',
      subject_strategies_json TEXT NOT NULL DEFAULT '[]',
      daily_timetable_json TEXT NOT NULL DEFAULT '[]',
      weekly_timetable_json TEXT NOT NULL DEFAULT '[]',
      monthly_timetable_json TEXT NOT NULL DEFAULT '[]',
      calendar_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS chapter_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      profile_id INTEGER NOT NULL REFERENCES study_profiles(id) ON DELETE CASCADE,
      chapter_id INTEGER REFERENCES chapters(id) ON DELETE SET NULL,
      subject_name TEXT NOT NULL,
      chapter_number INTEGER NOT NULL DEFAULT 1,
      chapter_title TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'not_started',
      difficulty TEXT NOT NULL DEFAULT 'moderate',
      tasks_json TEXT NOT NULL DEFAULT '{"concept":false,"ncert":false,"notes":false,"revision":false,"practice":false,"test":false}',
      last_studied_at TEXT,
      next_revision_date TEXT,
      revision_interval_days INTEGER NOT NULL DEFAULT 2,
      quiz_avg_score REAL,
      notes TEXT NOT NULL DEFAULT '',
      UNIQUE(profile_id, subject_name, chapter_title)
    );

    CREATE TABLE IF NOT EXISTS planner_tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plan_id INTEGER NOT NULL REFERENCES study_plans(id) ON DELETE CASCADE,
      profile_id INTEGER NOT NULL REFERENCES study_profiles(id) ON DELETE CASCADE,
      task_date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL,
      task_type TEXT NOT NULL DEFAULT 'study',
      subject_name TEXT NOT NULL DEFAULT '',
      chapter_title TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL,
      outcome TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      reason TEXT NOT NULL DEFAULT '',
      completed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS revision_schedule (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      profile_id INTEGER NOT NULL REFERENCES study_profiles(id) ON DELETE CASCADE,
      chapter_progress_id INTEGER REFERENCES chapter_progress(id) ON DELETE CASCADE,
      subject_name TEXT NOT NULL,
      chapter_title TEXT NOT NULL,
      scheduled_date TEXT NOT NULL,
      focus_type TEXT NOT NULL DEFAULT 'full_recap',
      duration_minutes INTEGER NOT NULL DEFAULT 25,
      priority_reason TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending'
    );

    CREATE TABLE IF NOT EXISTS planner_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      profile_id INTEGER NOT NULL REFERENCES study_profiles(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      message TEXT NOT NULL,
      metadata_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_study_profiles_user ON study_profiles(user_id);
    CREATE INDEX IF NOT EXISTS idx_study_plans_profile ON study_plans(profile_id);
    CREATE INDEX IF NOT EXISTS idx_chapter_progress_profile ON chapter_progress(profile_id);
    CREATE INDEX IF NOT EXISTS idx_planner_tasks_plan ON planner_tasks(plan_id, task_date);
    CREATE INDEX IF NOT EXISTS idx_revision_schedule_profile ON revision_schedule(profile_id, scheduled_date);

    -- Practicals, Labs, Projects & Internal Assessment Catalog
    CREATE TABLE IF NOT EXISTS practicals_catalog (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      class_number INTEGER NOT NULL,
      subject_slug TEXT NOT NULL,
      subject_name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'science_practical',
      title TEXT NOT NULL,
      purpose TEXT NOT NULL DEFAULT '',
      learning_outcomes TEXT NOT NULL DEFAULT '',
      materials_json TEXT NOT NULL DEFAULT '[]',
      safety_level TEXT NOT NULL DEFAULT 'supervised_lab',
      safety_note TEXT NOT NULL DEFAULT 'Perform all laboratory experiments only under teacher/school supervision with proper protective equipment.',
      procedure_json TEXT NOT NULL DEFAULT '[]',
      observations_format TEXT NOT NULL DEFAULT '',
      analysis_conclusion TEXT NOT NULL DEFAULT '',
      assessment_rubric TEXT NOT NULL DEFAULT '',
      viva_questions_json TEXT NOT NULL DEFAULT '[]',
      is_official_cbse INTEGER NOT NULL DEFAULT 1,
      source_attribution TEXT NOT NULL DEFAULT 'CBSE Curriculum Practical Guidelines (cbseacademic.nic.in)',
      source_url TEXT NOT NULL DEFAULT 'https://cbseacademic.nic.in',
      verification_status TEXT NOT NULL DEFAULT 'VERIFIED AGAINST OFFICIAL SOURCE',
      last_checked TEXT NOT NULL DEFAULT (date('now')),
      academic_session TEXT NOT NULL DEFAULT '2026-27'
    );

    -- Academic Organizer (Homework, Assignments, Projects, Practicals)
    CREATE TABLE IF NOT EXISTS student_assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      guest_key TEXT NOT NULL DEFAULT '',
      class_number INTEGER NOT NULL DEFAULT 10,
      subject_name TEXT NOT NULL,
      chapter_title TEXT NOT NULL DEFAULT '',
      task_category TEXT NOT NULL DEFAULT 'homework',
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      due_date TEXT NOT NULL DEFAULT '',
      priority TEXT NOT NULL DEFAULT 'medium',
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Mistake Notebook & Adaptive Weakness Recovery
    CREATE TABLE IF NOT EXISTS mistake_notebook (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      guest_key TEXT NOT NULL DEFAULT '',
      class_number INTEGER NOT NULL DEFAULT 10,
      subject_name TEXT NOT NULL DEFAULT '',
      chapter_id INTEGER REFERENCES chapters(id) ON DELETE SET NULL,
      chapter_title TEXT NOT NULL DEFAULT '',
      question_id INTEGER,
      question_text TEXT NOT NULL,
      user_answer TEXT NOT NULL DEFAULT '',
      correct_answer TEXT NOT NULL DEFAULT '',
      misconception_note TEXT NOT NULL DEFAULT '',
      mastery_status TEXT NOT NULL DEFAULT 'needs_review',
      retested_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Voluntary Holistic Development Goals & Reflections
    CREATE TABLE IF NOT EXISTS holistic_goals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      guest_key TEXT NOT NULL DEFAULT '',
      domain TEXT NOT NULL,
      goal_title TEXT NOT NULL,
      frequency TEXT NOT NULL DEFAULT 'weekly',
      reflection_note TEXT NOT NULL DEFAULT '',
      progress_percent INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Personal Notes, Custom Flashcard Decks & Mind-Maps
    CREATE TABLE IF NOT EXISTS student_study_assets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      guest_key TEXT NOT NULL DEFAULT '',
      asset_type TEXT NOT NULL DEFAULT 'note',
      subject_name TEXT NOT NULL DEFAULT 'General',
      chapter_id INTEGER REFERENCES chapters(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      content_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Content Verification & Audit Governance Logs
    CREATE TABLE IF NOT EXISTS content_audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entity_type TEXT NOT NULL,
      entity_id INTEGER NOT NULL,
      action TEXT NOT NULL,
      previous_status TEXT NOT NULL DEFAULT '',
      new_status TEXT NOT NULL DEFAULT '',
      actor_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_assignments_user ON student_assignments(user_id, guest_key);
    CREATE INDEX IF NOT EXISTS idx_mistakes_user ON mistake_notebook(user_id, guest_key);
    CREATE INDEX IF NOT EXISTS idx_holistic_user ON holistic_goals(user_id, guest_key);
    CREATE INDEX IF NOT EXISTS idx_assets_user ON student_study_assets(user_id, guest_key);
    CREATE INDEX IF NOT EXISTS idx_practicals_cls ON practicals_catalog(class_number, subject_slug);
  `);

  // Safe idempotent column migrations for existing databases
  const ensureCol = (table, col, ddl) => {
    const cols = db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);
    if (!cols.includes(col)) {
      db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${ddl}`);
    }
  };

  ensureCol('users', 'token_version', 'INTEGER NOT NULL DEFAULT 0');
  ensureCol('users', 'consent_accepted_at', "TEXT NOT NULL DEFAULT ''");
  ensureCol('users', 'is_minor_account', 'INTEGER NOT NULL DEFAULT 1');
  ensureCol('users', 'guardian_email', "TEXT NOT NULL DEFAULT ''");
  ensureCol('users', 'preferences_json', "TEXT NOT NULL DEFAULT '{}'");

  ensureCol('subjects', 'syllabus_json', "TEXT NOT NULL DEFAULT '{}'");
  ensureCol('subjects', 'learning_objectives_json', "TEXT NOT NULL DEFAULT '[]'");
  ensureCol('subjects', 'prerequisites_json', "TEXT NOT NULL DEFAULT '[]'");

  ensureCol('chapters', 'explanation_levels_json', "TEXT NOT NULL DEFAULT '{}'");
  ensureCol('chapters', 'verification_status', "TEXT NOT NULL DEFAULT 'VERIFICATION PENDING'");
  ensureCol('chapters', 'source_url', "TEXT NOT NULL DEFAULT 'https://ncert.nic.in/textbook.php'");
  ensureCol('chapters', 'last_checked', "TEXT NOT NULL DEFAULT '2026-12-14'");
  ensureCol('chapters', 'version', "TEXT NOT NULL DEFAULT '2026-27.1'");
  ensureCol('chapters', 'reviewer_note', "TEXT NOT NULL DEFAULT ''");
  ensureCol('chapters', 'academic_session', "TEXT NOT NULL DEFAULT '2026-27'");

  ensureCol('study_materials', 'source_url', "TEXT NOT NULL DEFAULT ''");
  ensureCol('study_materials', 'last_checked', "TEXT NOT NULL DEFAULT '2026-12-14'");
  ensureCol('study_materials', 'version', "TEXT NOT NULL DEFAULT '2026-27.1'");
  ensureCol('study_materials', 'reviewer_note', "TEXT NOT NULL DEFAULT ''");

  ensureCol('sample_papers', 'verification_status', "TEXT NOT NULL DEFAULT 'VERIFICATION PENDING'");
  ensureCol('sample_papers', 'last_checked', "TEXT NOT NULL DEFAULT '2026-12-14'");

  ensureCol('study_profiles', 'math_level', "TEXT NOT NULL DEFAULT 'standard'");
  ensureCol('study_profiles', 'hindi_course', "TEXT NOT NULL DEFAULT 'A'");
  ensureCol('study_profiles', 'explanation_level', "TEXT NOT NULL DEFAULT 'standard'");
  ensureCol('study_profiles', 'teaching_order', "TEXT NOT NULL DEFAULT 'step-by-step'");
  ensureCol('study_profiles', 'example_preference', "TEXT NOT NULL DEFAULT 'examples-first'");
  ensureCol('study_profiles', 'target_score', 'INTEGER NOT NULL DEFAULT 95');
  ensureCol('study_profiles', 'holistic_goals_json', "TEXT NOT NULL DEFAULT '[]'");
  ensureCol('study_profiles', 'career_interests_json', "TEXT NOT NULL DEFAULT '[]'");
  ensureCol('study_profiles', 'accessibility_json', "TEXT NOT NULL DEFAULT '{}'");
  ensureCol('study_profiles', 'reminder_frequency', "TEXT NOT NULL DEFAULT 'daily'");
}

export function safeJsonParse(str, fallback = []) {
  try {
    return str ? JSON.parse(str) : fallback;
  } catch {
    return fallback;
  }
}

initSchema();
