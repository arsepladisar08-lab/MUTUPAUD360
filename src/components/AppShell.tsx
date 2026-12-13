import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  Bell,
  Building2,
  CheckSquare,
  ClipboardCheck,
  Compass,
  Download,
  FileBarChart2,
  Flame,
  HeartPulse,
  LayoutDashboard,
  ListChecks,
  Lock,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Pill,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { ROLE_METADATA } from '../data/srsMasterData';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { PAGE_LABELS } from '../lib/plainLanguage';
import { ROLE_ALLOWED_MENUS } from '../lib/roleAccess';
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
  { id: 'M00', label: PAGE_LABELS.M00, shortLabel: PAGE_LABELS.M00, group: 'Utama', icon: Compass, tileBg: 'bg-[#EDE9FE]' },
  { id: 'M02', label: PAGE_LABELS.M02, shortLabel: PAGE_LABELS.M02, group: 'Utama', icon: LayoutDashboard, tileBg: 'bg-[#D8D0FF]' },
  { id: 'M03', label: PAGE_LABELS.M03, shortLabel: PAGE_LABELS.M03, group: 'Utama', icon: Building2, tileBg: 'bg-[#F3BCEB]' },
  { id: 'M04', label: PAGE_LABELS.M04, shortLabel: PAGE_LABELS.M04, group: 'Diagnosis & Validasi', icon: ClipboardCheck, tileBg: 'bg-[#D8D0FF]' },
  { id: 'M05', label: PAGE_LABELS.M05, shortLabel: PAGE_LABELS.M05, group: 'Diagnosis & Validasi', icon: HeartPulse, tileBg: 'bg-[#BBF7D0]' },
  { id: 'M06', label: PAGE_LABELS.M06, shortLabel: PAGE_LABELS.M06, group: 'Diagnosis & Validasi', icon: ShieldCheck, tileBg: 'bg-[#FDE68A]' },
  { id: 'M07', label: PAGE_LABELS.M07, shortLabel: PAGE_LABELS.M07, group: 'Bina & Tindak Lanjut', icon: SlidersHorizontal, tileBg: 'bg-[#F3BCEB]' },
  { id: 'M08', label: PAGE_LABELS.M08, shortLabel: PAGE_LABELS.M08, group: 'Bina & Tindak Lanjut', icon: Pill, tileBg: 'bg-[#EDE9FE]' },
  { id: 'M09', label: PAGE_LABELS.M09, shortLabel: PAGE_LABELS.M09, group: 'Bina & Tindak Lanjut', icon: ListChecks, tileBg: 'bg-[#BBF7D0]' },
  { id: 'M10', label: PAGE_LABELS.M10, shortLabel: PAGE_LABELS.M10, group: 'Bina & Tindak Lanjut', icon: CheckSquare, tileBg: 'bg-[#FDE68A]' },
  { id: 'M11', label: PAGE_LABELS.M11, shortLabel: PAGE_LABELS.M11, group: 'Tata Kelola', icon: Award, tileBg: 'bg-[#D8D0FF]' },
  { id: 'M12', label: PAGE_LABELS.M12, shortLabel: PAGE_LABELS.M12, group: 'Tata Kelola', icon: FileBarChart2, tileBg: 'bg-[#FCE7F3]' },
  { id: 'M13', label: PAGE_LABELS.M13, shortLabel: PAGE_LABELS.M13, group: 'Tata Kelola', icon: Settings, tileBg: 'bg-[#F3F4F6]' },
];

interface AppShellProps {
  session: UserSession;
  activeMenu: MenuId;
  dashboardUnlocked: boolean;
  pendingAlertCount?: number;
  priorityPillText?: string;
  alertSummary?: string;
  onSelectMenu: (menu: MenuId) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  session,
  activeMenu,
  dashboardUnlocked,
  pendingAlertCount = 0,
  priorityPillText,
  alertSummary = 'Semua antrean pembinaan terpantau aman.',
  onSelectMenu,
  onLogout,
  children,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  // Desktop sticky sidebar defaults to auto-minimized (76px)
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [sidebarPinned, setSidebarPinned] = useState(false);
  const { canInstall, promptInstall } = usePwaInstall();
  const roleMeta = ROLE_METADATA[session.role];

  // Strict per-role menu filtering (unauthorized pages are completely hidden)
  const allowedMenus = ROLE_ALLOWED_MENUS[session.role];
  const visibleNavItems = NAV_ITEMS.filter((item) => allowedMenus.includes(item.id));
  const canOpenPriority = allowedMenus.includes('M07');
  const canOpenValidation = allowedMenus.includes('M06');

  const handleDesktopSelect = (id: MenuId) => {
    onSelectMenu(id);
    if (!sidebarPinned) {
      setSidebarExpanded(false);
    }
  };

  const renderDesktopSidebarLinks = (isCollapsed: boolean) => (
    <nav
      className={`flex-1 space-y-3.5 overflow-y-auto py-3 ${isCollapsed ? 'px-1.5' : 'px-2.5'}`}
      aria-label="Navigasi Utama"
    >
      {(['Utama', 'Diagnosis & Validasi', 'Bina & Tindak Lanjut', 'Tata Kelola'] as const).map(
        (group) => {
          const groupItems = visibleNavItems.filter((item) => item.group === group);
          if (groupItems.length === 0) return null;
          return (
            <div key={group}>
              {!isCollapsed && (
                <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-wider text-[#111827]/60">
                  {group}
                </p>
              )}
              <div className="space-y-1">
                {groupItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeMenu === item.id;
                  const isLockedDashboard = item.id === 'M02' && !dashboardUnlocked;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={
                        isLockedDashboard
                          ? 'Selesaikan aktivitas utama terlebih dahulu untuk membuka Ringkasan Mutu'
                          : isCollapsed
                          ? item.label
                          : undefined
                      }
                      aria-label={item.label}
                      onClick={() => handleDesktopSelect(item.id)}
                      className={`relative flex w-full items-center rounded-full text-left text-xs transition-colors ${
                        isCollapsed ? 'justify-center p-2.5' : 'gap-2.5 px-3.5 py-2.5'
                      } ${
                        isLockedDashboard
                          ? 'cursor-not-allowed font-semibold text-[#111827]/40 hover:bg-white/30'
                          : isActive
                          ? 'font-extrabold text-[#111827]'
                          : 'font-semibold text-[#111827]/75 hover:bg-white/60 hover:text-[#111827]'
                      }`}
                    >
                      {isActive && !isLockedDashboard && (
                        <motion.span
                          layoutId="desktop-nav-pill"
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 rounded-full bg-white shadow-soft"
                        />
                      )}
                      {isLockedDashboard ? (
                        <Lock className="relative z-10 h-4 w-4 shrink-0" />
                      ) : (
                        <Icon className="relative z-10 h-4 w-4 shrink-0" />
                      )}
                      {!isCollapsed && (
                        <>
                          <span className="relative z-10 truncate">{item.label}</span>
                          <span
                            className={`relative z-10 ml-auto font-mono text-[10px] ${
                              isActive ? 'font-bold text-[#111827]' : 'text-[#111827]/50'
                            }`}
                          >
                            {isLockedDashboard ? 'KUNCI' : item.id === 'M00' ? 'HUB' : item.id}
                          </span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        }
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
    <div className="flex min-h-screen items-start bg-[#F7F8FC]">
      {/* Desktop-Only Sticky Auto-Minimize Stitch Pastel Sidebar (hidden on mobile for task focus) */}
      <aside
        onMouseEnter={() => {
          if (!sidebarPinned) setSidebarExpanded(true);
        }}
        onMouseLeave={() => {
          if (!sidebarPinned) setSidebarExpanded(false);
        }}
        className={`no-print stitch-sidebar-gradient sticky top-0 z-40 hidden h-screen shrink-0 flex-col border-r border-[#E5E7EB] p-3 transition-[width] duration-300 ease-out lg:flex ${
          sidebarExpanded ? 'w-64' : 'w-[76px]'
        }`}
      >
        <div
          className={`flex items-center rounded-2xl bg-white shadow-soft ${
            sidebarExpanded ? 'justify-between p-2.5' : 'flex-col gap-2 p-2'
          }`}
        >
          <button
            type="button"
            onClick={() => handleDesktopSelect('M00')}
            title="Beranda"
            className="focus:outline-none"
          >
            <BrandLogo compact={!sidebarExpanded} />
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !sidebarPinned;
              setSidebarPinned(next);
              setSidebarExpanded(next);
            }}
            title={sidebarPinned ? 'Kecilkan sidebar otomatis' : 'Sematkan sidebar terbuka'}
            aria-label={sidebarPinned ? 'Kecilkan sidebar' : 'Perluas sidebar'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F7F8FC] text-[#111827] transition-colors hover:bg-[#EDE9FE]"
          >
            {sidebarExpanded ? (
              <PanelLeftClose className="h-4 w-4" />
            ) : (
              <PanelLeftOpen className="h-4 w-4" />
            )}
          </button>
        </div>

        {renderDesktopSidebarLinks(!sidebarExpanded)}

        <div className="mt-2 space-y-2 border-t border-[#111827]/10 pt-3">
          {canInstall && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => void promptInstall()}
              title="Pasang Aplikasi (PWA)"
              className={`flex w-full items-center justify-center gap-1.5 rounded-full bg-[#BBF7D0] text-xs font-extrabold text-[#111827] shadow-soft transition-colors hover:bg-[#A7F3D0] ${
                sidebarExpanded ? 'px-3 py-2' : 'mx-auto h-10 w-10 p-0'
              }`}
            >
              <Download className="h-4 w-4 shrink-0" />
              {sidebarExpanded && <span>Pasang Aplikasi</span>}
            </motion.button>
          )}

          {sidebarExpanded ? (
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
          ) : (
            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={onLogout}
              title={`Keluar (${session.full_name})`}
              aria-label="Ganti Akun atau Keluar"
              className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#111827] text-white shadow-soft hover:bg-[#1F2937]"
            >
              <LogOut className="h-4 w-4" />
            </motion.button>
          )}
        </div>
      </aside>

      {/* Right Main Workspace */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        {/* Clean Minimal Focused Top Header (no mobile hamburger, no mobile bottom navbar) */}
        <header className="no-print sticky top-0 z-30 border-b border-white/70 bg-[#EDE9FE]/75 px-4 py-3 backdrop-blur-md lg:px-8">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {activeMenu !== 'M00' ? (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => onSelectMenu('M00')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-extrabold text-[#111827] shadow-soft transition-colors hover:bg-[#111827] hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Beranda</span>
                </motion.button>
              ) : (
                <div className="flex items-center gap-2.5">
                  <div className="lg:hidden">
                    <BrandLogo compact />
                  </div>
                  <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#111827] font-mono text-xs font-extrabold text-[#FDE68A] shadow-soft lg:flex">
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
              )}
            </div>

            <div className="relative flex items-center gap-2">
              {canInstall && (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => void promptInstall()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#BBF7D0] px-3 py-1.5 text-xs font-extrabold text-[#111827] shadow-soft"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Pasang</span>
                </motion.button>
              )}

              {/* Priority Pill — only shown to roles allowed to open M07 */}
              {canOpenPriority && (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onSelectMenu('M07')}
                  className="inline-flex items-center gap-1 rounded-full bg-[#FDE68A] px-3 py-1.5 text-xs font-extrabold text-[#111827] shadow-soft tabular-nums"
                >
                  <Flame className="h-3.5 w-3.5 fill-[#111827] text-[#111827]" />
                  <span>{priorityPillText || 'Prioritas'}</span>
                </motion.button>
              )}

              {/* Notification Bell — shown to roles with validation/priority tasks */}
              {(canOpenPriority || canOpenValidation) && (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => setNotifOpen((v) => !v)}
                  aria-label="Notifikasi Mutu"
                  className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#111827] shadow-soft"
                >
                  <Bell className="h-4 w-4" />
                  {pendingAlertCount > 0 && (
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#EF4444] ring-2 ring-white" />
                  )}
                </motion.button>
              )}

              {/* Mobile Quick Logout Button (since mobile has no sidebar/drawer) */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={onLogout}
                title="Ganti Akun / Keluar"
                aria-label="Ganti Akun atau Keluar"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#111827] text-white shadow-soft lg:hidden"
              >
                <LogOut className="h-4 w-4" />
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
                      {canOpenValidation && (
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
                      )}
                      {canOpenPriority && (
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
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-10 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
};
