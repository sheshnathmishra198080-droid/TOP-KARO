import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AlertTriangle, Bookmark, Clock, Trophy, Trash2 } from 'lucide-react';
import { apiFetch, formatDuration } from '../lib/api';
import { useApp } from '../context/AppContext';

export default function StudentDashboardPage() {
  const { user, authLoading, toggleBookmark, notify } = useApp();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  function loadDashboard() {
    setLoading(true);
    apiFetch('/api/student/dashboard')
      .then(setData)
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    document.title = 'Student Dashboard | TOP KARO';
    if (user) loadDashboard();
  }, [user]);

  if (authLoading) return <div className="p-12 text-center">Loading account...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="gradient-hero rounded-3xl p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-sky-300">
            Student Learning Workspace · Class {user.preferred_class || 10}
          </div>
          <h1 className="text-3xl font-extrabold mt-1">Welcome, {user.name}</h1>
          <p className="text-slate-200 text-sm mt-1">
            Track your quiz performance, weak chapters, bookmarked questions, and recent chapters.
          </p>
        </div>
        <Link
          to={`/classes/class-${user.preferred_class || 10}`}
          className="px-5 py-3 rounded-xl bg-white text-navy-900 font-bold text-sm hover:bg-slate-100 shrink-0"
        >
          Go to Class {user.preferred_class || 10}
        </Link>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Quizzes Taken', val: data?.stats?.totalAttempts ?? 0 },
          { label: 'Average Score', val: `${data?.stats?.avgScore ?? 0}%` },
          { label: 'Saved Bookmarks', val: data?.stats?.totalBookmarks ?? 0 },
          { label: 'Chapters Studied', val: data?.stats?.chaptersStudied ?? 0 },
        ].map((m) => (
          <div key={m.label} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5">
            <div className="text-2xl font-extrabold text-electric-600 dark:text-sky-400">{m.val}</div>
            <div className="text-xs font-semibold text-slate-500 mt-1">{m.label}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="h-48 rounded-2xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
      ) : (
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
    </div>
  );
}
