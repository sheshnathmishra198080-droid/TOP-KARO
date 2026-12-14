import React, { useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { WifiOff } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PdfViewerModal from './components/PdfViewerModal';
import ReportModal from './components/ReportModal';

import HomePage from './pages/HomePage';
import ClassesPage from './pages/ClassesPage';
import ClassDetailPage from './pages/ClassDetailPage';
import SubjectDetailPage from './pages/SubjectDetailPage';
import ChapterDetailPage from './pages/ChapterDetailPage';
import QuickRevisionPage from './pages/QuickRevisionPage';
import QuizzesPage from './pages/QuizzesPage';
import QuizPlayPage from './pages/QuizPlayPage';
import SamplePapersPage from './pages/SamplePapersPage';
import PracticalsPage from './pages/PracticalsPage';
import HolisticPage from './pages/HolisticPage';
import CareersPage from './pages/CareersPage';
import ToolsPage from './pages/ToolsPage';
import SearchPage from './pages/SearchPage';
import AuthPage from './pages/AuthPage';
import StudentDashboardPage from './pages/StudentDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import PlannerPage from './pages/PlannerPage';
import { AboutPage, ContactPage, PrivacyPolicyPage, TermsPage } from './pages/StaticPages';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function OfflineBanner() {
  const { isOnline } = useApp();
  if (isOnline) return null;
  return (
    <div role="status" className="bg-amber-500 text-navy-950 text-xs font-bold px-4 py-2 text-center flex items-center justify-center gap-2">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Offline Mode Active — cached pages, digital tools, and saved offline chapters remain available.</span>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[80] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-electric-600 focus:text-white focus:font-bold"
        >
          Skip to main content
        </a>
        <Navbar />
        <OfflineBanner />
        <main id="main-content" className="flex-1" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/classes" element={<ClassesPage />} />
            <Route path="/classes/:classSlug" element={<ClassDetailPage />} />
            <Route path="/classes/:classSlug/:subjectSlug" element={<SubjectDetailPage />} />
            <Route path="/classes/:classSlug/:subjectSlug/:chapterSlug" element={<ChapterDetailPage />} />
            <Route path="/quick-revision" element={<QuickRevisionPage />} />
            <Route path="/quizzes" element={<QuizzesPage />} />
            <Route path="/quizzes/:id" element={<QuizPlayPage />} />
            <Route path="/sample-papers" element={<SamplePapersPage />} />
            <Route path="/practicals" element={<PracticalsPage />} />
            <Route path="/holistic" element={<HolisticPage />} />
            <Route path="/careers" element={<CareersPage />} />
            <Route path="/tools" element={<ToolsPage />} />
            <Route path="/planner" element={<PlannerPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/dashboard" element={<StudentDashboardPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route
              path="*"
              element={
                <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
                  <h1 className="text-3xl font-extrabold text-navy-900 dark:text-white">Page Not Found</h1>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    The page you requested does not exist or may have moved.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <Link to="/" className="px-5 py-2.5 rounded-xl bg-electric-600 text-white text-sm font-bold">
                      Go Home
                    </Link>
                    <Link to="/classes" className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold">
                      Explore Classes 1–12
                    </Link>
                    <Link to="/planner" className="px-5 py-2.5 rounded-xl bg-amber-400 text-navy-950 text-sm font-bold">
                      AI Study Planner
                    </Link>
                  </div>
                </div>
              }
            />
          </Routes>
        </main>
        <Footer />
        <PdfViewerModal />
        <ReportModal />
      </div>
    </AppProvider>
  );
}
