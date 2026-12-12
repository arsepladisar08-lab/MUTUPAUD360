import React from 'react';
import {
  Award,
  Building2,
  CheckSquare,
  ClipboardCheck,
  FileBarChart2,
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
import type { MenuId, UserSession } from '../types/mutu';
import { BrandLogo } from './BrandLogo';

export interface NavItemDef {
  id: MenuId;
  label: string;
  shortLabel: string;
  group: 'Utama' | 'Diagnosis & Validasi' | 'Bina & Tindak Lanjut' | 'Tata Kelola';
  icon: React.ComponentType<{ className?: string }>;
  tileBg: string;
}

export const NAV_ITEMS: NavItemDef[] = [
  { id: 'M02', label: 'Peta Mutu', shortLabel: 'Peta', group: 'Utama', icon: LayoutDashboard, tileBg: 'bg-[#EDE9FE]' },
  { id: 'M03', label: 'Data TK', shortLabel: 'Data TK', group: 'Utama', icon: Building2, tileBg: 'bg-[#FCE7F3]' },
  { id: 'M04', label: 'Cek Mutu (Q01–Q16)', shortLabel: 'Cek Mutu', group: 'Diagnosis & Validasi', icon: ClipboardCheck, tileBg: 'bg-[#D8D0FF]' },
  { id: 'M05', label: 'Cek Layanan (H01–H08)', shortLabel: 'Layanan', group: 'Diagnosis & Validasi', icon: HeartPulse, tileBg: 'bg-[#BBF7D0]' },
  { id: 'M06', label: 'Validasi Data', shortLabel: 'Validasi', group: 'Diagnosis & Validasi', icon: ShieldCheck, tileBg: 'bg-[#FDE68A]' },
  { id: 'M07', label: 'Prioritas Bina', shortLabel: 'Prioritas', group: 'Bina & Tindak Lanjut', icon: SlidersHorizontal, tileBg: 'bg-[#F3BCEB]' },
  { id: 'M08', label: 'Resep Mutu', shortLabel: 'Resep', group: 'Bina & Tindak Lanjut', icon: Pill, tileBg: 'bg-[#EDE9FE]' },
  { id: 'M09', label: 'Aksi 30 Hari', shortLabel: 'Aksi 30H', group: 'Bina & Tindak Lanjut', icon: ListChecks, tileBg: 'bg-[#DCFCE7]' },
  { id: 'M10', label: 'Cek Hasil (V0–V5)', shortLabel: 'Hasil', group: 'Bina & Tindak Lanjut', icon: CheckSquare, tileBg: 'bg-[#FEF3C7]' },
  { id: 'M11', label: 'Paspor Mutu', shortLabel: 'Paspor', group: 'Tata Kelola', icon: Award, tileBg: 'bg-[#D8D0FF]' },
  { id: 'M12', label: 'Laporan', shortLabel: 'Laporan', group: 'Tata Kelola', icon: FileBarChart2, tileBg: 'bg-[#FCE7F3]' },
  { id: 'M13', label: 'Pengaturan', shortLabel: 'Atur', group: 'Tata Kelola', icon: Settings, tileBg: 'bg-[#F3F4F6]' },
];

const MOBILE_BOTTOM_TABS: MenuId[] = ['M02', 'M04', 'M07', 'M09', 'M11'];

interface AppShellProps {
  session: UserSession;
  activeMenu: MenuId;
  onSelectMenu: (menu: MenuId) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  session,
  activeMenu,
  onSelectMenu,
  onLogout,
  children,
}) => {
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const currentItem = NAV_ITEMS.find((n) => n.id === activeMenu) ?? NAV_ITEMS[0];
  const roleMeta = ROLE_METADATA[session.role];

  const renderSidebarLinks = (closeOnSelect: boolean) => (
    <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4" aria-label="Navigasi Utama">
      {(['Utama', 'Diagnosis & Validasi', 'Bina & Tindak Lanjut', 'Tata Kelola'] as const).map(
        (group) => (
          <div key={group}>
            <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-wider text-[#374151]/80">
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
                    className={`flex w-full items-center gap-2.5 rounded-full px-3.5 py-2.5 text-left text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-[#111827] text-white shadow-sm'
                        : 'text-[#111827] hover:bg-white/70'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                    <span
                      className={`ml-auto font-mono text-[10px] ${
                        isActive ? 'text-[#D8D0FF]' : 'text-[#6B7280]'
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

  return (
    <div className="flex min-h-[calc(100vh-44px)] bg-[#F7F8FC]">
      {/* Desktop Stitch Sidebar (240px) */}
      <aside className="no-print stitch-sidebar-gradient hidden w-[256px] shrink-0 flex-col border-r border-[#E5E7EB] lg:flex">
        <div className="p-3.5">
          <div className="rounded-3xl bg-white/95 p-3 shadow-soft">
            <BrandLogo />
          </div>
        </div>
        {renderSidebarLinks(false)}
        <div className="border-t border-[#111827]/10 p-3.5">
          <div className="rounded-2xl bg-white/85 p-3">
            <p className="truncate text-xs font-bold text-[#111827]">{session.full_name}</p>
            <p className="mt-0.5 text-[11px] font-semibold text-[#6B7280]">{roleMeta.label}</p>
            <button
              type="button"
              onClick={onLogout}
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#FEF2F2] hover:text-[#991B1B]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar / Layar Masuk (M01)
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Slide-Over Menu Drawer */}
      {drawerOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#111827]/40 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="stitch-sidebar-gradient relative z-10 flex w-72 max-w-[85vw] flex-col shadow-floating">
            <div className="flex items-center justify-between p-3.5">
              <div className="rounded-2xl bg-white/95 p-2.5 shadow-sm">
                <BrandLogo />
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu"
                className="rounded-full bg-white/90 p-2 text-[#111827]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderSidebarLinks(true)}
            <div className="border-t border-[#111827]/10 p-3.5">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onLogout();
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#111827] px-4 py-2 text-xs font-semibold text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar (M01)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Stitch Translucent Topbar */}
        <header className="no-print sticky top-[44px] z-30 border-b border-[#E5E7EB]/80 bg-[#EDE9FE]/75 px-4 py-3 backdrop-blur-md lg:px-6">
          <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Buka menu lengkap M02 sampai M13"
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#111827] shadow-sm ring-1 ring-[#E5E7EB] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#111827] px-2 py-0.5 font-mono text-[10px] font-bold text-[#FDE68A]">
                    {currentItem.id}
                  </span>
                  <h1 className="text-base font-extrabold tracking-tight text-[#111827] sm:text-lg">
                    {currentItem.label}
                  </h1>
                </div>
                <p className="hidden text-xs text-[#374151] sm:block">{roleMeta.scope}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden rounded-full bg-white/90 px-3 py-1.5 text-right shadow-sm ring-1 ring-[#E5E7EB] sm:block">
                <p className="text-xs font-bold text-[#111827]">{session.full_name}</p>
                <p className="text-[10px] font-semibold text-[#6B7280]">{roleMeta.label}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-5 pb-24 lg:px-6 lg:pb-8">
          {children}
        </main>

        {/* Mobile 5-Tab Bottom Navigation */}
        <nav
          aria-label="Navigasi Cepat Mobile"
          className="no-print fixed bottom-0 left-0 right-0 z-30 border-t border-[#E5E7EB] bg-white/95 px-2 py-1.5 backdrop-blur-md lg:hidden"
        >
          <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
            {MOBILE_BOTTOM_TABS.map((id) => {
              const item = NAV_ITEMS.find((n) => n.id === id)!;
              const Icon = item.icon;
              const active = activeMenu === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectMenu(id)}
                  className={`flex flex-col items-center justify-center rounded-2xl py-1.5 text-[10px] font-bold transition-colors ${
                    active ? 'bg-[#111827] text-white' : 'text-[#6B7280] hover:text-[#111827]'
                  }`}
                >
                  <Icon className="mb-0.5 h-4 w-4" />
                  <span className="truncate">{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};
