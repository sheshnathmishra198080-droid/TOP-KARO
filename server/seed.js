import { db } from './db.js';
import { hashPassword } from './auth.js';
import { CLASSES_DATA, getSubjectsForClass, getStarterChaptersForSubject } from './seedCurriculum.js';
import { FLAGSHIP_CHAPTERS, SAMPLE_PAPERS_DATA } from './seedFlagship.js';

function slugify(str) {
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function ensureSeeded(force = false) {
  const existingCount = db.prepare('SELECT COUNT(*) AS cnt FROM classes').get().cnt;
  if (existingCount > 0 && !force) return;

  db.exec('BEGIN');
  try {
    if (force) {
      db.exec(`
        DELETE FROM bookmarks;
        DELETE FROM recent_views;
        DELETE FROM quiz_attempts;
        DELETE FROM quiz_questions;
        DELETE FROM quizzes;
        DELETE FROM revision_items;
        DELETE FROM ncert_solutions;
        DELETE FROM study_materials;
        DELETE FROM sample_papers;
        DELETE FROM chapters;
        DELETE FROM textbooks;
        DELETE FROM subjects;
        DELETE FROM classes;
        DELETE FROM academic_sessions;
        DELETE FROM announcements;
        DELETE FROM site_settings;
        DELETE FROM users;
      `);
    }

    // 1. Academic Sessions
    const insertSession = db.prepare('INSERT OR IGNORE INTO academic_sessions (label, is_active) VALUES (?, ?)');
    insertSession.run('2026-27', 1);
    insertSession.run('2025-26', 0);
    insertSession.run('2024-25', 0);

    // 2. Site Settings
    const insertSetting = db.prepare('INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)');
    insertSetting.run('hero_headline', 'Everything You Need to Score Better.');
    insertSetting.run(
      'hero_subtitle',
      'NCERT PDFs, Chapter Solutions, Notes, Short Answers, Quizzes and More — All in One Place.'
    );
    insertSetting.run('tagline', 'Study Smart. Score More.');
    insertSetting.run('active_session', '2026-27');

    // 3. Announcements
    const insertAnnouncement = db.prepare(
      'INSERT INTO announcements (title, content, category, is_active) VALUES (?, ?, ?, 1)'
    );
    insertAnnouncement.run(
      'CBSE Academic Session 2026-27 Curriculum Ready',
      'All Classes 1 to 12 subjects, updated NCERT textbook links, Quick Revision sheets, and interactive chapter quizzes are live on TOP KARO.',
      'Curriculum'
    );
    insertAnnouncement.run(
      'Class 10 & 12 Board Practice Papers Added',
      'Download Competency-Based and 80/70-mark pattern practice sample papers with verified marking keys in the Sample Papers section.',
      'Board Exams'
    );
    insertAnnouncement.run(
      'New Interactive Quiz Exam Simulation Mode',
      'Test yourself under real exam conditions with countdown timers, question palettes, mark-for-review, and weak-chapter analytics.',
      'Feature'
    );

    // 4. Default Users (Admin & Demo Student)
    const insertUser = db.prepare(
      'INSERT OR IGNORE INTO users (name, email, password_hash, role, preferred_class) VALUES (?, ?, ?, ?, ?)'
    );
    insertUser.run('TOP KARO Admin', 'admin@topkaro.in', hashPassword('Admin@123'), 'admin', 12);
    insertUser.run('Aarav Sharma', 'student@topkaro.in', hashPassword('Student@123'), 'student', 10);

    // 5. Classes, Subjects, Textbooks, Starter Chapters
    const insertClass = db.prepare(
      'INSERT INTO classes (number, name, slug, stage, description, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const insertSubject = db.prepare(
      'INSERT INTO subjects (class_id, name, slug, code, stream, description, icon, is_elective, is_popular) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    const insertTextbook = db.prepare(
      'INSERT INTO textbooks (subject_id, title, publisher, edition_session, official_portal_url, description) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const insertChapter = db.prepare(
      `INSERT INTO chapters (subject_id, textbook_id, chapter_number, title, slug, summary, key_definitions_json, formulas_diagrams_json, practice_exercises_json, diagram_svg, is_popular, view_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const insertMaterial = db.prepare(
      `INSERT INTO study_materials (chapter_id, material_type, title, description, source_attribution, is_official, verification_status, file_path, external_url, is_generated_pdf, view_count, download_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const insertSolution = db.prepare(
      `INSERT INTO ncert_solutions (chapter_id, exercise_name, question_number, difficulty, question_text, answer_steps_json, final_answer, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const insertRevision = db.prepare(
      `INSERT INTO revision_items (chapter_id, category, prompt, answer, extra_note, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    const insertQuiz = db.prepare(
      `INSERT INTO quizzes (chapter_id, title, description, default_difficulty, time_limit_minutes, is_published)
       VALUES (?, ?, ?, ?, ?, 1)`
    );
    const insertQuestion = db.prepare(
      `INSERT INTO quiz_questions (quiz_id, question_type, difficulty, question_text, options_json, correct_answer_json, explanation, marks, is_verified)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
    );

    const subjectLookup = new Map();
    const chapterLookup = new Map();

    for (const cls of CLASSES_DATA) {
      const clsRes = insertClass.run(cls.number, cls.name, cls.slug, cls.stage, cls.description, cls.number);
      const classId = Number(clsRes.lastInsertRowid);
      const subjects = getSubjectsForClass(cls.number);

      for (const subj of subjects) {
        const subjRes = insertSubject.run(
          classId,
          subj.name,
          subj.slug,
          subj.code,
          subj.stream,
          `CBSE ${cls.name} ${subj.name} curriculum, NCERT textbooks, solutions, revision sheets, and quizzes.`,
          subj.icon,
          subj.is_elective ? 1 : 0,
          subj.is_popular ? 1 : 0
        );
        const subjectId = Number(subjRes.lastInsertRowid);
        subjectLookup.set(`${cls.number}:${subj.slug}`, { classId, subjectId, name: subj.name, className: cls.name });

        const tbRes = insertTextbook.run(
          subjectId,
          subj.textbook,
          'NCERT / CBSE',
          '2026-27',
          'https://ncert.nic.in/textbook.php',
          `Official ${cls.name} ${subj.name} textbook prescribed by CBSE.`
        );
        const textbookId = Number(tbRes.lastInsertRowid);

        const chapters = getStarterChaptersForSubject(cls.number, subj.slug);
        chapters.forEach((chTitle, idx) => {
          const chNum = idx + 1;
          const chSlug = slugify(chTitle);
          const flagship = FLAGSHIP_CHAPTERS.find(
            (f) => f.classNumber === cls.number && f.subjectSlug === subj.slug && f.chapterTitle.toLowerCase() === chTitle.toLowerCase()
          );

          const summary = flagship
            ? flagship.summary
            : `${chTitle} is Chapter ${chNum} of CBSE ${cls.name} ${subj.name} (${subj.textbook}). It builds foundational concepts, key definitions, textbook exercises, and exam-oriented understanding for the 2026-27 academic session.`;

          const defs = flagship
            ? flagship.definitions
            : [
                {
                  term: `Core Concept — ${chTitle}`,
                  definition: `Key foundational principle introduced in ${cls.name} ${subj.name} Chapter ${chNum}.`,
                },
              ];

          const formulas = flagship ? flagship.formulas : [];
          const exercises = flagship
            ? flagship.exercises
            : [`Review all NCERT textbook exercises and examples in ${chTitle}.`];

          const chRes = insertChapter.run(
            subjectId,
            textbookId,
            chNum,
            chTitle,
            chSlug,
            summary,
            JSON.stringify(defs),
            JSON.stringify(formulas),
            JSON.stringify(exercises),
            flagship?.diagramSvg || '',
            flagship?.isPopular ? 1 : 0,
            flagship ? 240 + chNum * 17 : 25 + chNum * 3
          );
          const chapterId = Number(chRes.lastInsertRowid);
          chapterLookup.set(`${cls.number}:${subj.slug}:${chSlug}`, chapterId);

          // Always attach verified official portal reference for NCERT Textbook
          insertMaterial.run(
            chapterId,
            'ncert_textbook_pdf',
            `${cls.name} ${subj.name} Ch ${chNum}: ${chTitle} — Official NCERT Textbook Portal`,
            `Direct reference to official NCERT e-textbook portal for ${subj.textbook}. Official NCERT PDFs are hosted on ncert.nic.in.`,
            'Official NCERT Portal (ncert.nic.in)',
            1,
            'portal_reference',
            '',
            'https://ncert.nic.in/textbook.php',
            0,
            45,
            0
          );

          // Real generated TOP KARO Chapter Notes PDF
          insertMaterial.run(
            chapterId,
            'chapter_notes_pdf',
            `${chTitle} — Chapter Notes & Key Concepts PDF`,
            `Concise study notes, definitions, formulas, and chapter summary for ${cls.name} ${subj.name}.`,
            'TOP KARO Editorial (Unofficial Study Material)',
            0,
            'unofficial_curated',
            '',
            '',
            1,
            flagship ? 180 : 20,
            flagship ? 95 : 8
          );

          // Real generated TOP KARO Quick Revision PDF
          insertMaterial.run(
            chapterId,
            'quick_revision_pdf',
            `${chTitle} — Quick Revision Sheet PDF`,
            `Last-minute 1-mark, 2-mark, and formula revision sheet for ${chTitle}.`,
            'TOP KARO Editorial (Unofficial Study Material)',
            0,
            'unofficial_curated',
            '',
            '',
            1,
            flagship ? 160 : 18,
            flagship ? 84 : 6
          );

          if (flagship) {
            // Add full suite of PDF resources for flagship chapters
            const extraTypes = [
              ['ncert_solutions_pdf', `${chTitle} — Step-by-Step NCERT Solutions PDF`, 'Exercise-wise solved questions with detailed steps and final answers.'],
              ['important_questions_pdf', `${chTitle} — Important Board & Exam Questions PDF`, 'High-weightage 1M, 2M, 3M, and 5M practice questions.'],
              ['question_bank_pdf', `${chTitle} — Chapter Question Bank & Answer Key PDF`, 'Complete objective + subjective practice bank with verified answers.'],
              ['pyq_pdf', `${chTitle} — Previous Year Pattern Practice Questions PDF`, 'Exam-style practice problems modeled on CBSE past trends.'],
              ['mcq_pdf', `${chTitle} — Chapter MCQ Practice Sheet PDF`, 'Printable objective MCQs with answer key and explanations.'],
            ];
            for (const [mType, mTitle, mDesc] of extraTypes) {
              insertMaterial.run(
                chapterId,
                mType,
                mTitle,
                mDesc,
                'TOP KARO Editorial (Unofficial Study Material)',
                0,
                'unofficial_curated',
                '',
                '',
                1,
                110,
                62
              );
            }

            // Solutions
            flagship.solutions.forEach((sol, sIdx) => {
              insertSolution.run(
                chapterId,
                sol.exercise_name,
                sol.question_number,
                sol.difficulty,
                sol.question_text,
                JSON.stringify(sol.steps),
                sol.final_answer,
                sIdx + 1
              );
            });

            // Quick Revision items
            flagship.revision.forEach((rev, rIdx) => {
              insertRevision.run(chapterId, rev.category, rev.prompt, rev.answer, rev.extra_note || '', rIdx + 1);
            });

            // Quiz & Questions
            const qRes = insertQuiz.run(
              chapterId,
              flagship.quizTitle,
              `Interactive chapter quiz for ${cls.name} ${subj.name} — ${chTitle}.`,
              'medium',
              Math.max(10, flagship.quizQuestions.length)
            );
            const quizId = Number(qRes.lastInsertRowid);
            for (const q of flagship.quizQuestions) {
              insertQuestion.run(
                quizId,
                q.type,
                q.difficulty,
                q.question,
                JSON.stringify(q.options || []),
                JSON.stringify(q.answer),
                q.explanation || '',
                q.type === 'numerical' || q.difficulty === 'hard' ? 2 : 1
              );
            }
          } else {
            // Starter revision items for non-flagship chapters so Quick Revision works everywhere
            insertRevision.run(
              chapterId,
              'very_short',
              `What is the main learning focus of ${chTitle}?`,
              `Mastering core principles and textbook applications in ${cls.name} ${subj.name} Chapter ${chNum}.`,
              'Starter Revision Note',
              1
            );
            insertRevision.run(
              chapterId,
              'revision_key_point',
              `Study Checklist for ${chTitle}`,
              `1. Read ${subj.textbook} Chapter ${chNum} thoroughly. 2. Practice in-text examples. 3. Download the TOP KARO Notes PDF.`,
              '',
              2
            );
          }
        });
      }
    }

    // 6. Sample Papers
    const insertPaper = db.prepare(
      `INSERT INTO sample_papers (class_id, subject_id, academic_year, paper_type, title, description, questions_json, source_attribution, is_official, external_url, is_generated_pdf, download_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const sp of SAMPLE_PAPERS_DATA) {
      const subj = subjectLookup.get(`${sp.classNumber}:${sp.subjectSlug}`);
      if (!subj) continue;
      insertPaper.run(
        subj.classId,
        subj.subjectId,
        sp.academic_year,
        sp.paper_type,
        sp.title,
        sp.description,
        JSON.stringify(sp.questions || []),
        sp.source_attribution,
        sp.is_official ? 1 : 0,
        sp.external_url || '',
        sp.is_generated_pdf ? 1 : 0,
        sp.is_official ? 42 : 128
      );
    }

    db.exec('COMMIT');
    console.log('TOP KARO database seeded successfully.');
  } catch (err) {
    db.exec('ROLLBACK');
    console.error('Seed error:', err);
    throw err;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  ensureSeeded(process.argv.includes('--force'));
}
