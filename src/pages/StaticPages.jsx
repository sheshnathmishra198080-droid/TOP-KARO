import React, { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useApp } from '../context/AppContext';

export function AboutPage() {
  const [changelog, setChangelog] = useState(null);

  useEffect(() => {
    apiFetch('/api/changelog')
      .then((res) => setChangelog(res))
      .catch(() => setChangelog(null));
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-navy-900 dark:text-white">About TOP KARO</h1>
      <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-8 space-y-4 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
        <p>
          <strong>TOP KARO</strong> — <em>“Study Smart. Score More.”</em> (<strong>By MODI 👑</strong>) — is a comprehensive, completely free CBSE &amp; NCERT-aligned digital educational platform built for students across <strong>Classes 1 to 12</strong>.
        </p>
        <p>
          TOP KARO works alongside schools, teachers, prescribed NCERT textbooks, and real-world learning — uniting chapter concepts, solutions, Quick Revision sheets, CBSE Board sample papers, interactive quizzes, AI personal study planning, holistic development, career guidance, and offline study tools.
        </p>
        <h2 className="text-lg font-bold text-navy-900 dark:text-white pt-2">Content Integrity &amp; Verification Transparency</h2>
        <ul className="list-disc list-inside space-y-1.5">
          <li>Official NCERT textbooks and CBSE board papers link directly to official portals (ncert.nic.in and cbseacademic.nic.in) and carry explicit provenance badges.</li>
          <li>Hand-authored flagship &amp; board chapters are tagged <code>INDEPENDENTLY CROSS-CHECKED</code>, while remaining scaffolded chapters clearly remain marked <code>VERIFICATION PENDING</code> until editorial review.</li>
          <li>Every user can report broken links, errors, or accessibility issues directly through the built-in Feedback / Report dialog.</li>
        </ul>
      </div>

      {changelog && (
        <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">
              Public Update Log &amp; Curriculum Changelog
            </h2>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="px-3 py-1 rounded-full bg-electric-50 text-electric-700 dark:bg-electric-600/20 dark:text-sky-300">
                Active Curriculum: {changelog.curriculumVersion}
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                Resolved User Reports: {changelog.resolvedFeedbackCount}
              </span>
            </div>
          </div>
          <div className="space-y-3">
            {(changelog.milestones || []).map((m) => (
              <div key={m.version} className="p-4 rounded-2xl bg-slate-50 dark:bg-navy-800 border border-slate-200/70 dark:border-slate-700 text-xs sm:text-sm space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-navy-900 dark:text-sky-300">{m.version}</span>
                  <span className="text-slate-500">{m.date}</span>
                </div>
                <p className="text-slate-700 dark:text-slate-300">{m.summary}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ContactPage() {
  const { notify } = useApp();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    try {
      await apiFetch('/api/feedback', {
        method: 'POST',
        body: JSON.stringify({ type: 'contact', ...form }),
      });
      notify('Message received! Thank you for contacting TOP KARO.', 'success');
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-navy-900 dark:text-white">Contact &amp; Feedback</h1>
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-8 space-y-4"
      >
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Have a syllabus suggestion, content correction, or feature request? Send it directly to the TOP KARO team.
        </p>
        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1">Your Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1">Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1">Message</label>
          <textarea
            required
            rows={4}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3.5 py-2.5 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={sending}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-sm font-bold"
        >
          <Send className="w-4 h-4" /> {sending ? 'Sending...' : 'Send Feedback'}
        </button>
      </form>
    </div>
  );
}

export function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-navy-900 dark:text-white">Privacy &amp; Child Safety Policy (DPDP Aligned)</h1>
      <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-8 space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <p><strong>Free Public Access Without Forced Sign-Up:</strong> TOP KARO allows students to read curriculum notes, NCERT portal references, Quick Revision, Practicals, Tools, Holistic pathways, Careers, and practice quizzes without registering.</p>
        <p><strong>Data Minimisation &amp; Minor Safeguards:</strong> Registered student accounts store only name, email, salted bcrypt password hash, class, optional guardian contact, bookmarks, quiz history, and voluntary study planning data. We enforce zero behavioural tracking ads, zero public student leaderboards/rankings, zero location tracking, and zero manipulative streaks.</p>
        <p><strong>Your Rights (Access, Correction &amp; Erasure):</strong> Signed-in students can download a complete JSON copy of their stored data and permanently delete their account and all planner/quiz records anytime inside the Student Dashboard (`/dashboard`). Guest planner data can also be wiped directly inside `/planner`.</p>
        <p><strong>Grievance &amp; Safety Contact:</strong> Parents, guardians, and students can report privacy or safety concerns anytime via the Feedback / Contact page.</p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-navy-900 dark:text-white">Terms, Curriculum Scope &amp; Attribution</h1>
      <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-8 space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <p><strong>Educational Companion, Not School Replacement:</strong> TOP KARO complements schools, teachers, prescribed NCERT textbooks, laboratories, and real-world learning. It does not guarantee examination marks or decide future careers.</p>
        <p><strong>CBSE vs NCERT / School Framework:</strong> Classes 9–12 follow applicable CBSE session requirements (`cbseacademic.nic.in`). Classes 1–8 follow NCERT NCF-FS / NCF-SE and school-prescribed frameworks; individual schools determine internal assessments and activity rubrics.</p>
        <p><strong>Copyright &amp; Verification Transparency:</strong> Official NCERT books and CBSE papers link directly to official portals (`ncert.nic.in`, `cbseacademic.nic.in`). All original TOP KARO notes, practice sheets, and solutions carry explicit provenance &amp; verification status labels (`VERIFIED AGAINST OFFICIAL SOURCE`, `INDEPENDENTLY CROSS-CHECKED`, `VERIFICATION PENDING`, or `SUPPLEMENTARY CONTENT`).</p>
      </div>
    </div>
  );
}
