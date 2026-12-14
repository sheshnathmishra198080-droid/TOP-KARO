import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lightbulb, Zap } from 'lucide-react';
import { ALL_CBSE_SUBJECT_OPTIONS, apiFetch, REVISION_CATEGORY_LABELS } from '../lib/api';

export default function QuickRevisionPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [classNumber, setClassNumber] = useState(searchParams.get('classNumber') || '');
  const [subjectSlug, setSubjectSlug] = useState(searchParams.get('subjectSlug') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [flashcardMode, setFlashcardMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState({});
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Quick Revision — 1-Mark, Short Answers & Formula Sheets | TOP KARO';
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    const qs = new URLSearchParams();
    if (classNumber) qs.set('classNumber', classNumber);
    if (subjectSlug) qs.set('subjectSlug', subjectSlug);
    if (category && category !== 'all') qs.set('category', category);

    apiFetch(`/api/quick-revision?${qs.toString()}`)
      .then((res) => setItems(res.items || []))
      .catch((err) => {
        setItems([]);
        setError(err.message || 'Unable to load Quick Revision items.');
      })
      .finally(() => setLoading(false));
  }, [classNumber, subjectSlug, category]);

  function updateFilter(key, val) {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val);
    else next.delete(key);
    setSearchParams(next);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="gradient-hero rounded-3xl p-8 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold uppercase">
            <Zap className="w-4 h-4" /> TOP KARO Quick Revision
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">Last-Minute Exam Revision Hub</h1>
          <p className="text-slate-200 text-sm sm:text-base">
            One-line answers, 2-mark &amp; 3-mark concise textbook answers, key formulas, important dates, and memory-friendly revision points across Classes 1–12.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFlashcardMode((v) => !v);
            setRevealedIds({});
          }}
          className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm shrink-0 transition-colors ${
            flashcardMode ? 'bg-amber-400 text-navy-950' : 'bg-white text-navy-900 hover:bg-slate-100'
          }`}
        >
          {flashcardMode ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          {flashcardMode ? 'Flashcard Self-Test: ON' : 'Enable Flashcard Mode'}
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
              <option value="">All Classes (1–12)</option>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  Class {n}
                </option>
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
              {ALL_CBSE_SUBJECT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Revision Type</label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                updateFilter('category', e.target.value);
              }}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold"
            >
              <option value="all">All Categories</option>
              {Object.entries(REVISION_CATEGORY_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Items */}
      {error ? (
        <div role="alert" className="rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 p-6 text-center text-sm font-semibold text-rose-700 dark:text-rose-200">
          {error}
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-10 text-center text-slate-500">
          No revision items found for this filter combination. Try clearing one of the filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => {
            const isRevealed = !flashcardMode || Boolean(revealedIds[item.id]);
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <Link
                      to={`/classes/${item.class_slug}/${item.subject_slug}/${item.chapter_slug}`}
                      className="text-xs font-bold text-electric-600 dark:text-sky-400 hover:underline"
                    >
                      {item.class_name} · {item.subject_name} · Ch {item.chapter_number}: {item.chapter_title}
                    </Link>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                      <Lightbulb className="w-3 h-3" /> {REVISION_CATEGORY_LABELS[item.category] || item.category}
                    </span>
                  </div>
                  <h3 className="font-bold text-navy-900 dark:text-white text-sm sm:text-base">{item.prompt}</h3>
                </div>

                {isRevealed ? (
                  <div className="rounded-xl bg-slate-50 dark:bg-navy-800/80 p-3.5 text-sm text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-slate-700">
                    {item.answer}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setRevealedIds((prev) => ({ ...prev, [item.id]: true }))}
                    className="w-full py-2.5 rounded-xl bg-electric-50 dark:bg-electric-600/20 text-electric-600 dark:text-sky-300 text-xs font-bold hover:bg-electric-100"
                  >
                    Tap to Reveal Answer
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
