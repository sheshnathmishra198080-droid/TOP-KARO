import React, { useEffect, useState } from 'react';
import { Calendar, Download, Edit3, Printer, Save } from 'lucide-react';
import { downloadAuthenticatedFile } from '../../lib/api';
import { getOrCreatePlannerGuestKey, plannerFetch } from '../../lib/plannerApi';
import { useApp } from '../../context/AppContext';

export default function PlannerTimetables({ activePlan, onStateUpdated }) {
  const { notify } = useApp();
  const [subView, setSubView] = useState('daily'); // daily | weekly | monthly | calendar
  const [editing, setEditing] = useState(false);
  const [editableDaily, setEditableDaily] = useState(activePlan?.dailyTimetable || []);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setEditableDaily(activePlan?.dailyTimetable || []);
  }, [activePlan]);

  if (!activePlan) return null;

  async function handleSaveTimetable() {
    setSaving(true);
    try {
      const nextState = await plannerFetch('/api/planner/timetable', {
        method: 'PUT',
        body: JSON.stringify({ dailyTimetable: editableDaily }),
      });
      setEditing(false);
      onStateUpdated(nextState);
      notify('Custom daily timetable saved!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Sub-navigation & Export */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'daily', label: 'Daily Timetable' },
            { id: 'weekly', label: 'Weekly (Mon–Sun)' },
            { id: 'monthly', label: 'Monthly Milestones' },
            { id: 'calendar', label: 'Full Exam Calendar' },
          ].map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setSubView(v.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                subView === v.id
                  ? 'bg-electric-600 text-white'
                  : 'bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              downloadAuthenticatedFile(
                `/api/planner/plans/${activePlan.id}/pdf`,
                `topkaro-study-plan-v${activePlan.version || 1}.pdf`,
                { 'X-Planner-Guest': getOrCreatePlannerGuestKey() }
              ).catch((err) => notify(err.message, 'error'))
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-navy-900 dark:bg-electric-600 text-white text-xs font-bold"
          >
            <Download className="w-3.5 h-3.5" /> Full Plan PDF
          </button>
          <button
            type="button"
            onClick={() =>
              downloadAuthenticatedFile(
                `/api/planner/plans/${activePlan.id}/weekly-pdf`,
                `topkaro-weekly-schedule-v${activePlan.version || 1}.pdf`,
                { 'X-Planner-Guest': getOrCreatePlannerGuestKey() }
              ).catch((err) => notify(err.message, 'error'))
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
          >
            <Download className="w-3.5 h-3.5" /> Weekly PDF
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </button>
        </div>
      </div>

      {/* DAILY TIMETABLE */}
      {subView === 'daily' && (
        <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-navy-900 dark:text-white">
                Conflict-Free Daily Timetable ({activePlan.analysis?.weekdayFreeMinutes} min study budget)
              </h3>
              <p className="text-xs text-slate-500">
                Built from your actual wake-up, school, travel, coaching, meal, homework, and sleep boundaries.
              </p>
            </div>
            {editing ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditableDaily(activePlan.dailyTimetable);
                    setEditing(false);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveTimetable}
                  className="inline-flex items-center gap-1 px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                >
                  <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-50 dark:hover:bg-navy-800"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit Timetable
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-xs uppercase">
                  <th className="py-2.5 pr-4">Time</th>
                  <th className="py-2.5 pr-4">Duration</th>
                  <th className="py-2.5 pr-4">Activity / Subject</th>
                  <th className="py-2.5 pr-4">Target &amp; Expected Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {editableDaily.map((slot, idx) => {
                  const isStudy = ['study', 'revision', 'practice', 'test'].includes(slot.task_type);
                  return (
                    <tr key={idx} className={isStudy ? 'bg-electric-50/40 dark:bg-electric-600/10' : ''}>
                      <td className="py-3 pr-4 font-mono text-xs font-bold whitespace-nowrap text-navy-900 dark:text-sky-300">
                        {slot.display_time || `${slot.start_time}–${slot.end_time}`}
                      </td>
                      <td className="py-3 pr-4 text-xs font-semibold text-slate-500 whitespace-nowrap">
                        {slot.duration_minutes} min
                      </td>
                      <td className="py-3 pr-4">
                        {editing ? (
                          <input
                            value={slot.title}
                            onChange={(e) =>
                              setEditableDaily((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, title: e.target.value } : it))
                              )
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-navy-800 px-2.5 py-1 text-xs font-bold"
                          />
                        ) : (
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                slot.task_type === 'study'
                                  ? 'bg-electric-600 text-white'
                                  : slot.task_type === 'revision'
                                  ? 'bg-amber-500 text-navy-950'
                                  : slot.task_type === 'practice'
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-200 dark:bg-navy-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {slot.task_type}
                            </span>
                            <span className="font-bold text-navy-900 dark:text-white">{slot.title}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-300">
                        {editing ? (
                          <input
                            value={slot.outcome}
                            onChange={(e) =>
                              setEditableDaily((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, outcome: e.target.value } : it))
                              )
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-navy-800 px-2.5 py-1 text-xs"
                          />
                        ) : (
                          <>
                            <div>{slot.outcome}</div>
                            {slot.reason && <div className="text-[11px] text-slate-400 mt-0.5">Why: {slot.reason}</div>}
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* WEEKLY TIMETABLE */}
      {subView === 'weekly' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(activePlan.weeklyTimetable || []).map((day) => (
            <div
              key={day.day}
              className={`rounded-2xl border p-5 space-y-3 ${
                day.isWeekend
                  ? 'bg-electric-50/50 dark:bg-navy-900 border-electric-200 dark:border-electric-700'
                  : 'bg-white dark:bg-navy-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-base text-navy-900 dark:text-white">{day.day}</h3>
                <span className="px-2.5 py-0.5 rounded-lg bg-navy-900 dark:bg-electric-600 text-white text-[11px] font-bold">
                  {day.availableMinutes} min
                </span>
              </div>
              <div className="space-y-2.5">
                {day.blocks.map((b, i) => (
                  <div key={i} className="p-3 rounded-xl bg-white dark:bg-navy-800 border border-slate-200/70 dark:border-slate-700 text-xs space-y-1">
                    <div className="font-bold text-electric-600 dark:text-sky-400">{b.focus}</div>
                    <div className="font-bold text-navy-900 dark:text-white">{b.chapter}</div>
                    <div className="text-slate-500 dark:text-slate-400">{b.activity}</div>
                  </div>
                ))}
              </div>
              <div className="text-[11px] text-slate-500 pt-1">{day.restNote}</div>
            </div>
          ))}
        </div>
      )}

      {/* MONTHLY TIMETABLE */}
      {subView === 'monthly' && (
        <div className="space-y-4">
          {(activePlan.monthlyTimetable || []).map((m) => (
            <div
              key={m.monthIndex}
              className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-extrabold text-navy-900 dark:text-white">{m.label}</h3>
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  Target Syllabus Readiness: {m.targetCompletionPct}%
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-navy-800 rounded-full h-2.5 overflow-hidden">
                <div className="bg-electric-600 h-2.5 rounded-full" style={{ width: `${m.targetCompletionPct}%` }} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-800 space-y-1.5">
                  <div className="font-bold uppercase text-electric-600">Chapters to Cover</div>
                  <ul className="list-disc list-inside space-y-0.5 text-slate-700 dark:text-slate-300">
                    {(m.chaptersToComplete || []).slice(0, 6).map((ch, idx) => (
                      <li key={idx}>{ch}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-800 space-y-1">
                  <div className="font-bold uppercase text-amber-600">Revision Milestone</div>
                  <p className="text-slate-700 dark:text-slate-300">{m.revisionMilestone}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-800 space-y-1">
                  <div className="font-bold uppercase text-emerald-600">Test &amp; Mock Schedule</div>
                  <p className="text-slate-700 dark:text-slate-300">{m.testSchedule}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULL PREPARATION CALENDAR */}
      {subView === 'calendar' && (
        <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-electric-600" />
            <h3 className="text-lg font-extrabold text-navy-900 dark:text-white">
              Full Preparation Calendar (Start to Exam Date: {activePlan.analysis?.targetExamDate})
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[540px] overflow-y-auto pr-1">
            {(activePlan.calendar || []).map((day) => (
              <div
                key={day.date}
                className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                  day.isTestDay
                    ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700'
                    : day.isMockDay
                    ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-700'
                    : 'bg-slate-50 dark:bg-navy-800/70 border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="text-navy-900 dark:text-white">{day.date} (Day {day.dayNumber})</span>
                  <span className="text-electric-600 dark:text-sky-400">{day.daysRemaining}d left</span>
                </div>
                <div className="font-extrabold text-navy-800 dark:text-amber-300">{day.phaseTag}</div>
                <div className="text-slate-600 dark:text-slate-300">{day.focusSummary}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
