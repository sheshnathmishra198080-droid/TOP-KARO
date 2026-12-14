import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Flag,
  Layers,
  Lightbulb,
  PenLine,
  Share2,
  ShieldCheck,
  Trash2,
  WifiOff,
  Zap,
} from 'lucide-react';
import { apiFetch, MATERIAL_LABELS, REVISION_CATEGORY_LABELS, VERIFICATION_BADGES } from '../lib/api';
import { plannerFetch } from '../lib/plannerApi';
import {
  getOfflineChapterByPath,
  isChapterSavedOffline,
  removeOfflineChapter,
  saveChapterOffline,
} from '../lib/offline';
import { useApp } from '../context/AppContext';

export default function ChapterDetailPage() {
  const { classSlug, subjectSlug, chapterSlug } = useParams();
  const {
    user,
    openPdf,
    openReportModal,
    toggleBookmark,
    isBookmarkedLocally,
    recordLocalRecent,
    notify,
    defaultExplanationLevel = 'standard',
    learningPrefs = { explanationStyle: 'detailed', learningApproach: 'concept-first', supportMode: 'balanced' },
    isOnline = true,
  } = useApp();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fromOfflineCache, setFromOfflineCache] = useState(false);
  const [savedOffline, setSavedOffline] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [explanationLevel, setExplanationLevel] = useState(defaultExplanationLevel || 'standard');
  const [solDifficulty, setSolDifficulty] = useState('all');
  const [solExercise, setSolExercise] = useState('all');
  const [revCategory, setRevCategory] = useState('all');
  const [bookmarkedChapter, setBookmarkedChapter] = useState(false);
  const [personalNotes, setPersonalNotes] = useState([]);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [showNoteDrawer, setShowNoteDrawer] = useState(false);

  useEffect(() => {
    setExplanationLevel(defaultExplanationLevel || 'standard');
  }, [defaultExplanationLevel]);

  useEffect(() => {
    setLoading(true);
    setActiveTab('overview');
    setFromOfflineCache(false);
    apiFetch(`/api/chapters/${classSlug}/${subjectSlug}/${chapterSlug}`)
      .then((res) => {
        setData(res);
        setSavedOffline(isChapterSavedOffline(res.chapter.id));
        document.title = `${res.classInfo.name} ${res.subject.name}: ${res.chapter.title} | TOP KARO`;
        if (user) {
          apiFetch('/api/student/bookmarks')
            .then((bm) => {
              const found = (bm.bookmarks || []).some(
                (b) => b.item_type === 'chapter' && Number(b.item_id) === Number(res.chapter.id)
              );
              setBookmarkedChapter(found);
            })
            .catch(() => setBookmarkedChapter(false));
        } else {
          setBookmarkedChapter(isBookmarkedLocally('chapter', res.chapter.id));
        }
        plannerFetch('/api/workspace/study-assets?assetType=note')
          .then((assetsRes) => {
            const matching = (assetsRes.assets || []).filter(
              (a) => Number(a.chapter_id) === Number(res.chapter.id)
            );
            setPersonalNotes(matching);
          })
          .catch(() => setPersonalNotes([]));
        recordLocalRecent({
          title: `Ch ${res.chapter.chapter_number}: ${res.chapter.title}`,
          className: res.classInfo.name,
          subjectName: res.subject.name,
          link: `/classes/${res.classInfo.slug}/${res.subject.slug}/${res.chapter.slug}`,
        });
      })
      .catch(() => {
        const cached = getOfflineChapterByPath(classSlug, subjectSlug, chapterSlug);
        if (cached) {
          setData(cached);
          setSavedOffline(true);
          setFromOfflineCache(true);
          document.title = `${cached.classInfo.name} ${cached.subject.name}: ${cached.chapter.title} (Offline) | TOP KARO`;
        } else {
          setData(null);
        }
      })
      .finally(() => setLoading(false));
  }, [classSlug, subjectSlug, chapterSlug, user]);

  function handleToggleOfflineSave() {
    if (!data?.chapter?.id) return;
    if (savedOffline) {
      removeOfflineChapter(data.chapter.id);
      setSavedOffline(false);
      notify('Removed chapter from offline device cache.', 'info');
    } else {
      const ok = saveChapterOffline(data);
      if (ok) {
        setSavedOffline(true);
        notify('Saved chapter notes, solutions & revision offline on this device!', 'success');
      } else {
        notify('Device storage limit reached. Remove older offline chapters first.', 'error');
      }
    }
  }

  async function handleSavePersonalNote(e) {
    e.preventDefault();
    if (!noteBody.trim() || !data?.chapter?.id) return;
    setSavingNote(true);
    try {
      const res = await plannerFetch('/api/workspace/study-assets', {
        method: 'POST',
        body: JSON.stringify({
          assetType: 'note',
          subjectName: data.subject.name,
          chapterId: data.chapter.id,
          title: (noteTitle || `Ch ${data.chapter.chapter_number}: ${data.chapter.title} Note`).trim(),
          content: { body: noteBody.trim() },
        }),
      });
      setPersonalNotes((prev) => [res.asset, ...prev]);
      setNoteTitle('');
      setNoteBody('');
      notify('Personal chapter note saved to your Study Workspace.', 'success');
    } catch (err) {
      notify(err.message || 'Could not save personal note.', 'error');
    } finally {
      setSavingNote(false);
    }
  }

  async function handleDeletePersonalNote(id) {
    try {
      await plannerFetch(`/api/workspace/study-assets/${id}`, { method: 'DELETE' });
      setPersonalNotes((prev) => prev.filter((n) => n.id !== id));
      notify('Personal note deleted.', 'info');
    } catch (err) {
      notify(err.message || 'Could not delete note.', 'error');
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-4">
        <div className="h-40 rounded-3xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
        <div className="h-72 rounded-3xl bg-slate-200 dark:bg-navy-800 animate-pulse" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold">Chapter not found</h1>
        <Link to="/classes" className="inline-block px-5 py-2.5 rounded-xl bg-electric-600 text-white text-sm font-semibold">
          Browse Classes
        </Link>
      </div>
    );
  }

  const { classInfo, subject, textbook, chapter, materials, solutions, revisionItems, quiz, relatedChapters } = data;

  const exercisesList = ['all', ...Array.from(new Set(solutions.map((s) => s.exercise_name)))];
  const filteredSolutions = solutions.filter(
    (s) =>
      (solDifficulty === 'all' || s.difficulty === solDifficulty) &&
      (solExercise === 'all' || s.exercise_name === solExercise)
  );

  const filteredRevision = revisionItems.filter((r) => revCategory === 'all' || r.category === revCategory);

  async function handleShare() {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${classInfo.name} ${subject.name} - ${chapter.title}`, url: shareUrl });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      notify('Chapter link copied to clipboard!', 'success');
    } catch {
      notify(shareUrl, 'info');
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 flex-wrap">
        <Link to="/" className="hover:text-electric-600">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/classes/${classInfo.slug}`} className="hover:text-electric-600">{classInfo.name}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/classes/${classInfo.slug}/${subject.slug}`} className="hover:text-electric-600">{subject.name}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-navy-900 dark:text-white">Chapter {chapter.chapter_number}: {chapter.title}</span>
      </nav>

      {/* Offline cache notice */}
      {fromOfflineCache && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 p-4 flex items-center gap-3 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>
            Viewing <strong>saved offline snapshot</strong> of this chapter. Online PDFs, quiz submission, and cloud notes will sync once reconnected.
          </span>
        </div>
      )}

      {/* Chapter Header */}
      <div className="gradient-hero rounded-3xl p-6 sm:p-8 text-white space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2 flex-wrap text-xs font-bold uppercase tracking-wider text-sky-300">
              <span>{classInfo.name}</span>
              <span>·</span>
              <span>{subject.name}</span>
              <span>·</span>
              <span>Chapter {chapter.chapter_number}</span>
              {textbook && (
                <>
                  <span>·</span>
                  <span className="text-amber-300">{textbook.title}</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  (VERIFICATION_BADGES[chapter.verification_status] || VERIFICATION_BADGES['VERIFICATION PENDING']).color
                }`}
              >
                <ShieldCheck className="w-3 h-3" />
                {(VERIFICATION_BADGES[chapter.verification_status] || VERIFICATION_BADGES['VERIFICATION PENDING']).label}
              </span>
              {classInfo.number <= 8 && (
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-sky-100 text-[11px] font-semibold">
                  NCERT NCF-SE Aligned (Not Centrally Prescribed CBSE Board Exam)
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold">{chapter.title}</h1>
            <p className="text-slate-200 text-sm sm:text-base leading-relaxed">{chapter.summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleOfflineSave}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                savedOffline
                  ? 'bg-emerald-400 text-navy-950 border-emerald-400'
                  : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
              }`}
            >
              <WifiOff className="w-3.5 h-3.5" /> {savedOffline ? 'Saved Offline' : 'Save Offline'}
            </button>

            <button
              type="button"
              onClick={async () => {
                const res = await toggleBookmark({
                  itemType: 'chapter',
                  itemId: chapter.id,
                  title: `${classInfo.name} ${subject.name}: ${chapter.title}`,
                  linkPath: `/classes/${classInfo.slug}/${subject.slug}/${chapter.slug}`,
                });
                setBookmarkedChapter(res);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                bookmarkedChapter
                  ? 'bg-amber-400 text-navy-950 border-amber-400'
                  : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" /> {bookmarkedChapter ? 'Saved' : 'Save Chapter'}
            </button>

            <button
              type="button"
              onClick={() => setShowNoteDrawer((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold"
            >
              <PenLine className="w-3.5 h-3.5" /> My Notes ({personalNotes.length})
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold"
            >
              <Share2 className="w-3.5 h-3.5" /> Share
            </button>

            <button
              type="button"
              onClick={() => openReportModal({ type: 'broken_link', targetUrl: window.location.href })}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-amber-200 text-xs font-bold"
            >
              <Flag className="w-3.5 h-3.5" /> Report
            </button>

            {quiz && (
              <Link
                to={`/quizzes/${quiz.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 text-xs font-extrabold shadow-md"
              >
                <ClipboardCheck className="w-4 h-4" /> Take Chapter Quiz ({quiz.question_count} Qs)
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Personal Chapter Notes Drawer */}
      {showNoteDrawer && (
        <section className="rounded-2xl bg-white dark:bg-navy-900 border border-electric-200 dark:border-slate-700 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
              <PenLine className="w-4 h-4 text-electric-600" /> Personal Chapter Notes
            </h2>
            <button
              type="button"
              onClick={() => setShowNoteDrawer(false)}
              className="text-xs font-bold text-slate-500 hover:text-navy-900 dark:hover:text-white"
            >
              Close
            </button>
          </div>
          {isOnline ? (
            <form onSubmit={handleSavePersonalNote} className="space-y-3">
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note heading (optional)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-sm"
              />
              <textarea
                rows={3}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Write your own summary, tough points, or formula mnemonic..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800 text-sm"
                required
              />
              <button
                type="submit"
                disabled={savingNote}
                className="px-4 py-2 rounded-xl bg-electric-600 hover:bg-electric-700 disabled:opacity-60 text-white text-xs font-bold"
              >
                {savingNote ? 'Saving...' : 'Save Note'}
              </button>
            </form>
          ) : (
            <p className="text-xs text-amber-700 dark:text-amber-300">
              Offline right now — reconnect to save new notes to your workspace.
            </p>
          )}
          {personalNotes.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {personalNotes.map((n) => (
                <div key={n.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-navy-800 border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs text-navy-900 dark:text-sky-300">{n.title}</span>
                    <button
                      type="button"
                      onClick={() => handleDeletePersonalNote(n.id)}
                      className="text-rose-600 hover:text-rose-700 p-1"
                      aria-label="Delete personal note"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{n.content?.body || ''}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800">
        {[
          { id: 'overview', label: 'Notes, Formulas & Diagrams', icon: BookOpen },
          { id: 'pdfs', label: `PDFs & Study Materials (${materials.length})`, icon: FileText },
          { id: 'solutions', label: `NCERT Solutions (${solutions.length})`, icon: CheckCircle2 },
          { id: 'revision', label: `Quick Revision (${revisionItems.length})`, icon: Zap },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${
                active
                  ? 'border-electric-600 text-electric-600 dark:text-sky-400 bg-electric-50/70 dark:bg-electric-600/15'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (() => {
        const exp = chapter.explanation_levels || {};
        const isVisualFirst = learningPrefs?.supportMode === 'visual';
        const isPracticeFirst = learningPrefs?.learningApproach === 'practice-first';
        const isExamplesFirst = learningPrefs?.learningApproach === 'examples-first';
        const isConcise = learningPrefs?.explanationStyle === 'concise';

        const diagramCard = chapter.diagram_svg ? (
          <div key="diagram" className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Concept Diagram</h2>
            <div dangerouslySetInnerHTML={{ __html: chapter.diagram_svg }} />
          </div>
        ) : null;

        const explanationCard = exp && Object.keys(exp).length > 0 ? (() => {
          const activeLevelData = exp[explanationLevel] || exp.standard || Object.values(exp)[0];
          const levelButtons = [
            { id: 'beginner', label: 'Beginner' },
            { id: 'standard', label: 'Standard School' },
            { id: 'detailed', label: 'Detailed + Mistakes' },
            { id: 'advanced', label: 'Advanced (Supplementary)' },
          ].filter((b) => exp[b.id]);
          return (
            <div key="explanation" className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-extrabold text-navy-900 dark:text-white flex items-center gap-2">
                      <Layers className="w-5 h-5 text-electric-600" /> Concept Explanation Levels
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-electric-50 dark:bg-electric-600/20 text-electric-700 dark:text-sky-300 text-[10px] font-bold capitalize">
                      {learningPrefs?.learningApproach?.replace('-', ' ') || 'concept first'} · {learningPrefs?.explanationStyle || 'detailed'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Adapted to your profile preferences ({user ? <Link to="/dashboard" className="underline text-electric-600">edit in Dashboard</Link> : 'guest prefs saved'}).
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Explanation depth level">
                  {levelButtons.map((btn) => (
                    <button
                      key={btn.id}
                      type="button"
                      onClick={() => setExplanationLevel(btn.id)}
                      aria-pressed={explanationLevel === btn.id}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                        explanationLevel === btn.id
                          ? 'bg-electric-600 text-white'
                          : 'bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-300 hover:bg-electric-50'
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              {activeLevelData && (
                <div className="rounded-xl bg-slate-50 dark:bg-navy-800/70 border border-slate-200/80 dark:border-slate-700 p-5 space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-extrabold text-navy-900 dark:text-sky-300">{activeLevelData.label}</span>
                    {activeLevelData.isSupplementary && (
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 text-[11px] font-bold">
                        {activeLevelData.badge || 'SUPPLEMENTARY CONTENT'}
                      </span>
                    )}
                  </div>
                  {activeLevelData.whatItMeans && (
                    <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                      <strong className="text-navy-900 dark:text-white">Core Idea: </strong>
                      {activeLevelData.whatItMeans}
                    </p>
                  )}
                  {!isConcise && activeLevelData.whyItMatters && (
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      <strong className="text-navy-900 dark:text-white">Why It Matters: </strong>
                      {activeLevelData.whyItMatters}
                    </p>
                  )}
                  {activeLevelData.howItWorks && (
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      <strong className="text-navy-900 dark:text-white">How to Master It: </strong>
                      {activeLevelData.howItWorks}
                    </p>
                  )}
                  {activeLevelData.realWorldUse && (
                    <p className="text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 rounded-lg text-xs font-medium">
                      <strong>Real-World Application: </strong>
                      {activeLevelData.realWorldUse}
                    </p>
                  )}
                  {activeLevelData.commonMistakes && (
                    <p className="text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 rounded-lg text-xs font-medium">
                      <strong>Common Exam Mistakes to Avoid: </strong>
                      {activeLevelData.commonMistakes}
                    </p>
                  )}
                </div>
              )}

              {(Array.isArray(exp.learningObjectives) || Array.isArray(exp.prerequisites)) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                  {Array.isArray(exp.learningObjectives) && (
                    <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900">
                      <div className="font-bold text-emerald-800 dark:text-emerald-300 mb-1">Learning Objectives</div>
                      <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-300">
                        {exp.learningObjectives.map((lo, idx) => <li key={idx}>{lo}</li>)}
                      </ul>
                    </div>
                  )}
                  {Array.isArray(exp.prerequisites) && (
                    <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900">
                      <div className="font-bold text-amber-800 dark:text-amber-300 mb-1">Prerequisite Concepts &amp; Watchouts</div>
                      <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-300">
                        {exp.prerequisites.map((pr, idx) => <li key={idx}>{pr}</li>)}
                        {Array.isArray(exp.commonMistakes) && exp.commonMistakes.slice(0, 1).map((cm, idx) => <li key={`m-${idx}`}><strong>Avoid:</strong> {cm}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })() : null;

        const definitionsCard = (
          <div key="defs" className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">Important Definitions</h2>
            {chapter.key_definitions.length === 0 ? (
              <p className="text-sm text-slate-500">No key definitions added for this chapter yet.</p>
            ) : (
              <div className="space-y-3">
                {chapter.key_definitions.map((def, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-50 dark:bg-navy-800/70 border border-slate-200/70 dark:border-slate-700/60">
                    <div className="font-bold text-navy-900 dark:text-sky-300 text-sm">{def.term}</div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">{def.definition}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

        const formulasCard = chapter.formulas_diagrams.length > 0 ? (
          <div key="formulas" className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">Formulas &amp; Key Highlights</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {chapter.formulas_diagrams.map((f, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-electric-50/70 dark:bg-navy-800 border border-electric-100 dark:border-slate-700">
                  <div className="text-xs font-bold uppercase text-electric-600 dark:text-sky-400">{f.name}</div>
                  <div className="math-block text-sm font-bold text-navy-900 dark:text-white mt-1.5">{f.formula}</div>
                  {f.note && <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{f.note}</div>}
                </div>
              ))}
            </div>
          </div>
        ) : null;

        const exercisesCard = chapter.practice_exercises.length > 0 ? (
          <div key="exercises" className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">Practice Exercises</h2>
            <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 dark:text-slate-300">
              {chapter.practice_exercises.map((ex, i) => (
                <li key={i} className="leading-relaxed">{ex}</li>
              ))}
            </ol>
          </div>
        ) : null;

        const orderedCards = isPracticeFirst
          ? [exercisesCard, explanationCard, diagramCard, formulasCard, definitionsCard]
          : isExamplesFirst
          ? [explanationCard, isVisualFirst ? diagramCard : null, formulasCard, exercisesCard, definitionsCard, !isVisualFirst ? diagramCard : null]
          : [isVisualFirst ? diagramCard : null, explanationCard, !isVisualFirst ? diagramCard : null, definitionsCard, formulasCard, exercisesCard];

        return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            {orderedCards}
          </div>

          {/* Right Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <h3 className="font-extrabold text-navy-900 dark:text-white text-base">Quick Actions</h3>
              <button
                type="button"
                onClick={() => setActiveTab('pdfs')}
                className="w-full py-2.5 px-4 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-sm font-bold flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4" /> Open Chapter PDFs ({materials.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('solutions')}
                className="w-full py-2.5 px-4 rounded-xl bg-navy-900 dark:bg-navy-800 hover:opacity-90 text-white text-sm font-bold flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> View NCERT Solutions
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('revision')}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-navy-800"
              >
                <Zap className="w-4 h-4 text-amber-500" /> Quick Revision Sheet
              </button>
              <Link
                to="/practicals"
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-navy-800"
              >
                <BookOpen className="w-4 h-4 text-electric-600" /> Practicals &amp; Projects Hub
              </Link>
            </div>

            {/* Content Governance & Provenance Card */}
            <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 text-xs">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <h3 className="font-extrabold text-navy-900 dark:text-white text-sm">Content Governance &amp; Provenance</h3>
              </div>
              <div
                className={`inline-block px-2.5 py-1 rounded-lg font-bold text-[11px] ${
                  (VERIFICATION_BADGES[chapter.verification_status] || VERIFICATION_BADGES['VERIFICATION PENDING']).color
                }`}
              >
                {chapter.verification_status || 'VERIFICATION PENDING'}
              </div>
              <dl className="space-y-1.5 text-slate-600 dark:text-slate-400">
                <div>
                  <dt className="font-bold text-slate-800 dark:text-slate-200 inline">Session &amp; Version: </dt>
                  <dd className="inline">{chapter.academic_session || '2026-27'} · v{chapter.version || '2026-27.4'}</dd>
                </div>
                <div>
                  <dt className="font-bold text-slate-800 dark:text-slate-200 inline">Last Checked: </dt>
                  <dd className="inline">{chapter.last_checked || '2026-12-14'}</dd>
                </div>
                {chapter.source_url && /^https?:\/\//i.test(chapter.source_url) && (
                  <div>
                    <dt className="font-bold text-slate-800 dark:text-slate-200 inline">Primary Reference: </dt>
                    <dd className="inline">
                      <a
                        href={chapter.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-electric-600 dark:text-sky-400 underline font-semibold break-all"
                      >
                        {chapter.source_url}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                {classInfo.number <= 8
                  ? 'Foundation/Middle Stage (Classes 1–8): Aligned with NCERT NCF-SE textbooks; individual schools adapt local schedules.'
                  : 'Secondary/Senior Secondary (Classes 9–12): Mapped to CBSE official curriculum. Solutions & study guides are original unofficial aids.'}
              </p>
            </div>

            {relatedChapters.length > 0 && (
              <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <h3 className="font-extrabold text-navy-900 dark:text-white text-base">Related Chapters</h3>
                <div className="space-y-2">
                  {relatedChapters.map((rc) => (
                    <Link
                      key={rc.id}
                      to={`/classes/${classInfo.slug}/${subject.slug}/${rc.slug}`}
                      className="block p-3 rounded-xl bg-slate-50 dark:bg-navy-800 hover:bg-electric-50 dark:hover:bg-navy-700 text-xs font-bold text-navy-900 dark:text-white transition-colors"
                    >
                      Ch {rc.chapter_number}: {rc.title}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
        );
      })()}

      {activeTab === 'pdfs' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-electric-50 dark:bg-navy-900 border border-electric-200 dark:border-slate-700 p-4 text-xs sm:text-sm text-navy-900 dark:text-slate-300">
            <strong>Copyright &amp; Attribution Notice:</strong> Official NCERT textbooks open via the verified{' '}
            <a href="https://ncert.nic.in/textbook.php" target="_blank" rel="noopener noreferrer" className="underline font-bold">
              ncert.nic.in
            </a>{' '}
            portal. All TOP KARO PDFs (Chapter Notes, Solutions Guides, Question Banks, Revision Sheets) are original, unofficial study materials generated dynamically from verified content — never broken links.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {materials.length === 0 ? (
              <div className="md:col-span-2 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
                No study PDFs are attached to this chapter yet. Report a missing resource or add it via the Admin Dashboard.
              </div>
            ) : materials.map((mat) => {
              const safeExtUrl = mat.external_url && /^https?:\/\//i.test(mat.external_url) ? mat.external_url : '';
              const isExternalPortal = !mat.is_generated_pdf && !mat.file_path && safeExtUrl;
              const matVerBadge = VERIFICATION_BADGES[mat.verification_status] || VERIFICATION_BADGES['VERIFICATION PENDING'];
              return (
                <div
                  key={mat.id}
                  className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-lg bg-electric-50 dark:bg-electric-600/20 text-electric-600 dark:text-sky-300 text-xs font-bold">
                        {MATERIAL_LABELS[mat.material_type] || mat.material_type}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          mat.is_official
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-navy-800 dark:text-slate-300'
                        }`}
                      >
                        {mat.is_official ? 'Official Portal' : 'TOP KARO Unofficial PDF'}
                      </span>
                    </div>
                    <h3 className="font-bold text-navy-900 dark:text-white text-base">{mat.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{mat.description}</p>
                    <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Source: {mat.source_attribution} · Updated: {mat.updated_at}</span>
                      <span className={`px-2 py-0.5 rounded-md font-bold ${matVerBadge.color}`}>
                        {mat.verification_status || 'VERIFICATION PENDING'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    {isExternalPortal ? (
                      <a
                        href={safeExtUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 dark:bg-electric-600 text-white text-xs font-bold"
                      >
                        Open Official NCERT Portal <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            openPdf({
                              title: mat.title,
                              url: `/api/materials/${mat.id}/pdf`,
                              downloadUrl: `/api/materials/${mat.id}/pdf?download=1`,
                              attribution: mat.source_attribution,
                              resourceId: mat.id,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-electric-600 hover:bg-electric-700 text-white text-xs font-bold"
                        >
                          <Eye className="w-3.5 h-3.5" /> View PDF Inside Site
                        </button>
                        <a
                          href={`/api/materials/${mat.id}/pdf?download=1`}
                          download
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-navy-800"
                        >
                          <Download className="w-3.5 h-3.5" /> Download PDF
                        </a>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        toggleBookmark({
                          itemType: 'resource',
                          itemId: mat.id,
                          title: mat.title,
                          linkPath: `/classes/${classInfo.slug}/${subject.slug}/${chapter.slug}`,
                        })
                      }
                      className="ml-auto p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-navy-800"
                      title="Bookmark this resource"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'solutions' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase">Exercise:</span>
              {exercisesList.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => setSolExercise(ex)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${
                    solExercise === ex
                      ? 'bg-electric-600 text-white'
                      : 'bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {ex === 'all' ? 'All Exercises' : ex}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-500 uppercase">Difficulty:</span>
              {['all', 'easy', 'medium', 'hard'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSolDifficulty(d)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize ${
                    solDifficulty === d
                      ? 'bg-navy-900 text-white dark:bg-sky-500 dark:text-navy-950'
                      : 'bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {filteredSolutions.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-2">
              <p className="font-bold text-navy-900 dark:text-white">
                No step-by-step solutions match this filter yet.
              </p>
              <p className="text-xs text-slate-500">
                Download the Chapter Notes PDF or add solutions via the Admin Dashboard.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSolutions.map((sol) => (
                <div
                  key={sol.id}
                  className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-electric-50 dark:bg-electric-600/20 text-electric-600 dark:text-sky-300 text-xs font-bold">
                        {sol.exercise_name} · {sol.question_number}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                          sol.difficulty === 'easy'
                            ? 'bg-emerald-100 text-emerald-700'
                            : sol.difficulty === 'hard'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {sol.difficulty}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-navy-900 dark:text-white">{sol.question_text}</h3>

                  <div className="space-y-2 pl-3 border-l-2 border-electric-500">
                    {(sol.steps || []).map((step, i) => (
                      <div key={i} className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        <span className="font-bold text-electric-600 dark:text-sky-400 mr-1.5">Step {i + 1}:</span>
                        {step}
                      </div>
                    ))}
                  </div>

                  {sol.final_answer && (
                    <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-4 py-2.5 text-sm font-bold text-emerald-800 dark:text-emerald-300">
                      Final Answer: {sol.final_answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'revision' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setRevCategory('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                revCategory === 'all'
                  ? 'bg-electric-600 text-white'
                  : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              All Revision Items
            </button>
            {Object.entries(REVISION_CATEGORY_LABELS).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setRevCategory(k)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                  revCategory === k
                    ? 'bg-electric-600 text-white'
                    : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredRevision.length === 0 ? (
              <div className="md:col-span-2 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
                No revision cards match this filter yet. Try switching to All Revision Items.
              </div>
            ) : filteredRevision.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2"
              >
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                  <Lightbulb className="w-3 h-3" /> {REVISION_CATEGORY_LABELS[item.category] || item.category}
                </span>
                <h3 className="font-bold text-navy-900 dark:text-white text-sm">{item.prompt}</h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-navy-800/70 p-3 rounded-xl">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
