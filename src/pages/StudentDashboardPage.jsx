import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  AlertTriangle,
  BookMarked,
  Bookmark,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Download,
  KeyRound,
  Plus,
  Settings,
  Shield,
  Sparkles,
  Trash2,
  Trophy,
  WifiOff,
} from 'lucide-react';
import { apiFetch, downloadAuthenticatedFile, formatDuration, setToken } from '../lib/api';
import { plannerFetch } from '../lib/plannerApi';
import { getOfflineChapters, removeOfflineChapter } from '../lib/offline';
import { useApp } from '../context/AppContext';

export default function StudentDashboardPage() {
  const {
    user,
    setUser,
    authLoading,
    logout,
    toggleBookmark,
    notify,
    largeFont,
    toggleLargeFont,
    reducedMotion,
    toggleReducedMotion,
    defaultExplanationLevel,
    setDefaultExplanationLevel,
    learningPrefs,
    setLearningPrefs,
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [assignments, setAssignments] = useState([]);
  const [mistakes, setMistakes] = useState([]);
  const [offlineList, setOfflineList] = useState([]);

  // Organizer Form
  const [assignForm, setAssignForm] = useState({
    taskCategory: 'homework',
    subjectName: 'Mathematics',
    title: '',
    dueDate: '',
    priority: 'medium',
  });

  // Mistake Form
  const [mistakeForm, setMistakeForm] = useState({
    subjectName: 'Science',
    chapterTitle: '',
    questionText: '',
    misconceptionNote: '',
  });
  const [mistakeFilter, setMistakeFilter] = useState('all');

  // Profile & DPDP Privacy
  const [profileForm, setProfileForm] = useState({
    name: '',
    preferredClass: 10,
    guardianEmail: '',
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [delForm, setDelForm] = useState({ password: '', confirmText: '' });
  const [busyAction, setBusyAction] = useState(false);

  function loadDashboard() {
    setLoading(true);
    Promise.all([
      apiFetch('/api/student/dashboard'),
      plannerFetch('/api/workspace/assignments').catch(() => ({ assignments: [] })),
      plannerFetch('/api/workspace/mistakes').catch(() => ({ mistakes: [] })),
    ])
      .then(([dash, orgRes, mRes]) => {
        setData(dash);
        setAssignments(orgRes.assignments || []);
        setMistakes(mRes.mistakes || []);
      })
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
    setOfflineList(getOfflineChapters());
  }

  useEffect(() => {
    document.title = 'Student Dashboard | TOP KARO';
    if (user) {
      setProfileForm({
        name: user.name || '',
        preferredClass: user.preferred_class || 10,
        guardianEmail: user.guardian_email || '',
      });
      loadDashboard();
    }
  }, [user]);

  async function handleAddAssignment(e) {
    e.preventDefault();
    if (!assignForm.title.trim()) return;
    try {
      const res = await plannerFetch('/api/workspace/assignments', {
        method: 'POST',
        body: JSON.stringify({
          classNumber: user?.preferred_class || 10,
          ...assignForm,
        }),
      });
      setAssignments((prev) => [res.assignment, ...prev]);
      setAssignForm({ ...assignForm, title: '', dueDate: '' });
      notify('Task added to Academic Organizer.', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleToggleAssignmentStatus(item) {
    const next = item.status === 'completed' ? 'pending' : item.status === 'pending' ? 'in_progress' : 'completed';
    try {
      const res = await plannerFetch(`/api/workspace/assignments/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: next }),
      });
      setAssignments((prev) => prev.map((a) => (a.id === item.id ? res.assignment : a)));
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleDeleteAssignment(id) {
    try {
      await plannerFetch(`/api/workspace/assignments/${id}`, { method: 'DELETE' });
      setAssignments((prev) => prev.filter((a) => a.id !== id));
      notify('Task removed.', 'info');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleAddMistake(e) {
    e.preventDefault();
    if (!mistakeForm.questionText.trim()) return;
    try {
      const res = await plannerFetch('/api/workspace/mistakes', {
        method: 'POST',
        body: JSON.stringify({
          classNumber: user?.preferred_class || 10,
          ...mistakeForm,
        }),
      });
      setMistakes((prev) => [res.mistake, ...prev]);
      setMistakeForm({ subjectName: 'Science', chapterTitle: '', questionText: '', misconceptionNote: '' });
      notify('Logged in your Mistake Notebook.', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleUpdateMistake(id, masteryStatus) {
    try {
      const res = await plannerFetch(`/api/workspace/mistakes/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ masteryStatus, incrementRetest: masteryStatus === 'practiced' }),
      });
      setMistakes((prev) => prev.map((m) => (m.id === id ? res.mistake : m)));
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleDeleteMistake(id) {
    try {
      await plannerFetch(`/api/workspace/mistakes/${id}`, { method: 'DELETE' });
      setMistakes((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setBusyAction(true);
    try {
      const res = await apiFetch('/api/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({
          ...profileForm,
          preferences: {
            ...learningPrefs,
            explanationLevel: defaultExplanationLevel,
          },
        }),
      });
      setUser(res.user);
      notify('Profile & learning preferences saved across TOP KARO!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusyAction(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setBusyAction(true);
    try {
      const res = await apiFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify(pwForm),
      });
      if (res.token) setToken(res.token);
      setPwForm({ currentPassword: '', newPassword: '' });
      notify(res.message || 'Password updated.', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusyAction(false);
    }
  }

  async function handleExportMyData() {
    try {
      await downloadAuthenticatedFile('/api/student/export', 'topkaro-student-data.json');
      notify('Downloaded your DPDP personal data export.', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleDeleteAccount(e) {
    e.preventDefault();
    setBusyAction(true);
    try {
      const res = await apiFetch('/api/auth/me', {
        method: 'DELETE',
        body: JSON.stringify(delForm),
      });
      notify(res.message || 'Account permanently deleted.', 'info');
      logout();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusyAction(false);
    }
  }

  if (authLoading) return <div className="p-12 text-center">Loading account...</div>;
  if (!user) return <Navigate to="/login" replace />;

  const visibleMistakes = mistakes.filter((m) => mistakeFilter === 'all' || m.mastery_status === mistakeFilter);
  const pendingAssignCount = assignments.filter((a) => a.status !== 'completed').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="gradient-hero rounded-3xl p-8 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-sky-300">
            Student Learning Workspace · Class {user.preferred_class || 10}
          </div>
          <h1 className="text-3xl font-extrabold mt-1">Welcome, {user.name}</h1>
          <p className="text-slate-200 text-sm mt-1">
            Track quizzes, weak chapters, Mistake Notebook, Homework/Project Organizer, Offline Saves &amp; Privacy controls.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Link
            to={`/classes/class-${user.preferred_class || 10}`}
            className="px-4 py-2.5 rounded-xl bg-white text-navy-900 font-bold text-xs sm:text-sm hover:bg-slate-100"
          >
            Go to Class {user.preferred_class || 10}
          </Link>
          <Link
            to="/planner"
            className="px-4 py-2.5 rounded-xl bg-emerald-400 text-navy-950 font-extrabold text-xs sm:text-sm hover:bg-emerald-300 flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" /> AI Study Planner
          </Link>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Quizzes Taken', val: data?.stats?.totalAttempts ?? 0 },
          { label: 'Average Score', val: `${data?.stats?.avgScore ?? 0}%` },
          { label: 'Pending Tasks', val: pendingAssignCount },
          { label: 'Mistake Items', val: mistakes.filter((m) => m.mastery_status !== 'mastered').length },
          { label: 'Offline Chapters', val: offlineList.length },
        ].map((m) => (
          <div key={m.label} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5">
            <div className="text-2xl font-extrabold text-electric-600 dark:text-sky-400">{m.val}</div>
            <div className="text-xs font-semibold text-slate-500 mt-1">{m.label}</div>
          </div>
        ))}
      </div>

      {/* Dashboard Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800">
        {[
          { id: 'overview', label: 'Overview & History', icon: Trophy },
          { id: 'mistakes', label: `Mistake Notebook (${mistakes.length})`, icon: BookMarked },
          { id: 'organizer', label: `Academic Organizer (${assignments.length})`, icon: CalendarCheck },
          { id: 'offline', label: `Offline Cache (${offlineList.length})`, icon: WifiOff },
          { id: 'settings', label: 'Preferences & DPDP Privacy', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${
                active
                  ? 'border-electric-600 text-electric-600 dark:text-sky-400 bg-electric-50/70 dark:bg-electric-600/15'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {loading && activeTab === 'overview' ? (
        <div className="h-48 rounded-2xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
      ) : activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Quiz History & Weak Chapters */}
          <div className="lg:col-span-7 space-y-6">
            {data?.weakChapters?.length > 0 && (
              <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-5 space-y-3">
                <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-300 text-sm">
                  <AlertTriangle className="w-4 h-4" /> Chapters Needing Extra Practice (&lt; 70%)
                </div>
                <div className="space-y-2">
                  {data.weakChapters.map((wc) => (
                    <Link
                      key={wc.chapterId}
                      to={wc.link}
                      className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-navy-900 border border-amber-200/70 dark:border-amber-800/50 text-xs font-bold"
                    >
                      <span>{wc.className} · {wc.subjectName}: {wc.chapterTitle}</span>
                      <span className="text-rose-600">{wc.avgPercentage}% avg</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-electric-600" /> Quiz History
                </h2>
                <Link to="/quizzes" className="text-xs font-bold text-electric-600 hover:underline">
                  Take New Quiz →
                </Link>
              </div>

              {data?.attempts?.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No quiz attempts recorded yet. Take any chapter quiz to track your improvement!
                </p>
              ) : (
                <div className="space-y-2.5">
                  {data.attempts.map((a) => {
                    const pct = a.total_marks > 0 ? Math.round((a.score / a.total_marks) * 100) : 0;
                    return (
                      <div
                        key={a.id}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-800/70 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-electric-600 dark:text-sky-400">
                            {a.class_name} · {a.subject_name} · {a.mode.toUpperCase()}
                          </div>
                          <div className="font-bold text-sm text-navy-900 dark:text-white truncate">{a.quiz_title}</div>
                          <div className="text-[11px] text-slate-500">
                            {a.correct_count}/{a.question_count} correct · Time {formatDuration(a.time_taken_seconds)}
                          </div>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-xl text-xs font-extrabold shrink-0 ${
                            pct >= 75 ? 'bg-emerald-100 text-emerald-700' : pct >= 50 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {pct}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Bookmarks & Recent Chapters */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-electric-600" /> Saved Bookmarks
              </h2>
              {data?.bookmarks?.length === 0 ? (
                <p className="text-sm text-slate-500">No bookmarks saved yet. Save chapters, PDFs, or difficult quiz questions while studying.</p>
              ) : (
                <div className="space-y-2.5">
                  {data.bookmarks.map((b) => (
                    <div
                      key={b.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800/70 flex items-center justify-between gap-2"
                    >
                      <Link to={b.link_path || '/'} className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold uppercase text-electric-600">{b.item_type}</span>
                        <div className="text-xs font-bold text-navy-900 dark:text-white truncate">{b.title}</div>
                      </Link>
                      <button
                        type="button"
                        onClick={async () => {
                          await toggleBookmark({ itemType: b.item_type, itemId: b.item_id });
                          loadDashboard();
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600"
                        title="Remove bookmark"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-electric-600" /> Recently Viewed Chapters
              </h2>
              {data?.recentViews?.length === 0 ? (
                <p className="text-sm text-slate-500">Chapters you open while logged in appear here.</p>
              ) : (
                <div className="space-y-2">
                  {data.recentViews.map((rv) => (
                    <Link
                      key={rv.chapter_id}
                      to={`/classes/${rv.class_slug}/${rv.subject_slug}/${rv.chapter_slug}`}
                      className="block p-3 rounded-xl bg-slate-50 dark:bg-navy-800/70 hover:bg-electric-50 dark:hover:bg-navy-800 text-xs font-bold"
                    >
                      <span className="text-electric-600 dark:text-sky-400">{rv.class_name} · {rv.subject_name}</span>
                      <div className="text-navy-900 dark:text-white mt-0.5">Ch {rv.chapter_number}: {rv.chapter_title}</div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MISTAKE NOTEBOOK TAB */}
      {activeTab === 'mistakes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <form onSubmit={handleAddMistake} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-electric-600" /> Log Misconception / Mistake
              </h2>
              <input
                type="text"
                value={mistakeForm.subjectName}
                onChange={(e) => setMistakeForm({ ...mistakeForm, subjectName: e.target.value })}
                placeholder="Subject (e.g. Physics, Mathematics)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-sm"
              />
              <input
                type="text"
                value={mistakeForm.chapterTitle}
                onChange={(e) => setMistakeForm({ ...mistakeForm, chapterTitle: e.target.value })}
                placeholder="Chapter name (optional)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-sm"
              />
              <textarea
                rows={2}
                required
                value={mistakeForm.questionText}
                onChange={(e) => setMistakeForm({ ...mistakeForm, questionText: e.target.value })}
                placeholder="Question or formula where a mistake occurred..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-sm"
              />
              <textarea
                rows={2}
                value={mistakeForm.misconceptionNote}
                onChange={(e) => setMistakeForm({ ...mistakeForm, misconceptionNote: e.target.value })}
                placeholder="Why did it happen / Key fix to remember..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-sm"
              />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-sm font-bold">
                Add to Mistake Notebook
              </button>
              <p className="text-[11px] text-slate-500">
                Tip: Wrong answers from TOP KARO interactive quizzes are also automatically recorded here!
              </p>
            </form>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'All Entries' },
                { id: 'needs_review', label: 'Needs Review' },
                { id: 'practiced', label: 'Retested' },
                { id: 'mastered', label: 'Mastered' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setMistakeFilter(f.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                    mistakeFilter === f.id
                      ? 'bg-electric-600 text-white'
                      : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {visibleMistakes.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
                No mistake entries in this filter. Take quizzes or add tough questions manually to master every gap!
              </div>
            ) : (
              visibleMistakes.map((m) => (
                <div key={m.id} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase text-electric-600 dark:text-sky-400">
                        {m.subject_name} {m.chapter_title ? `· ${m.chapter_title}` : ''}
                      </span>
                      <h3 className="font-bold text-sm text-navy-900 dark:text-white mt-0.5">{m.question_text}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteMistake(m.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600"
                      aria-label="Delete mistake entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {(m.user_answer || m.correct_answer) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {m.user_answer && (
                        <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300">
                          <strong>Your Answer:</strong> {m.user_answer}
                        </div>
                      )}
                      {m.correct_answer && (
                        <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300">
                          <strong>Correct Answer:</strong> {m.correct_answer}
                        </div>
                      )}
                    </div>
                  )}
                  {m.misconception_note && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-navy-800/70 p-2.5 rounded-lg">
                      <strong>Fix / Note:</strong> {m.misconception_note}
                    </p>
                  )}
                  <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                    <span className="text-[11px] text-slate-500">Retested {m.retested_count || 0}×</span>
                    <div className="flex gap-1.5">
                      {['needs_review', 'practiced', 'mastered'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleUpdateMistake(m.id, st)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize ${
                            m.mastery_status === st
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {st.replace('_', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ACADEMIC ORGANIZER TAB */}
      {activeTab === 'organizer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <form onSubmit={handleAddAssignment} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-electric-600" /> Add Homework / Practical
              </h2>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={assignForm.taskCategory}
                  onChange={(e) => setAssignForm({ ...assignForm, taskCategory: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-xs font-bold"
                >
                  <option value="homework">Homework</option>
                  <option value="assignment">Assignment</option>
                  <option value="project">Project</option>
                  <option value="practical">Practical / Lab</option>
                  <option value="viva">Viva Prep</option>
                </select>
                <select
                  value={assignForm.priority}
                  onChange={(e) => setAssignForm({ ...assignForm, priority: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-xs font-bold"
                >
                  <option value="high">High Priority</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <input
                type="text"
                value={assignForm.subjectName}
                onChange={(e) => setAssignForm({ ...assignForm, subjectName: e.target.value })}
                placeholder="Subject name"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-sm"
              />
              <input
                type="text"
                required
                value={assignForm.title}
                onChange={(e) => setAssignForm({ ...assignForm, title: e.target.value })}
                placeholder="Task title (e.g. Complete Ch 4 Practical Record)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-sm"
              />
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Due Date (Optional)</label>
                <input
                  type="date"
                  value={assignForm.dueDate}
                  onChange={(e) => setAssignForm({ ...assignForm, dueDate: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-sm"
                />
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-sm font-bold">
                Add Task
              </button>
            </form>
          </div>

          <div className="lg:col-span-8 space-y-3">
            {assignments.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
                No homework, project, or practical deadlines added yet.
              </div>
            ) : (
              assignments.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleAssignmentStatus(item)}
                    className={`p-2 rounded-xl border shrink-0 ${
                      item.status === 'completed'
                        ? 'bg-emerald-100 border-emerald-300 text-emerald-700'
                        : item.status === 'in_progress'
                        ? 'bg-amber-100 border-amber-300 text-amber-800'
                        : 'bg-slate-50 dark:bg-navy-800 border-slate-200 dark:border-slate-700 text-slate-400'
                    }`}
                    title="Cycle status"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap text-[11px] font-bold">
                      <span className="uppercase text-electric-600 dark:text-sky-400">{item.task_category}</span>
                      <span>·</span>
                      <span>{item.subject_name}</span>
                      {item.due_date && <span className="text-slate-500">Due {item.due_date}</span>}
                      <span className="uppercase px-1.5 py-0.5 rounded bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300">
                        {item.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className={`font-bold text-sm mt-0.5 ${item.status === 'completed' ? 'line-through text-slate-400' : 'text-navy-900 dark:text-white'}`}>
                      {item.title}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAssignment(item.id)}
                    className="p-2 text-slate-400 hover:text-rose-600"
                    aria-label="Delete assignment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* OFFLINE CHAPTERS TAB */}
      {activeTab === 'offline' && (
        <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Offline Cached Chapters</h2>
              <p className="text-xs text-slate-500">
                Chapters you clicked &ldquo;Save Offline&rdquo; on open even without internet connection on this device.
              </p>
            </div>
          </div>
          {offlineList.length === 0 ? (
            <p className="text-sm text-slate-500">
              No chapters cached offline yet. Open any chapter and tap &ldquo;Save Offline&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {offlineList.map((entry) => (
                <div key={entry.id} className="p-4 rounded-xl bg-slate-50 dark:bg-navy-800 flex items-center justify-between gap-3">
                  <Link
                    to={`/classes/${entry.classSlug}/${entry.subjectSlug}/${entry.chapterSlug}`}
                    className="min-w-0 flex-1"
                  >
                    <div className="text-[11px] font-bold text-electric-600 dark:text-sky-400">
                      {entry.className} · {entry.subjectName}
                    </div>
                    <div className="text-sm font-bold text-navy-900 dark:text-white truncate">{entry.title}</div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      removeOfflineChapter(entry.id);
                      setOfflineList(getOfflineChapters());
                      notify('Removed offline cache entry.', 'info');
                    }}
                    className="p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
                    aria-label="Remove offline copy"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PREFERENCES & DPDP PRIVACY TAB */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <form onSubmit={handleSaveProfile} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Student Profile &amp; Learning Preferences</h2>
            <div>
              <label className="block text-xs font-bold mb-1">Full Name</label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Preferred Class (1–12)</label>
              <select
                value={profileForm.preferredClass}
                onChange={(e) => setProfileForm({ ...profileForm, preferredClass: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-sm"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>Class {n}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Optional Parent / Guardian Email</label>
              <input
                type="email"
                value={profileForm.guardianEmail}
                onChange={(e) => setProfileForm({ ...profileForm, guardianEmail: e.target.value })}
                placeholder="guardian@example.com"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-sm"
              />
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1">Default Chapter Explanation Level</label>
                <select
                  value={defaultExplanationLevel}
                  onChange={(e) => setDefaultExplanationLevel(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-sm"
                >
                  <option value="beginner">Beginner-Friendly Intuition</option>
                  <option value="standard">Standard CBSE School Level</option>
                  <option value="detailed">Detailed Conceptual &amp; Mistake-Proofing</option>
                  <option value="advanced">Supplementary Advanced Enrichment</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Learning Sequence</label>
                  <select
                    value={learningPrefs.learningApproach}
                    onChange={(e) => setLearningPrefs({ ...learningPrefs, learningApproach: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-xs font-semibold"
                  >
                    <option value="concept-first">Concept-First (Definitions → Examples)</option>
                    <option value="examples-first">Examples-First (Formulas &amp; Apps First)</option>
                    <option value="practice-first">Practice-First (Exercises &amp; Quiz First)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Teaching Density</label>
                  <select
                    value={learningPrefs.explanationStyle}
                    onChange={(e) => setLearningPrefs({ ...learningPrefs, explanationStyle: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-xs font-semibold"
                  >
                    <option value="detailed">Detailed Step-by-Step Notes</option>
                    <option value="concise">Short / Overview-First Mode</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Visual vs Text Mode</label>
                  <select
                    value={learningPrefs.supportMode}
                    onChange={(e) => setLearningPrefs({ ...learningPrefs, supportMode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-xs font-semibold"
                  >
                    <option value="balanced">Balanced (Text + Visual)</option>
                    <option value="visual">Visual Diagrams First</option>
                    <option value="text">Text &amp; Structured Points Focus</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Session Length &amp; Reminders</label>
                  <div className="flex gap-2">
                    <select
                      value={learningPrefs.sessionDuration}
                      onChange={(e) => setLearningPrefs({ ...learningPrefs, sessionDuration: Number(e.target.value) })}
                      className="flex-1 px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-xs font-semibold"
                    >
                      <option value={25}>25 min</option>
                      <option value={35}>35 min</option>
                      <option value={45}>45 min</option>
                      <option value={60}>60 min</option>
                    </select>
                    <select
                      value={learningPrefs.reminderFrequency}
                      onChange={(e) => setLearningPrefs({ ...learningPrefs, reminderFrequency: e.target.value })}
                      className="flex-1 px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-xs font-semibold"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="exam_only">Exam-Only</option>
                      <option value="off">Off</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={toggleLargeFont}
                  aria-pressed={largeFont}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                    largeFont ? 'bg-electric-600 text-white border-electric-600' : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {largeFont ? 'Large Readable Text: ON' : 'Large Readable Text: OFF'}
                </button>
                <button
                  type="button"
                  onClick={toggleReducedMotion}
                  aria-pressed={reducedMotion}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                    reducedMotion ? 'bg-electric-600 text-white border-electric-600' : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {reducedMotion ? 'Reduced Motion: ON' : 'Reduced Motion: OFF'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={busyAction}
              className="px-5 py-2.5 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-sm font-bold"
            >
              Save Profile Settings
            </button>
          </form>

          <div className="space-y-6">
            {/* Password Change */}
            <form onSubmit={handleChangePassword} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-electric-600" /> Change Password
              </h2>
              <input
                type="password"
                required
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                placeholder="Current password"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-sm"
              />
              <input
                type="password"
                required
                minLength={8}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                placeholder="New password (min 8 chars with letter + number)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-sm"
              />
              <button
                type="submit"
                disabled={busyAction}
                className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-sky-500 text-white dark:text-navy-950 text-xs font-bold"
              >
                Update Password &amp; Rotate Session
              </button>
            </form>

            {/* DPDP Export & Account Deletion */}
            <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-600" />
                <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">DPDP Data Rights &amp; Privacy</h2>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Download all your saved quiz attempts, bookmarks, organizer tasks, holistic goals, and study planner schedules in JSON format, or permanently erase your account.
              </p>
              <button
                type="button"
                onClick={handleExportMyData}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                <Download className="w-4 h-4" /> Export All My Data (JSON)
              </button>

              <form onSubmit={handleDeleteAccount} className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="text-xs font-extrabold text-rose-600 uppercase">Danger Zone: Permanent Account Deletion</div>
                <input
                  type="password"
                  required
                  value={delForm.password}
                  onChange={(e) => setDelForm({ ...delForm, password: e.target.value })}
                  placeholder="Enter password to confirm"
                  className="w-full px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/40 dark:bg-navy-800 text-sm"
                />
                <input
                  type="text"
                  required
                  value={delForm.confirmText}
                  onChange={(e) => setDelForm({ ...delForm, confirmText: e.target.value })}
                  placeholder="Type DELETE to confirm permanent erasure"
                  className="w-full px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/40 dark:bg-navy-800 text-sm"
                />
                <button
                  type="submit"
                  disabled={busyAction}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                >
                  Permanently Delete My Account
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
