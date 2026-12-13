import PDFDocument from 'pdfkit';
import { db, safeJsonParse } from './db.js';

function sanitizePdfText(input) {
  if (input === null || input === undefined) return '';
  return String(input)
    .replace(/→|⟶|⇒/g, '->')
    .replace(/←/g, '<-')
    .replace(/↔|⇌/g, '<->')
    .replace(/≥/g, '>=')
    .replace(/≤/g, '<=')
    .replace(/≠/g, '!=')
    .replace(/≈/g, '~=')
    .replace(/×/g, 'x')
    .replace(/÷/g, '/')
    .replace(/±/g, '+/-')
    .replace(/°/g, ' deg ')
    .replace(/Ω/g, 'Ohm')
    .replace(/µ|μ/g, 'u')
    .replace(/π/g, 'pi')
    .replace(/θ/g, 'theta')
    .replace(/α/g, 'alpha')
    .replace(/β/g, 'beta')
    .replace(/Δ/g, 'Delta')
    .replace(/√/g, 'sqrt')
    .replace(/∞/g, 'infinity')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/¹/g, '^1')
    .replace(/⁰/g, '^0')
    .replace(/₀/g, '0')
    .replace(/₁/g, '1')
    .replace(/₂/g, '2')
    .replace(/₃/g, '3')
    .replace(/₄/g, '4')
    .replace(/₅/g, '5')
    .replace(/₆/g, '6')
    .replace(/₇/g, '7')
    .replace(/₈/g, '8')
    .replace(/₉/g, '9')
    .replace(/–|—/g, '-')
    .replace(/’|‘/g, "'")
    .replace(/“|”/g, '"')
    .replace(/•/g, '*')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '');
}

function drawHeader(doc, title, subtitle, metaLine) {
  doc.save();
  doc.rect(0, 0, doc.page.width, 82).fill('#0B1F3A');
  doc.rect(0, 78, doc.page.width, 4).fill('#1D6BFF');

  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(18).text('TOP KARO', 42, 20);
  doc.fillColor('#93C5FD').font('Helvetica').fontSize(9).text('Study Smart. Score More.  |  CBSE Classes 1-12', 42, 43);

  doc
    .fillColor('#E2E8F0')
    .font('Helvetica')
    .fontSize(8.5)
    .text(sanitizePdfText(metaLine), doc.page.width - 270, 24, { width: 228, align: 'right' });

  doc.restore();
  doc.y = 100;

  doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(16).text(sanitizePdfText(title), 42, doc.y, {
    width: doc.page.width - 84,
  });
  doc.moveDown(0.25);
  doc.fillColor('#1D6BFF').font('Helvetica-Bold').fontSize(10.5).text(sanitizePdfText(subtitle), {
    width: doc.page.width - 84,
  });
  doc.moveDown(0.6);

  doc
    .moveTo(42, doc.y)
    .lineTo(doc.page.width - 42, doc.y)
    .strokeColor('#CBD5E1')
    .lineWidth(1)
    .stroke();
  doc.moveDown(0.8);
}

function addSectionHeading(doc, heading) {
  if (doc.y > doc.page.height - 110) {
    doc.addPage();
  }
  doc.moveDown(0.4);
  doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(12.5).text(sanitizePdfText(heading), 42);
  doc.moveDown(0.35);
}

function addFooterAllPages(doc, attribution) {
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    const bottomY = doc.page.height - 34;
    doc
      .moveTo(42, bottomY - 8)
      .lineTo(doc.page.width - 42, bottomY - 8)
      .strokeColor('#E2E8F0')
      .lineWidth(0.75)
      .stroke();
    doc
      .fillColor('#64748B')
      .font('Helvetica')
      .fontSize(8)
      .text(sanitizePdfText(attribution), 42, bottomY, { width: doc.page.width - 150 });
    doc
      .fillColor('#0B1F3A')
      .font('Helvetica-Bold')
      .fontSize(8)
      .text(`Page ${i + 1} of ${range.count}`, doc.page.width - 110, bottomY, {
        width: 68,
        align: 'right',
      });
  }
}

export function streamMaterialPdf(material, res, download = false) {
  const chapter = db
    .prepare(
      `SELECT c.*, s.name AS subject_name, cl.name AS class_name, cl.number AS class_number
       FROM chapters c
       JOIN subjects s ON c.subject_id = s.id
       JOIN classes cl ON s.class_id = cl.id
       WHERE c.id = ?`
    )
    .get(material.chapter_id);

  if (!chapter) {
    return res.status(404).json({ error: 'Chapter not found for PDF generation' });
  }

  const solutions = db
    .prepare('SELECT * FROM ncert_solutions WHERE chapter_id = ? ORDER BY sort_order, id')
    .all(chapter.id);
  const revisionItems = db
    .prepare('SELECT * FROM revision_items WHERE chapter_id = ? ORDER BY sort_order, id')
    .all(chapter.id);
  const quizQuestions = db
    .prepare(
      `SELECT qq.* FROM quiz_questions qq
       JOIN quizzes q ON qq.quiz_id = q.id
       WHERE q.chapter_id = ?
       ORDER BY qq.id LIMIT 25`
    )
    .all(chapter.id);

  const definitions = safeJsonParse(chapter.key_definitions_json, []);
  const formulas = safeJsonParse(chapter.formulas_diagrams_json, []);
  const exercises = safeJsonParse(chapter.practice_exercises_json, []);

  const safeFileName = `${chapter.class_name}-${chapter.subject_name}-Ch${chapter.chapter_number}-${material.material_type}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `${download ? 'attachment' : 'inline'}; filename="${safeFileName}.pdf"`
  );

  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 45, bottom: 52, left: 42, right: 42 },
    bufferPages: true,
    info: {
      Title: sanitizePdfText(material.title),
      Author: 'TOP KARO Educational Platform',
      Subject: sanitizePdfText(`${chapter.class_name} ${chapter.subject_name} - ${chapter.title}`),
    },
  });

  doc.pipe(res);

  drawHeader(
    doc,
    material.title,
    `${chapter.class_name}  |  ${chapter.subject_name}  |  Chapter ${chapter.chapter_number}: ${chapter.title}`,
    `Updated: ${material.updated_at}  |  Session 2026-27`
  );

  // Source disclaimer box
  doc.save();
  const boxY = doc.y;
  doc.roundedRect(42, boxY, doc.page.width - 84, 38, 4).fill('#EFF6FF');
  doc
    .fillColor('#1E3A8A')
    .font('Helvetica-Bold')
    .fontSize(8.5)
    .text('SOURCE & VERIFICATION NOTICE:', 52, boxY + 8);
  doc
    .fillColor('#1E40AF')
    .font('Helvetica')
    .fontSize(8.5)
    .text(sanitizePdfText(material.source_attribution), 52, boxY + 21, {
      width: doc.page.width - 104,
    });
  doc.restore();
  doc.y = boxY + 50;

  const type = material.material_type;

  if (type === 'chapter_notes_pdf' || type === 'quick_revision_pdf') {
    addSectionHeading(doc, '1. Chapter Overview & Summary');
    doc
      .fillColor('#1E293B')
      .font('Helvetica')
      .fontSize(10)
      .text(sanitizePdfText(chapter.summary || material.description), { lineGap: 3 });

    if (definitions.length > 0) {
      addSectionHeading(doc, '2. Important Definitions & Terms');
      definitions.forEach((def, idx) => {
        if (doc.y > doc.page.height - 90) doc.addPage();
        doc
          .fillColor('#0B1F3A')
          .font('Helvetica-Bold')
          .fontSize(10)
          .text(`${idx + 1}. ${sanitizePdfText(def.term)}: `, { continued: true })
          .fillColor('#334155')
          .font('Helvetica')
          .text(sanitizePdfText(def.definition));
        doc.moveDown(0.3);
      });
    }

    if (formulas.length > 0) {
      addSectionHeading(doc, '3. Key Formulas & Concept Highlights');
      formulas.forEach((f) => {
        if (doc.y > doc.page.height - 90) doc.addPage();
        doc
          .fillColor('#0055FF')
          .font('Helvetica-Bold')
          .fontSize(10)
          .text(`* ${sanitizePdfText(f.name)}: ${sanitizePdfText(f.formula)}`);
        if (f.note) {
          doc
            .fillColor('#475569')
            .font('Helvetica')
            .fontSize(9.5)
            .text(`  Note: ${sanitizePdfText(f.note)}`);
        }
        doc.moveDown(0.25);
      });
    }

    if (revisionItems.length > 0) {
      addSectionHeading(doc, '4. Quick Revision Q&A & Last-Minute Points');
      revisionItems.forEach((item, i) => {
        if (doc.y > doc.page.height - 95) doc.addPage();
        doc
          .fillColor('#0B1F3A')
          .font('Helvetica-Bold')
          .fontSize(9.5)
          .text(`Q${i + 1} [${item.category.replace(/_/g, ' ').toUpperCase()}]: ${sanitizePdfText(item.prompt)}`);
        doc
          .fillColor('#334155')
          .font('Helvetica')
          .fontSize(9.5)
          .text(`Ans: ${sanitizePdfText(item.answer)}`, { indent: 12 });
        doc.moveDown(0.3);
      });
    }
  } else if (type === 'ncert_solutions_pdf') {
    addSectionHeading(doc, 'Step-by-Step Chapter Exercise Solutions');
    if (solutions.length === 0) {
      doc
        .fillColor('#334155')
        .font('Helvetica')
        .fontSize(10)
        .text(sanitizePdfText(chapter.summary || material.description));
    } else {
      solutions.forEach((sol, idx) => {
        if (doc.y > doc.page.height - 120) doc.addPage();
        doc
          .fillColor('#1D6BFF')
          .font('Helvetica-Bold')
          .fontSize(9)
          .text(`${sanitizePdfText(sol.exercise_name)} | ${sanitizePdfText(sol.question_number)} | Difficulty: ${sol.difficulty.toUpperCase()}`);
        doc
          .fillColor('#0B1F3A')
          .font('Helvetica-Bold')
          .fontSize(10)
          .text(`Q${idx + 1}. ${sanitizePdfText(sol.question_text)}`);
        doc.moveDown(0.2);
        const steps = safeJsonParse(sol.answer_steps_json, []);
        steps.forEach((step, sIdx) => {
          doc
            .fillColor('#334155')
            .font('Helvetica')
            .fontSize(9.5)
            .text(`Step ${sIdx + 1}: ${sanitizePdfText(step)}`, { indent: 12 });
        });
        if (sol.final_answer) {
          doc
            .fillColor('#047857')
            .font('Helvetica-Bold')
            .fontSize(9.5)
            .text(`Final Answer: ${sanitizePdfText(sol.final_answer)}`, { indent: 12 });
        }
        doc.moveDown(0.5);
      });
    }
  } else {
    // Important questions, Question bank, PYQ, MCQ sheet
    addSectionHeading(doc, 'Chapter Question Bank & Practice Sheet');
    doc
      .fillColor('#334155')
      .font('Helvetica')
      .fontSize(10)
      .text(sanitizePdfText(material.description || chapter.summary));
    doc.moveDown(0.4);

    if (revisionItems.length > 0) {
      addSectionHeading(doc, 'Short & Very Short Answer Questions');
      revisionItems.slice(0, 14).forEach((item, idx) => {
        if (doc.y > doc.page.height - 95) doc.addPage();
        doc
          .fillColor('#0B1F3A')
          .font('Helvetica-Bold')
          .fontSize(9.5)
          .text(`${idx + 1}. ${sanitizePdfText(item.prompt)}`);
        doc
          .fillColor('#334155')
          .font('Helvetica')
          .fontSize(9)
          .text(`Answer: ${sanitizePdfText(item.answer)}`, { indent: 12 });
        doc.moveDown(0.25);
      });
    }

    if (quizQuestions.length > 0) {
      addSectionHeading(doc, 'Objective / MCQ / Numerical Practice Questions');
      quizQuestions.forEach((qq, idx) => {
        if (doc.y > doc.page.height - 105) doc.addPage();
        doc
          .fillColor('#0B1F3A')
          .font('Helvetica-Bold')
          .fontSize(9.5)
          .text(`Q${idx + 1} [${qq.difficulty.toUpperCase()} - ${qq.marks}M]: ${sanitizePdfText(qq.question_text)}`);
        const opts = safeJsonParse(qq.options_json, []);
        if (Array.isArray(opts) && opts.length > 0 && qq.question_type === 'mcq') {
          opts.forEach((opt, oIdx) => {
            doc
              .fillColor('#475569')
              .font('Helvetica')
              .fontSize(9)
              .text(`(${String.fromCharCode(65 + oIdx)}) ${sanitizePdfText(opt)}`, { indent: 14 });
          });
        }
        doc.moveDown(0.25);
      });

      addSectionHeading(doc, 'Verified Answer Key & Explanations');
      quizQuestions.forEach((qq, idx) => {
        if (doc.y > doc.page.height - 80) doc.addPage();
        const ans = safeJsonParse(qq.correct_answer_json, '');
        const ansStr = typeof ans === 'object' ? JSON.stringify(ans) : String(ans);
        doc
          .fillColor('#047857')
          .font('Helvetica-Bold')
          .fontSize(9)
          .text(`Q${idx + 1}: ${sanitizePdfText(ansStr)}`, { continued: Boolean(qq.explanation) });
        if (qq.explanation) {
          doc
            .fillColor('#475569')
            .font('Helvetica')
            .text(`  - ${sanitizePdfText(qq.explanation)}`);
        }
      });
    }

    if (exercises.length > 0) {
      addSectionHeading(doc, 'Additional Practice Exercises');
      exercises.forEach((ex, idx) => {
        if (doc.y > doc.page.height - 80) doc.addPage();
        doc
          .fillColor('#1E293B')
          .font('Helvetica')
          .fontSize(9.5)
          .text(`${idx + 1}. ${sanitizePdfText(ex)}`);
        doc.moveDown(0.2);
      });
    }
  }

  addFooterAllPages(doc, `TOP KARO | ${material.source_attribution}`);
  doc.end();
}

export function streamSamplePaperPdf(paper, res, download = false) {
  const meta = db
    .prepare(
      `SELECT cl.name AS class_name, s.name AS subject_name
       FROM classes cl JOIN subjects s ON s.class_id = cl.id
       WHERE cl.id = ? AND s.id = ?`
    )
    .get(paper.class_id, paper.subject_id);

  const safeFileName = `${meta?.class_name || 'cbse'}-${meta?.subject_name || 'paper'}-${paper.academic_year}-${paper.paper_type}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `${download ? 'attachment' : 'inline'}; filename="${safeFileName}.pdf"`
  );

  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 45, bottom: 52, left: 42, right: 42 },
    bufferPages: true,
    info: {
      Title: sanitizePdfText(paper.title),
      Author: 'TOP KARO Examination Prep',
    },
  });

  doc.pipe(res);

  drawHeader(
    doc,
    paper.title,
    `${meta?.class_name || ''}  |  ${meta?.subject_name || ''}  |  Academic Year: ${paper.academic_year}`,
    `Type: ${paper.paper_type.replace(/_/g, ' ').toUpperCase()}`
  );

  doc.save();
  const boxY = doc.y;
  doc.roundedRect(42, boxY, doc.page.width - 84, 36, 4).fill('#EFF6FF');
  doc
    .fillColor('#1E3A8A')
    .font('Helvetica-Bold')
    .fontSize(8.5)
    .text(`ATTRIBUTION: ${sanitizePdfText(paper.source_attribution)}`, 52, boxY + 12, {
      width: doc.page.width - 104,
    });
  doc.restore();
  doc.y = boxY + 48;

  if (paper.description) {
    doc.fillColor('#334155').font('Helvetica').fontSize(10).text(sanitizePdfText(paper.description));
    doc.moveDown(0.5);
  }

  const sections = safeJsonParse(paper.questions_json, []);
  if (sections.length === 0) {
    doc
      .fillColor('#0B1F3A')
      .font('Helvetica-Bold')
      .fontSize(11)
      .text('Practice Examination Blueprint');
    doc.moveDown(0.3);
    doc
      .fillColor('#334155')
      .font('Helvetica')
      .fontSize(10)
      .text(
        'This paper record references official CBSE guidelines. Check the CBSE Academic Portal (cbseacademic.nic.in) for official board marking schemes, or use TOP KARO chapter quizzes and practice papers for interactive self-assessment.'
      );
  } else {
    sections.forEach((sec) => {
      addSectionHeading(doc, sec.section || 'Section');
      (sec.questions || []).forEach((q, idx) => {
        if (doc.y > doc.page.height - 95) doc.addPage();
        doc
          .fillColor('#0B1F3A')
          .font('Helvetica-Bold')
          .fontSize(9.5)
          .text(`Q${q.no || idx + 1} [${q.marks || 1} Marks]: ${sanitizePdfText(q.question)}`);
        if (q.hint_or_answer) {
          doc
            .fillColor('#047857')
            .font('Helvetica')
            .fontSize(9)
            .text(`Key / Marking Point: ${sanitizePdfText(q.hint_or_answer)}`, { indent: 12 });
        }
        doc.moveDown(0.35);
      });
    });
  }

  addFooterAllPages(doc, `TOP KARO Exam Prep | ${paper.source_attribution}`);
  doc.end();
}
