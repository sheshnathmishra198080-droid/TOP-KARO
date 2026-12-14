import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, BookOpen } from 'lucide-react';
import { apiFetch } from '../lib/api';

export default function SearchBar({
  placeholder = 'Search e.g. "Class 10 Science Electricity NCERT Solutions"...',
  large = false,
  initialValue = '',
}) {
  const [query, setQuery] = useState(initialValue);
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const wrapperRef = useRef(null);

  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      apiFetch(`/api/search/suggest?q=${encodeURIComponent(trimmed)}`)
        .then((res) => {
          setSuggestions(res.suggestions || []);
          setOpen(true);
        })
        .catch(() => setSuggestions([]));
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  function handleSubmit(e) {
    e.preventDefault();
    setOpen(false);
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <div ref={wrapperRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search
          className={`absolute left-4 text-slate-400 pointer-events-none ${large ? 'w-5 h-5' : 'w-4 h-4'}`}
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
          }}
          role="combobox"
          aria-expanded={open && suggestions.length > 0}
          aria-controls="topkaro-search-suggestions"
          placeholder={placeholder}
          aria-label="Search CBSE study materials"
          className={`w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-electric-500 shadow-sm ${
            large ? 'pl-12 pr-28 py-4 text-base' : 'pl-10 pr-20 py-2.5 text-sm'
          }`}
        />
        <button
          type="submit"
          className={`absolute right-2 inline-flex items-center gap-1.5 rounded-xl bg-electric-600 hover:bg-electric-700 text-white font-semibold transition-colors ${
            large ? 'px-5 py-2.5 text-sm' : 'px-3.5 py-1.5 text-xs'
          }`}
        >
          Search
          {large && <ArrowRight className="w-4 h-4" />}
        </button>
      </form>

      {open && suggestions.length > 0 && (
        <div
          id="topkaro-search-suggestions"
          role="listbox"
          className="absolute left-0 right-0 mt-2 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 shadow-xl z-50 overflow-hidden"
        >
          <div className="px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
            Suggested Chapters
          </div>
          {suggestions.map((s) => (
            <button
              key={`${s.class_slug}-${s.subject_slug}-${s.chapter_slug}`}
              type="button"
              onClick={() => {
                setOpen(false);
                navigate(`/classes/${s.class_slug}/${s.subject_slug}/${s.chapter_slug}`);
              }}
              className="w-full text-left px-4 py-2.5 hover:bg-electric-50 dark:hover:bg-navy-800 flex items-center justify-between gap-3 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <BookOpen className="w-4 h-4 text-electric-600 dark:text-sky-400 shrink-0" />
                <div className="truncate">
                  <span className="font-semibold text-sm text-slate-900 dark:text-white">{s.chapter_title}</span>
                  <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                    {s.class_name} · {s.subject_name}
                  </span>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>
          ))}
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full text-left px-4 py-2.5 bg-slate-50 dark:bg-navy-800/70 text-xs font-semibold text-electric-600 dark:text-sky-400 hover:underline border-t border-slate-100 dark:border-slate-800"
          >
            View all results for “{query}” →
          </button>
        </div>
      )}
    </div>
  );
}
