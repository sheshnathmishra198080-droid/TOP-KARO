const TOKEN_KEY = 'topkaro_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function apiFetch(url, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(url, { ...options, headers });
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const MATERIAL_LABELS = {
  ncert_textbook_pdf: 'NCERT Textbook',
  chapter_notes_pdf: 'Chapter Notes PDF',
  ncert_solutions_pdf: 'NCERT Solutions PDF',
  important_questions_pdf: 'Important Questions PDF',
  question_bank_pdf: 'Question Bank PDF',
  pyq_pdf: 'Previous Year Questions PDF',
  mcq_pdf: 'MCQ Practice Sheet PDF',
  quick_revision_pdf: 'Quick Revision Sheet PDF',
};

export const PAPER_TYPE_LABELS = {
  sample_paper: 'Sample Paper',
  pyq: 'Previous Year Paper',
  board_paper: 'Board Exam Paper',
  marking_scheme: 'Marking Scheme & Key',
  practice_paper: 'Practice Paper',
  competency_based: 'Competency-Based Questions',
  important_questions: 'Important Questions',
};

export const REVISION_CATEGORY_LABELS = {
  very_short: 'Very Short (1 Mark)',
  short_2_mark: 'Short Answer (2 Marks)',
  short_3_mark: 'Short Answer (3 Marks)',
  definition: 'Important Definitions',
  formula: 'Formulas & Rules',
  fact_date: 'Important Facts & Dates',
  revision_key_point: 'Revision Key Points',
  last_minute_tip: 'Last-Minute Exam Tips',
};

export const ALL_CBSE_SUBJECT_OPTIONS = [
  { value: 'mathematics', label: 'Mathematics / Mathematics Standard (041)' },
  { value: 'mathematics-basic', label: 'Mathematics Basic (241)' },
  { value: 'science', label: 'Science' },
  { value: 'physics', label: 'Physics' },
  { value: 'chemistry', label: 'Chemistry' },
  { value: 'biology', label: 'Biology' },
  { value: 'social-science', label: 'Social Science' },
  { value: 'evs', label: 'Environmental Studies (EVS)' },
  { value: 'english', label: 'English' },
  { value: 'english-core', label: 'English Core' },
  { value: 'hindi', label: 'Hindi / Hindi Course A (002)' },
  { value: 'hindi-course-b', label: 'Hindi Course B (085)' },
  { value: 'sanskrit', label: 'Sanskrit' },
  { value: 'accountancy', label: 'Accountancy' },
  { value: 'business-studies', label: 'Business Studies' },
  { value: 'economics', label: 'Economics' },
  { value: 'artificial-intelligence', label: 'Artificial Intelligence (417)' },
  { value: 'computer-science', label: 'Computer Science' },
  { value: 'informatics-practices', label: 'Informatics Practices' },
  { value: 'information-technology', label: 'Information Technology (402)' },
  { value: 'computer-studies', label: 'Computer Studies' },
  { value: 'history', label: 'History' },
  { value: 'geography', label: 'Geography' },
  { value: 'political-science', label: 'Political Science' },
  { value: 'psychology', label: 'Psychology' },
  { value: 'sociology', label: 'Sociology' },
];

export const VERIFICATION_BADGES = {
  'VERIFIED AGAINST OFFICIAL SOURCE': { label: 'Verified Against Official Source', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300' },
  'INDEPENDENTLY CROSS-CHECKED': { label: 'Independently Cross-Checked (Unofficial)', color: 'bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300' },
  'VERIFICATION PENDING': { label: 'Verification Pending', color: 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300' },
  SUPPLEMENTARY_CONTENT: { label: 'Supplementary Content', color: 'bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-300' },
  'SUPPLEMENTARY CONTENT': { label: 'Supplementary Content', color: 'bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-300' },
  OUTDATED: { label: 'Outdated — Under Review', color: 'bg-rose-100 text-rose-800' },
  'SOURCE CONFLICT': { label: 'Source Conflict — Check Official Portal', color: 'bg-rose-100 text-rose-800' },
  'NOT OFFICIALLY CONFIRMED': { label: 'Not Officially Confirmed', color: 'bg-slate-100 text-slate-700' },
};

export async function downloadAuthenticatedFile(url, fallbackFilename = 'download.pdf', extraHeaders = {}) {
  const token = getToken();
  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extraHeaders,
  };
  const res = await fetch(url, { headers });
  if (!res.ok) {
    let msg = `Download failed (${res.status})`;
    try {
      const json = await res.json();
      if (json?.error) msg = json.error;
    } catch {}
    throw new Error(msg);
  }
  const blob = await res.blob();
  const objUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objUrl;
  a.download = fallbackFilename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(objUrl), 5000);
}

export function formatDuration(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
