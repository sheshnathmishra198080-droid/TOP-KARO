import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ClipboardCheck, Clock, HelpCircle } from 'lucide-react';
import { apiFetch } from '../lib/api';

export default function QuizzesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [classNumber, setClassNumber] = useState(searchParams.get('classNumber') || '');
  const [subjectSlug, setSubjectSlug] = useState(searchParams.get('subjectSlug') || '');
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Interactive Chapter Quizzes — Practice & Exam Mode | TOP KARO';
  }, []);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (classNumber) qs.set('classNumber', classNumber);
    if (subjectSlug) qs.set('subjectSlug', subjectSlug);

    apiFetch(`/api/quizzes?${qs.toString()}`)
      .then((res) => setQuizzes(res.quizzes || []))
      .finally(() => setLoading(false));
  }, [classNumber, subjectSlug]);

  function updateFilter(key, val) {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val);
    else next.delete(key);
    setSearchParams(next);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="gradient-hero rounded-3xl p-8 text-white space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-300 text-xs font-bold uppercase">
          <ClipboardCheck className="w-4 h-4" /> TOP KARO Quiz Engine
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold">Interactive Chapter-Wise Quizzes</h1>
        <p className="text-slate-200 text-sm sm:text-base max-w-2xl">
          Practice with instant explanations or test yourself in timed Exam Simulation Mode across MCQs, True/False, Fill in the Blanks, One-Word, Match the Following, and Numericals.
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Filter by Class</label>
          <select
            value={classNumber}
            onChange={(e) => {
              setClassNumber(e.target.value);
              updateFilter('classNumber', e.target.value);
            }}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold"
          >
            <option value="">All Classes</option>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>Class {n}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Filter by Subject</label>
          <select
            value={subjectSlug}
            onChange={(e) => {
              setSubjectSlug(e.target.value);
              updateFilter('subjectSlug', e.target.value);
            }}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold"
          >
            <option value="">All Subjects</option>
            <option value="science">Science</option>
            <option value="mathematics">Mathematics</option>
            <option value="physics">Physics</option>
            <option value="chemistry">Chemistry</option>
            <option value="biology">Biology</option>
            <option value="social-science">Social Science</option>
            <option value="economics">Economics</option>
            <option value="evs">Environmental Studies (EVS)</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-44 rounded-2xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
          ))}
        </div>
      ) : quizzes.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-10 text-center text-slate-500">
          No quizzes found for this filter. Try selecting All Classes or All Subjects.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {quizzes.map((q) => (
            <div
              key={q.id}
              className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 card-hover flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded-lg bg-electric-50 dark:bg-electric-600/20 text-electric-600 dark:text-sky-300 font-bold">
                    {q.class_name} · {q.subject_name}
                  </span>
                  <span className="text-slate-500 font-semibold">Ch {q.chapter_number}</span>
                </div>
                <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">{q.title}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{q.description}</p>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <HelpCircle className="w-3.5 h-3.5 text-electric-600" /> {q.question_count} Questions
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-500" /> 10 / 20 / 30 Q Modes
                  </span>
                </div>
                <Link
                  to={`/quizzes/${q.id}`}
                  className="w-full py-2.5 px-4 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-sm font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  Configure &amp; Start Quiz <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
