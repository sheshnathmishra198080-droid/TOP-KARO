import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AuthPage() {
  const { login, register, notify } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // login | register
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [preferredClass, setPreferredClass] = useState(10);
  const [isMinorAccount, setIsMinorAccount] = useState(true);
  const [guardianEmail, setGuardianEmail] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isDevEnvironment = import.meta.env.DEV;

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const u = await login(email, password);
        navigate(u.role === 'admin' ? '/admin' : '/dashboard');
      } else {
        await register(name, email, password, preferredClass, {
          consentAccepted,
          isMinorAccount,
          guardianEmail,
        });
        navigate('/dashboard');
      }
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-8 shadow-xl space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
            {mode === 'login' ? 'Sign In to TOP KARO' : 'Create Student Account'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Save bookmarks, track quiz progress, and view weak-chapter insights. (Public study materials remain open without an account.)
          </p>
        </div>

        <div className="grid grid-cols-2 rounded-xl bg-slate-100 dark:bg-navy-800 p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 rounded-lg text-xs font-bold transition-colors ${
              mode === 'login' ? 'bg-white dark:bg-navy-900 text-navy-900 dark:text-white shadow-sm' : 'text-slate-500'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`py-2 rounded-lg text-xs font-bold transition-colors ${
              mode === 'register' ? 'bg-white dark:bg-navy-900 text-navy-900 dark:text-white shadow-sm' : 'text-slate-500'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ananya Verma"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 pl-9 pr-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Your CBSE Class</label>
                <select
                  value={preferredClass}
                  onChange={(e) => setPreferredClass(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2.5 text-sm font-semibold"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>Class {n}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 pl-9 pr-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-pwd" className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                id="auth-pwd"
                required
                type={showPassword ? 'text' : 'password'}
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars with letters & numbers"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 pl-9 pr-10 py-2.5 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div className="space-y-3 rounded-2xl bg-slate-50 dark:bg-navy-800/70 p-3.5 text-xs">
              <label className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={isMinorAccount}
                  onChange={(e) => setIsMinorAccount(e.target.checked)}
                />
                I am a school student under 18 (applies strict child-safety &amp; minimal-data defaults)
              </label>

              {isMinorAccount && (
                <div>
                  <label htmlFor="auth-guardian" className="block text-[11px] font-bold text-slate-500 mb-1">Parent / Guardian Email (Optional for consent updates)</label>
                  <input
                    id="auth-guardian"
                    type="email"
                    value={guardianEmail}
                    onChange={(e) => setGuardianEmail(e.target.value)}
                    placeholder="parent@example.com"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-2 text-xs"
                  />
                </div>
              )}

              <label className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                <input
                  required
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  I accept the{' '}
                  <Link to="/privacy-policy" className="text-electric-600 dark:text-sky-400 font-bold hover:underline">
                    Privacy &amp; DPDP Child-Safety Policy
                  </Link>{' '}
                  and understand I can export or delete my account anytime.
                </span>
              </label>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-electric-600 hover:bg-electric-700 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {mode === 'login' ? <Lock className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {mode === 'login' && isDevEnvironment && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">
              Local Dev Student Preview
            </div>
            <button
              type="button"
              onClick={() => {
                setEmail('student@topkaro.in');
                setPassword('Student@123');
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-navy-800"
            >
              Fill Dev Student Demo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
