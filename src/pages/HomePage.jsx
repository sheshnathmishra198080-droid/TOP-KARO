import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Download,
  Eye,
  FileText,
  GraduationCap,
  Layers,
  Megaphone,
  Sparkles,
  Zap,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import SearchBar from '../components/SearchBar';
import { apiFetch, MATERIAL_LABELS, PAPER_TYPE_LABELS } from '../lib/api';
import { useApp } from '../context/AppContext';

export default function HomePage() {
  const { openPdf, guestRecent } = useApp();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/api/home')
      .then((res) => {
        setData(res);
        setError('');
      })
      .catch((err) => setError(err.message || 'Could not load study catalog right now.'))
      .finally(() => setLoading(false));
  }, []);

  const settings = data?.settings || {};
  const headline = settings.hero_headline || 'Everything You Need to Score Better.';
  const subtitle =
    settings.hero_subtitle ||
    'NCERT PDFs, Chapter Solutions, Notes, Short Answers, Quizzes and More — All in One Place.';

  return (
    <div>
      {/* Announcements Ticker */}
      {data?.announcements?.length > 0 && (
        <div className="bg-electric-600 text-white text-xs sm:text-sm py-2 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 font-medium">
              <Megaphone className="w-4 h-4 shrink-0 text-amber-300" />
              <span className="font-bold">{data.announcements[0].title}:</span>
              <span className="text-sky-100">{data.announcements[0].content}</span>
            </div>
            <span className="text-[11px] font-bold uppercase tracking-wider bg-white/15 px-2.5 py-0.5 rounded-full">
              Session {settings.active_session || '2026-27'}
            </span>
          </div>
        </div>
      )}

      {/* Hero Section */}
      {error && (
        <div role="alert" className="bg-rose-50 dark:bg-rose-950/60 border-b border-rose-200 dark:border-rose-800 px-4 py-3 text-center text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-200">
          {error}
        </div>
      )}
      <section className="gradient-hero text-white py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-sky-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              CBSE Classes 1–12 Complete Academic Platform · Study Smart. Score More. · <span className="text-amber-300 font-bold">By MODI 👑</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-[1.12]">
              {headline}
            </h1>

            <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">{subtitle}</p>

            {/* Large Search Bar */}
            <div className="max-w-2xl pt-1">
              <SearchBar large />
            </div>

            {/* Prominent Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/classes"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-electric-600 hover:bg-electric-500 text-white font-bold text-sm shadow-glow transition-all"
              >
                <GraduationCap className="w-4 h-4" />
                Explore Classes
              </Link>
              <Link
                to="/classes/class-10/science/electricity"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-navy-900 hover:bg-slate-100 font-bold text-sm transition-colors"
              >
                <BookOpen className="w-4 h-4 text-electric-600" />
                Start Learning
              </Link>
              <Link
                to="/quizzes"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm transition-colors"
              >
                <ClipboardCheck className="w-4 h-4 text-emerald-300" />
                Take a Quiz
              </Link>
              <Link
                to="/planner"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-navy-950 font-extrabold text-sm shadow-md transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Personal AI Study Planner
              </Link>
            </div>
          </div>

          {/* Right Quick Stats Card */}
          <div className="lg:col-span-4">
            <div className="rounded-3xl bg-white/10 backdrop-blur border border-white/15 p-6 space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-300">Platform Coverage</span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 text-xs font-bold">
                  100% Free Access
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-navy-950/60 p-4 border border-white/10">
                  <div className="text-2xl font-extrabold">{data?.stats?.classes || 12}</div>
                  <div className="text-xs text-slate-300 mt-0.5">CBSE Classes (1–12)</div>
                </div>
                <div className="rounded-2xl bg-navy-950/60 p-4 border border-white/10">
                  <div className="text-2xl font-extrabold">{data?.stats?.subjects || 83}</div>
                  <div className="text-xs text-slate-300 mt-0.5">Curriculum Subjects</div>
                </div>
                <div className="rounded-2xl bg-navy-950/60 p-4 border border-white/10">
                  <div className="text-2xl font-extrabold">{data?.stats?.chapters || 270}</div>
                  <div className="text-xs text-slate-300 mt-0.5">Structured Chapters</div>
                </div>
                <div className="rounded-2xl bg-navy-950/60 p-4 border border-white/10">
                  <div className="text-2xl font-extrabold">{data?.stats?.materials || 885}</div>
                  <div className="text-xs text-slate-300 mt-0.5">PDFs &amp; Study Guides</div>
                </div>
              </div>
              <div className="text-xs text-slate-300 flex items-center gap-2 pt-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Verified NCERT links + original TOP KARO revision PDFs &amp; quizzes
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 py-12">
        {/* Recently Viewed by Student */}
        {guestRecent.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-electric-600" />
                <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">Continue Studying (Recently Viewed)</h2>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {guestRecent.slice(0, 4).map((item) => (
                <Link
                  key={item.link}
                  to={item.link}
                  className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 card-hover flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-electric-600 dark:text-sky-400">
                      {item.className} · {item.subjectName}
                    </span>
                    <h3 className="font-bold text-slate-900 dark:text-white mt-1 line-clamp-1">{item.title}</h3>
                  </div>
                  <span className="mt-3 text-xs font-semibold text-slate-500 inline-flex items-center gap-1">
                    Resume chapter <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Explore Classes 1-12 */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-electric-600 dark:text-sky-400">
                CBSE Curriculum
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white mt-1">
                Explore Classes 1 to 12
              </h2>
            </div>
            <Link to="/classes" className="text-sm font-bold text-electric-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1">
              View stage breakdown <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="h-28 rounded-2xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {(data?.classes || []).map((cls) => (
                <Link
                  key={cls.id}
                  to={`/classes/${cls.slug}`}
                  className="group rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 card-hover flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-electric-50 dark:bg-electric-600/20 text-electric-600 dark:text-sky-300 font-extrabold text-base group-hover:bg-electric-600 group-hover:text-white transition-colors">
                      {cls.number}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300">
                      {cls.stage}
                    </span>
                  </div>
                  <div className="mt-3">
                    <div className="font-bold text-navy-900 dark:text-white">{cls.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {cls.subject_count} Subjects · {cls.chapter_count} Chapters
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Popular Subjects */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-electric-600 dark:text-sky-400">
                Core &amp; Board Subjects
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white mt-1">
                Popular Subjects
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(data?.popularSubjects || []).map((subj) => (
              <Link
                key={subj.id}
                to={`/classes/${subj.class_slug}/${subj.slug}`}
                className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 card-hover flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-navy-900 text-white dark:bg-electric-600">
                      {subj.class_name}
                    </span>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{subj.stream}</span>
                  </div>
                  <h3 className="text-lg font-bold text-navy-900 dark:text-white mt-3">{subj.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{subj.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-electric-600 dark:text-sky-400">
                  <span>{subj.chapter_count} Chapters</span>
                  <span className="inline-flex items-center gap-1">
                    Open Subject <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Popular NCERT Solutions */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-electric-600 dark:text-sky-400">
                Step-by-Step Explanations
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white mt-1">
                Popular NCERT Solutions &amp; Chapters
              </h2>
            </div>
            <Link to="/search?resourceType=solutions" className="text-sm font-bold text-electric-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1">
              Browse all solutions <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {(data?.popularChapters || []).map((ch) => (
              <Link
                key={ch.id}
                to={`/classes/${ch.class_slug}/${ch.subject_slug}/${ch.slug}`}
                className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 card-hover flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-electric-600 dark:text-sky-400">
                    <span>{ch.class_name} · {ch.subject_name}</span>
                    <span>Ch {ch.chapter_number}</span>
                  </div>
                  <h3 className="text-base font-bold text-navy-900 dark:text-white mt-2">{ch.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 line-clamp-2">{ch.summary}</p>
                </div>
                <div className="mt-4 flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold">
                    {ch.solution_count} Solutions
                  </span>
                  {ch.quiz_count > 0 && (
                    <span className="px-2 py-0.5 rounded-md bg-electric-50 dark:bg-electric-600/20 text-electric-600 dark:text-sky-300 text-[11px] font-semibold">
                      Quiz Ready
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* TOP KARO Quick Revision Spotlight */}
        <section className="rounded-3xl bg-gradient-to-r from-navy-900 via-navy-800 to-electric-700 text-white p-8 sm:p-10 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold uppercase tracking-wider">
                <Zap className="w-4 h-4" /> TOP KARO Quick Revision
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Last-Minute Revision Sheets, 1-Mark &amp; 2/3-Mark Answers
              </h2>
              <p className="text-slate-200 text-sm sm:text-base max-w-2xl">
                Revise an entire chapter in 10 minutes with crisp definitions, formula sheets, one-line answers, important dates, and exam traps — organized by class and subject.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to="/quick-revision"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-navy-900 font-bold text-sm hover:bg-slate-100 transition-colors"
                >
                  Open Quick Revision Hub <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/quick-revision?classNumber=10"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition-colors"
                >
                  Class 10 Revision
                </Link>
                <Link
                  to="/quick-revision?classNumber=12"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition-colors"
                >
                  Class 12 Revision
                </Link>
              </div>
            </div>
            <div className="lg:col-span-4 grid grid-cols-2 gap-3 text-xs">
              {['Very Short (1M)', 'Short (2M & 3M)', 'Formula Sheets', 'Exam Tips'].map((tag) => (
                <div key={tag} className="rounded-2xl bg-white/10 border border-white/15 p-4 font-bold text-center">
                  {tag}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Latest Study Materials / Recently Added Resources */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-electric-600 dark:text-sky-400">
                Integrated PDF Viewer &amp; Downloads
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white mt-1">
                Latest &amp; Recently Added Study Materials
              </h2>
            </div>
            <Link to="/search?resourceType=pdfs" className="text-sm font-bold text-electric-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1">
              Explore all PDFs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(data?.latestMaterials || []).slice(0, 6).map((mat) => (
              <div
                key={mat.id}
                className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-electric-50 dark:bg-electric-600/20 text-electric-600 dark:text-sky-300 text-[11px] font-bold">
                      {MATERIAL_LABELS[mat.material_type] || mat.material_type}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {mat.class_name} · {mat.subject_name}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base truncate">{mat.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {mat.source_attribution} · Updated {mat.updated_at}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      openPdf({
                        title: mat.title,
                        url: `/api/materials/${mat.id}/pdf`,
                        downloadUrl: `/api/materials/${mat.id}/pdf?download=1`,
                        attribution: mat.source_attribution,
                        resourceId: mat.id,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 dark:bg-electric-600 text-white text-xs font-bold hover:opacity-95"
                  >
                    <Eye className="w-3.5 h-3.5" /> View PDF
                  </button>
                  <a
                    href={`/api/materials/${mat.id}/pdf?download=1`}
                    download
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-navy-800"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Practice Quizzes & Sample Papers Split */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Practice Quiz Section */}
          <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-electric-600 dark:text-sky-400">
                  Practice &amp; Exam Simulation
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900 dark:text-white mt-0.5">
                  Interactive Chapter Quizzes
                </h2>
              </div>
              <Link to="/quizzes" className="text-xs font-bold text-electric-600 dark:text-sky-400 hover:underline">
                All Quizzes →
              </Link>
            </div>

            <div className="space-y-3">
              {(data?.quizzes || []).slice(0, 4).map((q) => (
                <Link
                  key={q.id}
                  to={`/quizzes/${q.id}`}
                  className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-navy-800/70 hover:bg-electric-50 dark:hover:bg-navy-800 border border-slate-200/70 dark:border-slate-700/60 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-electric-600 dark:text-sky-400">
                      {q.class_name} · {q.subject_name}
                    </div>
                    <div className="font-bold text-sm text-navy-900 dark:text-white truncate">{q.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {q.question_count} Questions · Practice &amp; Exam Modes
                    </div>
                  </div>
                  <span className="px-3 py-1.5 rounded-xl bg-electric-600 text-white text-xs font-bold shrink-0">
                    Start
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Sample Papers Section */}
          <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-electric-600 dark:text-sky-400">
                  Board Exam Readiness
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-navy-900 dark:text-white mt-0.5">
                  Sample Papers &amp; Marking Schemes
                </h2>
              </div>
              <Link to="/sample-papers" className="text-xs font-bold text-electric-600 dark:text-sky-400 hover:underline">
                All Papers →
              </Link>
            </div>

            <div className="space-y-3">
              {(data?.samplePapers || []).slice(0, 4).map((sp) => (
                <div
                  key={sp.id}
                  className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-navy-800/70 border border-slate-200/70 dark:border-slate-700/60"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-electric-600 dark:text-sky-400">
                        {sp.class_name} · {sp.subject_name}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-navy-700 text-[10px] font-bold">
                        {PAPER_TYPE_LABELS[sp.paper_type] || sp.paper_type}
                      </span>
                    </div>
                    <div className="font-bold text-sm text-navy-900 dark:text-white truncate mt-0.5">{sp.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{sp.source_attribution}</div>
                  </div>
                  {sp.external_url && /^https?:\/\//i.test(sp.external_url) && !sp.is_generated_pdf ? (
                    <a
                      href={sp.external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-navy-900 text-white text-xs font-bold shrink-0"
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
                      className="px-3 py-1.5 rounded-xl bg-navy-900 dark:bg-electric-600 text-white text-xs font-bold shrink-0"
                    >
                      View PDF
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
