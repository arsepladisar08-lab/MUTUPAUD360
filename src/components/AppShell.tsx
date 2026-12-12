import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Bell,
  Building2,
  CheckSquare,
  ClipboardCheck,
  Download,
  FileBarChart2,
  Flame,
  HeartPulse,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Pill,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ROLE_METADATA } from '../data/srsMasterData';
import { usePwaInstall } from '../hooks/usePwaInstall';
import type { MenuId, UserSession } from '../types/mutu';
import { BrandLogo } from './BrandLogo';
import { EASE_PREMIUM, SPRING_SNAPPY } from './MotionPrimitives';

export interface NavItemDef {
  id: MenuId;
  label: string;
  shortLabel: string;
  group: 'Utama' | 'Diagnosis & Validasi' | 'Bina & Tindak Lanjut' | 'Tata Kelola';
  icon: React.ComponentType<{ className?: string }>;
  tileBg: string;
}

export const NAV_ITEMS: NavItemDef[] = [
  { id: 'M02', label: 'Beranda Peta Mutu', shortLabel: 'Beranda', group: 'Utama', icon: LayoutDashboard, tileBg: 'bg-[#D8D0FF]' },
  { id: 'M03', label: 'Data Satuan TK', shortLabel: 'Data TK', group: 'Utama', icon: Building2, tileBg: 'bg-[#F3BCEB]' },
  { id: 'M04', label: 'Cek Mutu (Q01–Q16)', shortLabel: 'Cek Mutu', group: 'Diagnosis & Validasi', icon: ClipboardCheck, tileBg: 'bg-[#D8D0FF]' },
  { id: 'M05', label: 'Cek Layanan (H01–H08)', shortLabel: 'Layanan', group: 'Diagnosis & Validasi', icon: HeartPulse, tileBg: 'bg-[#BBF7D0]' },
  { id: 'M06', label: 'Validasi Data', shortLabel: 'Validasi', group: 'Diagnosis & Validasi', icon: ShieldCheck, tileBg: 'bg-[#FDE68A]' },
  { id: 'M07', label: 'Prioritas Bina', shortLabel: 'Prioritas', group: 'Bina & Tindak Lanjut', icon: SlidersHorizontal, tileBg: 'bg-[#F3BCEB]' },
  { id: 'M08', label: 'Resep Mutu', shortLabel: 'Resep', group: 'Bina & Tindak Lanjut', icon: Pill, tileBg: 'bg-[#EDE9FE]' },
  { id: 'M09', label: 'Rencana Pembinaan', shortLabel: 'Aksi 30H', group: 'Bina & Tindak Lanjut', icon: ListChecks, tileBg: 'bg-[#BBF7D0]' },
  { id: 'M10', label: 'Cek Hasil (V0–V5)', shortLabel: 'Hasil', group: 'Bina & Tindak Lanjut', icon: CheckSquare, tileBg: 'bg-[#FDE68A]' },
  { id: 'M11', label: 'Paspor Mutu', shortLabel: 'Paspor', group: 'Tata Kelola', icon: Award, tileBg: 'bg-[#D8D0FF]' },
  { id: 'M12', label: 'Laporan Agregat', shortLabel: 'Laporan', group: 'Tata Kelola', icon: FileBarChart2, tileBg: 'bg-[#FCE7F3]' },
  { id: 'M13', label: 'Pengaturan', shortLabel: 'Atur', group: 'Tata Kelola', icon: Settings, tileBg: 'bg-[#F3F4F6]' },
];

const MOBILE_BOTTOM_TABS: MenuId[] = ['M02', 'M04', 'M07', 'M09', 'M11'];

interface AppShellProps {
  session: UserSession;
  activeMenu: MenuId;
  pendingAlertCount?: number;
  alertSummary?: string;
  onSelectMenu: (menu: MenuId) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  session,
  activeMenu,
  pendingAlertCount = 2,
  alertSummary = 'TK Harapan Bunda (P2 • 75 hari) & 1 eskalasi P0 memerlukan perhatian.',
  onSelectMenu,
  onLogout,
  children,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const { canInstall, promptInstall } = usePwaInstall();
  const roleMeta = ROLE_METADATA[session.role];

  const renderSidebarLinks = (closeOnSelect: boolean) => (
    <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-3" aria-label="Navigasi Utama">
      {(['Utama', 'Diagnosis & Validasi', 'Bina & Tindak Lanjut', 'Tata Kelola'] as const).map(
        (group) => (
          <div key={group}>
            <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-wider text-[#111827]/60">
              {group}
            </p>
            <div className="space-y-1">
              {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                const Icon = item.icon;
                const isActive = activeMenu === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectMenu(item.id);
                      if (closeOnSelect) setDrawerOpen(false);
                    }}
                    className={`relative flex w-full items-center gap-2.5 rounded-full px-3.5 py-2.5 text-left text-xs transition-colors ${
                      isActive
                        ? 'font-extrabold text-[#111827]'
                        : 'font-semibold text-[#111827]/75 hover:bg-white/55 hover:text-[#111827]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={closeOnSelect ? 'mobile-nav-pill' : 'desktop-nav-pill'}
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-full bg-white shadow-soft"
                      />
                    )}
                    <Icon className="relative z-10 h-4 w-4 shrink-0" />
                    <span className="relative z-10 truncate">{item.label}</span>
                    <span
                      className={`relative z-10 ml-auto font-mono text-[10px] ${
                        isActive ? 'font-bold text-[#111827]' : 'text-[#111827]/50'
                      }`}
                    >
                      {item.id}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )
      )}
    </nav>
  );

  const initials = session.full_name
    .replace(/^(Drs\.|Dra\.|Hj\.|Ir\.)\s*/i, '')
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-[#F7F8FC]">
      {/* Stitch Pastel Lavender-to-Pink Sidebar (w-64) */}
      <aside className="no-print stitch-sidebar-gradient hidden w-64 shrink-0 flex-col border-r border-[#E5E7EB] p-3.5 lg:flex">
        <div className="rounded-2xl bg-white p-3 shadow-soft">
          <BrandLogo />
        </div>
        {renderSidebarLinks(false)}
        <div className="mt-2 space-y-2 border-t border-[#111827]/10 pt-3">
          {canInstall && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => void promptInstall()}
              className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#BBF7D0] px-3 py-2 text-xs font-extrabold text-[#111827] shadow-soft transition-colors hover:bg-[#A7F3D0]"
            >
              <Download className="h-3.5 w-3.5" />
              Pasang Aplikasi (PWA)
            </motion.button>
          )}
          <div className="rounded-2xl bg-white/85 p-3 shadow-soft backdrop-blur-sm">
            <p className="truncate text-xs font-extrabold text-[#111827]">{session.full_name}</p>
            <p className="mt-0.5 text-[11px] font-semibold text-[#6B7280]">{roleMeta.label}</p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={onLogout}
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-full bg-[#111827] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#1F2937]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Ganti Akun / Keluar
            </motion.button>
          </div>
        </div>
      </aside>

      {/* Mobile Slide-Over Menu Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="no-print fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#111827]/40 backdrop-blur-sm"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              initial={{ x: -290 }}
              animate={{ x: 0 }}
              exit={{ x: -290 }}
              transition={{ duration: 0.28, ease: EASE_PREMIUM }}
              className="stitch-sidebar-gradient relative z-10 flex w-72 max-w-[85vw] flex-col p-3.5 shadow-floating"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-2xl bg-white p-2 shadow-soft">
                  <BrandLogo />
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Tutup menu"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#111827] shadow-soft"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {renderSidebarLinks(true)}
              <div className="space-y-2 border-t border-[#111827]/10 pt-3">
                {canInstall && (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      void promptInstall();
                    }}
                    className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#BBF7D0] px-4 py-2 text-xs font-extrabold text-[#111827]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Pasang Aplikasi (PWA)
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onLogout();
                  }}
                  className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#111827] px-4 py-2 text-xs font-bold text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Ganti Akun / Keluar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Right Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Stitch Frosted Pastel Top Navbar (flush at top-0, zero simulation banner) */}
        <header className="no-print sticky top-0 z-30 border-b border-white/70 bg-[#EDE9FE]/75 px-4 py-3 backdrop-blur-md lg:px-8">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => setDrawerOpen(true)}
                aria-label="Buka menu lengkap"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#111827] shadow-soft lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </motion.button>

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#111827] font-mono text-xs font-extrabold text-[#FDE68A] shadow-soft">
                {initials}
              </div>
              <div>
                <p className="text-sm font-extrabold leading-tight text-[#111827]">
                  Halo, {session.full_name.split(',')[0]}
                </p>
                <p className="text-xs font-medium text-[#111827]/70">
                  {roleMeta.label} • {session.assigned_districts.slice(0, 2).join(', ') || 'Surabaya'}
                </p>
              </div>
            </div>

            <div className="relative flex items-center gap-2.5">
              {canInstall && (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => void promptInstall()}
                  className="hidden items-center gap-1.5 rounded-full bg-[#BBF7D0] px-3.5 py-1.5 text-xs font-extrabold text-[#111827] shadow-soft sm:inline-flex"
                >
                  <Download className="h-3.5 w-3.5" />
                  Pasang
                </motion.button>
              )}

              {/* Stitch Butter Yellow Priority Pill */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onSelectMenu('M07')}
                className="inline-flex items-center gap-1 rounded-full bg-[#FDE68A] px-3 py-1.5 text-xs font-extrabold text-[#111827] shadow-soft tabular-nums"
              >
                <Flame className="h-3.5 w-3.5 fill-[#111827] text-[#111827]" />
                <span>P2</span>
              </motion.button>

              {/* Interactive Notification Bell */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.93 }}
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifikasi Mutu"
                className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#111827] shadow-soft"
              >
                <Bell className="h-4 w-4" />
                {pendingAlertCount > 0 && (
                  <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#EF4444] ring-2 ring-white" />
                )}
              </motion.button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: EASE_PREMIUM }}
                    className="absolute right-0 top-12 z-40 w-72 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-floating"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-extrabold text-[#111827]">
                          {pendingAlertCount} Perhatian Prioritas
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                          {alertSummary}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs font-bold text-[#6B7280] hover:text-[#111827]"
                      >
                        Tutup
                      </button>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          onSelectMenu('M06');
                        }}
                        className="flex-1 rounded-full bg-[#EDE9FE] py-1.5 text-[11px] font-bold text-[#111827]"
                      >
                        Validasi (M06)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          onSelectMenu('M07');
                        }}
                        className="flex-1 rounded-full bg-[#111827] py-1.5 text-[11px] font-bold text-white"
                      >
                        Antrean (M07)
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-28 lg:px-8 lg:pb-10">
          {children}
        </main>

        {/* Mobile Floating Obsidian Pill Dock */}
        <nav
          aria-label="Navigasi Cepat Mobile"
          className="no-print fixed bottom-4 left-1/2 z-30 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-full bg-[#111827]/95 p-1.5 shadow-floating backdrop-blur-md lg:hidden"
        >
          <div className="grid grid-cols-5 gap-1">
            {MOBILE_BOTTOM_TABS.map((id) => {
              const item = NAV_ITEMS.find((n) => n.id === id)!;
              const Icon = item.icon;
              const active = activeMenu === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectMenu(id)}
                  className={`relative flex flex-col items-center justify-center rounded-full py-2 text-[10px] font-bold transition-colors ${
                    active ? 'text-[#111827]' : 'text-white/75 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mobile-dock-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-[#D8D0FF]"
                    />
                  )}
                  <Icon className="relative z-10 mb-0.5 h-4 w-4" />
                  <span className="relative z-10 truncate">{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};
