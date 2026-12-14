import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, ChevronRight, ClipboardCheck, FileText, Zap } from 'lucide-react';
import { apiFetch, PAPER_TYPE_LABELS } from '../lib/api';
import { useApp } from '../context/AppContext';

export default function ClassDetailPage() {
  const { classSlug } = useParams();
  const { openPdf } = useApp();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [streamFilter, setStreamFilter] = useState('All');

  useEffect(() => {
    setLoading(true);
    setError('');
    apiFetch(`/api/classes/${classSlug}`)
      .then((res) => {
        setData(res);
        document.title = `${res.classInfo.name} CBSE Subjects & Study Material | TOP KARO`;
      })
      .catch((err) => {
        setError(err.message || 'Class could not be loaded.');
        setData(null);
      })
      .finally(() => setLoading(false));
  }, [classSlug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-4">
        <div className="h-32 rounded-3xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-36 rounded-2xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold">{error || 'Class not found'}</h1>
        <Link to="/classes" className="inline-block px-5 py-2.5 rounded-xl bg-electric-600 text-white font-semibold text-sm">
          Back to Classes 1–12
        </Link>
      </div>
    );
  }

  const { classInfo, subjects, samplePapers } = data;
  const streams = ['All', ...Array.from(new Set(subjects.map((s) => s.stream)))];
  const filteredSubjects = streamFilter === 'All' ? subjects : subjects.filter((s) => s.stream === streamFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
        <Link to="/" className="hover:text-electric-600">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/classes" className="hover:text-electric-600">Classes</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-navy-900 dark:text-white">{classInfo.name}</span>
      </nav>

      {/* Class Header */}
      <div className="gradient-hero rounded-3xl p-8 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-bold uppercase">
            CBSE {classInfo.stage} Stage · Session 2026–27
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">{classInfo.name} Complete Curriculum</h1>
          <p className="text-slate-200 text-sm sm:text-base">{classInfo.description}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to={`/quick-revision?classNumber=${classInfo.number}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 text-navy-950 font-bold text-sm hover:bg-amber-300"
          >
            <Zap className="w-4 h-4" /> Quick Revision
          </Link>
          <Link
            to={`/quizzes?classNumber=${classInfo.number}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm"
          >
            <ClipboardCheck className="w-4 h-4" /> Class Quizzes
          </Link>
        </div>
      </div>

      {/* Stream Filter (especially useful for Classes 11-12) */}
      {streams.length > 2 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold uppercase text-slate-500 mr-1">Filter Stream:</span>
          {streams.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStreamFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                streamFilter === st
                  ? 'bg-electric-600 text-white'
                  : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      )}

      {/* Subjects Grid */}
      <section className="space-y-4">
        <h2 className="text-2xl font-extrabold text-navy-900 dark:text-white">
          CBSE Subjects for {classInfo.name} ({filteredSubjects.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSubjects.map((subj) => (
            <Link
              key={subj.id}
              to={`/classes/${classInfo.slug}/${subj.slug}`}
              className="group rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 card-hover flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-electric-50 dark:bg-electric-600/20 text-electric-600 dark:text-sky-300">
                    <BookOpen className="w-5 h-5" />
                  </span>
                  <div className="flex items-center gap-1.5">
                    {subj.code && (
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300">
                        Code {subj.code}
                      </span>
                    )}
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-navy-900/5 dark:bg-white/10 text-navy-800 dark:text-sky-200">
                      {subj.stream}
                    </span>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-navy-900 dark:text-white mt-4 group-hover:text-electric-600 dark:group-hover:text-sky-400 transition-colors">
                  {subj.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{subj.description}</p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>
                  {subj.chapter_count} Chapters · {subj.material_count} Resources
                </span>
                <span className="text-electric-600 dark:text-sky-400 inline-flex items-center gap-1 font-bold">
                  View <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Class Sample Papers */}
      {samplePapers.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-electric-600" />
            {classInfo.name} Sample Papers &amp; Exam Prep
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {samplePapers.map((sp) => (
              <div
                key={sp.id}
                className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-electric-600 dark:text-sky-400">
                    {sp.subject_name} · {sp.academic_year} · {PAPER_TYPE_LABELS[sp.paper_type] || sp.paper_type}
                  </div>
                  <h3 className="font-bold text-navy-900 dark:text-white text-sm mt-1">{sp.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{sp.source_attribution}</p>
                </div>
                {sp.external_url && /^https?:\/\//i.test(sp.external_url) && !sp.is_generated_pdf ? (
                  <a
                    href={sp.external_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold shrink-0"
                  >
                    Official Portal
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
                    className="px-3.5 py-2 rounded-xl bg-electric-600 text-white text-xs font-bold shrink-0"
                  >
                    Open PDF
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
