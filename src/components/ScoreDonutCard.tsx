import React from 'react';
import { motion } from 'framer-motion';
import { EASE_PREMIUM, SPRING_SNAPPY } from './MotionPrimitives';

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
    <motion.div
      whileHover={{ y: -4, scale: 1.015 }}
      transition={SPRING_SNAPPY}
      className={`group relative overflow-hidden rounded-[26px] p-5 shadow-soft ${accentBg}`}
    >
      <div className="pointer-events-none absolute -bottom-8 -right-8 h-28 w-28 rounded-full bg-white/25 transition-transform duration-300 group-hover:scale-125" />
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#111827]/75">
            {title}
          </p>
          <p className="mt-0.5 text-xs font-medium text-[#111827]/65">{subtitle}</p>
          <p className="mt-3 font-mono text-[28px] font-extrabold leading-none tracking-tight text-[#111827] tabular-nums">
            {valueDisplay}
          </p>
        </div>

        <div className="relative h-20 w-20 shrink-0 rounded-full bg-white/65 p-0.5 shadow-sm">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 84 84" aria-hidden="true">
            <circle
              cx="42"
              cy="42"
              r={radius}
              fill="none"
              stroke="rgba(17,24,39,0.09)"
              strokeWidth="8"
            />
            <motion.circle
              cx="42"
              cy="42"
              r={radius}
              fill="none"
              stroke={ringColor}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 0.9, ease: EASE_PREMIUM }}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-mono text-xs font-extrabold text-[#111827] tabular-nums">
            {percent === null ? 'BV' : `${Math.round(clamped)}%`}
          </span>
        </div>
      </div>

      <div className="relative z-10 mt-3.5 border-t border-[#111827]/10 pt-2.5 text-xs font-semibold text-[#111827]/80">
        {footerText}
      </div>
    </motion.div>
  );
};
