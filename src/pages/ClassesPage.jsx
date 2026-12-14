import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { apiFetch } from '../lib/api';

const STAGES = [
  { key: 'Primary', label: 'Primary Stage (Classes 1–5)', badge: 'Foundational & Preparatory' },
  { key: 'Middle', label: 'Middle Stage (Classes 6–8)', badge: 'Concept Building' },
  { key: 'Secondary', label: 'Secondary Stage (Classes 9–10)', badge: 'CBSE Board Prep' },
  { key: 'Senior Secondary', label: 'Senior Secondary Stage (Classes 11–12)', badge: 'Science · Commerce · Humanities' },
];

export default function ClassesPage() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'CBSE Classes 1 to 12 | TOP KARO';
    apiFetch('/api/classes')
      .then((res) => {
        setClasses(res.classes || []);
        setError('');
      })
      .catch((err) => setError(err.message || 'Unable to load classes list.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-electric-600 dark:text-sky-400">
          <GraduationCap className="w-4 h-4" /> Complete CBSE Curriculum
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-900 dark:text-white">
          Select Your Class (1 to 12)
        </h1>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl">
          Every class page follows the applicable CBSE curriculum with dedicated subjects, NCERT textbook portals, chapter notes, solutions, Quick Revision sheets, and interactive quizzes.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 p-4 text-sm font-semibold text-rose-700 dark:text-rose-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-36 rounded-2xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
          ))}
        </div>
      ) : (
        STAGES.map((stage) => {
          const stageClasses = classes.filter((c) => c.stage === stage.key);
          return (
            <section key={stage.key} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">{stage.label}</h2>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-electric-50 dark:bg-electric-600/20 text-electric-600 dark:text-sky-300">
                  {stage.badge}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {stageClasses.map((cls) => (
                  <Link
                    key={cls.id}
                    to={`/classes/${cls.slug}`}
                    className="group rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 card-hover flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-navy-900 dark:bg-electric-600 text-white font-extrabold text-lg">
                          {cls.number}
                        </span>
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {cls.subject_count} Subjects
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-navy-900 dark:text-white mt-4">{cls.name}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                        {cls.description}
                      </p>
                    </div>
                    <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-electric-600 dark:text-sky-400">
                      <span>{cls.chapter_count} Chapters Available</span>
                      <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                        Explore {cls.name} <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}
