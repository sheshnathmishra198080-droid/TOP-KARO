import React, { useEffect, useState } from 'react';
import { X, Flag, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';

export default function ReportModal() {
  const { reportModal, closeReportModal, notify, user } = useApp();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [reportType, setReportType] = useState(reportModal?.type || 'broken_link');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.name || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  useEffect(() => {
    if (!reportModal) return;
    setReportType(reportModal.type || 'broken_link');
    const onKey = (e) => {
      if (e.key === 'Escape') closeReportModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reportModal]);

  if (!reportModal) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch('/api/feedback', {
        method: 'POST',
        body: JSON.stringify({
          type: reportType,
          name: name || user?.name || 'Student',
          email: email || user?.email || '',
          target_url: reportModal.targetUrl || window.location.href,
          resource_id: reportModal.resourceId || null,
          message,
        }),
      });
      notify('Report submitted! Our editorial team will review it.', 'success');
      setMessage('');
      closeReportModal();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Report Broken Link or Content Issue"
    >
      <div className="bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-navy-900 dark:text-white font-bold">
            <Flag className="w-5 h-5 text-amber-500" />
            <h3>Report Issue / Feedback</h3>
          </div>
          <button type="button" onClick={closeReportModal} aria-label="Close report dialog" className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-navy-800">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="rep-type" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Issue Category</label>
            <select
              id="rep-type"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-xs font-semibold"
            >
              <option value="broken_link">Broken Link / Unavailable PDF</option>
              <option value="content_error">Incorrect Answer / Formula / Typo</option>
              <option value="missing_chapter">Missing Chapter / Syllabus Update</option>
              <option value="accessibility">Accessibility Problem</option>
              <option value="bug">Technical Bug / Layout Issue</option>
              <option value="feedback">General Feedback</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Page / Resource URL</label>
            <input
              type="text"
              readOnly
              value={reportModal.targetUrl || window.location.href}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-xs text-slate-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Your Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Student"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-800 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Email (optional)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-800 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Describe the Issue *</label>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us which link, PDF, or question needs attention..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-800 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeReportModal}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-sm font-semibold disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
