import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  BookMarked,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Sparkles,
  Zap,
} from 'lucide-react';
import { apiFetch, PAPER_TYPE_LABELS } from '../lib/api';
import { plannerFetch } from '../lib/plannerApi';
import { useApp } from '../context/AppContext';

export default function SubjectDetailPage() {
  const { classSlug, subjectSlug } = useParams();
  const { openPdf, activeSession, notify } = useApp();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [schoolNote, setSchoolNote] = useState('');
  const [schoolNotesList, setSchoolNotesList] = useState([]);
  const [savingSchoolNote, setSavingSchoolNote] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiFetch(`/api/subjects/${classSlug}/${subjectSlug}`)
      .then((res) => {
        setData(res);
        document.title = `${res.classInfo.name} ${res.subject.name} Chapters & NCERT Solutions | TOP KARO`;
        plannerFetch('/api/workspace/study-assets?assetType=note')
          .then((assetsRes) => {
            const prefix = `[School/Teacher · Class ${res.classInfo.number} ${res.subject.name}]`;
            setSchoolNotesList((assetsRes.assets || []).filter((a) => String(a.title || '').startsWith(prefix)));
          })
          .catch(() => setSchoolNotesList([]));
      })
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [classSlug, subjectSlug]);

  async function handleSaveSchoolNote(e) {
    e.preventDefault();
    if (!schoolNote.trim() || !data) return;
    setSavingSchoolNote(true);
    try {
      const title = `[School/Teacher · Class ${data.classInfo.number} ${data.subject.name}] ${schoolNote.trim().slice(0, 60)}`;
      const res = await plannerFetch('/api/workspace/study-assets', {
        method: 'POST',
        body: JSON.stringify({
          assetType: 'note',
          subjectName: data.subject.name,
          title,
          content: { body: schoolNote.trim(), sourceType: 'School / Teacher Optional Note' },
        }),
      });
      setSchoolNotesList((prev) => [res.asset, ...prev]);
      setSchoolNote('');
      notify('Saved optional school/teacher note cleanly in your workspace.', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingSchoolNote(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-4">
        <div className="h-32 rounded-3xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold">Subject not found</h1>
        <Link to="/classes" className="inline-block px-5 py-2.5 rounded-xl bg-electric-600 text-white text-sm font-semibold">
          Browse All Classes
        </Link>
      </div>
    );
  }

  const { classInfo, subject, textbooks, chapters, samplePapers } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 flex-wrap">
        <Link to="/" className="hover:text-electric-600">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/classes" className="hover:text-electric-600">Classes</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/classes/${classInfo.slug}`} className="hover:text-electric-600">{classInfo.name}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-navy-900 dark:text-white">{subject.name}</span>
      </nav>

      {/* Subject & Textbook Header */}
      <div className="gradient-hero rounded-3xl p-8 text-white grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
            {classInfo.name} · {subject.stream} {subject.code ? `· Code ${subject.code}` : ''}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">{subject.name}</h1>
          <p className="text-slate-200 text-sm sm:text-base">{subject.description}</p>
        </div>

        <div className="lg:col-span-4 space-y-2">
          {textbooks.map((tb) => (
            <div key={tb.id} className="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <BookMarked className="w-4 h-4" /> Prescribed Textbook ({tb.edition_session})
              </div>
              <div className="font-bold text-sm">{tb.title}</div>
              <a
                href={tb.official_portal_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 hover:underline"
              >
                Open Official NCERT Portal <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Subject Syllabus, Objectives, Prerequisites & Weightage Blueprint */}
      {subject.syllabus && Object.keys(subject.syllabus).length > 0 && (
        <section className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-electric-50 dark:bg-electric-600/20 text-electric-700 dark:text-sky-300 text-[11px] font-bold">
                {subject.syllabus.framework}
              </span>
              <h2 className="text-xl font-extrabold text-navy-900 dark:text-white mt-1.5">
                Syllabus Blueprint &amp; Subject Strategy (Session {activeSession})
              </h2>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-xl bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-300">
              {subject.syllabus.assessmentStructure}
            </span>
          </div>

          {subject.syllabus.examPatternNote && (
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-navy-800/80 rounded-xl p-3.5 border border-slate-200/70 dark:border-slate-700">
              {subject.syllabus.examPatternNote}
            </p>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs sm:text-sm">
            {Array.isArray(subject.syllabus.units) && subject.syllabus.units.length > 0 && (
              <div className="rounded-xl bg-slate-50 dark:bg-navy-800/60 p-4 space-y-2 border border-slate-200/60 dark:border-slate-700/60">
                <h3 className="font-extrabold text-navy-900 dark:text-sky-300 text-xs uppercase">Unit Marks Weightage (Outline)</h3>
                <ul className="space-y-1.5">
                  {subject.syllabus.units.map((u, idx) => (
                    <li key={idx} className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-700 dark:text-slate-300">{u.unit}</span>
                      <span className="font-bold text-electric-600 dark:text-sky-400 shrink-0">{u.marks}M</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {Array.isArray(subject.learningObjectives) && subject.learningObjectives.length > 0 && (
              <div className="rounded-xl bg-slate-50 dark:bg-navy-800/60 p-4 space-y-2 border border-slate-200/60 dark:border-slate-700/60">
                <h3 className="font-extrabold text-navy-900 dark:text-emerald-300 text-xs uppercase">Learning Objectives</h3>
                <ul className="space-y-1.5 list-disc list-inside text-xs text-slate-700 dark:text-slate-300">
                  {subject.learningObjectives.map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                </ul>
              </div>
            )}

            {Array.isArray(subject.prerequisites) && subject.prerequisites.length > 0 && (
              <div className="rounded-xl bg-slate-50 dark:bg-navy-800/60 p-4 space-y-2 border border-slate-200/60 dark:border-slate-700/60">
                <h3 className="font-extrabold text-navy-900 dark:text-amber-300 text-xs uppercase">Prerequisite Readiness</h3>
                <ul className="space-y-1.5 list-disc list-inside text-xs text-slate-700 dark:text-slate-300">
                  {subject.prerequisites.map((pre, idx) => (
                    <li key={idx}>{pre}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Chapter List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold text-navy-900 dark:text-white">
            Chapter-Wise Study Material ({chapters.length} Chapters)
          </h2>
        </div>

        <div className="space-y-3">
          {chapters.map((ch) => (
            <div
              key={ch.id}
              className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 card-hover flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-lg bg-navy-900 dark:bg-electric-600 text-white text-xs font-bold">
                    Chapter {ch.chapter_number}
                  </span>
                  {ch.is_popular === 1 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                      <Sparkles className="w-3 h-3" /> Complete Solutions &amp; Quiz
                    </span>
                  )}
                  <span className="text-xs text-slate-400">Updated {ch.updated_at}</span>
                </div>

                <Link
                  to={`/classes/${classInfo.slug}/${subject.slug}/${ch.slug}`}
                  className="block text-lg font-bold text-navy-900 dark:text-white hover:text-electric-600 dark:hover:text-sky-400 transition-colors"
                >
                  {ch.title}
                </Link>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{ch.summary}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-navy-800 text-xs font-semibold text-slate-700 dark:text-slate-300 inline-flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-electric-600" /> {ch.material_count} PDFs
                </span>
                {ch.solution_count > 0 && (
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                    {ch.solution_count} Solutions
                  </span>
                )}
                {ch.revision_count > 0 && (
                  <span className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-xs font-semibold inline-flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5" /> {ch.revision_count} Revision
                  </span>
                )}
                {ch.quiz_id && (
                  <Link
                    to={`/quizzes/${ch.quiz_id}`}
                    className="px-3 py-2 rounded-xl border border-electric-200 dark:border-electric-700 text-electric-600 dark:text-sky-400 text-xs font-bold hover:bg-electric-50 dark:hover:bg-navy-800 inline-flex items-center gap-1"
                  >
                    <ClipboardCheck className="w-3.5 h-3.5" /> Quiz ({ch.quiz_question_count})
                  </Link>
                )}
                <Link
                  to={`/classes/${classInfo.slug}/${subject.slug}/${ch.slug}`}
                  className="px-4 py-2 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-xs font-bold inline-flex items-center gap-1"
                >
                  Study Chapter <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Subject Sample Papers */}
      {samplePapers.length > 0 && (
        <section className="space-y-4 pt-4">
          <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">
            {subject.name} Sample &amp; Practice Papers
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {samplePapers.map((sp) => (
              <div
                key={sp.id}
                className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <span className="text-xs font-bold text-electric-600 dark:text-sky-400">
                    {sp.academic_year} · {PAPER_TYPE_LABELS[sp.paper_type] || sp.paper_type}
                  </span>
                  <h3 className="font-bold text-sm text-navy-900 dark:text-white mt-1">{sp.title}</h3>
                </div>
                {sp.external_url && /^https?:\/\//i.test(sp.external_url) && !sp.is_generated_pdf ? (
                  <a
                    href={sp.external_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold shrink-0"
                  >
                    CBSE Portal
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
                    View PDF
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Optional School / Teacher Syllabus & Assignment Note */}
      <section className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-navy-900 dark:text-white">
              Optional School / Teacher Instructions &amp; Syllabus Notes
            </h2>
            <p className="text-xs text-slate-500">
              Clearly separated from official CBSE/NCERT content — record your school teacher’s test portions, practical submission dates, or assignment guidelines privately.
            </p>
          </div>
        </div>
        <form onSubmit={handleSaveSchoolNote} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={schoolNote}
            onChange={(e) => setSchoolNote(e.target.value)}
            placeholder={`Add school/teacher instruction for Class ${classInfo.number} ${subject.name}...`}
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3.5 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={savingSchoolNote || !schoolNote.trim()}
            className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-electric-600 disabled:opacity-50 text-white text-xs font-bold shrink-0"
          >
            {savingSchoolNote ? 'Saving...' : 'Save Note'}
          </button>
        </form>
        {schoolNotesList.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
            {schoolNotesList.map((n) => (
              <div key={n.id} className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800 border border-slate-200/70 dark:border-slate-700 text-xs">
                <span className="inline-block px-2 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 font-bold text-[10px] mb-1">
                  SCHOOL / TEACHER NOTE (PRIVATE)
                </span>
                <p className="text-slate-700 dark:text-slate-200 font-medium">{n.content?.body || n.title}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
