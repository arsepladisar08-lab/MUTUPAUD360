import React from 'react';
import { FlaskConical, RotateCcw, ShieldCheck } from 'lucide-react';
import { ROLE_METADATA } from '../data/srsMasterData';
import type { RoleCode, UserSession } from '../types/mutu';

interface DemoRoleBannerProps {
  session: UserSession;
  isLiveBackend: boolean;
  busy: boolean;
  onSwitchRole: (role: RoleCode) => void;
  onResetSeed: () => void;
}

const ALL_ROLES: RoleCode[] = [
  'ADMIN_DISPENDIK',
  'KOORDINATOR',
  'PENGAWAS',
  'KEPALA_TK',
  'PIMPINAN',
];

export const DemoRoleBanner: React.FC<DemoRoleBannerProps> = ({
  session,
  isLiveBackend,
  busy,
  onSwitchRole,
  onResetSeed,
}) => {
  return (
    <div
      role="region"
      aria-label="Mode Simulasi Peran"
      className="no-print sticky top-0 z-40 border-b border-[#F59E0B] bg-[#FDE68A] px-3 py-2 text-[#111827] shadow-sm"
    >
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#FDE68A]">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            MODE SIMULASI — DATA DUMMY
          </span>
          <span className="hidden text-xs font-medium text-[#374151] sm:inline">
            Dataset terisolasi <code className="font-mono font-semibold">DUMMY-TK-*</code> •{' '}
            {isLiveBackend ? 'Backend GAS Aktif' : 'Adapter Simulasi RBAC Aktif'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="hidden items-center gap-1 text-[11px] font-semibold text-[#374151] md:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 text-[#111827]" aria-hidden="true" />
            Uji Peran:
          </span>
          <div className="flex flex-wrap items-center gap-1">
            {ALL_ROLES.map((role) => {
              const active = session.role === role;
              return (
                <button
                  key={role}
                  type="button"
                  disabled={busy}
                  onClick={() => onSwitchRole(role)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-[#111827] ${
                    active
                      ? 'bg-[#111827] text-white shadow-sm'
                      : 'bg-white/80 text-[#111827] hover:bg-white'
                  }`}
                >
                  {ROLE_METADATA[role].shortLabel}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onResetSeed}
            title="Reset ulang seluruh data simulasi DUMMY-TK-* ke kondisi awal SRS"
            className="ml-1 inline-flex items-center gap-1 rounded-full border border-[#111827]/20 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#111827] hover:bg-white disabled:opacity-50"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset Seed
          </button>
        </div>
      </div>
    </div>
  );
};
