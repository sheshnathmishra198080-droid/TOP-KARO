import React from 'react';

export default function Logo({ compact = false, light = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="38"
        height="38"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-sm"
        aria-hidden="true"
      >
        <rect width="48" height="48" rx="12" fill={light ? '#1D6BFF' : '#0B1F3A'} />
        <path d="M24 10L8 18.5L24 27L40 18.5L24 10Z" fill="#38BDF8" />
        <path d="M13 23.5V31.5C13 35.1 17.9 38 24 38C30.1 38 35 35.1 35 31.5V23.5L24 29.2L13 23.5Z" fill="#FFFFFF" />
        <circle cx="38" cy="27" r="2.2" fill="#FBBF24" />
        <path d="M38 19.5V25.5" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <div className="leading-tight">
        <div
          className={`text-lg font-extrabold tracking-tight ${
            light ? 'text-white' : 'text-navy-900 dark:text-white'
          }`}
        >
          TOP <span className="text-electric-600 dark:text-sky-400">KARO</span>
        </div>
        {!compact && (
          <div
            className={`text-[10px] font-semibold tracking-wider uppercase ${
              light ? 'text-sky-200' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Study Smart. Score More.
          </div>
        )}
      </div>
    </div>
  );
}
