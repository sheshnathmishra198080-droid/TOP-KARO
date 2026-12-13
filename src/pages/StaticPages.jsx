import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useApp } from '../context/AppContext';

export function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-navy-900 dark:text-white">About TOP KARO</h1>
      <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-8 space-y-4 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
        <p>
          <strong>TOP KARO</strong> — <em>“Study Smart. Score More.”</em> (<strong>By MODI 👑</strong>) — is a comprehensive CBSE educational platform built for students across <strong>Classes 1 to 12</strong>.
        </p>
        <p>
          Our mission is to organize chapter-wise NCERT references, step-by-step solutions, concise Quick Revision sheets, 1-mark/2-mark/3-mark exam preparation, sample papers, and interactive quizzes inside one fast, distraction-free platform.
        </p>
        <h2 className="text-lg font-bold text-navy-900 dark:text-white pt-2">Content Integrity &amp; Attribution</h2>
        <ul className="list-disc list-inside space-y-1.5">
          <li>Official NCERT textbooks and CBSE board papers are linked directly to official NCERT/CBSE portals (ncert.nic.in and cbseacademic.nic.in) with clear source attribution.</li>
          <li>TOP KARO study notes, quick revision PDFs, and practice quizzes are clearly labeled as original unofficial study materials aligned with the CBSE curriculum.</li>
          <li>All quiz questions and numericals are verified and checked before publishing.</li>
        </ul>
      </div>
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
      <h1 className="text-3xl font-extrabold text-navy-900 dark:text-white">Privacy Policy</h1>
      <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-8 space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <p>TOP KARO allows students to access all public CBSE study materials, NCERT references, Quick Revision sheets, and practice quizzes without creating an account.</p>
        <p>If you choose to register a student account, we store only your name, email address, securely hashed password, preferred class, bookmarks, and quiz history to provide personal progress analytics.</p>
        <p>We never sell student data or show invasive tracking advertisements.</p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-navy-900 dark:text-white">Terms &amp; Conditions</h1>
      <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-8 space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <p>TOP KARO educational materials are provided for personal academic study and CBSE exam preparation.</p>
        <p>Official NCERT textbooks and CBSE board question papers remain the copyright of NCERT and CBSE respectively and are linked with attribution to their official portals.</p>
        <p>Original TOP KARO notes, revision sheets, and quizzes may not be commercially republished without prior permission.</p>
      </div>
    </div>
  );
}
