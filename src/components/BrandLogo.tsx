import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

/**
 * Exact original MUTU PAUD 360+ SVG logo from the initial Stitch reference:
 * Schoolhouse roof (#111827), purple & green learner figures (#6D28D9 / #15803D),
 * fresh green swoosh arc (#65A30D), and Plus Jakarta Sans 800 wordmark.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, className = '' }) => {
  if (compact) {
    return (
      <div className={`inline-flex items-center select-none ${className}`}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 56 56"
          className="h-9 w-9 shrink-0"
          role="img"
          aria-label="Logo MUTU PAUD 360+"
        >
          <path
            d="M8 26 L28 10 L48 26"
            fill="none"
            stroke="#111827"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="22" cy="23" r="3.5" fill="#6D28D9" />
          <path d="M16 36 C16 30, 28 30, 28 36" fill="#6D28D9" />
          <circle cx="34" cy="24" r="3.2" fill="#15803D" />
          <path d="M29 36 C29 31, 39 31, 39 36" fill="#15803D" />
          <path
            d="M10 41 Q28 49 47 39"
            fill="none"
            stroke="#65A30D"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 210 56"
        className="h-10 w-auto"
        role="img"
        aria-label="MUTU PAUD 360+"
      >
        <path
          d="M8 26 L28 10 L48 26"
          fill="none"
          stroke="#111827"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="22" cy="23" r="3.5" fill="#6D28D9" />
        <path d="M16 36 C16 30, 28 30, 28 36" fill="#6D28D9" />
        <circle cx="34" cy="24" r="3.2" fill="#15803D" />
        <path d="M29 36 C29 31, 39 31, 39 36" fill="#15803D" />
        <path
          d="M10 41 Q28 49 47 39"
          fill="none"
          stroke="#65A30D"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <text
          x="58"
          y="27"
          fill="#111827"
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          fontWeight="800"
          fontSize="16"
          letterSpacing="-0.02em"
        >
          MUTU PAUD
        </text>
        <text
          x="58"
          y="46"
          fill="#65A30D"
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          fontWeight="800"
          fontSize="18"
          letterSpacing="-0.01em"
        >
          360+
        </text>
      </svg>
    </div>
  );
};
