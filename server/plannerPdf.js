import PDFDocument from 'pdfkit';
import { safeJsonParse } from './db.js';

function cleanPdf(str) {
  return String(str ?? '')
    .replace(/→|⇒/g, '->')
    .replace(/–|—/g, '-')
    .replace(/•/g, '*')
    .replace(/’|‘/g, "'")
    .replace(/“|”/g, '"')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '');
}

function drawPlannerHeader(doc, title, subtitle) {
  doc.save();
  doc.rect(0, 0, doc.page.width, 80).fill('#0B1F3A');
  doc.rect(0, 76, doc.page.width, 4).fill('#1D6BFF');
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(17).text('TOP KARO - PERSONAL AI STUDY PLANNER', 42, 18);
  doc.fillColor('#93C5FD').font('Helvetica').fontSize(9).text('Your Goals. Your Schedule. Your Personal Study Strategy.', 42, 40);
  doc.restore();

  doc.y = 98;
  doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(15).text(cleanPdf(title), 42);
  doc.fillColor('#1D6BFF').font('Helvetica-Bold').fontSize(10).text(cleanPdf(subtitle), 42);
  doc.moveDown(0.7);
}

export function streamStudyPlanPdf(profile, plan, res, type = 'full') {
  const analysis = safeJsonParse(plan.analysis_json, {});
  const roadmap = safeJsonParse(plan.roadmap_json, {});
  const daily = safeJsonParse(plan.daily_timetable_json, []);
  const weekly = safeJsonParse(plan.weekly_timetable_json, []);
  const monthly = safeJsonParse(plan.monthly_timetable_json, []);
  const strategies = safeJsonParse(plan.subject_strategies_json, []);

  const fileName = `topkaro-study-plan-class-${profile.class_number}-v${plan.version}${type === 'weekly' ? '-weekly' : ''}.pdf`;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 45, bottom: 48, left: 42, right: 42 },
    bufferPages: true,
    info: { Title: cleanPdf(plan.title), Author: 'TOP KARO Personal AI Study Planner' },
  });

  doc.pipe(res);

  drawPlannerHeader(
    doc,
    type === 'weekly' ? `Weekly Study Schedule (Mon - Sun) - ${plan.title}` : `${plan.title} (Version ${plan.version})`,
    `${profile.board} Class ${profile.class_number} | Exam: ${profile.exam_type} (${profile.target_exam_date}) | Days Left: ${analysis.daysToExam || '-'}`
  );

  // Reality & Availability Box
  doc.save();
  const y0 = doc.y;
  doc.roundedRect(42, y0, doc.page.width - 84, 52, 4).fill('#EFF6FF');
  doc
    .fillColor('#1E3A8A')
    .font('Helvetica-Bold')
    .fontSize(9)
    .text(
      `Availability: ${analysis.weekdayFreeMinutes} min/weekday | ${analysis.weekendFreeMinutes} min/weekend | Sleep: ${analysis.sleepHours} hrs | Syllabus Ready: ${analysis.completionPct}%`,
      52,
      y0 + 10
    );
  doc
    .fillColor('#1E40AF')
    .font('Helvetica')
    .fontSize(8.5)
    .text(cleanPdf(analysis.feasibilityMessage || ''), 52, y0 + 24, { width: doc.page.width - 104 });
  doc.restore();
  doc.y = y0 + 64;

  if (type !== 'weekly') {
    // Daily Timetable
    doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(12.5).text('1. Personalized Daily Timetable', 42);
    doc.moveDown(0.35);
    daily.forEach((slot) => {
      if (doc.y > doc.page.height - 80) doc.addPage();
      const isStudy = ['study', 'revision', 'practice', 'test'].includes(slot.task_type);
      doc
        .fillColor(isStudy ? '#0055FF' : '#475569')
        .font('Helvetica-Bold')
        .fontSize(9)
        .text(`${cleanPdf(slot.display_time)} (${slot.duration_minutes}m): `, 42, doc.y, { continued: true })
        .fillColor('#0F172A')
        .text(cleanPdf(slot.title));
      if (slot.outcome) {
        doc
          .fillColor('#475569')
          .font('Helvetica')
          .fontSize(8.5)
          .text(`   Outcome: ${cleanPdf(slot.outcome)}`, 42);
      }
      doc.moveDown(0.2);
    });
    doc.moveDown(0.5);
  }

  // Weekly Timetable
  if (doc.y > doc.page.height - 140) doc.addPage();
  doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(12.5).text(type === 'weekly' ? 'Monday to Sunday Weekly Timetable' : '2. Monday-to-Sunday Weekly Schedule', 42);
  doc.moveDown(0.35);
  weekly.forEach((day) => {
    if (doc.y > doc.page.height - 100) doc.addPage();
    doc
      .fillColor('#1D6BFF')
      .font('Helvetica-Bold')
      .fontSize(10)
      .text(`${day.day} (${day.availableMinutes} min study budget) - ${cleanPdf(day.restNote)}`, 42);
    day.blocks.forEach((b) => {
      doc
        .fillColor('#1E293B')
        .font('Helvetica')
        .fontSize(9)
        .text(`   * ${cleanPdf(b.focus)} [${cleanPdf(b.chapter)}]: ${cleanPdf(b.activity)}`, 42);
    });
    doc.moveDown(0.3);
  });

  if (type !== 'weekly') {
    // Monthly Milestones
    if (doc.y > doc.page.height - 140) doc.addPage();
    doc.moveDown(0.3);
    doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(12.5).text('3. Monthly Targets & Roadmap', 42);
    doc.moveDown(0.3);
    monthly.forEach((m) => {
      if (doc.y > doc.page.height - 95) doc.addPage();
      doc
        .fillColor('#0B1F3A')
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .text(`${cleanPdf(m.label)} (Target: ${m.targetCompletionPct}% completion)`, 42);
      doc
        .fillColor('#334155')
        .font('Helvetica')
        .fontSize(8.5)
        .text(`   Chapters: ${cleanPdf((m.chaptersToComplete || []).slice(0, 6).join('; '))}`, 42);
      doc.text(`   Revision: ${cleanPdf(m.revisionMilestone)} | Tests: ${cleanPdf(m.testSchedule)}`, 42);
      doc.moveDown(0.25);
    });

    // Subject Strategies
    if (doc.y > doc.page.height - 140) doc.addPage();
    doc.moveDown(0.3);
    doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(12.5).text('4. Subject-Wise Strategies', 42);
    doc.moveDown(0.3);
    strategies.forEach((st) => {
      if (doc.y > doc.page.height - 110) doc.addPage();
      doc
        .fillColor('#1D6BFF')
        .font('Helvetica-Bold')
        .fontSize(10)
        .text(`${cleanPdf(st.subject)} - ${cleanPdf(st.priorityTag)} (${st.completionPct}% ready)`, 42);
      st.pillars.forEach((p) => {
        doc.fillColor('#334155').font('Helvetica').fontSize(8.5).text(`   - ${cleanPdf(p)}`, 42);
      });
      doc.moveDown(0.25);
    });

    // 13-point Strategy Summary
    if (doc.y > doc.page.height - 140) doc.addPage();
    doc.moveDown(0.3);
    doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(12.5).text('5. Complete Preparation Strategy', 42);
    doc.moveDown(0.3);
    const roadmapItems = [
      ['Overall Strategy', roadmap.overallStrategy],
      ['Syllabus Completion', roadmap.syllabusCompletionStrategy],
      ['Revision Strategy', roadmap.revisionStrategy],
      ['Sample Paper & Mock Strategy', `${roadmap.samplePaperStrategy} ${roadmap.mockTestStrategy}`],
      ['Weak Chapter Strategy', roadmap.weakChapterStrategy],
      ['Final Exam Countdown Strategy', roadmap.finalExamStrategy],
    ];
    roadmapItems.forEach(([lbl, val]) => {
      if (doc.y > doc.page.height - 90) doc.addPage();
      doc.fillColor('#0B1F3A').font('Helvetica-Bold').fontSize(9).text(`${lbl}: `, 42, doc.y, { continued: true });
      doc.fillColor('#334155').font('Helvetica').text(cleanPdf(val || ''));
      doc.moveDown(0.25);
    });
  }

  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    doc
      .fillColor('#64748B')
      .font('Helvetica')
      .fontSize(8)
      .text(`TOP KARO Personal AI Study Planner | Page ${i + 1} of ${range.count}`, 42, doc.page.height - 30);
  }
  doc.end();
}
