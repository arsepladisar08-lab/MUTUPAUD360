import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

export const SPRING_GENTLE = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 26,
};

export const EASE_PREMIUM = [0.22, 1, 0.36, 1] as const;

export const PageTransition: React.FC<{
  pageKey: string;
  children: React.ReactNode;
}> = ({ pageKey, children }) => (
  <motion.div
    key={pageKey}
    initial={{ opacity: 0, y: 14, scale: 0.992 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: -10, scale: 0.992 }}
    transition={{ duration: 0.28, ease: EASE_PREMIUM }}
  >
    {children}
  </motion.div>
);

export const StaggerContainer: React.FC<{
  className?: string;
  children: React.ReactNode;
}> = ({ className = '', children }) => (
  <motion.div
    initial="hidden"
    animate="show"
    variants={{
      hidden: {},
      show: {
        transition: {
          staggerChildren: 0.055,
          delayChildren: 0.03,
        },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerItem: React.FC<{
  className?: string;
  children: React.ReactNode;
}> = ({ className = '', children }) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 14, scale: 0.985 },
      show: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.32, ease: EASE_PREMIUM },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const PageHeroHeading: React.FC<{
  prefix: string;
  highlight: string;
  suffix?: string;
  highlightClass?: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}> = ({
  prefix,
  highlight,
  suffix = '',
  highlightClass = 'bg-[#D8D0FF]',
  subtitle,
  rightSlot,
}) => (
  <motion.section
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.32, ease: EASE_PREMIUM }}
    className="flex flex-wrap items-end justify-between gap-3"
  >
    <div>
      <h1 className="text-[26px] leading-[1.15] font-extrabold tracking-tight text-[#111827] sm:text-[32px]">
        {prefix}{' '}
        <motion.span
          initial={{ scale: 0.9, rotate: -2 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={SPRING_SNAPPY}
          className={`inline-block rounded-2xl px-3 py-0.5 ${highlightClass}`}
        >
          {highlight}
        </motion.span>
        {suffix ? ` ${suffix}` : ''}
      </h1>
      {subtitle && (
        <p className="mt-1.5 text-xs font-medium text-[#6B7280] sm:text-sm">{subtitle}</p>
      )}
    </div>
    {rightSlot && <div className="shrink-0">{rightSlot}</div>}
  </motion.section>
);

export const StitchBentoStat: React.FC<{
  label: string;
  value: string | number;
  sublabel?: string;
  bgClass: string;
  icon: React.ReactNode;
  pills?: string[];
  onClick?: () => void;
}> = ({ label, value, sublabel, bgClass, icon, pills, onClick }) => {
  const Component = onClick ? motion.button : motion.div;
  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      whileHover={{ y: -4, scale: 1.015 }}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      transition={SPRING_SNAPPY}
      className={`group relative flex min-h-[152px] w-full flex-col justify-between overflow-hidden rounded-[26px] p-5 text-left shadow-soft ${bgClass} ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="pointer-events-none absolute -bottom-7 -right-7 h-24 w-24 rounded-full bg-white/25 transition-transform duration-300 group-hover:scale-125" />
      <div className="relative z-10 flex items-center justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#111827] shadow-sm transition-transform duration-300 group-hover:rotate-6">
          {icon}
        </span>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#111827] text-white transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
      <div className="relative z-10 mt-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[28px] font-extrabold leading-none tracking-tight text-[#111827] tabular-nums">
              {value}
            </p>
            <p className="mt-1.5 text-xs font-extrabold text-[#111827]">{label}</p>
            {sublabel && <p className="mt-0.5 text-[11px] font-medium text-[#111827]/70">{sublabel}</p>}
          </div>
          {pills && pills.length > 0 && (
            <div className="flex -space-x-2">
              {pills.map((p, idx) => (
                <span
                  key={p}
                  className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white font-mono text-[10px] font-extrabold shadow-sm ${
                    idx === pills.length - 1
                      ? 'bg-[#111827] text-white'
                      : 'bg-white text-[#111827]'
                  }`}
                >
                  {p}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Component>
  );
};

export const StickerBadge: React.FC<{
  children: React.ReactNode;
  bgClass?: string;
  rotateClass?: string;
  className?: string;
}> = ({ children, bgClass = 'bg-white', rotateClass = '-rotate-2', className = '' }) => (
  <motion.span
    whileHover={{ scale: 1.07, rotate: 0, y: -2 }}
    transition={SPRING_SNAPPY}
    className={`stitch-sticker inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold tracking-tight text-[#111827] ${bgClass} ${rotateClass} ${className}`}
  >
    {children}
  </motion.span>
);

export const StitchHeroIllustration: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div
    className={`group relative overflow-hidden border-[4px] border-white bg-[#EDE9FE] shadow-lg transition-transform duration-300 hover:rotate-0 ${
      compact
        ? 'h-[144px] w-[132px] rounded-[24px] rotate-2'
        : 'h-[284px] w-[264px] rounded-[28px] -rotate-2'
    }`}
  >
    <img
      src="/login-hero.jpg"
      alt="Ilustrasi suasana pembelajaran dan pemantauan mutu PAUD"
      loading="eager"
      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
    />
  </div>
);
