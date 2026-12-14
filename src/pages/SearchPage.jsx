import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, CheckCircle2, ClipboardCheck, Eye, FileText, Search, Zap } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import { ALL_CBSE_SUBJECT_OPTIONS, apiFetch, MATERIAL_LABELS, PAPER_TYPE_LABELS } from '../lib/api';
import { useApp } from '../context/AppContext';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { openPdf } = useApp();

  const q = searchParams.get('q') || '';
  const classNumber = searchParams.get('classNumber') || '';
  const resourceType = searchParams.get('resourceType') || 'all';
  const subject = searchParams.get('subject') || '';

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = q ? `Search: ${q} | TOP KARO` : 'Search CBSE Study Materials | TOP KARO';
  }, [q]);

  useEffect(() => {
    setLoading(true);
    setError('');
    const qs = new URLSearchParams();
    if (q) qs.set('q', q);
    if (classNumber) qs.set('classNumber', classNumber);
    if (subject) qs.set('subject', subject);
    if (resourceType) qs.set('resourceType', resourceType);

    apiFetch(`/api/search?${qs.toString()}`)
      .then(setData)
      .catch((err) => {
        setData(null);
        setError(err.message || 'Search failed. Please try again.');
      })
      .finally(() => setLoading(false));
  }, [q, classNumber, subject, resourceType]);

  function updateParam(key, val) {
    const next = new URLSearchParams(searchParams);
    if (val && val !== 'all') next.set(key, val);
    else next.delete(key);
    setSearchParams(next);
  }

  const res = data?.results || {};
  const totalCount =
    (res.chapters?.length || 0) +
    (res.materials?.length || 0) +
    (res.solutions?.length || 0) +
    (res.revision?.length || 0) +
    (res.quizzes?.length || 0) +
    (res.samplePapers?.length || 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-electric-600 dark:text-sky-400">
          <Search className="w-4 h-4" /> Smart CBSE Search Engine
        </div>
        <h1 className="text-3xl font-extrabold text-navy-900 dark:text-white">
          Search Classes, Chapters, Solutions, PDFs &amp; Quizzes
        </h1>
        <SearchBar large initialValue={q} />

        {/* Quick Example Chips */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 font-semibold">Try:</span>
          {[
            'Class 10 Science Electricity NCERT Solutions',
            'Class 12 Physics Electric Charges',
            'Class 10 Maths Trigonometry',
            'Class 9 Science Motion',
          ].map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => updateParam('q', ex)}
              className="px-3 py-1 rounded-full bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 hover:border-electric-500 font-semibold"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'All Types' },
            { id: 'chapters', label: 'Chapters' },
            { id: 'pdfs', label: 'PDFs' },
            { id: 'solutions', label: 'NCERT Solutions' },
            { id: 'revision', label: 'Quick Revision' },
            { id: 'quizzes', label: 'Quizzes' },
            { id: 'papers', label: 'Sample Papers' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => updateParam('resourceType', t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                resourceType === t.id
                  ? 'bg-electric-600 text-white'
                  : 'bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={classNumber}
            onChange={(e) => updateParam('classNumber', e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-1.5 text-xs font-bold"
          >
            <option value="">All Classes</option>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>Class {n}</option>
            ))}
          </select>

          <select
            value={subject}
            onChange={(e) => updateParam('subject', e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-1.5 text-xs font-bold"
          >
            <option value="">All Subjects</option>
            {ALL_CBSE_SUBJECT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {error ? (
        <div role="alert" className="rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 p-6 text-center text-sm font-semibold text-rose-700 dark:text-rose-200">
          {error}
        </div>
      ) : loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
          ))}
        </div>
      ) : totalCount === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-10 text-center text-slate-500">
          No matching study materials found. Try broader keywords or clear class/subject filters.
        </div>
      ) : (
        <div className="space-y-10">
          {res.chapters?.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-electric-600" /> Chapters ({res.chapters.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {res.chapters.map((ch) => (
                  <Link
                    key={ch.id}
                    to={`/classes/${ch.class_slug}/${ch.subject_slug}/${ch.slug}`}
                    className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 card-hover"
                  >
                    <div className="text-xs font-bold text-electric-600 dark:text-sky-400">
                      {ch.class_name} · {ch.subject_name} · Chapter {ch.chapter_number}
                    </div>
                    <h3 className="font-bold text-navy-900 dark:text-white mt-1">{ch.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{ch.summary}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {res.materials?.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-electric-600" /> PDFs &amp; Notes ({res.materials.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {res.materials.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-electric-600 dark:text-sky-400">
                        {m.class_name} · {m.subject_name} · {MATERIAL_LABELS[m.material_type] || m.material_type}
                      </div>
                      <h3 className="font-bold text-sm text-navy-900 dark:text-white truncate">{m.title}</h3>
                    </div>
                    {m.external_url && /^https?:\/\//i.test(m.external_url) && !m.is_generated_pdf ? (
                      <a
                        href={m.external_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-xl bg-navy-900 text-white text-xs font-bold shrink-0"
                      >
                        Portal
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          openPdf({
                            title: m.title,
                            url: `/api/materials/${m.id}/pdf`,
                            downloadUrl: `/api/materials/${m.id}/pdf?download=1`,
                            attribution: m.source_attribution,
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-electric-600 text-white text-xs font-bold shrink-0"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {res.solutions?.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" /> NCERT Solutions ({res.solutions.length})
              </h2>
              <div className="space-y-3">
                {res.solutions.map((s) => (
                  <Link
                    key={s.id}
                    to={`/classes/${s.class_slug}/${s.subject_slug}/${s.chapter_slug}`}
                    className="block rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 card-hover"
                  >
                    <div className="text-xs font-bold text-emerald-600">
                      {s.class_name} · {s.subject_name} · {s.chapter_title} · {s.exercise_name} ({s.question_number})
                    </div>
                    <div className="font-bold text-sm text-navy-900 dark:text-white mt-1">{s.question_text}</div>
                    <div className="text-xs text-slate-500 mt-1">Ans: {s.final_answer}</div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {res.revision?.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500" /> Quick Revision ({res.revision.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {res.revision.map((r) => (
                  <Link
                    key={r.id}
                    to={`/classes/${r.class_slug}/${r.subject_slug}/${r.chapter_slug}`}
                    className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 card-hover"
                  >
                    <div className="text-xs font-bold text-amber-600">
                      {r.class_name} · {r.subject_name} · {r.chapter_title}
                    </div>
                    <div className="font-bold text-sm text-navy-900 dark:text-white mt-1">{r.prompt}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">{r.answer}</div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {res.quizzes?.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-electric-600" /> Quizzes ({res.quizzes.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {res.quizzes.map((qz) => (
                  <Link
                    key={qz.id}
                    to={`/quizzes/${qz.id}`}
                    className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 card-hover flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-electric-600">{qz.class_name} · {qz.subject_name}</div>
                      <div className="font-bold text-sm text-navy-900 dark:text-white">{qz.title}</div>
                    </div>
                    <span className="px-3 py-1.5 rounded-xl bg-electric-600 text-white text-xs font-bold">
                      {qz.question_count} Qs
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {res.samplePapers?.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">
                Sample Papers ({res.samplePapers.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {res.samplePapers.map((sp) => (
                  <div
                    key={sp.id}
                    className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-bold text-electric-600">
                        {sp.class_name} · {sp.subject_name} · {PAPER_TYPE_LABELS[sp.paper_type] || sp.paper_type}
                      </div>
                      <div className="font-bold text-sm text-navy-900 dark:text-white">{sp.title}</div>
                    </div>
                    {sp.external_url && /^https?:\/\//i.test(sp.external_url) && !sp.is_generated_pdf ? (
                      <a href={sp.external_url} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-xl bg-navy-900 text-white text-xs font-bold">
                        Portal
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          openPdf({
                            title: sp.title,
                            url: `/api/sample-papers/${sp.id}/pdf`,
                            downloadUrl: `/api/sample-papers/${sp.id}/pdf?download=1`,
                            attribution: sp.source_attribution,
                          })
                        }
                        className="px-3 py-1.5 rounded-xl bg-electric-600 text-white text-xs font-bold"
                      >
                        View PDF
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
