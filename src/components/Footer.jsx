import React from 'react';
import { Link } from 'react-router-dom';
import { Flag, Mail, ExternalLink } from 'lucide-react';
import Logo from './Logo';
import { useApp } from '../context/AppContext';

export default function Footer() {
  const { openReportModal } = useApp();

  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-4">
          <Logo light />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-electric-600/20 border border-electric-500/30 text-xs font-extrabold text-amber-300">
            By MODI 👑
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Complete CBSE educational platform for Classes 1 to 12. NCERT references, chapter-wise notes, step-by-step solutions, Quick Revision, sample papers, and interactive quizzes.
          </p>
          <p className="text-xs text-slate-500">
            Official NCERT &amp; CBSE resources remain the property of NCERT/CBSE. TOP KARO notes &amp; practice sheets are clearly marked as unofficial study materials.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">CBSE Classes</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/classes/class-10" className="hover:text-sky-400 transition-colors">Class 10 Board Prep</Link></li>
            <li><Link to="/classes/class-12" className="hover:text-sky-400 transition-colors">Class 12 Board Prep</Link></li>
            <li><Link to="/classes/class-9" className="hover:text-sky-400 transition-colors">Class 9 Foundation</Link></li>
            <li><Link to="/classes/class-11" className="hover:text-sky-400 transition-colors">Class 11 Streams</Link></li>
            <li><Link to="/classes" className="hover:text-sky-400 transition-colors">All Classes (1 to 12)</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Study Tools</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/planner" className="hover:text-sky-400 transition-colors">Personal AI Study Planner</Link></li>
            <li><Link to="/practicals" className="hover:text-sky-400 transition-colors">Practicals, Labs &amp; Viva</Link></li>
            <li><Link to="/tools" className="hover:text-sky-400 transition-colors">Digital Tools &amp; Periodic Table</Link></li>
            <li><Link to="/holistic" className="hover:text-sky-400 transition-colors">Holistic Development Hub</Link></li>
            <li><Link to="/careers" className="hover:text-sky-400 transition-colors">Streams &amp; Career Explorer</Link></li>
            <li><Link to="/quick-revision" className="hover:text-sky-400 transition-colors">Quick Revision &amp; Flashcards</Link></li>
            <li><Link to="/quizzes" className="hover:text-sky-400 transition-colors">Interactive Chapter Quizzes</Link></li>
            <li><Link to="/sample-papers" className="hover:text-sky-400 transition-colors">Sample &amp; Board Papers</Link></li>
            <li><Link to="/search" className="hover:text-sky-400 transition-colors">Smart Resource Search</Link></li>
            <li>
              <a
                href="https://ncert.nic.in/textbook.php"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-sky-400 transition-colors"
              >
                Official NCERT Portal <ExternalLink className="w-3 h-3" />
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Platform &amp; Support</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/about" className="hover:text-sky-400 transition-colors">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-sky-400 transition-colors">Contact &amp; Feedback</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-sky-400 transition-colors">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-sky-400 transition-colors">Terms &amp; Conditions</Link></li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => openReportModal({ type: 'broken_link', targetUrl: window.location.href })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-amber-300 transition-colors"
            >
              <Flag className="w-3.5 h-3.5" /> Report Broken Link
            </button>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-electric-600/20 hover:bg-electric-600/30 text-xs font-semibold text-sky-300 transition-colors"
            >
              <Mail className="w-3.5 h-3.5" /> Send Feedback
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800/80 py-4 px-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} TOP KARO — Study Smart. Score More. Built for CBSE Students (Classes 1–12) · <span className="font-bold text-amber-300">By MODI 👑</span>
      </div>
    </footer>
  );
}
