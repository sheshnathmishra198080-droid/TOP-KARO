import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Trophy,
  XCircle,
} from 'lucide-react';
import { apiFetch, formatDuration } from '../lib/api';
import { plannerFetch } from '../lib/plannerApi';
import { useApp } from '../context/AppContext';

const TYPE_LABELS = {
  mcq: 'Multiple Choice',
  true_false: 'True or False',
  fill_blank: 'Fill in the Blank',
  one_word: 'One-Word Answer',
  match_following: 'Match the Following',
  numerical: 'Numerical',
  assertion_reason: 'Assertion & Reason',
  case_based: 'Case / Source-Based',
};

export default function QuizPlayPage() {
  const { id } = useParams();
  const { toggleBookmark, notify } = useApp();

  const [quizMeta, setQuizMeta] = useState(null);
  const [questionStats, setQuestionStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Setup config
  const [phase, setPhase] = useState('setup'); // setup | active | results
  const [mode, setMode] = useState('practice'); // practice | exam
  const [difficulty, setDifficulty] = useState('all');
  const [questionCount, setQuestionCount] = useState(10);

  // Active quiz state
  const [session, setSession] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [marked, setMarked] = useState({});
  const [checkedFeedback, setCheckedFeedback] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Results state
  const [results, setResults] = useState(null);

  const answersRef = useRef(answers);
  answersRef.current = answers;
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const secondsLeftRef = useRef(secondsLeft);
  secondsLeftRef.current = secondsLeft;

  useEffect(() => {
    setLoading(true);
    apiFetch(`/api/quizzes/${id}`)
      .then((res) => {
        setQuizMeta(res.quiz);
        setQuestionStats(res.questionStats);
        document.title = `${res.quiz.title} | TOP KARO Quiz`;
      })
      .catch(() => setQuizMeta(null))
      .finally(() => setLoading(false));
  }, [id]);

  // Countdown timer when active
  useEffect(() => {
    if (phase !== 'active') return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'active' && session && secondsLeft === 0) {
      handleSubmitQuiz(true);
    }
  }, [phase, secondsLeft, session]);

  async function startQuiz(customQuestionIds = null) {
    try {
      const res = await apiFetch(`/api/quizzes/${id}/start`, {
        method: 'POST',
        body: JSON.stringify({
          mode,
          difficulty,
          count: customQuestionIds ? customQuestionIds.length : questionCount,
          questionIds: customQuestionIds,
        }),
      });
      if (!res.questions || res.questions.length === 0) {
        notify('No questions match the selected filter.', 'error');
        return;
      }
      setSession(res);
      setCurrentIdx(0);
      setAnswers({});
      setMarked({});
      setCheckedFeedback({});
      setResults(null);
      setSecondsLeft(res.durationSeconds);
      setPhase('active');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleCheckCurrent() {
    if (!session) return;
    const q = session.questions[currentIdx];
    const ans = answers[q.id];
    if (ans === undefined || ans === '') {
      notify('Please select or enter an answer first.', 'info');
      return;
    }
    try {
      const fb = await apiFetch(`/api/quizzes/${id}/check-question`, {
        method: 'POST',
        body: JSON.stringify({ questionId: q.id, answer: ans }),
      });
      setCheckedFeedback((prev) => ({ ...prev, [q.id]: fb }));
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleSubmitQuiz(auto = false) {
    if (submitting || !sessionRef.current) return;
    setSubmitting(true);
    try {
      const sess = sessionRef.current;
      const elapsed = Math.max(1, sess.durationSeconds - secondsLeftRef.current);
      const res = await apiFetch(`/api/quizzes/${id}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          mode: sess.mode,
          difficulty: sess.difficulty,
          questionIds: sess.questions.map((q) => q.id),
          answers: answersRef.current,
          timeTakenSeconds: elapsed,
        }),
      });
      setResults(res);
      setPhase('results');
      plannerFetch('/api/planner/sync-quiz', {
        method: 'POST',
        body: JSON.stringify({
          subjectName: res.subjectName,
          chapterTitle: res.chapterTitle,
          percentage: res.percentage,
        }),
      }).catch(() => {});
      if (auto) notify('Time up! Quiz submitted automatically.', 'info');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="h-64 rounded-3xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
      </div>
    );
  }

  if (!quizMeta) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold">Quiz not found</h1>
        <Link to="/quizzes" className="inline-block px-5 py-2.5 rounded-xl bg-electric-600 text-white text-sm font-semibold">
          Browse All Quizzes
        </Link>
      </div>
    );
  }

  // SETUP SCREEN
  if (phase === 'setup') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="gradient-hero rounded-3xl p-8 text-white space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-sky-300">
            {quizMeta.class_name} · {quizMeta.subject_name} · Ch {quizMeta.chapter_number}: {quizMeta.chapter_title}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">{quizMeta.title}</h1>
          <p className="text-slate-200 text-sm">{quizMeta.description}</p>
          <div className="pt-2 flex flex-wrap gap-2 text-xs font-bold">
            <span className="px-3 py-1 rounded-full bg-white/15">Pool: {questionStats?.total || 0} Verified Questions</span>
            <span className="px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-200">Easy: {questionStats?.easy || 0}</span>
            <span className="px-3 py-1 rounded-full bg-amber-400/20 text-amber-200">Medium: {questionStats?.medium || 0}</span>
            <span className="px-3 py-1 rounded-full bg-rose-400/20 text-rose-200">Hard: {questionStats?.hard || 0}</span>
            {Number(questionStats?.assertion_reason) > 0 && (
              <span className="px-3 py-1 rounded-full bg-purple-400/20 text-purple-200">Assertion-Reason: {questionStats.assertion_reason}</span>
            )}
            {Number(questionStats?.case_based) > 0 && (
              <span className="px-3 py-1 rounded-full bg-sky-400/20 text-sky-200">Case-Based: {questionStats.case_based}</span>
            )}
          </div>
        </div>

        <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
          {/* Mode */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">1. Choose Quiz Mode</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setMode('practice')}
                className={`text-left p-5 rounded-2xl border-2 transition-all ${
                  mode === 'practice'
                    ? 'border-electric-600 bg-electric-50/70 dark:bg-electric-600/15'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="font-extrabold text-navy-900 dark:text-white">Practice Mode</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Unlimited attempts, instant answer checking with explanations, and retry incorrect questions.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('exam')}
                className={`text-left p-5 rounded-2xl border-2 transition-all ${
                  mode === 'exam'
                    ? 'border-navy-900 dark:border-sky-400 bg-slate-100 dark:bg-navy-800'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="font-extrabold text-navy-900 dark:text-white">Exam Simulation Mode</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Strict exam interface with countdown timer and no answer reveals until final submission.
                </p>
              </button>
            </div>
          </div>

          {/* Length & Difficulty */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">2. Number of Questions</h2>
              <div className="flex gap-2">
                {[10, 20, 30].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuestionCount(cnt)}
                    className={`flex-1 py-2.5 rounded-xl font-bold text-sm border transition-colors ${
                      questionCount === cnt
                        ? 'bg-electric-600 border-electric-600 text-white'
                        : 'bg-slate-50 dark:bg-navy-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {cnt} Qs
                  </button>
                ))}
              </div>
              {questionStats && questionCount > questionStats.total && (
                <p className="text-[11px] text-amber-600 dark:text-amber-400">
                  This chapter currently has {questionStats.total} unique questions in the bank; all {questionStats.total} will be included without repeats.
                </p>
              )}
            </div>

            <div className="space-y-2.5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">3. Difficulty Level</h2>
              <div className="grid grid-cols-4 gap-2">
                {['all', 'easy', 'medium', 'hard'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`py-2.5 rounded-xl font-bold text-xs capitalize border transition-colors ${
                      difficulty === d
                        ? 'bg-navy-900 dark:bg-sky-500 border-navy-900 text-white dark:text-navy-950'
                        : 'bg-slate-50 dark:bg-navy-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
            <Link
              to={`/classes/${quizMeta.class_slug}/${quizMeta.subject_slug}/${quizMeta.chapter_slug}`}
              className="text-sm font-semibold text-slate-500 hover:text-electric-600"
            >
              ← Back to Chapter Notes
            </Link>
            <button
              type="button"
              onClick={() => startQuiz(null)}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-electric-600 hover:bg-electric-700 text-white font-extrabold text-sm shadow-glow"
            >
              <Play className="w-4 h-4" /> Start {mode === 'exam' ? 'Exam Simulation' : 'Practice Quiz'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // RESULTS SCREEN
  if (phase === 'results' && results) {
    const incorrectIds = results.breakdown.filter((b) => !b.isCorrect).map((b) => b.questionId);

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="gradient-hero rounded-3xl p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-300 text-xs font-bold uppercase">
              <Trophy className="w-4 h-4" /> Quiz Results · {results.mode === 'exam' ? 'Exam Simulation' : 'Practice Mode'}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">{results.quizTitle}</h1>
            <p className="text-slate-200 text-sm">
              {results.className} · {results.subjectName} · {results.chapterTitle}
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 border border-white/15 px-6 py-4 text-center shrink-0">
            <div className="text-4xl font-extrabold text-sky-300">{results.percentage}%</div>
            <div className="text-xs font-semibold text-slate-200 mt-1">
              Score: {results.score} / {results.totalMarks} Marks
            </div>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Total Questions', val: results.totalQuestions, color: 'text-navy-900 dark:text-white' },
            { label: 'Correct', val: results.correctCount, color: 'text-emerald-600' },
            { label: 'Incorrect', val: results.incorrectCount, color: 'text-rose-600' },
            { label: 'Unattempted', val: results.unattemptedCount, color: 'text-amber-600' },
            { label: 'Time Taken', val: formatDuration(results.timeTakenSeconds), color: 'text-electric-600 dark:text-sky-400' },
          ].map((m) => (
            <div key={m.label} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 text-center">
              <div className={`text-2xl font-extrabold ${m.color}`}>{m.val}</div>
              <div className="text-xs font-semibold text-slate-500 mt-1">{m.label}</div>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => startQuiz(null)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-sm font-bold"
          >
            <RefreshCw className="w-4 h-4" /> Generate New Question Set
          </button>
          {results.mode === 'practice' && incorrectIds.length > 0 && (
            <button
              type="button"
              onClick={() => startQuiz(incorrectIds)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-navy-950 text-sm font-bold"
            >
              <RotateCcw className="w-4 h-4" /> Retry {incorrectIds.length} Incorrect / Unattempted
            </button>
          )}
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold"
          >
            Change Mode / Settings
          </button>
        </div>

        {/* Detailed Question Breakdown */}
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">Question-by-Question Review</h2>
          {results.breakdown.map((b, i) => (
            <div
              key={b.questionId}
              className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-navy-900 dark:text-white">Q{i + 1}.</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-navy-800 text-[11px] font-bold">
                    {TYPE_LABELS[b.question_type] || b.question_type}
                  </span>
                  <span className="text-[11px] font-bold uppercase text-slate-400">{b.difficulty}</span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    b.status === 'correct'
                      ? 'bg-emerald-100 text-emerald-700'
                      : b.status === 'incorrect'
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {b.status === 'correct' ? <CheckCircle2 className="w-3.5 h-3.5" /> : b.status === 'incorrect' ? <XCircle className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                  {b.status.toUpperCase()} ({b.earnedMarks}/{b.maxMarks}M)
                </span>
              </div>

              <p className="font-semibold text-sm text-slate-900 dark:text-white">{b.question_text}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800">
                  <span className="font-bold text-slate-500 block mb-0.5">Your Answer:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {b.userAnswer === null || b.userAnswer === undefined || b.userAnswer === ''
                      ? 'Unattempted'
                      : typeof b.userAnswer === 'object'
                      ? JSON.stringify(b.userAnswer)
                      : String(b.userAnswer)}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40">
                  <span className="font-bold text-emerald-700 dark:text-emerald-400 block mb-0.5">Verified Correct Answer:</span>
                  <span className="font-bold text-emerald-900 dark:text-emerald-200">
                    {typeof b.correctAnswer === 'object' ? JSON.stringify(b.correctAnswer) : String(b.correctAnswer)}
                  </span>
                </div>
              </div>

              {b.explanation && (
                <div className="text-xs text-slate-600 dark:text-slate-300 bg-electric-50/60 dark:bg-navy-800/60 p-3 rounded-xl">
                  <strong>Explanation:</strong> {b.explanation}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ACTIVE QUIZ PLAYER
  const q = session.questions[currentIdx];
  const userAns = answers[q.id];
  const fb = checkedFeedback[q.id];

  function setAnswer(val) {
    setAnswers((prev) => ({ ...prev, [q.id]: val }));
    if (checkedFeedback[q.id]) {
      setCheckedFeedback((prev) => {
        const copy = { ...prev };
        delete copy[q.id];
        return copy;
      });
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Top Bar */}
      <div className="rounded-2xl bg-navy-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-sky-300 font-bold uppercase">
            {session.mode === 'exam' ? 'Exam Simulation Mode (No Hints)' : 'Practice Mode'}
          </div>
          <h1 className="font-extrabold text-base sm:text-lg">{session.title}</h1>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-mono font-bold text-sm ${
              secondsLeft < 60 ? 'bg-rose-600 text-white animate-pulse' : 'bg-navy-800 text-sky-300'
            }`}
          >
            <Clock className="w-4 h-4" />
            {formatDuration(secondsLeft)}
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmitQuiz(false)}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-extrabold text-sm"
          >
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Question Area */}
        <div className="lg:col-span-8 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-electric-50 dark:bg-electric-600/20 text-electric-600 dark:text-sky-300 text-xs font-extrabold">
                  Question {currentIdx + 1} of {session.questions.length}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-navy-800 text-xs font-bold">
                  {TYPE_LABELS[q.question_type] || q.question_type}
                </span>
                <span className="text-xs font-bold uppercase text-slate-400">
                  {q.difficulty} · {q.marks} {q.marks > 1 ? 'Marks' : 'Mark'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMarked((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    marked[q.id]
                      ? 'bg-amber-400 text-navy-950 border-amber-400'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" /> {marked[q.id] ? 'Marked' : 'Mark for Review'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    toggleBookmark({
                      itemType: 'question',
                      itemId: q.id,
                      title: q.question_text.slice(0, 90),
                      linkPath: `/quizzes/${id}`,
                    })
                  }
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-navy-800"
                  title="Bookmark difficult question"
                >
                  <Bookmark className="w-4 h-4" />
                </button>
              </div>
            </div>

            {q.question_type === 'assertion_reason' && q.question_text.includes('Reason (R):') ? (
              <div className="space-y-3">
                {q.question_text.split('\n').map((line, lIdx) => (
                  <div
                    key={lIdx}
                    className={`p-4 rounded-2xl border text-sm font-semibold ${
                      line.startsWith('Assertion')
                        ? 'bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800 text-navy-900 dark:text-sky-100'
                        : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-navy-900 dark:text-amber-100'
                    }`}
                  >
                    {line}
                  </div>
                ))}
              </div>
            ) : q.question_type === 'case_based' && q.question_text.includes('Question:') ? (
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-navy-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {q.question_text.split('\nQuestion:')[0].replace(/^\[Case Study\]:\s*/i, '')}
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-navy-900 dark:text-white leading-snug">
                  Question: {q.question_text.split('\nQuestion:')[1]}
                </h2>
              </div>
            ) : (
              <h2 className="text-lg sm:text-xl font-bold text-navy-900 dark:text-white leading-snug">
                {q.question_text}
              </h2>
            )}

            {/* Answer Input by Question Type */}
            {(q.question_type === 'mcq' ||
              q.question_type === 'true_false' ||
              q.question_type === 'assertion_reason' ||
              q.question_type === 'case_based') && (
              <div className="space-y-2.5">
                {(q.options || []).map((opt, oIdx) => {
                  const selected = userAns === opt;
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => setAnswer(opt)}
                      className={`w-full text-left p-4 rounded-2xl border-2 font-semibold text-sm flex items-center gap-3 transition-all ${
                        selected
                          ? 'border-electric-600 bg-electric-50 dark:bg-electric-600/20 text-navy-900 dark:text-white'
                          : 'border-slate-200 dark:border-slate-700 hover:border-electric-300 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${
                          selected ? 'bg-electric-600 text-white' : 'bg-slate-100 dark:bg-navy-800'
                        }`}
                      >
                        {String.fromCharCode(65 + oIdx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {(q.question_type === 'fill_blank' || q.question_type === 'one_word' || q.question_type === 'numerical') && (
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase text-slate-500">
                  {q.question_type === 'numerical' ? 'Enter Numerical Value' : 'Type Your Answer'}
                </label>
                <input
                  type="text"
                  value={userAns || ''}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder={q.question_type === 'numerical' ? 'e.g. 42 or 1.5' : 'Enter concise answer...'}
                  className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-4 py-3.5 text-base font-semibold focus:outline-none focus:border-electric-600"
                />
              </div>
            )}

            {q.question_type === 'match_following' && q.options?.left && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500 font-semibold">Match each item on the left with its correct pair on the right:</p>
                {q.options.left.map((leftItem) => {
                  const currentMap = typeof userAns === 'object' && userAns !== null ? userAns : {};
                  return (
                    <div
                      key={leftItem}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center p-3 rounded-xl bg-slate-50 dark:bg-navy-800 border border-slate-200 dark:border-slate-700"
                    >
                      <span className="font-bold text-sm text-navy-900 dark:text-white">{leftItem}</span>
                      <select
                        value={currentMap[leftItem] || ''}
                        onChange={(e) => setAnswer({ ...currentMap, [leftItem]: e.target.value })}
                        className="rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-navy-900 px-3 py-2 text-sm font-semibold"
                      >
                        <option value="">-- Select match --</option>
                        {(q.options.right || []).map((rOpt) => (
                          <option key={rOpt} value={rOpt}>
                            {rOpt}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Instant Check Feedback in Practice Mode */}
            {session.mode === 'practice' && fb && (
              <div
                className={`rounded-2xl p-4 border text-sm space-y-1.5 ${
                  fb.isCorrect
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                    : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                }`}
              >
                <div className="font-extrabold flex items-center gap-1.5">
                  {fb.isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  {fb.isCorrect ? 'Correct Answer!' : `Incorrect. Correct Answer: ${typeof fb.correctAnswer === 'object' ? JSON.stringify(fb.correctAnswer) : fb.correctAnswer}`}
                </div>
                {fb.explanation && <p className="text-xs opacity-90">{fb.explanation}</p>}
              </div>
            )}
          </div>

          {/* Bottom Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              <button
                type="button"
                onClick={() => setAnswer('')}
                className="px-3 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-navy-800"
              >
                Clear
              </button>
            </div>

            <div className="flex items-center gap-2">
              {session.mode === 'practice' && (
                <button
                  type="button"
                  onClick={handleCheckCurrent}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-navy-950 text-sm font-bold"
                >
                  Check Answer
                </button>
              )}
              {currentIdx < session.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="inline-flex items-center gap-1 px-5 py-2 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-sm font-bold"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSubmitQuiz(false)}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"
                >
                  Finish &amp; Submit
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Question Navigation Panel */}
        <aside className="lg:col-span-4 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 h-fit">
          <h3 className="font-extrabold text-sm text-navy-900 dark:text-white">Question Navigation Panel</h3>
          <div className="grid grid-cols-5 gap-2">
            {session.questions.map((item, idx) => {
              const isCurrent = idx === currentIdx;
              const isMarked = Boolean(marked[item.id]);
              const isAnswered =
                answers[item.id] !== undefined &&
                answers[item.id] !== '' &&
                (typeof answers[item.id] !== 'object' || Object.keys(answers[item.id]).length > 0);

              let cls = 'bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-300';
              if (isMarked) cls = 'bg-amber-400 text-navy-950';
              else if (isAnswered) cls = 'bg-emerald-500 text-white';

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-10 rounded-xl font-bold text-xs transition-all ${cls} ${
                    isCurrent ? 'ring-2 ring-electric-600 ring-offset-2 dark:ring-offset-navy-900' : ''
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-500" /> Answered</div>
            <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-amber-400" /> Marked Review</div>
            <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-slate-200 dark:bg-navy-700" /> Unanswered</div>
            <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded ring-2 ring-electric-600" /> Current</div>
          </div>

          {session.mode === 'exam' && (
            <div className="rounded-xl bg-slate-50 dark:bg-navy-800 p-3 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <span>Exam Simulation Mode active: answers and explanations remain hidden until submission.</span>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
