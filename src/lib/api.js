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
  { value: 'mathematics', label: 'Mathematics' },
  { value: 'science', label: 'Science' },
  { value: 'physics', label: 'Physics' },
  { value: 'chemistry', label: 'Chemistry' },
  { value: 'biology', label: 'Biology' },
  { value: 'social-science', label: 'Social Science' },
  { value: 'evs', label: 'Environmental Studies (EVS)' },
  { value: 'english', label: 'English' },
  { value: 'english-core', label: 'English Core' },
  { value: 'hindi', label: 'Hindi' },
  { value: 'sanskrit', label: 'Sanskrit' },
  { value: 'accountancy', label: 'Accountancy' },
  { value: 'business-studies', label: 'Business Studies' },
  { value: 'economics', label: 'Economics' },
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

export function formatDuration(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
