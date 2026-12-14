import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch, getToken, setToken } from '../lib/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('topkaro_theme') === 'dark');
  const [largeFont, setLargeFont] = useState(() => localStorage.getItem('topkaro_font') === 'large');
  const [reducedMotion, setReducedMotion] = useState(() => localStorage.getItem('topkaro_reduced_motion') === '1');
  const [defaultExplanationLevel, setDefaultExplanationLevel] = useState(
    () => localStorage.getItem('topkaro_explanation_level') || 'standard'
  );
  const [learningPrefs, setLearningPrefs] = useState(() => {
    try {
      return {
        explanationStyle: 'detailed',
        teachingOrder: 'step-by-step',
        learningApproach: 'concept-first',
        supportMode: 'balanced',
        sessionDuration: 45,
        reminderFrequency: 'daily',
        ...JSON.parse(localStorage.getItem('topkaro_learning_prefs') || '{}'),
      };
    } catch {
      return {
        explanationStyle: 'detailed',
        teachingOrder: 'step-by-step',
        learningApproach: 'concept-first',
        supportMode: 'balanced',
        sessionDuration: 45,
        reminderFrequency: 'daily',
      };
    }
  });
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [activeSession, setActiveSession] = useState(() => localStorage.getItem('topkaro_session') || '2026-27');
  const [sessions, setSessions] = useState([{ id: 1, label: '2026-27', is_active: 1 }]);

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [pdfModal, setPdfModal] = useState(null);
  const [reportModal, setReportModal] = useState(null);
  const [toast, setToast] = useState(null);

  const [guestBookmarks, setGuestBookmarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('topkaro_bookmarks') || '[]');
    } catch {
      return [];
    }
  });

  const [guestRecent, setGuestRecent] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('topkaro_recent') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('topkaro_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.classList.toggle('text-scale-large', largeFont);
    localStorage.setItem('topkaro_font', largeFont ? 'large' : 'normal');
  }, [largeFont]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reducedMotion);
    localStorage.setItem('topkaro_reduced_motion', reducedMotion ? '1' : '0');
  }, [reducedMotion]);

  useEffect(() => {
    localStorage.setItem('topkaro_explanation_level', defaultExplanationLevel);
  }, [defaultExplanationLevel]);

  useEffect(() => {
    localStorage.setItem('topkaro_learning_prefs', JSON.stringify(learningPrefs));
  }, [learningPrefs]);

  useEffect(() => {
    if (user?.preferences) {
      setLearningPrefs((prev) => ({ ...prev, ...user.preferences }));
      if (user.preferences.explanationLevel) {
        setDefaultExplanationLevel(user.preferences.explanationLevel);
      }
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('topkaro_session', activeSession);
  }, [activeSession]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    apiFetch('/api/sessions')
      .then((res) => {
        if (res?.sessions?.length) setSessions(res.sessions);
      })
      .catch(() => {});
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setAuthLoading(false);
      return;
    }
    apiFetch('/api/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => setToken(''))
      .finally(() => setAuthLoading(false));
  }, []);

  function notify(message, type = 'info') {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3200);
  }

  async function claimPlannerIfAny() {
    const gk = localStorage.getItem('topkaro_planner_guest_key');
    if (!gk) return;
    try {
      await apiFetch('/api/planner/claim-guest', {
        method: 'POST',
        body: JSON.stringify({ guestKey: gk }),
      });
    } catch {
      // non-fatal
    }
  }

  async function login(email, password) {
    const res = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(res.token);
    setUser(res.user);
    await claimPlannerIfAny();
    notify(`Welcome back, ${res.user.name}!`, 'success');
    return res.user;
  }

  async function register(name, email, password, preferredClass, extra = {}) {
    const res = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name,
        email,
        password,
        preferredClass,
        consentAccepted: Boolean(extra.consentAccepted),
        isMinorAccount: extra.isMinorAccount !== false,
        guardianEmail: extra.guardianEmail || '',
      }),
    });
    setToken(res.token);
    setUser(res.user);
    await claimPlannerIfAny();
    notify(`Account created! Welcome to TOP KARO, ${res.user.name}.`, 'success');
    return res.user;
  }

  function logout() {
    setToken('');
    setUser(null);
    notify('Signed out successfully.', 'info');
  }

  function recordLocalRecent(chapterItem) {
    setGuestRecent((prev) => {
      const filtered = prev.filter((item) => item.link !== chapterItem.link);
      const next = [chapterItem, ...filtered].slice(0, 8);
      localStorage.setItem('topkaro_recent', JSON.stringify(next));
      return next;
    });
  }

  async function toggleBookmark({ itemType, itemId, title, linkPath }) {
    if (user) {
      const res = await apiFetch('/api/student/bookmarks/toggle', {
        method: 'POST',
        body: JSON.stringify({ itemType, itemId, title, linkPath }),
      });
      notify(res.bookmarked ? 'Saved to your bookmarks!' : 'Removed from bookmarks.', 'success');
      return res.bookmarked;
    }

    let isNowBookmarked = false;
    setGuestBookmarks((prev) => {
      const exists = prev.some((b) => b.itemType === itemType && Number(b.itemId) === Number(itemId));
      let next;
      if (exists) {
        next = prev.filter((b) => !(b.itemType === itemType && Number(b.itemId) === Number(itemId)));
        isNowBookmarked = false;
      } else {
        next = [{ itemType, itemId, title, linkPath, createdAt: new Date().toISOString() }, ...prev];
        isNowBookmarked = true;
      }
      localStorage.setItem('topkaro_bookmarks', JSON.stringify(next));
      return next;
    });
    notify(isNowBookmarked ? 'Bookmarked locally (sign in to sync across devices).' : 'Bookmark removed.', 'info');
    return isNowBookmarked;
  }

  function isBookmarkedLocally(itemType, itemId) {
    return guestBookmarks.some((b) => b.itemType === itemType && Number(b.itemId) === Number(itemId));
  }

  return (
    <AppContext.Provider
      value={{
        darkMode,
        toggleDarkMode: () => setDarkMode((d) => !d),
        largeFont,
        toggleLargeFont: () => setLargeFont((v) => !v),
        reducedMotion,
        toggleReducedMotion: () => setReducedMotion((v) => !v),
        defaultExplanationLevel,
        setDefaultExplanationLevel,
        learningPrefs,
        setLearningPrefs,
        isOnline,
        activeSession,
        setActiveSession,
        sessions,
        user,
        setUser,
        authLoading,
        login,
        register,
        logout,
        pdfModal,
        openPdf: (payload) => setPdfModal(payload),
        closePdf: () => setPdfModal(null),
        reportModal,
        openReportModal: (payload) => setReportModal(payload || { targetUrl: window.location.href }),
        closeReportModal: () => setReportModal(null),
        notify,
        guestRecent,
        recordLocalRecent,
        guestBookmarks,
        toggleBookmark,
        isBookmarkedLocally,
      }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[70] max-w-sm rounded-xl bg-navy-900 text-white dark:bg-electric-600 px-4 py-3 shadow-glow border border-white/15 flex items-center gap-3 text-sm font-medium animate-fade-in">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
