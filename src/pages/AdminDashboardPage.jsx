import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileUp,
  Layers,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  apiFetch,
  downloadAuthenticatedFile,
  MATERIAL_LABELS,
  PAPER_TYPE_LABELS,
  REVISION_CATEGORY_LABELS,
  VERIFICATION_BADGES,
} from '../lib/api';
import { useApp } from '../context/AppContext';

export default function AdminDashboardPage() {
  const { user, authLoading, notify } = useApp();
  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [classes, setClasses] = useState([]);
  const [selectedClassSlug, setSelectedClassSlug] = useState('class-10');
  const [classSubjects, setClassSubjects] = useState([]);
  const [selectedSubjectSlug, setSelectedSubjectSlug] = useState('science');
  const [subjectChapters, setSubjectChapters] = useState([]);
  const [selectedChapterId, setSelectedChapterId] = useState('');
  const [activeChapterBundle, setActiveChapterBundle] = useState(null);
  const [classSamplePapers, setClassSamplePapers] = useState([]);
  const [governanceLogs, setGovernanceLogs] = useState([]);
  const [govForm, setGovForm] = useState({
    verificationStatus: 'INDEPENDENTLY CROSS-CHECKED',
    sourceUrl: 'https://ncert.nic.in/textbook.php',
    note: '',
  });
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuizId, setSelectedQuizId] = useState('');
  const [quizQuestions, setQuizQuestions] = useState([]);

  // Forms state
  const [newSubject, setNewSubject] = useState({ name: '', code: '', stream: 'Common' });
  const [newChapter, setNewChapter] = useState({ chapterNumber: 1, title: '', summary: '' });
  const [matForm, setMatForm] = useState({
    materialType: 'chapter_notes_pdf',
    title: '',
    description: '',
    sourceAttribution: 'TOP KARO Admin Resource',
    externalUrl: '',
    file: null,
  });
  const [paperForm, setPaperForm] = useState({
    academicYear: '2025-26',
    paperType: 'sample_paper',
    title: '',
    description: '',
    sourceAttribution: 'TOP KARO Practice Paper',
    externalUrl: '',
    file: null,
  });
  const [solForm, setSolForm] = useState({
    exerciseName: 'NCERT Exercise',
    questionNumber: 'Q1',
    difficulty: 'medium',
    questionText: '',
    stepsText: '',
    finalAnswer: '',
  });
  const [revForm, setRevForm] = useState({
    category: 'very_short',
    prompt: '',
    answer: '',
  });
  const [newQuiz, setNewQuiz] = useState({ title: '', description: '', timeLimitMinutes: 15 });
  const [newQ, setNewQ] = useState({
    questionType: 'mcq',
    difficulty: 'medium',
    questionText: '',
    optionsCsv: '',
    correctAnswer: '',
    explanation: '',
    marks: 1,
  });
  const [siteForm, setSiteForm] = useState({ hero_headline: '', hero_subtitle: '', tagline: '' });
  const [newSession, setNewSession] = useState('');
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '', category: 'Curriculum' });

  function loadOverview() {
    apiFetch('/api/admin/overview')
      .then((res) => {
        setOverview(res);
        setSiteForm({
          hero_headline: res.settings?.hero_headline || '',
          hero_subtitle: res.settings?.hero_subtitle || '',
          tagline: res.settings?.tagline || '',
        });
      })
      .catch((err) => notify(err.message, 'error'));
  }

  function loadClasses() {
    apiFetch('/api/classes')
      .then((res) => setClasses(res.classes || []))
      .catch((err) => notify(err.message, 'error'));
  }

  function loadQuizzes() {
    apiFetch('/api/quizzes')
      .then((res) => {
        setQuizzes(res.quizzes || []);
        if (res.quizzes?.length > 0 && !selectedQuizId) {
          setSelectedQuizId(String(res.quizzes[0].id));
        }
      })
      .catch((err) => notify(err.message, 'error'));
  }

  function loadGovernanceLogs() {
    apiFetch('/api/admin/governance/logs')
      .then((res) => setGovernanceLogs(res.logs || []))
      .catch((err) => notify(err.message, 'error'));
  }

  function loadClassSamplePapers(clsNum) {
    if (!clsNum) return;
    apiFetch(`/api/sample-papers?classNumber=${clsNum}`)
      .then((res) => setClassSamplePapers(res.papers || []))
      .catch(() => setClassSamplePapers([]));
  }

  function loadChapterBundleById(chapId, chList = subjectChapters) {
    const chObj = chList.find((c) => String(c.id) === String(chapId));
    if (!chObj || !selectedClassSlug || !selectedSubjectSlug) {
      setActiveChapterBundle(null);
      return;
    }
    apiFetch(`/api/chapters/${selectedClassSlug}/${selectedSubjectSlug}/${chObj.slug}`)
      .then((res) => {
        setActiveChapterBundle(res);
        setGovForm({
          verificationStatus: res.chapter?.verification_status || 'VERIFICATION PENDING',
          sourceUrl: res.chapter?.source_url || 'https://ncert.nic.in/textbook.php',
          note: res.chapter?.reviewer_note || '',
        });
      })
      .catch(() => setActiveChapterBundle(null));
  }

  useEffect(() => {
    document.title = 'Admin Dashboard | TOP KARO';
    if (user?.role === 'admin') {
      loadOverview();
      loadClasses();
      loadQuizzes();
      loadGovernanceLogs();
    }
  }, [user]);

  useEffect(() => {
    if (!selectedClassSlug) return;
    apiFetch(`/api/classes/${selectedClassSlug}`)
      .then((res) => {
        const subs = res.subjects || [];
        setClassSubjects(subs);
        if (subs.length > 0 && !subs.some((s) => s.slug === selectedSubjectSlug)) {
          setSelectedSubjectSlug(subs[0].slug);
        }
        if (res.classInfo?.number) loadClassSamplePapers(res.classInfo.number);
      })
      .catch((err) => notify(err.message, 'error'));
  }, [selectedClassSlug]);

  useEffect(() => {
    if (!selectedClassSlug || !selectedSubjectSlug) return;
    apiFetch(`/api/subjects/${selectedClassSlug}/${selectedSubjectSlug}`)
      .then((res) => {
        const chs = res.chapters || [];
        setSubjectChapters(chs);
        if (chs.length > 0) {
          const firstId = String(chs[0].id);
          setSelectedChapterId(firstId);
          loadChapterBundleById(firstId, chs);
        } else {
          setSelectedChapterId('');
          setActiveChapterBundle(null);
        }
      })
      .catch(() => {
        setSubjectChapters([]);
        setActiveChapterBundle(null);
      });
  }, [selectedClassSlug, selectedSubjectSlug]);

  useEffect(() => {
    if (selectedChapterId && subjectChapters.length > 0) {
      loadChapterBundleById(selectedChapterId, subjectChapters);
    }
  }, [selectedChapterId]);

  useEffect(() => {
    if (!selectedQuizId || user?.role !== 'admin') return;
    apiFetch(`/api/admin/quizzes/${selectedQuizId}/questions`)
      .then((res) => setQuizQuestions(res.questions || []))
      .catch((err) => notify(err.message, 'error'));
  }, [selectedQuizId, user]);

  if (authLoading) return <div className="p-12 text-center">Loading...</div>;
  if (!user || user.role !== 'admin') return <Navigate to="/login" replace />;

  const currentClassObj = classes.find((c) => c.slug === selectedClassSlug);
  const currentSubjectObj = classSubjects.find((s) => s.slug === selectedSubjectSlug);

  async function handleAddSubject(e) {
    e.preventDefault();
    if (!currentClassObj) return;
    try {
      await apiFetch('/api/admin/subjects', {
        method: 'POST',
        body: JSON.stringify({ classId: currentClassObj.id, ...newSubject }),
      });
      notify('Subject added!', 'success');
      setNewSubject({ name: '', code: '', stream: 'Common' });
      const res = await apiFetch(`/api/classes/${selectedClassSlug}`);
      setClassSubjects(res.subjects || []);
      loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleDeleteSubject(id) {
    try {
      await apiFetch(`/api/admin/subjects/${id}`, { method: 'DELETE' });
      notify('Subject removed.', 'info');
      const res = await apiFetch(`/api/classes/${selectedClassSlug}`);
      setClassSubjects(res.subjects || []);
      loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleAddChapter(e) {
    e.preventDefault();
    if (!currentSubjectObj) return;
    try {
      await apiFetch('/api/admin/chapters', {
        method: 'POST',
        body: JSON.stringify({ subjectId: currentSubjectObj.id, ...newChapter }),
      });
      notify('Chapter added!', 'success');
      setNewChapter({ chapterNumber: subjectChapters.length + 2, title: '', summary: '' });
      const res = await apiFetch(`/api/subjects/${selectedClassSlug}/${selectedSubjectSlug}`);
      setSubjectChapters(res.chapters || []);
      loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleDeleteChapter(id) {
    try {
      await apiFetch(`/api/admin/chapters/${id}`, { method: 'DELETE' });
      notify('Chapter deleted.', 'info');
      const res = await apiFetch(`/api/subjects/${selectedClassSlug}/${selectedSubjectSlug}`);
      setSubjectChapters(res.chapters || []);
      loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleUploadMaterial(e) {
    e.preventDefault();
    if (!selectedChapterId) return notify('Select a target chapter first.', 'error');
    try {
      const fd = new FormData();
      fd.append('chapterId', selectedChapterId);
      fd.append('materialType', matForm.materialType);
      fd.append('title', matForm.title);
      fd.append('description', matForm.description);
      fd.append('sourceAttribution', matForm.sourceAttribution);
      fd.append('externalUrl', matForm.externalUrl);
      if (matForm.file) fd.append('pdf', matForm.file);

      await apiFetch('/api/admin/materials', { method: 'POST', body: fd });
      notify('Study material / PDF saved!', 'success');
      setMatForm({ ...matForm, title: '', description: '', externalUrl: '', file: null });
      loadChapterBundleById(selectedChapterId);
      loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleAddSamplePaper(e) {
    e.preventDefault();
    if (!currentClassObj || !currentSubjectObj) return;
    try {
      const fd = new FormData();
      fd.append('classId', currentClassObj.id);
      fd.append('subjectId', currentSubjectObj.id);
      fd.append('academicYear', paperForm.academicYear);
      fd.append('paperType', paperForm.paperType);
      fd.append('title', paperForm.title);
      fd.append('description', paperForm.description);
      fd.append('sourceAttribution', paperForm.sourceAttribution);
      fd.append('externalUrl', paperForm.externalUrl);
      if (paperForm.file) fd.append('pdf', paperForm.file);

      await apiFetch('/api/admin/sample-papers', { method: 'POST', body: fd });
      notify('Sample paper published!', 'success');
      setPaperForm({ ...paperForm, title: '', description: '', externalUrl: '', file: null });
      loadClassSamplePapers(currentClassObj.number);
      loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleAddSolution(e) {
    e.preventDefault();
    if (!selectedChapterId) return notify('Select a chapter first.', 'error');
    try {
      const steps = solForm.stepsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      await apiFetch('/api/admin/solutions', {
        method: 'POST',
        body: JSON.stringify({
          chapterId: Number(selectedChapterId),
          exerciseName: solForm.exerciseName,
          questionNumber: solForm.questionNumber,
          difficulty: solForm.difficulty,
          questionText: solForm.questionText,
          steps,
          finalAnswer: solForm.finalAnswer,
        }),
      });
      notify('NCERT Solution added!', 'success');
      setSolForm({ ...solForm, questionText: '', stepsText: '', finalAnswer: '' });
      loadChapterBundleById(selectedChapterId);
      loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleAddRevision(e) {
    e.preventDefault();
    if (!selectedChapterId) return notify('Select a chapter first.', 'error');
    try {
      await apiFetch('/api/admin/revision', {
        method: 'POST',
        body: JSON.stringify({ chapterId: Number(selectedChapterId), ...revForm }),
      });
      notify('Quick Revision item added!', 'success');
      setRevForm({ ...revForm, prompt: '', answer: '' });
      loadChapterBundleById(selectedChapterId);
      loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleCreateQuiz(e) {
    e.preventDefault();
    if (!selectedChapterId) return notify('Select a chapter first.', 'error');
    try {
      const res = await apiFetch('/api/admin/quizzes', {
        method: 'POST',
        body: JSON.stringify({ chapterId: Number(selectedChapterId), ...newQuiz }),
      });
      notify('Quiz created!', 'success');
      setNewQuiz({ title: '', description: '', timeLimitMinutes: 15 });
      loadQuizzes();
      setSelectedQuizId(String(res.id));
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleDeleteMaterial(id) {
    try {
      await apiFetch(`/api/admin/materials/${id}`, { method: 'DELETE' });
      notify('Study material deleted.', 'info');
      loadChapterBundleById(selectedChapterId);
      loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleDeleteSamplePaper(id) {
    try {
      await apiFetch(`/api/admin/sample-papers/${id}`, { method: 'DELETE' });
      notify('Sample paper deleted.', 'info');
      if (currentClassObj?.number) loadClassSamplePapers(currentClassObj.number);
      loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleDeleteSolution(id) {
    try {
      await apiFetch(`/api/admin/solutions/${id}`, { method: 'DELETE' });
      notify('Solution removed.', 'info');
      loadChapterBundleById(selectedChapterId);
      loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleDeleteRevision(id) {
    try {
      await apiFetch(`/api/admin/revision/${id}`, { method: 'DELETE' });
      notify('Revision card removed.', 'info');
      loadChapterBundleById(selectedChapterId);
      loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleDeleteUser(id) {
    try {
      await apiFetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      notify('Account deleted.', 'info');
      loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleUpdateGovernance(e) {
    e.preventDefault();
    if (!selectedChapterId) return notify('Select a chapter first.', 'error');
    try {
      await apiFetch(`/api/admin/governance/chapter/${selectedChapterId}`, {
        method: 'PATCH',
        body: JSON.stringify(govForm),
      });
      notify('Chapter verification status & audit log updated!', 'success');
      loadChapterBundleById(selectedChapterId);
      loadGovernanceLogs();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleAddQuestion(e) {
    e.preventDefault();
    if (!selectedQuizId) return;
    try {
      const options =
        newQ.questionType === 'true_false'
          ? ['True', 'False']
          : newQ.questionType === 'mcq' || newQ.questionType === 'match_following'
          ? newQ.optionsCsv.split(',').map((s) => s.trim()).filter(Boolean)
          : [];
      await apiFetch(`/api/admin/quizzes/${selectedQuizId}/questions`, {
        method: 'POST',
        body: JSON.stringify({
          questionType: newQ.questionType,
          difficulty: newQ.difficulty,
          questionText: newQ.questionText,
          options,
          correctAnswer: newQ.correctAnswer,
          explanation: newQ.explanation,
          marks: Number(newQ.marks) || 1,
        }),
      });
      notify('Question added to bank!', 'success');
      setNewQ({ ...newQ, questionText: '', optionsCsv: '', correctAnswer: '', explanation: '' });
      const res = await apiFetch(`/api/admin/quizzes/${selectedQuizId}/questions`);
      setQuizQuestions(res.questions || []);
      loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  const tabs = [
    { id: 'overview', label: 'Overview & Stats', icon: Layers },
    { id: 'curriculum', label: 'Classes, Subjects & Chapters', icon: BookOpen },
    { id: 'materials', label: 'PDFs & Sample Papers', icon: FileUp },
    { id: 'solutions', label: 'Solutions & Quick Revision', icon: CheckCircle2 },
    { id: 'quizzes', label: 'Quizzes & Questions', icon: ClipboardCheck },
    { id: 'governance', label: 'Content Governance & Audit', icon: ShieldCheck },
    { id: 'site', label: 'Site, Sessions & Reports', icon: Settings },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="gradient-hero rounded-3xl p-6 sm:p-8 text-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
            <ShieldCheck className="w-4 h-4" /> Protected Administrator CMS
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">TOP KARO Admin Dashboard</h1>
          <p className="text-slate-200 text-xs sm:text-sm">
            Manage CBSE curriculum, PDF uploads, solutions, quick revision, quizzes, governance verification, and reports.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            downloadAuthenticatedFile(
              '/api/admin/backup',
              `topkaro-backup-${new Date().toISOString().slice(0, 10)}.db`
            ).catch((err) => notify(err.message, 'error'))
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-navy-900 font-bold text-xs hover:bg-slate-100"
        >
          <Database className="w-4 h-4 text-electric-600" /> Download SQLite Backup
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${
                tab === t.id
                  ? 'border-electric-600 text-electric-600 dark:text-sky-400 bg-electric-50/70 dark:bg-electric-600/15'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-navy-900'
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Target Class/Subject/Chapter Selector Bar for Content Tabs */}
      {['curriculum', 'materials', 'solutions', 'quizzes', 'governance'].includes(tab) && (
        <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Target Class</label>
            <select
              value={selectedClassSlug}
              onChange={(e) => setSelectedClassSlug(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-semibold"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.slug}>{c.name} ({c.stage})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Target Subject</label>
            <select
              value={selectedSubjectSlug}
              onChange={(e) => setSelectedSubjectSlug(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-semibold"
            >
              {classSubjects.map((s) => (
                <option key={s.id} value={s.slug}>{s.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Target Chapter</label>
            <select
              value={selectedChapterId}
              onChange={(e) => setSelectedChapterId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-semibold"
            >
              {subjectChapters.length === 0 && <option value="">No chapters yet</option>}
              {subjectChapters.map((ch) => (
                <option key={ch.id} value={ch.id}>Ch {ch.chapter_number}: {ch.title}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* TAB 1: OVERVIEW */}
      {tab === 'overview' && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Classes', val: overview.stats.classes },
              { label: 'Subjects', val: overview.stats.subjects },
              { label: 'Chapters', val: overview.stats.chapters },
              { label: 'Study PDFs', val: overview.stats.materials },
              { label: 'Solutions', val: overview.stats.solutions },
              { label: 'Quiz Questions', val: overview.stats.questions },
              { label: 'Quizzes', val: overview.stats.quizzes },
              { label: 'Revision Items', val: overview.stats.revisionItems },
              { label: 'Sample Papers', val: overview.stats.samplePapers },
              { label: 'Students', val: overview.stats.students },
              { label: 'Quiz Attempts', val: overview.stats.attempts },
              { label: 'Open Reports', val: overview.stats.openReports },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-2xl font-extrabold text-electric-600 dark:text-sky-400">{s.val}</div>
                <div className="text-xs font-semibold text-slate-500 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <h2 className="font-extrabold text-base text-navy-900 dark:text-white">Registered Accounts ({overview.students.length})</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Role</th>
                    <th className="py-2 pr-4">Class</th>
                    <th className="py-2 pr-4">Joined</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.students.map((u) => (
                    <tr key={u.id} className="border-b border-slate-100 dark:border-slate-800/60">
                      <td className="py-2 pr-4 font-bold">{u.name}</td>
                      <td className="py-2 pr-4">{u.email}</td>
                      <td className="py-2 pr-4 uppercase font-bold text-electric-600">{u.role}</td>
                      <td className="py-2 pr-4">Class {u.preferred_class}</td>
                      <td className="py-2 pr-4 text-slate-500">{u.created_at}</td>
                      <td className="py-2">
                        {u.id !== user.id && (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.id)}
                            className="text-rose-500 hover:text-rose-700 p-1"
                            title="Delete student account"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CURRICULUM */}
      {tab === 'curriculum' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            <h2 className="font-extrabold text-base">Add Subject to {currentClassObj?.name}</h2>
            <form onSubmit={handleAddSubject} className="space-y-3">
              <input
                required
                placeholder="Subject Name (e.g. Artificial Intelligence)"
                value={newSubject.name}
                onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="CBSE Code (e.g. 417)"
                  value={newSubject.code}
                  onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Stream (Common / Science)"
                  value={newSubject.stream}
                  onChange={(e) => setNewSubject({ ...newSubject, stream: e.target.value })}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
                />
              </div>
              <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-electric-600 text-white text-xs font-bold">
                <Plus className="w-4 h-4" /> Add Subject
              </button>
            </form>

            <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-bold text-slate-500 uppercase">Current Subjects ({classSubjects.length})</div>
              <div className="max-h-64 overflow-y-auto space-y-1.5">
                {classSubjects.map((s) => (
                  <div key={s.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-navy-800 text-xs font-bold">
                    <span>{s.name} ({s.code || s.stream})</span>
                    <button type="button" onClick={() => handleDeleteSubject(s.id)} className="text-rose-500 hover:text-rose-700">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            <h2 className="font-extrabold text-base">Add Chapter to {currentSubjectObj?.name}</h2>
            <form onSubmit={handleAddChapter} className="space-y-3">
              <div className="grid grid-cols-4 gap-3">
                <input
                  type="number"
                  min={1}
                  required
                  value={newChapter.chapterNumber}
                  onChange={(e) => setNewChapter({ ...newChapter, chapterNumber: Number(e.target.value) })}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
                  placeholder="No."
                />
                <input
                  required
                  placeholder="Chapter Title"
                  value={newChapter.title}
                  onChange={(e) => setNewChapter({ ...newChapter, title: e.target.value })}
                  className="col-span-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Chapter Summary..."
                value={newChapter.summary}
                onChange={(e) => setNewChapter({ ...newChapter, summary: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
              />
              <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-electric-600 text-white text-xs font-bold">
                <Plus className="w-4 h-4" /> Add Chapter
              </button>
            </form>

            <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-bold text-slate-500 uppercase">Current Chapters ({subjectChapters.length})</div>
              <div className="max-h-64 overflow-y-auto space-y-1.5">
                {subjectChapters.map((ch) => (
                  <div key={ch.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-navy-800 text-xs font-bold">
                    <span>Ch {ch.chapter_number}: {ch.title}</span>
                    <button type="button" onClick={() => handleDeleteChapter(ch.id)} className="text-rose-500 hover:text-rose-700">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MATERIALS & SAMPLE PAPERS */}
      {tab === 'materials' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleUploadMaterial} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3.5">
            <h2 className="font-extrabold text-base">Upload PDF or Add Study Material to Chapter</h2>
            <select
              value={matForm.materialType}
              onChange={(e) => setMatForm({ ...matForm, materialType: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-semibold"
            >
              {Object.entries(MATERIAL_LABELS).map(([k, l]) => (
                <option key={k} value={k}>{l}</option>
              ))}
            </select>
            <input
              required
              placeholder="Resource Title"
              value={matForm.title}
              onChange={(e) => setMatForm({ ...matForm, title: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
            />
            <input
              placeholder="Source Attribution (e.g. Official NCERT / TOP KARO)"
              value={matForm.sourceAttribution}
              onChange={(e) => setMatForm({ ...matForm, sourceAttribution: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
            />
            <input
              placeholder="Verified External URL (optional, leave empty for uploaded/generated PDF)"
              value={matForm.externalUrl}
              onChange={(e) => setMatForm({ ...matForm, externalUrl: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
            />
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Upload PDF File (optional, max 25MB)</label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setMatForm({ ...matForm, file: e.target.files?.[0] || null })}
                className="text-xs"
              />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-electric-600 text-white text-xs font-bold">
              Save Study Material
            </button>
          </form>

          <form onSubmit={handleAddSamplePaper} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3.5">
            <h2 className="font-extrabold text-base">Add Sample / Board Paper ({currentClassObj?.name} {currentSubjectObj?.name})</h2>
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="Year (e.g. 2025-26)"
                value={paperForm.academicYear}
                onChange={(e) => setPaperForm({ ...paperForm, academicYear: e.target.value })}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
              />
              <select
                value={paperForm.paperType}
                onChange={(e) => setPaperForm({ ...paperForm, paperType: e.target.value })}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-semibold"
              >
                {Object.entries(PAPER_TYPE_LABELS).map(([k, l]) => (
                  <option key={k} value={k}>{l}</option>
                ))}
              </select>
            </div>
            <input
              required
              placeholder="Paper Title"
              value={paperForm.title}
              onChange={(e) => setPaperForm({ ...paperForm, title: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
            />
            <input
              placeholder="Source Attribution"
              value={paperForm.sourceAttribution}
              onChange={(e) => setPaperForm({ ...paperForm, sourceAttribution: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
            />
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setPaperForm({ ...paperForm, file: e.target.files?.[0] || null })}
              className="text-xs"
            />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-electric-600 text-white text-xs font-bold">
              Publish Sample Paper
            </button>
          </form>

          {/* Existing Chapter PDFs & Class Sample Papers Lists */}
          <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <h3 className="font-extrabold text-sm">Chapter Study PDFs ({activeChapterBundle?.materials?.length || 0})</h3>
            <div className="max-h-60 overflow-y-auto space-y-2">
              {(activeChapterBundle?.materials || []).map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-navy-800 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold truncate">{m.title}</div>
                    <div className="text-[11px] text-slate-500">{MATERIAL_LABELS[m.material_type] || m.material_type} · {m.verification_status}</div>
                  </div>
                  <button type="button" onClick={() => handleDeleteMaterial(m.id)} className="text-rose-500 hover:text-rose-700 p-1 shrink-0" title="Delete PDF resource">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <h3 className="font-extrabold text-sm">{currentClassObj?.name} Sample &amp; Board Papers ({classSamplePapers.length})</h3>
            <div className="max-h-60 overflow-y-auto space-y-2">
              {classSamplePapers.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-navy-800 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold truncate">{p.title}</div>
                    <div className="text-[11px] text-slate-500">{p.academic_year} · {PAPER_TYPE_LABELS[p.paper_type] || p.paper_type}</div>
                  </div>
                  <button type="button" onClick={() => handleDeleteSamplePaper(p.id)} className="text-rose-500 hover:text-rose-700 p-1 shrink-0" title="Delete sample paper">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SOLUTIONS & QUICK REVISION */}
      {tab === 'solutions' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleAddSolution} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <h2 className="font-extrabold text-base">Add Step-by-Step NCERT Solution</h2>
            <div className="grid grid-cols-3 gap-2">
              <input
                placeholder="Exercise"
                value={solForm.exerciseName}
                onChange={(e) => setSolForm({ ...solForm, exerciseName: e.target.value })}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-xs"
              />
              <input
                placeholder="Q No."
                value={solForm.questionNumber}
                onChange={(e) => setSolForm({ ...solForm, questionNumber: e.target.value })}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-xs"
              />
              <select
                value={solForm.difficulty}
                onChange={(e) => setSolForm({ ...solForm, difficulty: e.target.value })}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-xs font-bold"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <textarea
              required
              rows={2}
              placeholder="Question Text..."
              value={solForm.questionText}
              onChange={(e) => setSolForm({ ...solForm, questionText: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={3}
              placeholder="Steps (one step per line)..."
              value={solForm.stepsText}
              onChange={(e) => setSolForm({ ...solForm, stepsText: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Final Answer"
              value={solForm.finalAnswer}
              onChange={(e) => setSolForm({ ...solForm, finalAnswer: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
            />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-electric-600 text-white text-xs font-bold">
              Add Solution
            </button>
          </form>

          <form onSubmit={handleAddRevision} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <h2 className="font-extrabold text-base">Add Quick Revision Item</h2>
            <select
              value={revForm.category}
              onChange={(e) => setRevForm({ ...revForm, category: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm font-semibold"
            >
              {Object.entries(REVISION_CATEGORY_LABELS).map(([k, l]) => (
                <option key={k} value={k}>{l}</option>
              ))}
            </select>
            <textarea
              required
              rows={2}
              placeholder="Question / Topic Prompt..."
              value={revForm.prompt}
              onChange={(e) => setRevForm({ ...revForm, prompt: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={3}
              placeholder="Concise Revision Answer..."
              value={revForm.answer}
              onChange={(e) => setRevForm({ ...revForm, answer: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
            />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-electric-600 text-white text-xs font-bold">
              Add Quick Revision Card
            </button>
          </form>

          {/* Existing Chapter Solutions & Revision Items */}
          <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <h3 className="font-extrabold text-sm">Chapter Solutions ({activeChapterBundle?.solutions?.length || 0})</h3>
            <div className="max-h-60 overflow-y-auto space-y-2">
              {(activeChapterBundle?.solutions || []).map((sol) => (
                <div key={sol.id} className="flex items-start justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-navy-800 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold text-electric-600">{sol.exercise_name} · {sol.question_number} ({sol.difficulty})</div>
                    <div className="truncate font-semibold">{sol.question_text}</div>
                  </div>
                  <button type="button" onClick={() => handleDeleteSolution(sol.id)} className="text-rose-500 hover:text-rose-700 p-1 shrink-0">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <h3 className="font-extrabold text-sm">Chapter Revision Cards ({activeChapterBundle?.revisionItems?.length || 0})</h3>
            <div className="max-h-60 overflow-y-auto space-y-2">
              {(activeChapterBundle?.revisionItems || []).map((rev) => (
                <div key={rev.id} className="flex items-start justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-navy-800 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold text-amber-600">{REVISION_CATEGORY_LABELS[rev.category] || rev.category}</div>
                    <div className="truncate font-semibold">{rev.prompt}</div>
                  </div>
                  <button type="button" onClick={() => handleDeleteRevision(rev.id)} className="text-rose-500 hover:text-rose-700 p-1 shrink-0">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: QUIZZES & QUESTIONS */}
      {tab === 'quizzes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-6">
            <form onSubmit={handleCreateQuiz} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <h2 className="font-extrabold text-sm">Create New Quiz for Selected Chapter</h2>
              <input
                required
                placeholder="Quiz Title"
                value={newQuiz.title}
                onChange={(e) => setNewQuiz({ ...newQuiz, title: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-navy-900 dark:bg-electric-600 text-white text-xs font-bold">
                Create Quiz
              </button>
            </form>

            <form onSubmit={handleAddQuestion} className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <h2 className="font-extrabold text-sm">Add Question to Active Quiz</h2>
              <select
                value={selectedQuizId}
                onChange={(e) => setSelectedQuizId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-xs font-bold"
              >
                {quizzes.map((qz) => (
                  <option key={qz.id} value={qz.id}>{qz.class_name} · {qz.title}</option>
                ))}
              </select>

              <div className="grid grid-cols-3 gap-2">
                <select
                  value={newQ.questionType}
                  onChange={(e) => setNewQ({ ...newQ, questionType: e.target.value })}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-2 py-2 text-xs font-bold"
                >
                  <option value="mcq">MCQ</option>
                  <option value="assertion_reason">Assertion &amp; Reason</option>
                  <option value="case_based">Case Study / Source-Based</option>
                  <option value="true_false">True/False</option>
                  <option value="fill_blank">Fill Blank</option>
                  <option value="one_word">One Word</option>
                  <option value="match_following">Match Following</option>
                  <option value="numerical">Numerical</option>
                </select>
                <select
                  value={newQ.difficulty}
                  onChange={(e) => setNewQ({ ...newQ, difficulty: e.target.value })}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-2 py-2 text-xs font-bold"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
                <input
                  type="number"
                  min={1}
                  value={newQ.marks}
                  onChange={(e) => setNewQ({ ...newQ, marks: e.target.value })}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-2 py-2 text-xs"
                  placeholder="Marks"
                />
              </div>

              <textarea
                required
                rows={2}
                placeholder="Question Text..."
                value={newQ.questionText}
                onChange={(e) => setNewQ({ ...newQ, questionText: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
              />
              {(newQ.questionType === 'mcq' || newQ.questionType === 'match_following') && (
                <input
                  required
                  placeholder="Options (comma-separated, e.g. Opt1, Opt2, Opt3, Opt4)"
                  value={newQ.optionsCsv}
                  onChange={(e) => setNewQ({ ...newQ, optionsCsv: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-xs"
                />
              )}
              <input
                required
                placeholder="Exact Correct Answer"
                value={newQ.correctAnswer}
                onChange={(e) => setNewQ({ ...newQ, correctAnswer: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
              />
              <input
                placeholder="Explanation"
                value={newQ.explanation}
                onChange={(e) => setNewQ({ ...newQ, explanation: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-xs"
              />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-electric-600 text-white text-xs font-bold">
                Add Question
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="font-extrabold text-sm">Question Bank ({quizQuestions.length} Questions)</h2>
            <div className="max-h-[520px] overflow-y-auto space-y-2">
              {quizQuestions.map((qq) => (
                <div key={qq.id} className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <span className="font-bold uppercase text-electric-600 mr-2">{qq.question_type} · {qq.difficulty}</span>
                    <div className="font-semibold text-navy-900 dark:text-white mt-0.5">{qq.question_text}</div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await apiFetch(`/api/admin/questions/${qq.id}`, { method: 'DELETE' });
                        setQuizQuestions((prev) => prev.filter((item) => item.id !== qq.id));
                        notify('Question removed.', 'info');
                      } catch (err) {
                        notify(err.message, 'error');
                      }
                    }}
                    className="text-rose-500 hover:text-rose-700 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: CONTENT GOVERNANCE & AUDIT LOGS */}
      {tab === 'governance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleUpdateGovernance} className="lg:col-span-5 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="font-extrabold text-base flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" /> Double-Verification Status Review
            </h2>
            <p className="text-xs text-slate-500">
              Update verification provenance for <strong>{activeChapterBundle?.chapter?.title || 'Select a chapter above'}</strong>. Every update is logged permanently in the audit log.
            </p>
            <div>
              <label className="block text-xs font-bold mb-1">Verification Classification</label>
              <select
                value={govForm.verificationStatus}
                onChange={(e) => setGovForm({ ...govForm, verificationStatus: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-xs font-bold"
              >
                {Object.keys(VERIFICATION_BADGES).filter((k) => k !== 'SUPPLEMENTARY_CONTENT').map((statusKey) => (
                  <option key={statusKey} value={statusKey}>{statusKey}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Verified Primary Source URL (HTTPS/HTTP)</label>
              <input
                type="url"
                value={govForm.sourceUrl}
                onChange={(e) => setGovForm({ ...govForm, sourceUrl: e.target.value })}
                placeholder="https://ncert.nic.in/textbook.php"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Reviewer Cross-Check Note</label>
              <textarea
                rows={3}
                value={govForm.note}
                onChange={(e) => setGovForm({ ...govForm, note: e.target.value })}
                placeholder="e.g. Checked rationalised 2026-27 NCERT syllabus PDF & CBSE sample scheme."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
              />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">
              Update Governance Status &amp; Log Audit Entry
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <h2 className="font-extrabold text-base">Content Governance Audit Trail ({governanceLogs.length})</h2>
            {governanceLogs.length === 0 ? (
              <p className="text-xs text-slate-500">No review actions recorded yet.</p>
            ) : (
              <div className="max-h-96 overflow-y-auto space-y-2">
                {governanceLogs.map((log) => (
                  <div key={log.id} className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-bold uppercase text-electric-600">
                        {log.entity_type} #{log.entity_id} · {log.action}
                      </span>
                      <span className="text-[11px] text-slate-500">{log.created_at}</span>
                    </div>
                    <div className="text-slate-700 dark:text-slate-300">
                      <span className="line-through text-slate-400 mr-1.5">{log.previous_status}</span> →{' '}
                      <strong className="text-emerald-700 dark:text-emerald-300">{log.new_status}</strong>
                    </div>
                    {log.note && <div className="text-slate-600 dark:text-slate-400">Note: {log.note}</div>}
                    <div className="text-[10px] text-slate-400">Reviewer: {log.actor_name || 'Admin'}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 7: SITE, SESSIONS & REPORTS */}
      {tab === 'site' && overview && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await apiFetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(siteForm) });
                  notify('Homepage content updated!', 'success');
                } catch (err) {
                  notify(err.message, 'error');
                }
              }}
              className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3"
            >
              <h2 className="font-extrabold text-base">Edit Homepage Content</h2>
              <input
                value={siteForm.hero_headline}
                onChange={(e) => setSiteForm({ ...siteForm, hero_headline: e.target.value })}
                placeholder="Main Headline"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={siteForm.hero_subtitle}
                onChange={(e) => setSiteForm({ ...siteForm, hero_subtitle: e.target.value })}
                placeholder="Subtitle"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-electric-600 text-white text-xs font-bold">
                Save Homepage Settings
              </button>
            </form>

            <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <h2 className="font-extrabold text-base">Academic Sessions</h2>
              <div className="flex gap-2">
                <input
                  value={newSession}
                  onChange={(e) => setNewSession(e.target.value)}
                  placeholder="e.g. 2027-28"
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!newSession) return;
                    try {
                      await apiFetch('/api/admin/sessions', { method: 'POST', body: JSON.stringify({ label: newSession }) });
                      setNewSession('');
                      loadOverview();
                    } catch (err) {
                      notify(err.message, 'error');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold"
                >
                  Add
                </button>
              </div>
              <div className="space-y-1.5">
                {overview.sessions.map((s) => (
                  <div key={s.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-navy-800 text-xs font-bold">
                    <span>Session {s.label}</span>
                    {s.is_active ? (
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700">Active</span>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await apiFetch(`/api/admin/sessions/${s.id}/activate`, { method: 'POST' });
                            loadOverview();
                          } catch (err) {
                            notify(err.message, 'error');
                          }
                        }}
                        className="text-electric-600 hover:underline"
                      >
                        Set Active
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <h2 className="font-extrabold text-base">Announcements</h2>
              <div className="space-y-2">
                <input
                  placeholder="Title"
                  value={newAnnouncement.title}
                  onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Announcement text"
                  value={newAnnouncement.content}
                  onChange={(e) => setNewAnnouncement({ ...newAnnouncement, content: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await apiFetch('/api/admin/announcements', { method: 'POST', body: JSON.stringify(newAnnouncement) });
                      setNewAnnouncement({ title: '', content: '', category: 'Curriculum' });
                      loadOverview();
                    } catch (err) {
                      notify(err.message, 'error');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-electric-600 text-white text-xs font-bold"
                >
                  Post Announcement
                </button>
              </div>
              <div className="space-y-1.5 pt-2">
                {overview.announcements.map((a) => (
                  <div key={a.id} className="flex items-start justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-navy-800 text-xs">
                    <div>
                      <div className="font-bold">{a.title}</div>
                      <div className="text-slate-500">{a.content}</div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await apiFetch(`/api/admin/announcements/${a.id}`, { method: 'DELETE' });
                          loadOverview();
                        } catch (err) {
                          notify(err.message, 'error');
                        }
                      }}
                      className="text-rose-500 ml-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <h2 className="font-extrabold text-base">Broken Link &amp; Feedback Reports ({overview.reports.length})</h2>
              {overview.reports.length === 0 ? (
                <p className="text-xs text-slate-500">No reports submitted yet.</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {overview.reports.map((rep) => (
                    <div key={rep.id} className="p-3 rounded-xl bg-slate-50 dark:bg-navy-800 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold uppercase text-electric-600">{rep.type} · {rep.name}</span>
                        {rep.status === 'open' ? (
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await apiFetch(`/api/admin/feedback/${rep.id}`, {
                                  method: 'PATCH',
                                  body: JSON.stringify({ status: 'resolved' }),
                                });
                                loadOverview();
                              } catch (err) {
                                notify(err.message, 'error');
                              }
                            }}
                            className="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold"
                          >
                            Mark Resolved
                          </button>
                        ) : (
                          <span className="text-emerald-600 font-bold">Resolved</span>
                        )}
                      </div>
                      <p className="text-slate-700 dark:text-slate-300">{rep.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
