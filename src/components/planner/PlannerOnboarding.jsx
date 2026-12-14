import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Plus,
  SkipForward,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CHAPTER_STATUS_OPTIONS, DIFFICULTY_OPTIONS, getOrCreatePlannerGuestKey, plannerFetch, RESOURCE_OPTIONS } from '../../lib/plannerApi';
import { useApp } from '../../context/AppContext';

function defaultTargetDate() {
  const d = new Date();
  d.setDate(d.getDate() + 45);
  return d.toISOString().slice(0, 10);
}

export default function PlannerOnboarding({ existingProfile = null, existingChapters = [], onPlanGenerated, onCancel }) {
  const { user, notify } = useApp();
  const [step, setStep] = useState(1); // 1..6
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    class_number: existingProfile?.class_number || user?.preferred_class || 10,
    board: existingProfile?.board || 'CBSE',
    academic_session: existingProfile?.academic_session || '2026-27',
    medium: existingProfile?.medium || 'English',
    exam_type: existingProfile?.exam_type || 'Board Examination',
    target_exam_date: existingProfile?.target_exam_date || defaultTargetDate(),
    upcoming_tests: existingProfile?.upcoming_tests || [],
    selected_subjects: existingProfile?.selected_subjects || [],
    subject_combinations_note: existingProfile?.subject_combinations_note || '',
    strong_subjects: existingProfile?.strong_subjects || [],
    weak_subjects: existingProfile?.weak_subjects || [],
    previous_performance_note: existingProfile?.previous_performance_note || '',
    revision_level: existingProfile?.revision_level || 'partial',
    wake_time: existingProfile?.wake_time || '06:00',
    sleep_time: existingProfile?.sleep_time || '22:30',
    has_school: existingProfile ? existingProfile.school_end > existingProfile.school_start : true,
    school_start: existingProfile?.school_start || '08:00',
    school_end: existingProfile?.school_end || '14:00',
    travel_minutes: existingProfile?.travel_minutes ?? 30,
    coaching_slots: existingProfile?.coaching_slots || [],
    homework_minutes: existingProfile?.homework_minutes ?? 45,
    meal_break_minutes: existingProfile?.meal_break_minutes ?? 50,
    weekend_extra_hours: existingProfile?.weekend_extra_hours ?? 2.5,
    other_commitments: existingProfile?.other_commitments || [],
    preferred_time: existingProfile?.preferred_time || 'evening',
    session_length_minutes: existingProfile?.session_length_minutes || 45,
    learning_style: existingProfile?.learning_style || 'practice',
    needs_more_revision: existingProfile ? Boolean(existingProfile.needs_more_revision) : true,
    struggles_concentration: existingProfile ? Boolean(existingProfile.struggles_concentration) : false,
    needs_basics_help: existingProfile ? Boolean(existingProfile.needs_basics_help) : false,
    subject_rotation: existingProfile?.subject_rotation || 'rotate',
    target_granularity: existingProfile?.target_granularity || 'daily',
    custom_requirements: existingProfile?.custom_requirements || '',
    math_level: existingProfile?.math_level || 'standard',
    hindi_course: existingProfile?.hindi_course || 'A',
    explanation_level: existingProfile?.explanation_level || 'standard',
    teaching_order: existingProfile?.teaching_order || 'step_by_step',
    example_preference: existingProfile?.example_preference || 'theory_first',
    target_score: existingProfile?.target_score || 95,
    reminder_frequency: existingProfile?.reminder_frequency || 'daily',
    resources: existingProfile?.resources || ['NCERT textbooks', 'School notebooks', 'Notes'],
    followup_answers: existingProfile?.followup_answers || {},
  });

  const [curriculumSubjects, setCurriculumSubjects] = useState([]);
  const [chapterStatuses, setChapterStatuses] = useState(existingChapters || []);
  const [followups, setFollowups] = useState({ availabilitySummary: null, questions: [] });

  // Mini inputs for coaching & tests
  const [newTest, setNewTest] = useState({ title: '', subject: '', date: '' });
  const [newCoaching, setNewCoaching] = useState({ label: 'Coaching Class', start: '16:30', end: '18:00' });
  const [newCommitment, setNewCommitment] = useState({ label: 'Dinner / Family / Sports', start: '19:30', end: '20:15' });

  // Load class subjects & real chapters from TOP KARO curriculum
  useEffect(() => {
    plannerFetch(`/api/planner/curriculum/${form.class_number}`)
      .then((res) => {
        const subs = res.subjects || [];
        setCurriculumSubjects(subs);
        // Auto-select core non-elective subjects if none selected for this class yet
        if (!existingProfile || form.selected_subjects.length === 0) {
          const core = subs.filter((s) => !s.is_elective).slice(0, 5).map((s) => s.name);
          setForm((prev) => ({ ...prev, selected_subjects: core }));
        }
      })
      .catch(() => {});
  }, [form.class_number]);

  // Synchronize chapterStatuses when selected_subjects changes
  useEffect(() => {
    if (curriculumSubjects.length === 0) return;
    setChapterStatuses((prev) => {
      const prevMap = new Map(prev.map((c) => [`${c.subject_name}::${c.chapter_title}`, c]));
      const next = [];
      for (const sName of form.selected_subjects) {
        const subjObj = curriculumSubjects.find((s) => s.name === sName);
        const chs = subjObj?.chapters || [];
        chs.forEach((ch) => {
          const key = `${sName}::${ch.title}`;
          const existing = prevMap.get(key);
          next.push(
            existing || {
              chapter_id: ch.id,
              subject_name: sName,
              chapter_number: ch.chapter_number,
              chapter_title: ch.title,
              status: 'not_started',
              difficulty: 'moderate',
            }
          );
        });
      }
      return next;
    });
  }, [form.selected_subjects, curriculumSubjects]);

  // Fetch conditional follow-up questions whenever entering Step 4 or changing schedule/status
  useEffect(() => {
    if (step !== 4 && step !== 3 && step !== 6) return;
    const payload = {
      profile: {
        ...form,
        school_start: form.has_school ? form.school_start : '00:00',
        school_end: form.has_school ? form.school_end : '00:00',
      },
      chapterStatuses,
    };
    plannerFetch('/api/planner/onboarding/followups', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
      .then(setFollowups)
      .catch(() => {});
  }, [step, form.wake_time, form.sleep_time, form.school_start, form.school_end, form.has_school, form.travel_minutes, form.homework_minutes, form.coaching_slots, form.weak_subjects, form.strong_subjects, form.target_exam_date]);

  function toggleArrayItem(field, val) {
    setForm((prev) => {
      const arr = prev[field] || [];
      return {
        ...prev,
        [field]: arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val],
      };
    });
  }

  function bulkSetSubjectStatus(subjectName, statusVal) {
    setChapterStatuses((prev) =>
      prev.map((ch) => (ch.subject_name === subjectName ? { ...ch, status: statusVal } : ch))
    );
  }

  async function handleGeneratePlan() {
    if (form.selected_subjects.length === 0) {
      return notify('Please select at least one subject.', 'error');
    }
    setSubmitting(true);
    try {
      const res = await plannerFetch('/api/planner/generate', {
        method: 'POST',
        body: JSON.stringify({
          guestKey: getOrCreatePlannerGuestKey(),
          profileInput: {
            ...form,
            school_start: form.has_school ? form.school_start : '00:00',
            school_end: form.has_school ? form.school_end : '00:00',
          },
          chapterStatuses,
        }),
      });
      notify('Your personalized study strategy and timetable are ready!', 'success');
      onPlanGenerated(res);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  const coachPrompts = {
    1: "Hi! Before I build a single minute of your timetable, tell me your class, board, exam dates, and exact subjects so everything matches your curriculum.",
    2: "Instead of guessing one overall percentage, mark your real status for each chapter and tell me which subjects feel strong vs challenging.",
    3: "Let's map your real day from wake-up to sleep — including school, travel, coaching, meals, and homework — so I never double-book your time.",
    4: "Based on what you shared, I have a few tailored follow-up questions and learning-style preferences. Skip anything non-essential!",
    5: "Check the study materials you already own. I'll build your plan around your existing books and free TOP KARO resources first.",
    6: "Please review your complete requirement summary below. Edit anything if needed, then generate your personalized roadmap!",
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Conversational AI Strategist Header */}
      <div className="gradient-hero rounded-3xl p-6 sm:p-8 text-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-bold uppercase tracking-wider text-sky-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" /> TOP KARO · Personal AI Study Planner
          </div>
          <span className="text-xs font-bold text-sky-200">Step {step} of 6</span>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-electric-600 flex items-center justify-center shrink-0 shadow-glow">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div className="bg-white/10 border border-white/15 rounded-2xl rounded-tl-sm px-4 py-3 text-sm sm:text-base text-slate-100 leading-relaxed">
            {coachPrompts[step]}
          </div>
        </div>

        {/* Stepper Pills */}
        <div className="grid grid-cols-6 gap-2 pt-2">
          {['1. Academic', '2. Syllabus', '3. Routine', '4. Follow-ups', '5. Resources', '6. Verify'].map((lbl, idx) => {
            const sNum = idx + 1;
            const active = sNum === step;
            const passed = sNum < step;
            return (
              <button
                key={lbl}
                type="button"
                onClick={() => setStep(sNum)}
                className={`py-2 px-1 rounded-xl text-[11px] font-bold text-center transition-colors truncate ${
                  active
                    ? 'bg-white text-navy-900'
                    : passed
                    ? 'bg-emerald-400/25 text-emerald-200'
                    : 'bg-white/10 text-slate-300'
                }`}
              >
                {lbl}
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 1: ACADEMIC INFORMATION */}
      {step === 1 && (
        <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
          <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">A. Academic Details &amp; Exam Dates</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Class</label>
              <select
                value={form.class_number}
                onChange={(e) => setForm({ ...form, class_number: Number(e.target.value), selected_subjects: [] })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>Class {n}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Education Board</label>
              <select
                value={form.board}
                onChange={(e) => setForm({ ...form, board: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold"
              >
                <option value="CBSE">CBSE (Full NCERT Curriculum)</option>
                <option value="CBSE + Foundation">CBSE + Olympiad / Foundation</option>
                <option value="Other / State (Custom Chapters)">Other Board (Custom Extensible)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Academic Session &amp; Medium</label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={form.academic_session}
                  onChange={(e) => setForm({ ...form, academic_session: e.target.value })}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-2 py-2.5 text-xs font-semibold"
                >
                  <option value="2026-27">2026-27</option>
                  <option value="2025-26">2025-26</option>
                </select>
                <select
                  value={form.medium}
                  onChange={(e) => setForm({ ...form, medium: e.target.value })}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-2 py-2.5 text-xs font-semibold"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Bilingual">Bilingual</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Primary Examination Type</label>
              <select
                value={form.exam_type}
                onChange={(e) => setForm({ ...form, exam_type: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold"
              >
                <option value="Board Examination">CBSE Board Examination</option>
                <option value="Pre-Board Examination">Pre-Board Examination</option>
                <option value="Annual School Exam">Annual School Examination</option>
                <option value="Half-Yearly / Mid-Term">Half-Yearly / Mid-Term</option>
                <option value="Unit / Periodic Test">Unit / Periodic Test</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Target Exam Start Date *</label>
              <input
                type="date"
                required
                value={form.target_exam_date}
                onChange={(e) => setForm({ ...form, target_exam_date: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Subject Stream / Combination Note</label>
              <input
                type="text"
                placeholder="e.g. Science PCM, Basic/Standard Maths"
                value={form.subject_combinations_note}
                onChange={(e) => setForm({ ...form, subject_combinations_note: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Class 9-10 Separate Subject Pathways (Basic vs Standard Math, Hindi A vs B) */}
          {(form.class_number === 9 || form.class_number === 10) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-sky-50/70 dark:bg-navy-800/70 border border-sky-200/70 dark:border-slate-700 p-4">
              {form.class_number === 10 && (
                <div>
                  <label htmlFor="onb-math-level" className="block text-xs font-bold text-navy-900 dark:text-sky-300 uppercase mb-1">
                    CBSE Class 10 Mathematics Level (Separated Pathway)
                  </label>
                  <select
                    id="onb-math-level"
                    value={form.math_level}
                    onChange={(e) => setForm({ ...form, math_level: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-2 text-xs font-bold"
                  >
                    <option value="standard">Mathematics Standard (Code 041 — For Class 11–12 Core Math)</option>
                    <option value="basic">Mathematics Basic (Code 241 — Direct NCERT Formula Focus)</option>
                  </select>
                </div>
              )}
              <div>
                <label htmlFor="onb-hindi-course" className="block text-xs font-bold text-navy-900 dark:text-sky-300 uppercase mb-1">
                  Hindi Course Option (Class {form.class_number})
                </label>
                <select
                  id="onb-hindi-course"
                  value={form.hindi_course}
                  onChange={(e) => setForm({ ...form, hindi_course: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-2 text-xs font-bold"
                >
                  <option value="A">Hindi Course A (Code 002 — Kshitij &amp; Kritika)</option>
                  <option value="B">Hindi Course B (Code 085 — Sparsh &amp; Sanchayan)</option>
                </select>
              </div>
            </div>
          )}

          {/* Subject Selection */}
          <div className="space-y-2.5">
            <label className="block text-xs font-bold text-slate-500 uppercase">
              Select Your Subjects for Class {form.class_number} ({form.selected_subjects.length} selected)
            </label>
            <div className="flex flex-wrap gap-2">
              {curriculumSubjects.map((subj) => {
                const active = form.selected_subjects.includes(subj.name);
                return (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => toggleArrayItem('selected_subjects', subj.name)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                      active
                        ? 'bg-electric-600 border-electric-600 text-white'
                        : 'bg-slate-50 dark:bg-navy-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {subj.name} ({subj.chapters?.length || 0} Ch)
                  </button>
                );
              })}
            </div>
          </div>

          {/* Upcoming School Tests / Pre-boards (Optional) */}
          <div className="rounded-2xl bg-slate-50 dark:bg-navy-800/60 p-4 space-y-3">
            <div className="text-xs font-bold uppercase text-slate-500 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-electric-600" /> Upcoming School Tests / Pre-Boards (Optional)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                placeholder="Test name (e.g. Unit Test 2)"
                value={newTest.title}
                onChange={(e) => setNewTest({ ...newTest, title: e.target.value })}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-2 text-xs"
              />
              <select
                value={newTest.subject}
                onChange={(e) => setNewTest({ ...newTest, subject: e.target.value })}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-2 text-xs font-semibold"
              >
                <option value="">Select Subject</option>
                {form.selected_subjects.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <input
                type="date"
                value={newTest.date}
                onChange={(e) => setNewTest({ ...newTest, date: e.target.value })}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newTest.title || !newTest.date) return;
                  setForm((p) => ({ ...p, upcoming_tests: [...p.upcoming_tests, newTest] }));
                  setNewTest({ title: '', subject: '', date: '' });
                }}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Test
              </button>
            </div>
            {form.upcoming_tests.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.upcoming_tests.map((t, i) => (
                  <span key={i} className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                    {t.title} ({t.subject || 'All'}) on {t.date}
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, upcoming_tests: p.upcoming_tests.filter((_, idx) => idx !== i) }))}
                      className="text-rose-500"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 2: CURRENT PREPARATION LEVEL (PER-CHAPTER) */}
      {step === 2 && (
        <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
          <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">
            B. Your Real Preparation Level (Chapter-by-Chapter)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase text-emerald-600">Strong Subjects (Optional)</label>
              <div className="flex flex-wrap gap-2">
                {form.selected_subjects.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleArrayItem('strong_subjects', s)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                      form.strong_subjects.includes(s)
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-slate-50 dark:bg-navy-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase text-rose-600">Weak / Priority Improvement Subjects</label>
              <div className="flex flex-wrap gap-2">
                {form.selected_subjects.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleArrayItem('weak_subjects', s)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                      form.weak_subjects.includes(s)
                        ? 'bg-rose-600 border-rose-600 text-white'
                        : 'bg-slate-50 dark:bg-navy-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Revision Completed So Far</label>
              <select
                value={form.revision_level}
                onChange={(e) => setForm({ ...form, revision_level: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-semibold"
              >
                <option value="none">Not started revision yet</option>
                <option value="partial">Revised some completed chapters</option>
                <option value="most">Revised most of the syllabus</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Previous Test / Exam Performance (Optional)</label>
              <input
                placeholder="e.g. Scored 68% in Half-Yearly, lost marks in Science numericals"
                value={form.previous_performance_note}
                onChange={(e) => setForm({ ...form, previous_performance_note: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Individual Chapter Status Matrix */}
          <div className="space-y-4">
            <div className="text-xs font-bold uppercase text-slate-500">
              Mark Individual Chapter Statuses &amp; Difficulty ({chapterStatuses.length} chapters)
            </div>
            {form.selected_subjects.map((subjName) => {
              const rows = chapterStatuses.filter((c) => c.subject_name === subjName);
              return (
                <div key={subjName} className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                  <div className="bg-slate-100 dark:bg-navy-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-extrabold text-sm text-navy-900 dark:text-white">{subjName} ({rows.length} Chapters)</span>
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <span className="text-slate-500">Quick mark all:</span>
                      <button type="button" onClick={() => bulkSetSubjectStatus(subjName, 'not_started')} className="px-2 py-0.5 rounded bg-white dark:bg-navy-900 font-semibold">Not Started</button>
                      <button type="button" onClick={() => bulkSetSubjectStatus(subjName, 'learning')} className="px-2 py-0.5 rounded bg-white dark:bg-navy-900 font-semibold">Learning</button>
                      <button type="button" onClick={() => bulkSetSubjectStatus(subjName, 'fully_revised')} className="px-2 py-0.5 rounded bg-emerald-600 text-white font-semibold">Fully Revised</button>
                    </div>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-60 overflow-y-auto">
                    {rows.map((ch) => (
                      <div key={`${ch.subject_name}-${ch.chapter_title}`} className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-800 dark:text-slate-200 min-w-[200px] flex-1">
                          Ch {ch.chapter_number}: {ch.chapter_title}
                        </span>
                        <div className="flex items-center gap-2">
                          <select
                            value={ch.status}
                            onChange={(e) =>
                              setChapterStatuses((prev) =>
                                prev.map((item) =>
                                  item.subject_name === ch.subject_name && item.chapter_title === ch.chapter_title
                                    ? { ...item, status: e.target.value }
                                    : item
                                )
                              )
                            }
                            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-2 py-1 font-semibold"
                          >
                            {CHAPTER_STATUS_OPTIONS.map((o) => (
                              <option key={o.value} value={o.value}>{o.label}</option>
                            ))}
                          </select>
                          <select
                            value={ch.difficulty}
                            onChange={(e) =>
                              setChapterStatuses((prev) =>
                                prev.map((item) =>
                                  item.subject_name === ch.subject_name && item.chapter_title === ch.chapter_title
                                    ? { ...item, difficulty: e.target.value }
                                    : item
                                )
                              )
                            }
                            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-2 py-1 font-semibold"
                          >
                            {DIFFICULTY_OPTIONS.map((d) => (
                              <option key={d.value} value={d.value}>{d.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 3: DAILY SCHEDULE & REAL AVAILABILITY */}
      {step === 3 && (
        <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">C. Daily Schedule &amp; True Free Time</h2>
            {followups.availabilitySummary && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-electric-50 dark:bg-electric-600/20 text-electric-600 dark:text-sky-300 text-xs font-extrabold">
                <Clock className="w-4 h-4" />
                Calculated Free Self-Study: {Math.round((followups.availabilitySummary.weekdayFreeMinutes / 60) * 10) / 10} hrs/weekday · Sleep: {followups.availabilitySummary.sleepHours} hrs
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Wake-up Time</label>
              <input type="time" value={form.wake_time} onChange={(e) => setForm({ ...form, wake_time: e.target.value })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-semibold" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Sleep Time</label>
              <input type="time" value={form.sleep_time} onChange={(e) => setForm({ ...form, sleep_time: e.target.value })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-semibold" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Homework (min/day)</label>
              <input type="number" min={0} max={240} value={form.homework_minutes} onChange={(e) => setForm({ ...form, homework_minutes: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-semibold" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Weekend Extra (hrs/day)</label>
              <input type="number" min={0} max={8} step={0.5} value={form.weekend_extra_hours} onChange={(e) => setForm({ ...form, weekend_extra_hours: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-semibold" />
            </div>
          </div>

          {/* School Timing */}
          <div className="rounded-2xl bg-slate-50 dark:bg-navy-800/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-600 dark:text-slate-300">School Schedule</span>
              <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.has_school}
                  onChange={(e) => setForm({ ...form, has_school: e.target.checked })}
                />
                Attending regular school
              </label>
            </div>
            {form.has_school && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">School Start</label>
                  <input type="time" value={form.school_start} onChange={(e) => setForm({ ...form, school_start: e.target.value })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-2 text-xs font-semibold" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">School End</label>
                  <input type="time" value={form.school_end} onChange={(e) => setForm({ ...form, school_end: e.target.value })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-2 text-xs font-semibold" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Travel One-Way (min)</label>
                  <input type="number" min={0} max={120} value={form.travel_minutes} onChange={(e) => setForm({ ...form, travel_minutes: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-2 text-xs font-semibold" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Post-School Rest &amp; Lunch (min)</label>
                  <input type="number" min={20} max={90} value={form.meal_break_minutes} onChange={(e) => setForm({ ...form, meal_break_minutes: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-2 text-xs font-semibold" />
                </div>
              </div>
            )}
          </div>

          {/* Coaching Slots */}
          <div className="rounded-2xl bg-slate-50 dark:bg-navy-800/60 p-4 space-y-3">
            <div className="text-xs font-bold uppercase text-slate-600 dark:text-slate-300">Coaching / Tuition Timings (Optional)</div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input placeholder="Label (e.g. Maths Tuition)" value={newCoaching.label} onChange={(e) => setNewCoaching({ ...newCoaching, label: e.target.value })} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-2 text-xs" />
              <input type="time" value={newCoaching.start} onChange={(e) => setNewCoaching({ ...newCoaching, start: e.target.value })} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-2 text-xs" />
              <input type="time" value={newCoaching.end} onChange={(e) => setNewCoaching({ ...newCoaching, end: e.target.value })} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-2 text-xs" />
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, coaching_slots: [...p.coaching_slots, newCoaching] }))}
                className="px-3 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold"
              >
                + Add Coaching
              </button>
            </div>
            {form.coaching_slots.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.coaching_slots.map((cs, idx) => (
                  <span key={idx} className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                    {cs.label}: {cs.start}–{cs.end}
                    <button type="button" onClick={() => setForm((p) => ({ ...p, coaching_slots: p.coaching_slots.filter((_, i) => i !== idx) }))} className="text-rose-500">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Other Fixed Commitments */}
          <div className="rounded-2xl bg-slate-50 dark:bg-navy-800/60 p-4 space-y-3">
            <div className="text-xs font-bold uppercase text-slate-600 dark:text-slate-300">Other Fixed Daily Commitments (Sports / Music / Chores — Optional)</div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input placeholder="Commitment" value={newCommitment.label} onChange={(e) => setNewCommitment({ ...newCommitment, label: e.target.value })} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-2 text-xs" />
              <input type="time" value={newCommitment.start} onChange={(e) => setNewCommitment({ ...newCommitment, start: e.target.value })} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-2 text-xs" />
              <input type="time" value={newCommitment.end} onChange={(e) => setNewCommitment({ ...newCommitment, end: e.target.value })} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-2 text-xs" />
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, other_commitments: [...p.other_commitments, newCommitment] }))}
                className="px-3 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold"
              >
                + Add Commitment
              </button>
            </div>
            {form.other_commitments.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.other_commitments.map((cm, idx) => (
                  <span key={idx} className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                    {cm.label}: {cm.start}–{cm.end}
                    <button type="button" onClick={() => setForm((p) => ({ ...p, other_commitments: p.other_commitments.filter((_, i) => i !== idx) }))} className="text-rose-500">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 4: INTELLIGENT CONDITIONAL FOLLOW-UPS & LEARNING PREFERENCES */}
      {step === 4 && (
        <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">D. Smart Follow-Ups &amp; Learning Style</h2>
            <button
              type="button"
              onClick={() => setStep(5)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-500 hover:text-electric-600"
            >
              <SkipForward className="w-3.5 h-3.5" /> Skip Optional Follow-Ups
            </button>
          </div>

          {/* Conditional Follow-Up Questions */}
          {followups.questions?.length > 0 && (
            <div className="space-y-4">
              <div className="text-xs font-bold uppercase text-electric-600 dark:text-sky-400">
                Personalized Follow-Up Questions Triggered by Your Profile
              </div>
              {followups.questions.map((fq) => (
                <div key={fq.id} className="rounded-2xl bg-electric-50/60 dark:bg-navy-800 border border-electric-100 dark:border-slate-700 p-4 space-y-2.5">
                  <div className="text-[11px] font-bold text-electric-600 dark:text-sky-300">{fq.triggerReason}</div>
                  <div className="font-bold text-sm text-navy-900 dark:text-white">{fq.question}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {fq.options.map((opt) => {
                      const chosen = form.followup_answers[fq.id] === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              followup_answers: { ...p.followup_answers, [fq.id]: opt },
                            }))
                          }
                          className={`text-left p-3 rounded-xl text-xs font-semibold border transition-colors ${
                            chosen
                              ? 'bg-electric-600 border-electric-600 text-white'
                              : 'bg-white dark:bg-navy-900 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Learning Preferences */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Preferred Peak Study Time</label>
              <select value={form.preferred_time} onChange={(e) => setForm({ ...form, preferred_time: e.target.value })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold">
                <option value="morning">Early Morning Focus</option>
                <option value="evening">Afternoon / Evening Focus</option>
                <option value="balanced">Balanced (Both)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Preferred Session Length</label>
              <select value={form.session_length_minutes} onChange={(e) => setForm({ ...form, session_length_minutes: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold">
                <option value={25}>25 min (Pomodoro)</option>
                <option value={40}>40 min</option>
                <option value={45}>45 min (Standard)</option>
                <option value={60}>60 min (Deep Block)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Learning Style</label>
              <select value={form.learning_style} onChange={(e) => setForm({ ...form, learning_style: e.target.value })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold">
                <option value="reading">Textbook &amp; Notes Reading</option>
                <option value="videos">Visual Explanations &amp; Lectures</option>
                <option value="practice">Solving Practice Questions</option>
                <option value="explanations">Step-by-Step NCERT Solutions</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Subject Strategy Preference</label>
              <select value={form.subject_rotation} onChange={(e) => setForm({ ...form, subject_rotation: e.target.value })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold">
                <option value="rotate">Rotate 2–3 subjects daily for variety</option>
                <option value="single_focus">Complete one primary subject deeply at a time</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Target Style</label>
              <select value={form.target_granularity} onChange={(e) => setForm({ ...form, target_granularity: e.target.value })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold">
                <option value="daily">Daily Micro-Targets</option>
                <option value="weekly">Weekly Flexible Targets</option>
              </select>
            </div>
          </div>

          {/* Adaptive Teaching & Exam Target Preferences */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="onb-exp-lvl" className="block text-xs font-bold text-slate-500 uppercase mb-1">Explanation Depth</label>
              <select id="onb-exp-lvl" value={form.explanation_level} onChange={(e) => setForm({ ...form, explanation_level: e.target.value })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-xs font-semibold">
                <option value="beginner">Beginner Intuition First</option>
                <option value="standard">Standard CBSE Level</option>
                <option value="detailed">Detailed + Exam Pitfalls</option>
                <option value="advanced">Supplementary Enrichment</option>
              </select>
            </div>
            <div>
              <label htmlFor="onb-order" className="block text-xs font-bold text-slate-500 uppercase mb-1">Teaching Sequence</label>
              <select id="onb-order" value={form.teaching_order} onChange={(e) => setForm({ ...form, teaching_order: e.target.value })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-xs font-semibold">
                <option value="step_by_step">Step-by-Step Gradual</option>
                <option value="overview_first">Big-Picture Overview First</option>
              </select>
            </div>
            <div>
              <label htmlFor="onb-ex-pref" className="block text-xs font-bold text-slate-500 uppercase mb-1">Concept vs Examples</label>
              <select id="onb-ex-pref" value={form.example_preference} onChange={(e) => setForm({ ...form, example_preference: e.target.value })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-xs font-semibold">
                <option value="theory_first">Concept First, Then Problems</option>
                <option value="examples_first">Solved Examples First</option>
              </select>
            </div>
            <div>
              <label htmlFor="onb-target-score" className="block text-xs font-bold text-slate-500 uppercase mb-1">Target Exam Score (%)</label>
              <input
                id="onb-target-score"
                type="number"
                min={50}
                max={100}
                value={form.target_score}
                onChange={(e) => setForm({ ...form, target_score: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-bold"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-bold">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.needs_more_revision} onChange={(e) => setForm({ ...form, needs_more_revision: e.target.checked })} />
              I need extra revision slots
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.struggles_concentration} onChange={(e) => setForm({ ...form, struggles_concentration: e.target.checked })} />
              I struggle with long concentration
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.needs_basics_help} onChange={(e) => setForm({ ...form, needs_basics_help: e.target.checked })} />
              I need extra help building basic concepts
            </label>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Anything Else in Your Own Words (Optional)</label>
            <textarea
              rows={2}
              value={form.custom_requirements}
              onChange={(e) => setForm({ ...form, custom_requirements: e.target.value })}
              placeholder="e.g. I get tired right after coaching, prefer light reading at night, want extra focus on Science numericals..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
            />
          </div>
        </div>
      )}

      {/* STEP 5: RESOURCES AVAILABLE */}
      {step === 5 && (
        <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
          <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">E. Resources You Already Have</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            TOP KARO never pushes unnecessary books. Select what you already own so your daily plan uses your existing materials plus free TOP KARO notes &amp; quizzes.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {RESOURCE_OPTIONS.map((resName) => {
              const checked = form.resources.includes(resName);
              return (
                <button
                  key={resName}
                  type="button"
                  onClick={() => toggleArrayItem('resources', resName)}
                  className={`p-4 rounded-2xl border-2 text-left text-xs font-bold flex items-center gap-2.5 transition-all ${
                    checked
                      ? 'border-electric-600 bg-electric-50 dark:bg-electric-600/20 text-navy-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${checked ? 'text-electric-600' : 'text-slate-300'}`} />
                  {resName}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 6: SUMMARY & VERIFICATION */}
      {step === 6 && (
        <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
          <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">Review &amp; Confirm Your Requirements</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="rounded-2xl bg-slate-50 dark:bg-navy-800 p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-extrabold uppercase text-electric-600">Academic Target</span>
                <button type="button" onClick={() => setStep(1)} className="inline-flex items-center gap-1 font-bold text-slate-500 hover:text-electric-600"><Edit3 className="w-3 h-3" /> Edit</button>
              </div>
              <div><strong>Class &amp; Board:</strong> {form.board} Class {form.class_number} ({form.academic_session}, {form.medium}) · Target {form.target_score || 95}%</div>
              <div><strong>Exam:</strong> {form.exam_type} on <strong>{form.target_exam_date}</strong> ({followups.availabilitySummary?.daysToExam || '-'} days left)</div>
              {form.class_number === 10 && (
                <div><strong>Pathways:</strong> Math ({form.math_level === 'basic' ? 'Basic 241' : 'Standard 041'}) · Hindi Course {form.hindi_course}</div>
              )}
              <div><strong>Subjects:</strong> {form.selected_subjects.join(', ')}</div>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-navy-800 p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-extrabold uppercase text-electric-600">Preparation Status</span>
                <button type="button" onClick={() => setStep(2)} className="inline-flex items-center gap-1 font-bold text-slate-500 hover:text-electric-600"><Edit3 className="w-3 h-3" /> Edit</button>
              </div>
              <div><strong>Tracked Chapters:</strong> {chapterStatuses.length} chapters ({followups.availabilitySummary?.completionPct ?? 0}% weighted readiness)</div>
              <div><strong>Weak Subjects:</strong> {form.weak_subjects.join(', ') || 'None marked'}</div>
              <div><strong>Strong Subjects:</strong> {form.strong_subjects.join(', ') || 'None marked'}</div>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-navy-800 p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-extrabold uppercase text-electric-600">True Daily Availability</span>
                <button type="button" onClick={() => setStep(3)} className="inline-flex items-center gap-1 font-bold text-slate-500 hover:text-electric-600"><Edit3 className="w-3 h-3" /> Edit</button>
              </div>
              <div><strong>Wake / Sleep:</strong> {form.wake_time} to {form.sleep_time} ({followups.availabilitySummary?.sleepHours || '-'} hrs sleep)</div>
              <div><strong>School:</strong> {form.has_school ? `${form.school_start}–${form.school_end} (+${form.travel_minutes}m travel)` : 'No regular school'}</div>
              <div><strong>Calculated Self-Study Window:</strong> {followups.availabilitySummary?.weekdayFreeMinutes || '-'} min/weekday · {followups.availabilitySummary?.weekendFreeMinutes || '-'} min/weekend</div>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-navy-800 p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-extrabold uppercase text-electric-600">Preferences &amp; Resources</span>
                <button type="button" onClick={() => setStep(4)} className="inline-flex items-center gap-1 font-bold text-slate-500 hover:text-electric-600"><Edit3 className="w-3 h-3" /> Edit</button>
              </div>
              <div><strong>Study Style:</strong> {form.session_length_minutes} min sessions · {form.preferred_time} peak · {form.subject_rotation}</div>
              <div><strong>Resources:</strong> {form.resources.join(', ')}</div>
              {form.custom_requirements && <div><strong>Note:</strong> {form.custom_requirements}</div>}
            </div>
          </div>
        </div>
      )}

      {/* Navigation Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 text-sm font-bold"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          )}
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-navy-900"
            >
              Cancel &amp; Return to Plan
            </button>
          )}
        </div>

        {step < 6 ? (
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            className="inline-flex items-center gap-1.5 px-6 py-3 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-sm font-bold shadow-glow"
          >
            Continue <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={handleGeneratePlan}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-extrabold shadow-glow disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            {submitting ? 'Building Personalized Plan...' : 'Build My Personalized Strategy & Timetable'}
          </button>
        )}
      </div>
    </div>
  );
}
