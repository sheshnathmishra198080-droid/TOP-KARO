import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bot, ClipboardCheck, Cpu, Send, Sparkles } from 'lucide-react';
import { plannerFetch } from '../../lib/plannerApi';
import { useApp } from '../../context/AppContext';

export function PlannerWeaknessPanel({ profile, weaknessAnalysis, availableQuizzes }) {
  const findings = weaknessAnalysis?.findings || [];
  const weakSet = new Set((profile.weak_subjects || []).map((s) => s.toLowerCase()));

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" /> AI Weakness Detection &amp; Improvement Strategy
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              {weaknessAnalysis?.summaryMessage}
            </p>
          </div>
        </div>

        {findings.length === 0 ? (
          <div className="p-6 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 text-sm font-semibold">
            No critical weak chapters flagged yet! Take any chapter quiz below or mark tricky chapters as "Difficult" in the Chapter Tracker to get targeted recovery plans.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {findings.map((f, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-navy-800/60 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-electric-600 dark:text-sky-400">
                      {f.subject} · {f.chapter}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        f.severity === 'high' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {f.severity === 'high' ? 'High Priority Focus' : 'Growth Opportunity'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-700 dark:text-slate-200">
                    <strong className="text-navy-900 dark:text-white">Why this was flagged:</strong> {f.why}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-navy-900 p-3 rounded-xl border border-slate-200/70 dark:border-slate-700">
                    <strong className="text-emerald-700 dark:text-emerald-400">Recommended Strategy:</strong> {f.recommendation}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {f.actionLink && (
                    <Link
                      to={f.actionLink}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-xs font-bold"
                    >
                      <ClipboardCheck className="w-3.5 h-3.5" /> {f.actionLabel}
                    </Link>
                  )}
                  {f.chapterLink && (
                    <Link
                      to={f.chapterLink}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
                    >
                      Study Notes &amp; Solutions
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Connected Personalized Quizzes */}
      <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-electric-600" /> Personalized Quizzes for Class {profile.class_number}
        </h2>
        <p className="text-xs text-slate-500">
          Scores from these verified syllabus-aligned quizzes automatically sync back to adjust your revision intervals and weakness profile.
        </p>

        {availableQuizzes.length === 0 ? (
          <div className="text-sm text-slate-500">
            Browse <Link to="/quizzes" className="text-electric-600 font-bold underline">all TOP KARO quizzes</Link> or use Quick Revision flashcards for your class.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableQuizzes.map((q) => {
              const isWeakPriority = weakSet.has(q.subject_name.toLowerCase());
              return (
                <Link
                  key={q.id}
                  to={`/quizzes/${q.id}`}
                  className="rounded-2xl border border-slate-200 dark:border-slate-700 p-4 card-hover bg-slate-50/70 dark:bg-navy-800/60 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-electric-600 dark:text-sky-400">{q.subject_name}</span>
                      {isWeakPriority && (
                        <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold">Recommended</span>
                      )}
                    </div>
                    <div className="font-bold text-sm text-navy-900 dark:text-white mt-1">{q.title}</div>
                    <div className="text-[11px] text-slate-500 mt-1">{q.question_count} Verified Questions · Practice &amp; Exam Modes</div>
                  </div>
                  <span className="text-xs font-extrabold text-electric-600 dark:text-sky-400">Launch Targeted Quiz →</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function PlannerAssistantChat({ providerStatus, messages, onMessagesUpdated }) {
  const { notify } = useApp();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const quickPrompts = [
    'What should I study today?',
    'What should I revise?',
    'Which chapter should I complete next?',
    'I missed yesterday’s target. What should I do?',
    'I have an exam in 7 days. Make a revision strategy.',
    'How much syllabus is remaining?',
    'Am I following my preparation plan?',
    'What should I prioritize this week?',
  ];

  async function askAssistant(qText) {
    const q = (qText ?? input).trim();
    if (!q || sending) return;
    setSending(true);
    if (!qText) setInput('');
    try {
      const res = await plannerFetch('/api/planner/assistant', {
        method: 'POST',
        body: JSON.stringify({ question: q }),
      });
      onMessagesUpdated(res.messages);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
      {/* Header showing honest AI engine status */}
      <div className="bg-navy-900 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-electric-600 flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-extrabold text-sm sm:text-base">Daily AI Study Assistant</h2>
            <p className="text-[11px] text-sky-200">Answers strictly using your live profile, chapter progress, quiz scores, and exam countdown.</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-sky-200">
          <Cpu className="w-3.5 h-3.5 text-emerald-400" />
          {providerStatus?.label || 'Deterministic Personalization Engine'}
        </span>
      </div>

      {/* Prompt chips */}
      <div className="px-6 py-3 bg-slate-50 dark:bg-navy-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
        {quickPrompts.map((p) => (
          <button
            key={p}
            type="button"
            disabled={sending}
            onClick={() => askAssistant(p)}
            className="px-3 py-1.5 rounded-full bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 hover:border-electric-500 text-xs font-semibold text-navy-900 dark:text-slate-200 transition-colors"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div className="p-6 space-y-4 max-h-[420px] overflow-y-auto">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line leading-relaxed ${
                m.role === 'user'
                  ? 'bg-electric-600 text-white rounded-br-sm'
                  : 'bg-slate-100 dark:bg-navy-800 text-slate-800 dark:text-slate-100 rounded-bl-sm'
              }`}
            >
              {m.message}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="rounded-2xl px-4 py-2.5 bg-slate-100 dark:bg-navy-800 text-xs font-semibold text-slate-500 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 animate-spin text-electric-600" /> Analyzing your study plan...
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          askAssistant();
        }}
        className="p-4 border-t border-slate-200 dark:border-slate-800 flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about today's schedule, weak subjects, missed tasks, or exam strategy..."
          className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-sm font-bold disabled:opacity-50"
        >
          <Send className="w-4 h-4" /> Ask
        </button>
      </form>
    </div>
  );
}
