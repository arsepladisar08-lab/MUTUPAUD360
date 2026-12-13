import React from 'react';
import { formatAuditStatus, formatPriorityLabel, formatVerificationStatus } from '../lib/plainLanguage';
import type { AuditStatus, PriorityLevel, VerificationStatus } from '../types/mutu';

const PRIORITY_STYLES: Record<PriorityLevel, string> = {
  P0: 'bg-[#DC2626] text-white ring-1 ring-[#991B1B]',
  P1: 'bg-[#F3BCEB] text-[#111827] ring-1 ring-[#111827]/15',
  P2: 'bg-[#FDE68A] text-[#111827] ring-1 ring-[#F59E0B]/50',
  P3: 'bg-[#D8D0FF] text-[#111827] ring-1 ring-[#111827]/10',
  P4: 'bg-[#BBF7D0] text-[#111827] ring-1 ring-[#15803D]/30',
  BV: 'bg-[#E5E7EB] text-[#374151] ring-1 ring-[#9CA3AF]/40',
};

export const PriorityBadge: React.FC<{ level: PriorityLevel; compact?: boolean }> = ({
  level,
  compact = false,
}) => {
  const info = formatPriorityLabel(level);
  return (
    <span
      title={info.slaHint}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${PRIORITY_STYLES[level]}`}
    >
      {compact ? (
        <>
          <span>{info.title}</span>
          <span className="font-mono text-[11px] opacity-80">({info.code})</span>
        </>
      ) : (
        <>
          <span>{info.title}</span>
          <span className="font-mono text-[11px] opacity-80">• {info.code}</span>
        </>
      )}
    </span>
  );
};

const AUDIT_STATUS_STYLES: Record<AuditStatus, string> = {
  DRAFT: 'bg-[#F3F4F6] text-[#374151]',
  MENUNGGU_VALIDASI: 'bg-[#FEF3C7] text-[#92400E]',
  VALID: 'bg-[#DCFCE7] text-[#15803D]',
  REVISI: 'bg-[#FCE7F3] text-[#9D174D]',
  ESKALASI_P0: 'bg-[#FEF2F2] text-[#991B1B] ring-1 ring-[#FCA5A5]',
};

export const AuditStatusBadge: React.FC<{ status: AuditStatus }> = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${AUDIT_STATUS_STYLES[status]}`}
  >
    {formatAuditStatus(status)}
  </span>
);

const VERIFICATION_STYLES: Record<VerificationStatus, string> = {
  V0: 'bg-[#F3F4F6] text-[#374151]',
  V1: 'bg-[#EDE9FE] text-[#4C1D95]',
  V2: 'bg-[#FEF3C7] text-[#92400E]',
  V3: 'bg-[#FCE7F3] text-[#831843]',
  V4: 'bg-[#DCFCE7] text-[#15803D] ring-1 ring-[#15803D]/30',
  V5: 'bg-[#FEF2F2] text-[#991B1B] ring-1 ring-[#FCA5A5]',
};

export const VerificationBadge: React.FC<{ status: VerificationStatus }> = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${VERIFICATION_STYLES[status]}`}
  >
    {formatVerificationStatus(status)}
  </span>
);
