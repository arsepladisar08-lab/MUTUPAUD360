import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#111827] shadow-sm">
        <svg
          width="26"
          height="26"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="16" cy="16" r="11" stroke="#D8D0FF" strokeWidth="2.75" strokeDasharray="46 18" />
          <circle cx="16" cy="16" r="6.5" stroke="#BBF7D0" strokeWidth="2.5" />
          <circle cx="24" cy="9" r="3" fill="#FDE68A" />
          <path d="M16 12.5V19.5M12.5 16H19.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-extrabold tracking-tight text-[#111827]">
              MUTU PAUD
            </span>
            <span className="inline-flex items-center rounded-full bg-[#FDE68A] px-2 py-0.5 font-mono text-[11px] font-bold text-[#111827] ring-1 ring-[#F59E0B]/40">
              360+
            </span>
          </div>
          <p className="text-[11px] font-medium text-[#6B7280]">
            Surabaya Innovathon • DISPENDIK-02
          </p>
        </div>
      )}
    </div>
  );
};
