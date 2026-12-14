import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  Bot,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  Download,
  History,
  Layers,
  Printer,
  RefreshCw,
  Settings,
  Share2,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { downloadAuthenticatedFile } from '../lib/api';
import { getOrCreatePlannerGuestKey, plannerFetch } from '../lib/plannerApi';
import { useApp } from '../context/AppContext';
import PlannerOnboarding from '../components/planner/PlannerOnboarding';
import PlannerTimetables from '../components/planner/PlannerTimetables';
import PlannerTrackerAndRevision from '../components/planner/PlannerTrackerAndRevision';
import { PlannerAssistantChat, PlannerWeaknessPanel } from '../components/planner/PlannerWeaknessAndAssistant';

export default function PlannerPage() {
  const { user, notify } = useApp();
  const [searchParams] = useSearchParams();
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'dashboard');
  const [missedModalTask, setMissedModalTask] = useState(null);

  // Customize form state
  const [customForm, setCustomForm] = useState(null);
  const [savingCustom, setSavingCustom] = useState(false);

  function loadState() {
    setLoading(true);
    plannerFetch('/api/planner/state')
      .then((res) => {
        setState(res);
        if (res.hasProfile && res.profile) {
          setCustomForm({
            wake_time: res.profile.wake_time,
            sleep_time: res.profile.sleep_time,
            school_start: res.profile.school_start,
            school_end: res.profile.school_end,
            travel_minutes: res.profile.travel_minutes,
            homework_minutes: res.profile.homework_minutes,
            weekend_extra_hours: res.profile.weekend_extra_hours,
            target_exam_date: res.profile.target_exam_date,
            preferred_time: res.profile.preferred_time,
            session_length_minutes: res.profile.session_length_minutes,
            subject_rotation: res.profile.subject_rotation,
            weak_subjects: res.profile.weak_subjects || [],
            strong_subjects: res.profile.strong_subjects || [],
            custom_requirements: res.profile.custom_requirements || '',
            math_level: res.profile.math_level || 'standard',
            hindi_course: res.profile.hindi_course || 'A',
            explanation_level: res.profile.explanation_level || 'standard',
            teaching_order: res.profile.teaching_order || 'step_by_step',
            example_preference: res.profile.example_preference || 'theory_first',
            target_score: res.profile.target_score || 95,
            reminder_frequency: res.profile.reminder_frequency || 'daily',
          });
        }
      })
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    document.title = 'Personal AI Study Planner — TOP KARO';
    loadState();
  }, [user]);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t) setActiveTab(t);
  }, [searchParams]);

  async function handleTaskComplete(taskId, nextStatus) {
    try {
      const res = await plannerFetch(`/api/planner/tasks/${taskId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setState(res.state);
      notify(nextStatus === 'completed' ? 'Target completed! Great consistency.' : 'Task reopened.', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleMissedResolution(action) {
    if (!missedModalTask) return;
    try {
      const res = await plannerFetch(`/api/planner/tasks/${missedModalTask.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'missed', missedAction: action }),
      });
      setState(res.state);
      setMissedModalTask(null);
      notify(res.adjustment?.message || 'Schedule adjusted.', 'info');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleSaveCustomization(e) {
    e.preventDefault();
    setSavingCustom(true);
    try {
      const next = await plannerFetch('/api/planner/profile', {
        method: 'PATCH',
        body: JSON.stringify(customForm),
      });
      setState(next);
      notify('Plan updated cleanly for changed requirements!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingCustom(false);
    }
  }

  async function handleRestoreVersion(planId) {
    try {
      const next = await plannerFetch(`/api/planner/plans/${planId}/restore`, { method: 'POST' });
      setState(next);
      notify('Previous plan version restored!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleSharePlan() {
    if (!state?.activePlan) return;
    try {
      const shareData = await plannerFetch(`/api/planner/plans/${state.activePlan.id}/share`);
      const textSummary = [
        `TOP KARO Study Plan (${state.profile.board} Class ${state.profile.class_number} · Exam ${state.profile.target_exam_date})`,
        shareData.title ? `Strategy: ${shareData.title}` : '',
        shareData.roadmap?.overallStrategy || '',
        `Explore free at: ${window.location.origin}/planner`,
      ]
        .filter(Boolean)
        .join('\n');
      await navigator.clipboard.writeText(textSummary);
      notify('Study plan summary copied to clipboard!', 'success');
    } catch (err) {
      notify(err.message || 'Could not copy plan summary.', 'error');
    }
  }

  async function handleClearGuestData() {
    try {
      await plannerFetch('/api/planner/guest', { method: 'DELETE' });
      localStorage.removeItem('topkaro_planner_guest_key');
      notify('Cleared local & guest planner data.', 'info');
      loadState();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 space-y-4">
        <div className="h-44 rounded-3xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
        <div className="h-64 rounded-3xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
      </div>
    );
  }

  if (!state?.hasProfile || showOnboarding) {
    return (
      <PlannerOnboarding
        existingProfile={state?.profile || null}
        existingChapters={state?.chapterProgress || []}
        onPlanGenerated={(newState) => {
          setState(newState);
          setShowOnboarding(false);
          setActiveTab('dashboard');
          if (newState.profile) {
            setCustomForm({
              wake_time: newState.profile.wake_time,
              sleep_time: newState.profile.sleep_time,
              school_start: newState.profile.school_start,
              school_end: newState.profile.school_end,
              travel_minutes: newState.profile.travel_minutes,
              homework_minutes: newState.profile.homework_minutes,
              weekend_extra_hours: newState.profile.weekend_extra_hours,
              target_exam_date: newState.profile.target_exam_date,
              preferred_time: newState.profile.preferred_time,
              session_length_minutes: newState.profile.session_length_minutes,
              subject_rotation: newState.profile.subject_rotation,
              weak_subjects: newState.profile.weak_subjects || [],
              strong_subjects: newState.profile.strong_subjects || [],
              custom_requirements: newState.profile.custom_requirements || '',
              math_level: newState.profile.math_level || 'standard',
              hindi_course: newState.profile.hindi_course || 'A',
              explanation_level: newState.profile.explanation_level || 'standard',
              teaching_order: newState.profile.teaching_order || 'step_by_step',
              example_preference: newState.profile.example_preference || 'theory_first',
              target_score: newState.profile.target_score || 95,
              reminder_frequency: newState.profile.reminder_frequency || 'daily',
            });
          }
        }}
        onCancel={state?.hasProfile ? () => setShowOnboarding(false) : null}
      />
    );
  }

  const { profile, activePlan, planVersions, chapterProgress, tasks, revisions, weaknessAnalysis, availableQuizzes, messages, providerStatus } = state;
  const analysis = activePlan?.analysis || {};
  const roadmap = activePlan?.roadmap || {};
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayTasks = tasks.filter((t) => t.task_date === todayStr);
  const displayTasks = todayTasks.length > 0 ? todayTasks : tasks.slice(0, 6);

  // Per-subject completion calculation
  const subjectStats = (profile.selected_subjects || []).map((subjName) => {
    const chs = chapterProgress.filter((c) => c.subject_name === subjName);
    const done = chs.filter((c) => ['test_completed', 'fully_revised'].includes(c.status)).length;
    const partial = chs.filter((c) => ['learning', 'first_revision', 'practice_done'].includes(c.status)).length;
    const pct = chs.length > 0 ? Math.round(((done + partial * 0.5) / chs.length) * 100) : 0;
    return { name: subjName, total: chs.length, done, partial, pct };
  });

  const tabs = [
    { id: 'dashboard', label: 'Dashboard & Today', icon: Layers },
    { id: 'roadmap', label: 'Roadmap & Subject Strategy', icon: Compass },
    { id: 'timetables', label: 'Timetables & Calendar', icon: Calendar },
    { id: 'tracker', label: 'Chapters & Revision', icon: BookOpen },
    { id: 'weakness', label: 'Weakness AI & Quizzes', icon: ClipboardCheck },
    { id: 'assistant', label: 'AI Study Assistant', icon: Bot },
    { id: 'customize', label: 'Customize & History', icon: Settings },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Guest Account Sync Notice */}
      {!user && (
        <div className="rounded-2xl bg-electric-50 dark:bg-navy-900 border border-electric-200 dark:border-electric-700 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 font-semibold text-navy-900 dark:text-sky-200">
            <UserCheck className="w-4 h-4 text-electric-600" />
            Previewing in Guest Mode — your plan is saved in this browser. Sign in to sync across devices and link live quiz history.
          </div>
          <Link to="/login" className="px-3.5 py-1.5 rounded-xl bg-electric-600 text-white font-bold">
            Sign In / Save Plan
          </Link>
        </div>
      )}

      {/* Top Strategy Hero & Countdown */}
      <div className="gradient-hero rounded-3xl p-6 sm:p-8 text-white space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
              <Sparkles className="w-4 h-4 text-amber-300" /> TOP KARO — Personal AI Study Planner · Version {activePlan?.version || 1}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Your Goals. Your Schedule. Your Personal Study Strategy.
            </h1>
            <p className="text-slate-200 text-xs sm:text-sm">
              {profile.board} Class {profile.class_number} ({profile.academic_session}) · {profile.exam_type} · {providerStatus?.label}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowOnboarding(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Re-Run Onboarding
            </button>
            {activePlan && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    downloadAuthenticatedFile(
                      `/api/planner/plans/${activePlan.id}/pdf`,
                      `topkaro-study-plan-v${activePlan.version || 1}.pdf`,
                      { 'X-Planner-Guest': getOrCreatePlannerGuestKey() }
                    ).catch((err) => notify(err.message, 'error'))
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-navy-900 text-xs font-bold"
                >
                  <Download className="w-3.5 h-3.5 text-electric-600" /> Export PDF
                </button>
                <button
                  type="button"
                  onClick={handleSharePlan}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold"
                >
                  <Share2 className="w-3.5 h-3.5" /> Share
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
              </>
            )}
          </div>
        </div>

        {/* Countdown & Progress Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="rounded-2xl bg-navy-950/60 border border-white/10 p-4">
            <div className="text-2xl font-extrabold text-amber-300">{analysis.daysToExam ?? '-'} Days</div>
            <div className="text-[11px] text-slate-300">Until {profile.exam_type} ({profile.target_exam_date})</div>
          </div>
          <div className="rounded-2xl bg-navy-950/60 border border-white/10 p-4">
            <div className="text-2xl font-extrabold text-emerald-300">{analysis.completionPct ?? 0}%</div>
            <div className="text-[11px] text-slate-300">{analysis.fullyDone || 0}/{analysis.totalChapters || 0} Chapters Ready</div>
          </div>
          <div className="rounded-2xl bg-navy-950/60 border border-white/10 p-4">
            <div className="text-2xl font-extrabold text-sky-300">{analysis.weekdayFreeMinutes || 0}m</div>
            <div className="text-[11px] text-slate-300">Weekday Free Self-Study</div>
          </div>
          <div className="rounded-2xl bg-navy-950/60 border border-white/10 p-4">
            <div className="text-2xl font-extrabold text-white">{analysis.sleepHours || '-'} hrs</div>
            <div className="text-[11px] text-slate-300">Protected Sleep Window</div>
          </div>
          <div className="rounded-2xl bg-navy-950/60 border border-white/10 p-4">
            <div className="text-2xl font-extrabold text-rose-300">{weaknessAnalysis?.findings?.length || 0}</div>
            <div className="text-[11px] text-slate-300">Detected Focus Areas</div>
          </div>
        </div>

        {/* Feasibility & Well-being Notice */}
        {analysis.feasibilityMessage && (
          <div
            className={`rounded-2xl px-4 py-3 text-xs border ${
              analysis.feasibilityStatus === 'intensive_tradeoff'
                ? 'bg-amber-500/20 border-amber-400/40 text-amber-100'
                : 'bg-white/10 border-white/15 text-slate-100'
            }`}
          >
            <strong>Strategy Reality Check:</strong> {analysis.feasibilityMessage}
            {analysis.warnings?.length > 0 && (
              <div className="mt-1 text-amber-200">{analysis.warnings.join(' ')}</div>
            )}
          </div>
        )}
      </div>

      {/* Main Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${
                activeTab === t.id
                  ? 'border-electric-600 text-electric-600 dark:text-sky-400 bg-electric-50/70 dark:bg-electric-600/15'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: DASHBOARD & TODAY */}
      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Today's Study Targets */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Today’s Actionable Study Targets</h2>
                  <p className="text-xs text-slate-500">Mark completed tasks or click "Missed" to adjust your schedule safely without overload.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('timetables')}
                  className="text-xs font-bold text-electric-600 hover:underline"
                >
                  Full Timetable →
                </button>
              </div>

              <div className="space-y-3">
                {displayTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      task.status === 'completed'
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800'
                        : task.status === 'rescheduled' || task.status === 'missed'
                        ? 'bg-slate-100 dark:bg-navy-800/50 border-slate-200 dark:border-slate-700 opacity-75'
                        : 'bg-slate-50 dark:bg-navy-800/60 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-electric-600 dark:text-sky-400">
                          {task.task_date} · {task.start_time}–{task.end_time}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white dark:bg-navy-900 text-[10px] font-bold uppercase">
                          {task.task_type} ({task.duration_minutes}m)
                        </span>
                      </div>
                      <div className={`font-bold text-sm ${task.status === 'completed' ? 'line-through text-slate-500' : 'text-navy-900 dark:text-white'}`}>
                        {task.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{task.outcome}</div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {task.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleTaskComplete(task.id, 'completed')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                          </button>
                          <button
                            type="button"
                            onClick={() => setMissedModalTask(task)}
                            className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold"
                          >
                            Missed?
                          </button>
                        </>
                      )}
                      {task.status === 'completed' && (
                        <button
                          type="button"
                          onClick={() => handleTaskComplete(task.id, 'pending')}
                          className="px-3 py-1.5 rounded-xl border border-emerald-300 text-emerald-700 text-xs font-bold"
                        >
                          Completed ✓
                        </button>
                      )}
                      {task.status === 'rescheduled' && (
                        <span className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-navy-700 text-xs font-bold">
                          Rescheduled
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Subject-Wise Progress & Revision Reminders */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Subject-Wise Progress</h2>
              <div className="space-y-3">
                {subjectStats.map((s) => (
                  <div key={s.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-navy-900 dark:text-white">{s.name}</span>
                      <span className="text-slate-500">
                        {s.pct}% ({s.done} done · {s.partial} in progress / {s.total} total)
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-navy-800 overflow-hidden">
                      <div className="h-2.5 rounded-full bg-electric-600 transition-all" style={{ width: `${s.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Upcoming Revision Reminders</h2>
                <button type="button" onClick={() => setActiveTab('tracker')} className="text-xs font-bold text-electric-600 hover:underline">
                  All Revisions →
                </button>
              </div>
              <div className="space-y-2">
                {revisions
                  .filter((r) => r.status === 'pending')
                  .slice(0, 4)
                  .map((r) => (
                    <div key={r.id} className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800 text-xs flex items-center justify-between gap-2">
                      <div>
                        <div className="font-bold text-navy-900 dark:text-white">{r.subject_name}: {r.chapter_title}</div>
                        <div className="text-slate-500">{r.priority_reason}</div>
                      </div>
                      <span className="font-bold text-amber-600 shrink-0">{r.scheduled_date}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 13-POINT ROADMAP & SUBJECT STRATEGIES */}
      {activeTab === 'roadmap' && (
        <div className="space-y-8">
          <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">Complete Personalized Preparation Roadmap</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              {[
                ['1. Overall Strategy', roadmap.overallStrategy],
                ['2. Syllabus Completion Strategy', roadmap.syllabusCompletionStrategy],
                ['3. Chapter-Wise Strategy', roadmap.chapterWiseStrategy],
                ['4. Daily Targets Strategy', roadmap.dailyTargetsSummary],
                ['5. Weekly Targets Strategy', roadmap.weeklyTargetsSummary],
                ['6. Monthly Targets Strategy', roadmap.monthlyTargetsSummary],
                ['7. Spaced Revision Strategy', roadmap.revisionStrategy],
                ['8. Practice Questions (Your Resources)', roadmap.practiceQuestionStrategy],
                ['9. Sample Paper Strategy', roadmap.samplePaperStrategy],
                ['10. Mock Test Strategy', roadmap.mockTestStrategy],
                ['11. Weak Chapter Improvement Strategy', roadmap.weakChapterStrategy],
                ['12. Final Exam Preparation Strategy', roadmap.finalExamStrategy],
              ].map(([title, body]) => (
                <div key={title} className="p-4 rounded-2xl bg-slate-50 dark:bg-navy-800/70 border border-slate-200/70 dark:border-slate-700 space-y-1">
                  <div className="font-extrabold text-electric-600 dark:text-sky-400 text-xs uppercase">{title}</div>
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">13. Subject-Specific Preparation Strategies</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(activePlan?.subjectStrategies || []).map((st) => (
                <div
                  key={st.subject}
                  className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-extrabold text-navy-900 dark:text-white">{st.subject}</h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-electric-50 dark:bg-electric-600/20 text-electric-600 dark:text-sky-300 text-[11px] font-bold">
                      {st.priorityTag}
                    </span>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-xs text-slate-700 dark:text-slate-300">
                    {st.pillars.map((p, idx) => (
                      <li key={idx}>{p}</li>
                    ))}
                  </ul>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800 text-xs">
                    <strong>Weekly Drill:</strong> {st.weeklyPracticeFocus}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TIMETABLES & CALENDAR */}
      {activeTab === 'timetables' && (
        <PlannerTimetables activePlan={activePlan} onStateUpdated={setState} />
      )}

      {/* TAB 4: CHAPTER TRACKER & REVISION */}
      {activeTab === 'tracker' && (
        <PlannerTrackerAndRevision
          profile={profile}
          chapterProgress={chapterProgress}
          revisions={revisions}
          availableQuizzes={availableQuizzes}
          onStateUpdated={setState}
        />
      )}

      {/* TAB 5: AI WEAKNESS DETECTION & QUIZZES */}
      {activeTab === 'weakness' && (
        <PlannerWeaknessPanel
          profile={profile}
          weaknessAnalysis={weaknessAnalysis}
          availableQuizzes={availableQuizzes}
        />
      )}

      {/* TAB 6: DAILY AI STUDY ASSISTANT */}
      {activeTab === 'assistant' && (
        <PlannerAssistantChat
          providerStatus={providerStatus}
          messages={messages || []}
          onMessagesUpdated={(msgs) => setState((prev) => ({ ...prev, messages: msgs }))}
        />
      )}

      {/* TAB 7: CUSTOMIZE & VERSION HISTORY */}
      {activeTab === 'customize' && customForm && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveCustomization}
            className="lg:col-span-7 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4"
          >
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">
              Customize Schedule, Exam Dates &amp; Preferences
            </h2>
            <p className="text-xs text-slate-500">
              Updating these recalculates affected timetable slots while keeping all your chapter statuses and completed revisions intact.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-500 mb-1">Wake Time</label>
                <input type="time" value={customForm.wake_time} onChange={(e) => setCustomForm({ ...customForm, wake_time: e.target.value })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 font-semibold" />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Sleep Time</label>
                <input type="time" value={customForm.sleep_time} onChange={(e) => setCustomForm({ ...customForm, sleep_time: e.target.value })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 font-semibold" />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Target Exam Date</label>
                <input type="date" value={customForm.target_exam_date} onChange={(e) => setCustomForm({ ...customForm, target_exam_date: e.target.value })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 font-semibold" />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Homework (min)</label>
                <input type="number" min={0} value={customForm.homework_minutes} onChange={(e) => setCustomForm({ ...customForm, homework_minutes: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 font-semibold" />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Weekend Extra (hrs)</label>
                <input type="number" step={0.5} min={0} value={customForm.weekend_extra_hours} onChange={(e) => setCustomForm({ ...customForm, weekend_extra_hours: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 font-semibold" />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Session Length</label>
                <select value={customForm.session_length_minutes} onChange={(e) => setCustomForm({ ...customForm, session_length_minutes: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 font-semibold">
                  <option value={25}>25 min</option>
                  <option value={40}>40 min</option>
                  <option value={45}>45 min</option>
                  <option value={60}>60 min</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Explanation Depth</label>
                <select value={customForm.explanation_level || 'standard'} onChange={(e) => setCustomForm({ ...customForm, explanation_level: e.target.value })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 font-semibold">
                  <option value="beginner">Beginner</option>
                  <option value="standard">Standard CBSE</option>
                  <option value="detailed">Detailed + Mistakes</option>
                  <option value="advanced">Supplementary Advanced</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Target Score (%)</label>
                <input type="number" min={50} max={100} value={customForm.target_score || 95} onChange={(e) => setCustomForm({ ...customForm, target_score: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 font-semibold" />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Hindi Course / Level</label>
                <select value={customForm.hindi_course || 'A'} onChange={(e) => setCustomForm({ ...customForm, hindi_course: e.target.value })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 font-semibold">
                  <option value="A">Hindi Course A (002)</option>
                  <option value="B">Hindi Course B (085)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Personal Study Preferences / Notes</label>
              <textarea
                rows={2}
                value={customForm.custom_requirements}
                onChange={(e) => setCustomForm({ ...customForm, custom_requirements: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                disabled={savingCustom}
                className="px-5 py-2.5 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-xs font-bold"
              >
                {savingCustom ? 'Regenerating Affected Plan...' : 'Update & Save New Plan Version'}
              </button>

              {!user && (
                <button
                  type="button"
                  onClick={handleClearGuestData}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-950/30"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear Guest Planner Data
                </button>
              )}
            </div>
          </form>

          {/* Plan Version History & Restore */}
          <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
              <History className="w-5 h-5 text-electric-600" /> Saved Plan Versions ({planVersions?.length || 0})
            </h2>
            <div className="space-y-2.5 max-h-96 overflow-y-auto">
              {(planVersions || []).map((pv) => (
                <div
                  key={pv.id}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                    pv.is_active
                      ? 'bg-electric-50 dark:bg-electric-600/20 border-electric-300 dark:border-electric-600'
                      : 'bg-slate-50 dark:bg-navy-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="font-bold text-navy-900 dark:text-white">
                      v{pv.version} · {pv.title}
                    </div>
                    <div className="text-slate-500">{pv.created_at}</div>
                  </div>
                  {pv.is_active ? (
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold">Active</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRestoreVersion(pv.id)}
                      className="px-3 py-1.5 rounded-lg bg-navy-900 text-white font-bold hover:opacity-90"
                    >
                      Restore
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MISSED TARGET SMART ADJUSTMENT MODAL */}
      {missedModalTask && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-navy-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" /> Adjust Missed Target
              </h3>
              <button type="button" onClick={() => setMissedModalTask(null)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-navy-800">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Missing a session happens! We will NOT dump an impossible backlog onto tomorrow. Choose how to adapt <strong>“{missedModalTask.title}”</strong>:
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => handleMissedResolution('reschedule_next_buffer')}
                className="w-full text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-electric-500 bg-slate-50 dark:bg-navy-800 text-xs space-y-0.5"
              >
                <div className="font-bold text-navy-900 dark:text-white">1. Smart Reschedule to Next Available Buffer</div>
                <div className="text-slate-500">Checks real free capacity over the next 7 days / weekend before placing.</div>
              </button>
              <button
                type="button"
                onClick={() => handleMissedResolution('split_micro')}
                className="w-full text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-electric-500 bg-slate-50 dark:bg-navy-800 text-xs space-y-0.5"
              >
                <div className="font-bold text-navy-900 dark:text-white">2. Split into 2 Shorter Micro-Sessions</div>
                <div className="text-slate-500">Breaks the missed {missedModalTask.duration_minutes}m target into two lighter sessions across the week.</div>
              </button>
              <button
                type="button"
                onClick={() => handleMissedResolution('replace_deprioritize')}
                className="w-full text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-rose-400 bg-slate-50 dark:bg-navy-800 text-xs space-y-0.5"
              >
                <div className="font-bold text-navy-900 dark:text-white">3. Skip &amp; Protect Exam Revision Deadline</div>
                <div className="text-slate-500">Drops this slot from backlog so high-priority chapters and sleep stay intact.</div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
