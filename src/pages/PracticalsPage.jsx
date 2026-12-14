import React, { useEffect, useState } from 'react';
import { AlertTriangle, Beaker, ChevronDown, ChevronUp, ExternalLink, FlaskConical, ShieldAlert, ShieldCheck } from 'lucide-react';
import { apiFetch, VERIFICATION_BADGES } from '../lib/api';

const CATEGORY_LABELS = {
  all: 'All Activities',
  science_practical: 'Science Lab Practicals',
  math_activity: 'Maths Lab Activities',
  project: 'Projects & Portfolios',
  portfolio: 'Board Portfolio & Maps',
};

export default function PracticalsPage() {
  const [classNumber, setClassNumber] = useState('');
  const [subjectSlug, setSubjectSlug] = useState('');
  const [category, setCategory] = useState('all');
  const [practicals, setPracticals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [revealedViva, setRevealedViva] = useState({});

  useEffect(() => {
    document.title = 'CBSE Practicals, Labs, Projects & Internal Assessment | TOP KARO';
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    const qs = new URLSearchParams();
    if (classNumber) qs.set('classNumber', classNumber);
    if (subjectSlug) qs.set('subjectSlug', subjectSlug);
    if (category && category !== 'all') qs.set('category', category);

    apiFetch(`/api/practicals?${qs.toString()}`)
      .then((res) => setPracticals(res.practicals || []))
      .catch((err) => setError(err.message || 'Unable to load practical guides.'))
      .finally(() => setLoading(false));
  }, [classNumber, subjectSlug, category]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="gradient-hero rounded-3xl p-8 text-white space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-300 text-xs font-bold uppercase">
          <FlaskConical className="w-4 h-4" /> Practicals, Projects &amp; Internal Assessment
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold">Laboratory Manuals, Activities &amp; Viva Preparation</h1>
        <p className="text-slate-200 text-sm sm:text-base max-w-3xl">
          Purpose, required apparatus, safe procedure steps, observation tables, assessment rubrics, and viva questions across Classes 1–12 (NCERT NCF activities for Classes 1–8 &amp; official CBSE practicals/projects for Classes 9–12).
        </p>
      </div>

      {/* Explicit Supervision & Official vs School Distinction Warning */}
      <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
        <div className="space-y-1">
          <div className="font-bold">Laboratory Safety &amp; Curriculum Authority Notice</div>
          <p>
            Never attempt heating, acid/base reactions, electrical mains, or chemical tests without qualified teacher/adult supervision and protective gear. Official CBSE practical lists apply to Classes 9–12, while individual schools decide practical record formats and Classes 6–8 enrichment activities.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="prac-cls" className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Class</label>
          <select
            id="prac-cls"
            value={classNumber}
            onChange={(e) => setClassNumber(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold"
          >
            <option value="">All Classes (1–12)</option>
            {[12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>Class {n}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="prac-subj" className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Subject</label>
          <select
            id="prac-subj"
            value={subjectSlug}
            onChange={(e) => setSubjectSlug(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold"
          >
            <option value="">All Subjects</option>
            <option value="science">Science</option>
            <option value="physics">Physics</option>
            <option value="chemistry">Chemistry</option>
            <option value="biology">Biology</option>
            <option value="mathematics">Mathematics</option>
            <option value="mathematics-standard">Mathematics Standard</option>
            <option value="evs">Environmental Studies (EVS)</option>
            <option value="social-science">Social Science (Maps &amp; Project)</option>
            <option value="accountancy">Accountancy</option>
            <option value="economics">Economics</option>
            <option value="computer-science">Computer Science</option>
            <option value="artificial-intelligence">Artificial Intelligence (417)</option>
          </select>
        </div>
        <div>
          <label htmlFor="prac-cat" className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Type</label>
          <select
            id="prac-cat"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold"
          >
            {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
              <option key={k} value={k}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 p-4 text-sm text-rose-700 dark:text-rose-300 font-semibold">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
          ))}
        </div>
      ) : practicals.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-10 text-center text-slate-500">
          No practical guides matched these filters. Try selecting All Classes or All Subjects.
        </div>
      ) : (
        <div className="space-y-4">
          {practicals.map((p) => {
            const isOpen = expandedId === p.id;
            const verBadge = VERIFICATION_BADGES[p.verification_status] || VERIFICATION_BADGES['VERIFICATION PENDING'];
            return (
              <div
                key={p.id}
                className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 overflow-hidden"
              >
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-lg bg-electric-50 dark:bg-electric-600/20 text-electric-600 dark:text-sky-300 font-bold">
                        Class {p.class_number} · {p.subject_name}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1 ${verBadge.color}`}>
                        <ShieldCheck className="w-3 h-3" /> {verBadge.label}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300 font-semibold">
                        {p.is_official_cbse ? 'Official CBSE Requirement' : 'School-Aligned Enrichment'}
                      </span>
                    </div>
                    <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
                      <Beaker className="w-4 h-4 text-electric-600 shrink-0" /> {p.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">{p.purpose}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : p.id)}
                    aria-expanded={isOpen}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-xs font-bold shrink-0"
                  >
                    {isOpen ? 'Hide Lab Manual' : 'Open Lab Manual & Viva'}
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>

                {isOpen && (
                  <div className="border-t border-slate-100 dark:border-slate-800 p-5 bg-slate-50/70 dark:bg-navy-950/40 space-y-5 text-sm">
                    <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 p-3.5 flex items-start gap-2.5 text-xs text-rose-800 dark:text-rose-200">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span><strong>Safety Precaution:</strong> {p.safety_note}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                        <h3 className="font-bold text-navy-900 dark:text-white text-xs uppercase tracking-wider">Required Apparatus &amp; Materials</h3>
                        <ul className="list-disc list-inside space-y-1 text-xs text-slate-700 dark:text-slate-300">
                          {(p.materials || []).map((m, idx) => <li key={idx}>{m}</li>)}
                        </ul>
                      </div>
                      <div className="rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                        <h3 className="font-bold text-navy-900 dark:text-white text-xs uppercase tracking-wider">Learning Outcomes &amp; Rubric</h3>
                        <p className="text-xs text-slate-700 dark:text-slate-300">{p.learning_outcomes}</p>
                        <p className="text-xs font-semibold text-electric-600 dark:text-sky-400">{p.assessment_rubric}</p>
                      </div>
                    </div>

                    <div className="rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                      <h3 className="font-bold text-navy-900 dark:text-white text-xs uppercase tracking-wider">Step-by-Step Procedure</h3>
                      <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        {(p.procedure || []).map((st, idx) => <li key={idx}>{st}</li>)}
                      </ol>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 space-y-1">
                        <h3 className="font-bold text-navy-900 dark:text-white text-xs uppercase">Observation Recording Format</h3>
                        <p className="text-xs font-mono text-slate-700 dark:text-slate-300">{p.observations_format}</p>
                      </div>
                      <div className="rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 space-y-1">
                        <h3 className="font-bold text-navy-900 dark:text-white text-xs uppercase">Result &amp; Conclusion</h3>
                        <p className="text-xs text-slate-700 dark:text-slate-300">{p.analysis_conclusion}</p>
                      </div>
                    </div>

                    {p.viva_questions?.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="font-bold text-navy-900 dark:text-white text-xs uppercase tracking-wider">Practical Viva Practice</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {p.viva_questions.map((v, idx) => {
                            const vk = `${p.id}-${idx}`;
                            const shown = Boolean(revealedViva[vk]);
                            return (
                              <div key={idx} className="rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-3.5 space-y-2">
                                <div className="text-xs font-bold text-navy-900 dark:text-white">Q{idx + 1}. {v.q}</div>
                                {shown ? (
                                  <div className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 p-2 rounded-lg">
                                    {v.a}
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setRevealedViva((prev) => ({ ...prev, [vk]: true }))}
                                    className="text-xs font-bold text-electric-600 dark:text-sky-400 hover:underline"
                                  >
                                    Reveal Model Viva Answer
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                      <span>Source: {p.source_attribution} · Session {p.academic_session}</span>
                      {p.source_url && (
                        <a href={p.source_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-electric-600 dark:text-sky-400 font-bold hover:underline">
                          Official Portal <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
