import React, { useEffect, useState } from 'react';
import { Award, Compass, ExternalLink, GraduationCap, Info, Layers, Lightbulb, ShieldCheck } from 'lucide-react';

const STREAMS = [
  {
    id: 'science_pcm',
    name: 'Science (PCM — Physics, Chemistry, Mathematics)',
    mathRule: 'Requires Class 10 Mathematics Standard (041) for Class 11 Core Mathematics (041).',
    subjects: ['Physics (042)', 'Chemistry (043)', 'Mathematics (041)', 'English Core (301)', 'Elective: Computer Science / AI / Economics / PE'],
    pathways: ['Engineering & Technology (B.Tech / B.E.)', 'Architecture & Planning (B.Arch)', 'Data Science, AI & Computing (B.Sc / BCA)', 'Pure Physical & Mathematical Sciences (IISER / NISER)', 'Defence Technical (NDA / TES) & Aviation'],
    note: 'Suitable if you enjoy quantitative modelling, physical laws, coding, and analytical problem-solving.',
  },
  {
    id: 'science_pcb',
    name: 'Science (PCB — Physics, Chemistry, Biology)',
    mathRule: 'Open to Class 10 Basic (241) or Standard (041) students; Applied Maths optional if offered by school.',
    subjects: ['Physics (042)', 'Chemistry (043)', 'Biology (044)', 'English Core (301)', 'Elective: Psychology / Biotechnology / Informatics Practices / PE'],
    pathways: ['Medicine & Healthcare (MBBS, BDS, AYUSH, Nursing)', 'Biotechnology, Genetics & Bioinformatics', 'Pharmacy, Nutrition & Allied Health', 'Environmental Science, Agriculture & Forestry', 'Life Science Research (IISER / CUET Universities)'],
    note: 'Requires sustained curiosity for living systems, lab work, terminology, and biological mechanisms.',
  },
  {
    id: 'commerce',
    name: 'Commerce (Accountancy, Business Studies, Economics)',
    mathRule: 'Class 10 Mathematics Basic (241) allows Applied Mathematics (241) in Class 11; Standard (041) allows Core or Applied Maths.',
    subjects: ['Accountancy (055)', 'Business Studies (054)', 'Economics (030)', 'English Core (301)', 'Core/Applied Mathematics or Entrepreneurship / IP'],
    pathways: ['B.Com / BBA / BMS Management & Finance', 'Chartered Accountancy (CA), CS & CMA', 'Economics (Hons) & Public Policy (Maths helpful)', 'Actuarial Science, Banking & FinTech', 'Entrepreneurship & Family Business Analytics'],
    note: 'Taking Core or Applied Mathematics keeps quantitative Finance and Economics Honours doors open.',
  },
  {
    id: 'humanities',
    name: 'Humanities / Social Sciences & Arts',
    mathRule: 'Open regardless of Basic (241) or Standard (041) Maths; Psychology, Sociology, History, Pol Sci & Economics can also combine flexibly under NEP.',
    subjects: ['History (027)', 'Political Science (028)', 'Geography (029)', 'Economics / Psychology / Sociology', 'English Core / Literature / Fine Arts / Legal Studies'],
    pathways: ['Law (5-Year Integrated LLB via CLAT / AILET)', 'Civil Services Foundation, Public Policy & International Relations', 'Psychology, Counselling & Behavioural Sciences', 'Journalism, Media, Literature & Design', 'Urban Planning, GIS & Heritage Conservation'],
    note: 'Rewarding for students who enjoy reading deeply, critical writing, civic debate, and understanding society.',
  },
  {
    id: 'skill_vocational',
    name: 'Skill, Multidisciplinary & Vocational Pathways',
    mathRule: 'NEP 2020 encourages flexible combinations including IT (802), AI (843), Financial Markets, Design & Healthcare electives.',
    subjects: ['CBSE Skill Modules alongside Core Stream Subjects'],
    pathways: ['National Skill Qualification Framework (NSQF) Tracks', 'Polytechnic Diplomas & Applied Engineering', 'Apprenticeships, Creative Design & Digital Media'],
    note: 'Available electives depend on individual CBSE school offerings; always verify your school subject matrix.',
  },
];

const EXAMS_SCHOLARSHIPS = [
  { name: 'CUET-UG (Central & Participating Universities)', stream: 'All Streams (B.A, B.Sc, B.Com, Vocational)', portal: 'https://cuet.nta.nic.in', org: 'NTA Official Portal' },
  { name: 'JEE Main (Engineering, Architecture & Planning)', stream: 'Science (PCM)', portal: 'https://jeemain.nta.nic.in', org: 'NTA Official Portal' },
  { name: 'NEET-UG (Medical, Dental & Allied Sciences)', stream: 'Science (PCB)', portal: 'https://neet.nta.nic.in', org: 'NTA Official Portal' },
  { name: 'CLAT (National Law Universities)', stream: 'All Streams (Humanities/Commerce/Science)', portal: 'https://consortiumofnlus.ac.in', org: 'Consortium of NLUs' },
  { name: 'National Scholarships Portal (NSP & CBSE Single Girl Child)', stream: 'Classes 9–12 & College Scholarships', portal: 'https://scholarships.gov.in', org: 'Govt of India NSP' },
  { name: 'CBSE Academic Career & Stream Resources', stream: 'Curriculum & Vocational Skill Guidelines', portal: 'https://cbseacademic.nic.in', org: 'CBSE Official Academic Portal' },
];

export default function CareersPage() {
  const [selectedStreamId, setSelectedStreamId] = useState('science_pcm');
  const active = STREAMS.find((s) => s.id === selectedStreamId) || STREAMS[0];

  useEffect(() => {
    document.title = 'Balanced Career, Stream Selection & Scholarship Guidance | TOP KARO';
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="gradient-hero rounded-3xl p-8 text-white space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold uppercase">
          <Compass className="w-4 h-4" /> Career &amp; Future Readiness
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold">Streams, Subject Combinations, Entrance Exams &amp; Scholarships</h1>
        <p className="text-slate-200 text-sm sm:text-base max-w-3xl">
          Balanced, pressure-free information to understand Class 11–12 streams, CBSE Basic vs Standard Maths eligibility, higher education options, vocational pathways, and verified scholarship portals.
        </p>
      </div>

      {/* Explicit Non-Deterministic Guidance Banner */}
      <div className="rounded-2xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 p-4 flex items-start gap-3 text-xs sm:text-sm text-sky-900 dark:text-sky-200">
        <Info className="w-5 h-5 shrink-0 mt-0.5 text-electric-600" />
        <div>
          <strong>Guidance Principle:</strong> No website or automated quiz can determine your career destiny. Interests evolve, pathways stay flexible under NEP 2020, and discussing choices with teachers, school counsellors, and parents matters most.
        </div>
      </div>

      {/* Stream Selector Explorer */}
      <section className="space-y-4">
        <h2 className="text-2xl font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
          <Layers className="w-6 h-6 text-electric-600" /> Explore Class 11–12 Streams &amp; Combinations
        </h2>
        <div className="flex flex-wrap gap-2">
          {STREAMS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedStreamId(s.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                selectedStreamId === s.id
                  ? 'bg-electric-600 text-white'
                  : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-electric-500'
              }`}
            >
              {s.name.split('(')[0].trim()}
            </button>
          ))}
        </div>

        <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
          <div>
            <h3 className="text-xl font-extrabold text-navy-900 dark:text-white">{active.name}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{active.note}</p>
          </div>

          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 p-3.5 text-xs text-amber-900 dark:text-amber-200">
            <strong>Class 10 Maths Basic (241) vs Standard (041) Eligibility:</strong> {active.mathRule}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Typical Subjects &amp; Electives</h4>
              <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                {active.subjects.map((sub, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <GraduationCap className="w-4 h-4 text-electric-600 shrink-0 mt-0.5" />
                    <span>{sub}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Illustrative Higher Education &amp; Skill Pathways</h4>
              <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                {active.pathways.map((p, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Entrance & Scholarship Portals */}
      <section className="space-y-4">
        <h2 className="text-2xl font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
          <Award className="w-6 h-6 text-emerald-500" /> Official Entrance Exams &amp; Scholarships Portals
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {EXAMS_SCHOLARSHIPS.map((ex) => (
            <div key={ex.name} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 text-[11px] font-bold">
                  <ShieldCheck className="w-3 h-3" /> Official Portal
                </span>
                <h3 className="font-bold text-navy-900 dark:text-white">{ex.name}</h3>
                <p className="text-xs text-slate-500">{ex.stream} · {ex.org}</p>
              </div>
              <a
                href={ex.portal}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-electric-600 dark:text-sky-400 hover:underline"
              >
                Visit Official Website <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
