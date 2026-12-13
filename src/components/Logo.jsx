import React from 'react';

export default function Logo({ compact = false, light = false }) {
  const uid = light ? 'tkShieldLight' : 'tkShieldDark';
  return (
    <div className="inline-flex items-center gap-2.5 select-none group">
      <svg
        width="42"
        height="42"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-sm transition-transform duration-200 group-hover:scale-105"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-bg`} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={light ? '#1D6BFF' : '#0B1F3A'} />
            <stop offset="100%" stopColor={light ? '#0A47C2' : '#132E57'} />
          </linearGradient>
          <linearGradient id={`${uid}-shield`} x1="16" y1="16" x2="48" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="55%" stopColor="#1D6BFF" />
            <stop offset="100%" stopColor="#0E47B5" />
          </linearGradient>
          <linearGradient id={`${uid}-gold`} x1="20" y1="8" x2="46" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>

        {/* Outer Crest Rounded Square */}
        <rect
          width="64"
          height="64"
          rx="15"
          fill={`url(#${uid}-bg)`}
          stroke={light ? 'rgba(255,255,255,0.28)' : 'rgba(56,189,248,0.35)'}
          strokeWidth="1.5"
        />

        {/* Heraldic Shield */}
        <path
          d="M32 15L49 20.8V32.4C49 43.2 41.6 51.1 32 54.5C22.4 51.1 15 43.2 15 32.4V20.8L32 15Z"
          fill={`url(#${uid}-shield)`}
          stroke={`url(#${uid}-gold)`}
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Graduation Cap atop Shield */}
        <path d="M32 7.5L15.5 15.2L32 22.8L48.5 15.2L32 7.5Z" fill="#FFFFFF" />
        <path d="M32 9.4L20.5 15.2L32 20.7L43.5 15.2L32 9.4Z" fill="#E0F2FE" />
        {/* Cap Tassel */}
        <path d="M47 16V24.5" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="47" cy="26.2" r="2.2" fill="#FBBF24" />

        {/* Open Book inside Shield */}
        <path
          d="M21 31.2C24.5 29.8 28.5 30.2 31.3 32.4V44.2C28.4 42.3 24.4 42 21 43.2V31.2Z"
          fill="#FFFFFF"
        />
        <path
          d="M43 31.2C39.5 29.8 35.5 30.2 32.7 32.4V44.2C35.6 42.3 39.6 42 43 43.2V31.2Z"
          fill="#F8FAFC"
        />

        {/* Rising Gold Spark above Open Book */}
        <path
          d="M32 23.2L33.5 27.1L37.4 28.5L33.5 29.9L32 33.8L30.5 29.9L26.6 28.5L30.5 27.1L32 23.2Z"
          fill={`url(#${uid}-gold)`}
        />
      </svg>

      <div className="leading-tight">
        <div
          className={`text-lg font-extrabold tracking-tight flex items-center gap-1 ${
            light ? 'text-white' : 'text-navy-900 dark:text-white'
          }`}
        >
          <span>TOP</span>
          <span className={light ? 'text-amber-300' : 'text-electric-600 dark:text-sky-400'}>KARO</span>
        </div>
        {!compact && (
          <div
            className={`text-[10px] font-bold tracking-wider uppercase ${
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
