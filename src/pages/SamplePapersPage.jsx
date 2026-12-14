import React, { useEffect, useState } from 'react';
import { Download, ExternalLink, Eye, FileText, ShieldCheck } from 'lucide-react';
import { ALL_CBSE_SUBJECT_OPTIONS, apiFetch, PAPER_TYPE_LABELS } from '../lib/api';
import { useApp } from '../context/AppContext';

export default function SamplePapersPage() {
  const { openPdf } = useApp();
  const [classNumber, setClassNumber] = useState('');
  const [subjectSlug, setSubjectSlug] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [paperType, setPaperType] = useState('');
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'CBSE Sample Papers, Board Papers & Marking Schemes | TOP KARO';
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    const qs = new URLSearchParams();
    if (classNumber) qs.set('classNumber', classNumber);
    if (subjectSlug) qs.set('subjectSlug', subjectSlug);
    if (academicYear) qs.set('academicYear', academicYear);
    if (paperType) qs.set('paperType', paperType);

    apiFetch(`/api/sample-papers?${qs.toString()}`)
      .then((res) => setPapers(res.papers || []))
      .catch((err) => {
        setPapers([]);
        setError(err.message || 'Could not load sample papers.');
      })
      .finally(() => setLoading(false));
  }, [classNumber, subjectSlug, academicYear, paperType]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="gradient-hero rounded-3xl p-8 text-white space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-bold uppercase">
          <FileText className="w-4 h-4 text-sky-300" /> Board &amp; Examination Prep
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold">Sample Papers, PYQs &amp; Marking Schemes</h1>
        <p className="text-slate-200 text-sm sm:text-base max-w-2xl">
          Organized by Class, Subject, Academic Year, and Paper Type — combining original TOP KARO CBSE-pattern practice papers with verified official CBSE Academic Portal archives.
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <select
          value={classNumber}
          onChange={(e) => setClassNumber(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold"
        >
          <option value="">All Classes</option>
          {[12, 11, 10, 9, 8, 7, 6].map((n) => (
            <option key={n} value={n}>Class {n}</option>
          ))}
        </select>

        <select
          value={subjectSlug}
          onChange={(e) => setSubjectSlug(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold"
        >
          <option value="">All Subjects</option>
          {ALL_CBSE_SUBJECT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        <select
          value={academicYear}
          onChange={(e) => setAcademicYear(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold"
        >
          <option value="">All Academic Years</option>
          <option value="2026-27">2026-27 (Board 2027)</option>
          <option value="2025-26">2025-26</option>
          <option value="2024-25">2024-25</option>
        </select>

        <select
          value={paperType}
          onChange={(e) => setPaperType(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold"
        >
          <option value="">All Paper Types</option>
          {Object.entries(PAPER_TYPE_LABELS).map(([k, label]) => (
            <option key={k} value={k}>{label}</option>
          ))}
        </select>
      </div>

      {error ? (
        <div role="alert" className="rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 p-6 text-center text-sm font-semibold text-rose-700 dark:text-rose-200">
          {error}
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-36 rounded-2xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
          ))}
        </div>
      ) : papers.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-10 text-center text-slate-500">
          No papers found for these filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {papers.map((sp) => {
            const safeExtUrl = sp.external_url && /^https?:\/\//i.test(sp.external_url) ? sp.external_url : '';
            const isExternal = safeExtUrl && !sp.is_generated_pdf && !sp.file_path;
            return (
              <div
                key={sp.id}
                className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-lg bg-electric-50 dark:bg-electric-600/20 text-electric-600 dark:text-sky-300 text-xs font-bold">
                      {sp.class_name} · {sp.subject_name} · {sp.academic_year}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        sp.is_official ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {sp.is_official ? <><ShieldCheck className="w-3 h-3" /> Official CBSE</> : PAPER_TYPE_LABELS[sp.paper_type] || sp.paper_type}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-navy-900 dark:text-white">{sp.title}</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{sp.description}</p>
                  <div className="text-[11px] text-slate-500">
                    Source: {sp.source_attribution} {sp.verification_status ? `· ${sp.verification_status}` : ''}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  {isExternal ? (
                    <a
                      href={safeExtUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 dark:bg-electric-600 text-white text-xs font-bold"
                    >
                      Open Official CBSE Portal <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <>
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
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-xs font-bold"
                      >
                        <Eye className="w-3.5 h-3.5" /> View Paper PDF
                      </button>
                      <a
                        href={`/api/sample-papers/${sp.id}/pdf?download=1`}
                        download
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </a>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
