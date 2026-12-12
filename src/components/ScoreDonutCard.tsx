import React from 'react';

interface ScoreDonutCardProps {
  title: string;
  subtitle: string;
  valueDisplay: string;
  percent: number | null;
  accentBg: string;
  ringColor: string;
  footerText: string;
}

export const ScoreDonutCard: React.FC<ScoreDonutCardProps> = ({
  title,
  subtitle,
  valueDisplay,
  percent,
  accentBg,
  ringColor,
  footerText,
}) => {
  const clamped = percent === null ? 0 : Math.max(0, Math.min(100, percent));
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className={`rounded-3xl border border-[#E5E7EB]/80 p-5 shadow-soft transition-transform hover:-translate-y-0.5 ${accentBg}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#374151]">{title}</p>
          <p className="mt-0.5 text-xs text-[#6B7280]">{subtitle}</p>
          <p className="mt-3 font-mono text-3xl font-extrabold tracking-tight text-[#111827] tabular-nums">
            {valueDisplay}
          </p>
        </div>

        <div className="relative h-20 w-20 shrink-0">
          <svg className="h-20 w-20 -rotate-90" viewBox="0 0 84 84" aria-hidden="true">
            <circle
              cx="42"
              cy="42"
              r={radius}
              fill="none"
              stroke="rgba(17,24,39,0.1)"
              strokeWidth="8"
            />
            <circle
              cx="42"
              cy="42"
              r={radius}
              fill="none"
              stroke={ringColor}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-mono text-xs font-bold text-[#111827] tabular-nums">
            {percent === null ? 'BV' : `${Math.round(clamped)}%`}
          </span>
        </div>
      </div>

      <div className="mt-3 border-t border-[#111827]/10 pt-2.5 text-xs font-medium text-[#374151]">
        {footerText}
      </div>
    </div>
  );
};
