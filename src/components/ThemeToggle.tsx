import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { SPRING_SNAPPY } from './MotionPrimitives';

interface ThemeToggleProps {
  compact?: boolean;
}

/**
 * Tombol sakelar Mode Terang / Gelap Pastel dengan efek ekspansi radial dari titik klik.
 */
export const ThemeToggle: React.FC<ThemeToggleProps> = ({ compact = false }) => {
  const { isDark, toggleTheme } = useTheme();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width / 2;
    const y = e.clientY || rect.top + rect.height / 2;
    toggleTheme({ x, y });
  };

  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.9 }}
      transition={SPRING_SNAPPY}
      onClick={handleClick}
      aria-label={isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap Pastel'}
      title={isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap Pastel'}
      className={`theme-toggle-btn inline-flex items-center justify-center gap-1.5 rounded-full border transition-colors duration-300 ${
        compact ? 'h-9 w-9 p-0' : 'px-3.5 py-2 text-xs font-extrabold'
      } ${
        isDark
          ? 'border-[#383152] bg-[#241F38] text-[#FDE68A] shadow-soft hover:bg-[#312A4B]'
          : 'border-[#E5E7EB] bg-white text-[#111827] shadow-soft hover:bg-[#EDE9FE]'
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="sun-icon"
            initial={{ rotate: -80, scale: 0.45, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 80, scale: 0.45, opacity: 0 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-center"
          >
            <Sun className="h-4 w-4 text-[#FDE68A]" />
          </motion.span>
        ) : (
          <motion.span
            key="moon-icon"
            initial={{ rotate: 80, scale: 0.45, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: -80, scale: 0.45, opacity: 0 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-center"
          >
            <Moon className="h-4 w-4 text-[#4C1D95]" />
          </motion.span>
        )}
      </AnimatePresence>
      {!compact && <span>{isDark ? 'Mode Terang' : 'Mode Gelap'}</span>}
    </motion.button>
  );
};
