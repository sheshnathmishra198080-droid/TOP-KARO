import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Zap,
  ClipboardCheck,
  FileText,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  User,
  ShieldCheck,
  LogOut,
  Sparkles,
  FlaskConical,
  Calculator,
  HeartHandshake,
  Compass,
  Type,
} from 'lucide-react';
import Logo from './Logo';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const {
    darkMode,
    toggleDarkMode,
    largeFont,
    toggleLargeFont,
    activeSession,
    setActiveSession,
    sessions,
    user,
    logout,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/classes', label: 'Classes', icon: BookOpen },
    { to: '/planner', label: 'AI Planner', icon: Sparkles },
    { to: '/quizzes', label: 'Quizzes', icon: ClipboardCheck },
    { to: '/practicals', label: 'Practicals', icon: FlaskConical },
    { to: '/tools', label: 'Tools', icon: Calculator },
    { to: '/holistic', label: 'Holistic', icon: HeartHandshake },
    { to: '/careers', label: 'Careers', icon: Compass },
    { to: '/sample-papers', label: 'Papers', icon: FileText },
  ];

  const extraMobileItems = [
    { to: '/quick-revision', label: 'Quick Revision', icon: Zap },
    { to: '/search', label: 'Smart Search', icon: Search },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-navy-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0" onClick={() => setMobileOpen(false)}>
          <Logo />
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-electric-50 text-electric-600 dark:bg-electric-600/20 dark:text-sky-300'
                      : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-navy-800'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          <select
            value={activeSession}
            onChange={(e) => setActiveSession(e.target.value)}
            aria-label="Select Academic Session"
            className="hidden xl:block rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-2.5 py-2 text-xs font-bold text-navy-900 dark:text-sky-300"
          >
            {sessions.map((s) => (
              <option key={s.id || s.label} value={s.label}>
                {s.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={toggleLargeFont}
            aria-label="Toggle larger readable font"
            aria-pressed={largeFont}
            title={largeFont ? 'Standard font size' : 'Larger font size'}
            className={`p-2 rounded-xl border transition-colors ${
              largeFont
                ? 'border-electric-600 bg-electric-50 text-electric-600 dark:bg-electric-600/20 dark:text-sky-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800'
            }`}
          >
            <Type className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 transition-colors"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold hover:bg-amber-500/25 transition-colors"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin CMS
                </Link>
              )}
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 dark:bg-electric-600 text-white text-sm font-semibold hover:opacity-95 transition-opacity"
              >
                <User className="w-4 h-4" />
                <span className="max-w-[110px] truncate">{user.name.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                title="Sign out"
                aria-label="Sign out"
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 dark:bg-electric-600 hover:bg-navy-800 text-white text-sm font-semibold transition-colors"
            >
              <User className="w-4 h-4" />
              Login / Sign Up
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 px-4 py-4 space-y-1.5">
          <div className="pb-2 mb-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-500">Academic Session:</span>
            <select
              value={activeSession}
              onChange={(e) => setActiveSession(e.target.value)}
              aria-label="Academic Session"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-2.5 py-1 text-xs font-bold"
            >
              {sessions.map((s) => (
                <option key={s.id || s.label} value={s.label}>{s.label}</option>
              ))}
            </select>
          </div>
          {[...navItems, ...extraMobileItems].map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                    isActive
                      ? 'bg-electric-50 text-electric-600 dark:bg-electric-600/20 dark:text-sky-300'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-navy-800'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </NavLink>
            );
          })}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 dark:bg-electric-600 text-white text-sm font-semibold"
                >
                  <User className="w-4 h-4" />
                  Student Dashboard ({user.name})
                </Link>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 text-sm font-bold"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Admin Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                    navigate('/');
                  }}
                  className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-rose-600"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 dark:bg-electric-600 text-white text-sm font-semibold"
              >
                <User className="w-4 h-4" />
                Login / Sign Up
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
