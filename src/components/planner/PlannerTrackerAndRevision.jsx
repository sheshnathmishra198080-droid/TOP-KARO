import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, ClipboardCheck, Plus, RefreshCw, Zap } from 'lucide-react';
import { CHAPTER_STATUS_OPTIONS, DIFFICULTY_OPTIONS, plannerFetch } from '../../lib/plannerApi';
import { useApp } from '../../context/AppContext';

export default function PlannerTrackerAndRevision({
  profile,
  chapterProgress,
  revisions,
  availableQuizzes,
  onStateUpdated,
}) {
  const { notify } = useApp();
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');
  const [newCh, setNewCh] = useState({ subjectName: profile.selected_subjects?.[0] || '', chapterNumber: 1, chapterTitle: '' });

  const subjects = ['All', ...(profile.selected_subjects || [])];
  const filteredChapters = chapterProgress.filter(
    (c) =>
      (subjectFilter === 'All' || c.subject_name === subjectFilter) &&
      (statusFilter === 'all' || c.status === statusFilter)
  );

  async function updateChapter(cpId, payload) {
    try {
      const next = await plannerFetch(`/api/planner/chapters/${cpId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      onStateUpdated(next);
      notify('Chapter tracker & spaced revision schedule updated!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleAddCustomChapter(e) {
    e.preventDefault();
    if (!newCh.chapterTitle.trim()) return;
    try {
      const next = await plannerFetch('/api/planner/chapters/add', {
        method: 'POST',
        body: JSON.stringify(newCh),
      });
      setNewCh({ ...newCh, chapterTitle: '' });
      onStateUpdated(next);
      notify('Chapter added to your personal tracker!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function markRevisionDone(revId, confidence) {
    try {
      const next = await plannerFetch(`/api/planner/revisions/${revId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'done', confidence }),
      });
      onStateUpdated(next);
      notify(`Revision logged (${confidence})! Next spaced review scheduled automatically.`, 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  return (
    <div className="space-y-8">
      {/* Intelligent Spaced Revision Schedule */}
      <section className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" /> Intelligent Spaced Revision Scheduler
            </h2>
            <p className="text-xs text-slate-500">
              Difficult chapters and low quiz scores trigger tighter revision cycles (+2 to +4 days); mastered chapters space out cleanly.
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300">
            {revisions.filter((r) => r.status === 'pending').length} Upcoming Reviews
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {revisions
            .filter((r) => r.status === 'pending')
            .slice(0, 9)
            .map((rev) => (
              <div
                key={rev.id}
                className="p-4 rounded-xl bg-slate-50 dark:bg-navy-800/80 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-electric-600 dark:text-sky-400">{rev.scheduled_date}</span>
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                      {rev.duration_minutes} min · {rev.focus_type.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-navy-900 dark:text-white mt-1.5">
                    {rev.subject_name}: {rev.chapter_title}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 mt-1">{rev.priority_reason}</div>
                </div>
                <div className="flex items-center gap-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-700">
                  <span className="text-[10px] font-bold text-slate-400 mr-auto">Mark Done:</span>
                  <button
                    type="button"
                    onClick={() => markRevisionDone(rev.id, 'hard')}
                    className="px-2 py-1 rounded bg-rose-100 text-rose-700 font-bold hover:bg-rose-200"
                    title="Still tricky — schedule sooner"
                  >
                    Hard
                  </button>
                  <button
                    type="button"
                    onClick={() => markRevisionDone(rev.id, 'good')}
                    className="px-2 py-1 rounded bg-electric-100 text-electric-700 font-bold hover:bg-electric-200"
                  >
                    Good
                  </button>
                  <button
                    type="button"
                    onClick={() => markRevisionDone(rev.id, 'easy')}
                    className="px-2 py-1 rounded bg-emerald-100 text-emerald-700 font-bold hover:bg-emerald-200"
                    title="Confident — space out next review"
                  >
                    Mastered
                  </button>
                </div>
              </div>
            ))}
        </div>
      </section>

      {/* Chapter Completion Tracker */}
      <section className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-electric-600" /> Chapter Completion Tracker ({filteredChapters.length})
            </h2>
            <p className="text-xs text-slate-500">
              Update statuses manually or check off individual study tasks. Your revision schedule &amp; weakness engine adapt automatically.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-1.5 text-xs font-bold"
            >
              {subjects.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-1.5 text-xs font-bold"
            >
              <option value="all">All Statuses</option>
              {CHAPTER_STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Add Custom Chapter */}
        <form onSubmit={handleAddCustomChapter} className="grid grid-cols-1 sm:grid-cols-4 gap-2 bg-slate-50 dark:bg-navy-800/60 p-3 rounded-xl">
          <select
            value={newCh.subjectName}
            onChange={(e) => setNewCh({ ...newCh, subjectName: e.target.value })}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-2.5 py-1.5 text-xs font-semibold"
          >
            {(profile.selected_subjects || []).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            value={newCh.chapterNumber}
            onChange={(e) => setNewCh({ ...newCh, chapterNumber: Number(e.target.value) })}
            placeholder="Ch #"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-2.5 py-1.5 text-xs"
          />
          <input
            required
            value={newCh.chapterTitle}
            onChange={(e) => setNewCh({ ...newCh, chapterTitle: e.target.value })}
            placeholder="Add extra / custom chapter title..."
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-2.5 py-1.5 text-xs"
          />
          <button type="submit" className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-bold">
            <Plus className="w-3.5 h-3.5" /> Add Chapter
          </button>
        </form>

        <div className="space-y-3">
          {filteredChapters.map((ch) => {
            const matchedQuiz = availableQuizzes.find(
              (q) =>
                q.subject_name.toLowerCase() === ch.subject_name.toLowerCase() &&
                q.chapter_title.toLowerCase() === ch.chapter_title.toLowerCase()
            );
            const taskKeys = [
              ['concept', 'Concept'],
              ['ncert', 'NCERT Read'],
              ['notes', 'Notes'],
              ['revision', 'Revision'],
              ['practice', 'Practice'],
              ['test', 'Quiz/Test'],
            ];

            return (
              <div
                key={ch.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-navy-800/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-electric-600 dark:text-sky-400">
                        {ch.subject_name} · Ch {ch.chapter_number}
                      </span>
                      {typeof ch.quiz_avg_score === 'number' && (
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          Quiz Score: {ch.quiz_avg_score}%
                        </span>
                      )}
                      {ch.next_revision_date && (
                        <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                          <RefreshCw className="w-3 h-3" /> Next Review: {ch.next_revision_date}
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-sm sm:text-base text-navy-900 dark:text-white mt-0.5">{ch.chapter_title}</h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={ch.status}
                      onChange={(e) => updateChapter(ch.id, { status: e.target.value })}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-2.5 py-1.5 text-xs font-bold"
                    >
                      {CHAPTER_STATUS_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                    <select
                      value={ch.difficulty}
                      onChange={(e) => updateChapter(ch.id, { difficulty: e.target.value })}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-2.5 py-1.5 text-xs font-bold"
                    >
                      {DIFFICULTY_OPTIONS.map((d) => (
                        <option key={d.value} value={d.value}>{d.label}</option>
                      ))}
                    </select>
                    {matchedQuiz && (
                      <Link
                        to={`/quizzes/${matchedQuiz.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-electric-600 text-white text-xs font-bold hover:bg-electric-700"
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" /> Quiz
                      </Link>
                    )}
                  </div>
                </div>

                {/* Granular Task Checklist */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {taskKeys.map(([tKey, tLabel]) => {
                    const checked = Boolean(ch.tasks?.[tKey]);
                    return (
                      <button
                        key={tKey}
                        type="button"
                        onClick={() => updateChapter(ch.id, { tasks: { ...ch.tasks, [tKey]: !checked } })}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                          checked
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-950/50 dark:border-emerald-700 dark:text-emerald-300'
                            : 'bg-white dark:bg-navy-900 border-slate-200 dark:border-slate-700 text-slate-500'
                        }`}
                      >
                        <CheckCircle2 className={`w-3 h-3 ${checked ? 'text-emerald-600' : 'text-slate-300'}`} />
                        {tLabel}
                      </button>
                    );
                  })}
                </div>

                {/* Per-Chapter Revision & Doubt Notes */}
                <div className="pt-1 flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                  <input
                    type="text"
                    defaultValue={ch.notes || ''}
                    placeholder="Personal chapter notes / formulas / doubts to revisit..."
                    onBlur={(e) => {
                      const val = e.target.value.trim();
                      if (val !== (ch.notes || '').trim()) {
                        updateChapter(ch.id, { notes: val });
                      }
                    }}
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-1.5 text-xs"
                  />
                  <span className="text-[10px] text-slate-400 shrink-0">Auto-saves on blur</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
