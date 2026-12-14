import React, { useEffect, useState } from 'react';
import { Brain, Compass, HeartHandshake, Leaf, MessageCircle, Palette, Plus, Scale, ShieldCheck, Sparkles, Trash2, Wrench } from 'lucide-react';
import { plannerFetch } from '../lib/plannerApi';
import { useApp } from '../context/AppContext';

const DOMAINS = [
  {
    id: 'intellectual',
    label: 'Intellectual & Critical Thinking',
    icon: Brain,
    color: 'text-sky-600 bg-sky-50 dark:bg-sky-950/40 dark:text-sky-300',
    description: 'Deep reasoning, scientific temper, evaluating evidence & media sources carefully, and curiosity beyond rote memorisation.',
    activities: ['Ask "Why does this rule work?" on one topic weekly', 'Compare two news/science sources for primary evidence', 'Keep a curiosity notebook of unanswered real-world questions'],
  },
  {
    id: 'communication',
    label: 'Communication & Language',
    icon: MessageCircle,
    color: 'text-electric-600 bg-electric-50 dark:bg-electric-600/20 dark:text-sky-300',
    description: 'Reading comprehension, structured writing, active listening, clear speaking, and appreciating multilingual expression.',
    activities: ['Read 15 minutes daily outside textbooks', 'Summarise one chapter aloud in simple words to family/friend', 'Practise clear formal letter/paragraph structuring weekly'],
  },
  {
    id: 'creative',
    label: 'Creative, Art & Innovation',
    icon: Palette,
    color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/40 dark:text-purple-300',
    description: 'Visual design, sketching, music, storytelling, DIY art-integrated learning, and inventive problem framing.',
    activities: ['Turn a Science/History chapter into a mind-map or comic strip', 'Create an art-integrated poster or craft notebook cover'],
  },
  {
    id: 'emotional_social',
    label: 'Emotional & Social Wellbeing',
    icon: HeartHandshake,
    color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/40 dark:text-rose-300',
    description: 'Self-awareness, calm exam-stress coping, empathy, teamwork, respectful disagreement, and resilience after setbacks.',
    activities: ['Log weekly wins & lessons without self-criticism', 'Use slow box breathing before timed practice tests'],
  },
  {
    id: 'physical',
    label: 'Physical Health & Healthy Routines',
    icon: Sparkles,
    color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300',
    description: 'Adequate age-appropriate sleep (8–9 hrs), posture checks, eye breaks from screens, hydration, balanced meals, and joyful outdoor play. Never restrictive eating or extreme exercise.',
    activities: ['Keep screens away 30 minutes before sleep', 'Follow 20-20-20 eye rest rule & stretch posture every 45 min'],
  },
  {
    id: 'ethical_civic',
    label: 'Ethical, Civic & Digital Citizenship',
    icon: Scale,
    color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-300',
    description: 'Academic honesty, respect, equality, constitutional values, responsible online speech, and protecting privacy.',
    activities: ['Verify before sharing forwarded messages online', 'Practise citing sources honestly in school projects'],
  },
  {
    id: 'environmental',
    label: 'Environmental & Sustainability',
    icon: Leaf,
    color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/40 dark:text-teal-300',
    description: 'Water/energy conservation, waste reduction, local biodiversity appreciation, and climate literacy.',
    activities: ['Audit household water/electricity saving habits for 1 week', 'Identify 5 native plants/birds in your neighbourhood'],
  },
  {
    id: 'practical_life',
    label: 'Practical Life, Financial & Digital Skills',
    icon: Wrench,
    color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300',
    description: 'Time management, desk organisation, household budgeting, consumer rights awareness, and cyber safety.',
    activities: ['Track weekly pocket/stationery expenses cleanly', 'Audit password safety & backup important school notes'],
  },
  {
    id: 'career_readiness',
    label: 'Curiosity & Lifelong Learning',
    icon: Compass,
    color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950/40 dark:text-cyan-300',
    description: 'Exploring subjects out of curiosity, learning how to research independently, and building habits for lifelong growth.',
    activities: ['Explore 1 career/vocational field monthly without pressure', 'Build a small real-world mini project or experiment'],
  },
];

export default function HolisticPage() {
  const { notify } = useApp();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [domain, setDomain] = useState('intellectual');
  const [goalTitle, setGoalTitle] = useState('');
  const [frequency, setFrequency] = useState('weekly');
  const [reflectionNote, setReflectionNote] = useState('');

  useEffect(() => {
    document.title = 'Holistic Development & Personal Growth Planner | TOP KARO';
    plannerFetch('/api/workspace/holistic-goals')
      .then((res) => setGoals(res.goals || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function addGoal(e) {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    try {
      const res = await plannerFetch('/api/workspace/holistic-goals', {
        method: 'POST',
        body: JSON.stringify({ domain, goalTitle, frequency, reflectionNote }),
      });
      setGoals((prev) => [res.goal, ...prev]);
      setGoalTitle('');
      setReflectionNote('');
      notify('Voluntary personal growth goal saved!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function updateGoal(id, updates) {
    try {
      const res = await plannerFetch(`/api/workspace/holistic-goals/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      setGoals((prev) => prev.map((g) => (g.id === id ? res.goal : g)));
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function deleteGoal(id) {
    try {
      await plannerFetch(`/api/workspace/holistic-goals/${id}`, { method: 'DELETE' });
      setGoals((prev) => prev.filter((g) => g.id !== id));
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="gradient-hero rounded-3xl p-8 text-white space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-300 text-xs font-bold uppercase">
          <HeartHandshake className="w-4 h-4" /> NEP Holistic Development Hub
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold">Beyond Marks: Genuine Understanding &amp; Personal Growth</h1>
        <p className="text-slate-200 text-sm sm:text-base max-w-3xl">
          Voluntary, non-competitive pathways to develop critical thinking, communication, creativity, wellbeing, ethics, sustainability, and practical life skills — at your own pace and interest.
        </p>
      </div>

      {/* Healthy Non-Competitive Safeguard */}
      <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-4 flex items-start gap-3 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200">
        <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
        <div>
          <strong>Completely Voluntary &amp; Non-Ranked:</strong> Holistic goals are never graded, ranked against classmates, or made compulsory. Real schools, sports, arts, teachers, and family relationships remain irreplaceable.
        </div>
      </div>

      {/* 9 Holistic Domains */}
      <section className="space-y-4">
        <h2 className="text-2xl font-extrabold text-navy-900 dark:text-white">Explore All 9 Holistic Development Areas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {DOMAINS.map((d) => {
            const Icon = d.icon;
            return (
              <div key={d.id} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${d.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-extrabold text-navy-900 dark:text-white">{d.label}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{d.description}</p>
                  <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 pt-1">
                    {d.activities.map((act, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-electric-600 font-bold">•</span>
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDomain(d.id);
                    setGoalTitle(d.activities[0]);
                    document.getElementById('holistic-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="mt-2 py-2 px-3 rounded-xl bg-slate-100 dark:bg-navy-800 hover:bg-electric-50 dark:hover:bg-electric-600/20 text-electric-600 dark:text-sky-300 text-xs font-bold text-left"
                >
                  + Add Inspiration as Personal Goal
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Personal Voluntary Goal Planner */}
      <section id="holistic-form" className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <form onSubmit={addGoal} className="lg:col-span-2 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 h-fit">
          <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Create Your Voluntary Goal</h2>
          <div>
            <label htmlFor="hg-domain" className="block text-xs font-bold uppercase text-slate-500 mb-1">Development Area</label>
            <select
              id="hg-domain"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-semibold"
            >
              {DOMAINS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="hg-title" className="block text-xs font-bold uppercase text-slate-500 mb-1">Personal Goal</label>
            <input
              id="hg-title"
              required
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder="e.g. Read 15 min daily or sketch Biology diagrams"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="hg-freq" className="block text-xs font-bold uppercase text-slate-500 mb-1">Flexible Rhythm</label>
            <select
              id="hg-freq"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
            >
              <option value="daily">Daily Light Habit</option>
              <option value="weekly">Weekly Exploration</option>
              <option value="monthly">Monthly Project</option>
            </select>
          </div>
          <div>
            <label htmlFor="hg-ref" className="block text-xs font-bold uppercase text-slate-500 mb-1">Initial Note / Why It Matters to Me</label>
            <textarea
              id="hg-ref"
              rows={2}
              value={reflectionNote}
              onChange={(e) => setReflectionNote(e.target.value)}
              placeholder="Optional personal reflection..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-sm font-bold inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Save Personal Goal
          </button>
        </form>

        <div className="lg:col-span-3 space-y-4">
          <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">My Holistic Reflections &amp; Progress</h2>
          {loading ? (
            <div className="h-32 rounded-2xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
          ) : goals.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
              No personal growth goals added yet. Pick any inspiration card above to start gently!
            </div>
          ) : (
            goals.map((g) => (
              <div key={g.id} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase text-electric-600 dark:text-sky-400">
                      {DOMAINS.find((d) => d.id === g.domain)?.label || g.domain} · {g.frequency}
                    </span>
                    <h3 className="font-bold text-navy-900 dark:text-white">{g.goal_title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteGoal(g.id)}
                    aria-label="Delete goal"
                    className="text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="10"
                    value={g.progress_percent}
                    aria-label={`Progress for ${g.goal_title}`}
                    onChange={(e) => updateGoal(g.id, { progressPercent: Number(e.target.value) })}
                    className="flex-1 accent-electric-600"
                  />
                  <span className="text-xs font-extrabold text-navy-900 dark:text-white w-10 text-right">
                    {g.progress_percent}%
                  </span>
                </div>

                <input
                  type="text"
                  defaultValue={g.reflection_note}
                  placeholder="Write what you learned or noticed..."
                  onBlur={(e) => {
                    if (e.target.value !== g.reflection_note) {
                      updateGoal(g.id, { reflectionNote: e.target.value });
                    }
                  }}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-1.5 text-xs"
                />
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
