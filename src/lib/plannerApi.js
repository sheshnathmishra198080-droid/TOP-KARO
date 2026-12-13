import { apiFetch } from './api';

const GUEST_KEY_STORAGE = 'topkaro_planner_guest_key';

export function getOrCreatePlannerGuestKey() {
  let key = localStorage.getItem(GUEST_KEY_STORAGE);
  if (!key) {
    key = (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : `gk_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(GUEST_KEY_STORAGE, key);
  }
  return key;
}

export async function plannerFetch(url, options = {}) {
  const guestKey = getOrCreatePlannerGuestKey();
  return apiFetch(url, {
    ...options,
    headers: {
      'X-Planner-Guest': guestKey,
      ...(options.headers || {}),
    },
  });
}

export const CHAPTER_STATUS_OPTIONS = [
  { value: 'not_started', label: 'Not Started', color: 'bg-slate-100 text-slate-700 dark:bg-navy-800 dark:text-slate-300' },
  { value: 'learning', label: 'Learning', color: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300' },
  { value: 'first_revision', label: '1st Revision Done', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300' },
  { value: 'practice_done', label: 'Practice Done', color: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' },
  { value: 'test_completed', label: 'Test Completed', color: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300' },
  { value: 'fully_revised', label: 'Fully Revised', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' },
];

export const DIFFICULTY_OPTIONS = [
  { value: 'easy', label: 'Easy' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'hard', label: 'Difficult' },
];

export const RESOURCE_OPTIONS = [
  'NCERT textbooks',
  'School notebooks',
  'Reference books',
  'Question banks',
  'Sample papers',
  'Previous year papers',
  'Notes',
  'Online lectures',
];
