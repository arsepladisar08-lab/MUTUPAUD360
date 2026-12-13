import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertOctagon,
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  CheckSquare,
  ClipboardCheck,
  Compass,
  FileBarChart2,
  LayoutDashboard,
  ListChecks,
  Lock,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import type { GuidedFlowId } from '../components/GuidedFlowBar';
import {
  EASE_PREMIUM,
  PageHeroHeading,
  SPRING_SNAPPY,
  StaggerContainer,
  StaggerItem,
} from '../components/MotionPrimitives';
import { ROLE_METADATA } from '../data/srsMasterData';
import { ROLE_ALLOWED_MENUS, ROLE_PRIMARY_GOAL_LABEL } from '../lib/roleAccess';
import type {
  ActionItemRecord,
  AuditRecord,
  DashboardSummary,
  MenuId,
  UserSession,
} from '../types/mutu';

interface WelcomeHubPageProps {
  session: UserSession;
  summary: DashboardSummary | null;
  audits: AuditRecord[];
  actions: ActionItemRecord[];
  selectedAuditId: string;
  dashboardUnlocked: boolean;
  onSelectAudit: (auditId: string) => void;
  onStartGuidedFlow: (flowId: GuidedFlowId) => void;
  onNavigate: (menu: MenuId) => void;
}

interface IntentCard {
  id: string;
  title: string;
  description: string;
  badge: string;
  ctaLabel: string;
  bgClass: string;
  icon: React.ReactNode;
  stepsPreview?: string[];
  locked?: boolean;
  onClick: () => void;
}

export const WelcomeHubPage: React.FC<WelcomeHubPageProps> = ({
  session,
  summary,
  audits,
  actions,
  selectedAuditId,
  dashboardUnlocked,
  onSelectAudit,
  onStartGuidedFlow,
  onNavigate,
}) => {
  const roleMeta = ROLE_METADATA[session.role];
  const allowedMenus = ROLE_ALLOWED_MENUS[session.role];
  const pendingValidationCount = audits.filter((a) => a.status === 'MENUNGGU_VALIDASI').length;
  const p0Count = audits.filter((a) => a.priority_level === 'P0').length;
  const openActionsCount = actions.filter((a) => a.verification_status !== 'V4').length;
  const firstName = session.full_name.split(',')[0];

  const dashboardCard: IntentCard = {
    id: 'role-dashboard',
    title: 'Peta Mutu (Dashboard)',
    description: dashboardUnlocked
      ? 'Aktivitas utama selesai! Buka Peta Mutu untuk memantau IKM, IKL, distribusi prioritas, dan ekuitas wilayah.'
      : ROLE_PRIMARY_GOAL_LABEL[session.role],
    badge: dashboardUnlocked ? 'Terbuka' : 'Terkunci',
    ctaLabel: dashboardUnlocked ? 'Buka Peta Mutu (M02)' : 'Selesaikan Aktivitas Utama',
    bgClass: dashboardUnlocked ? 'bg-[#F3BCEB]' : 'bg-[#F3F4F6]',
    icon: dashboardUnlocked ? <LayoutDashboard className="h-5 w-5" /> : <Lock className="h-5 w-5" />,
    locked: !dashboardUnlocked,
    onClick: () => onNavigate('M02'),
  };

  const cardsByRole = (): IntentCard[] => {
    switch (session.role) {
      case 'PENGAWAS':
        return [
          {
            id: 'pengawas-audit-6',
            title: 'Mulai / Lanjutkan Audit TK',
            description:
              'Ikuti alur terpandu 6 tahap dari Data TK, Cek Mutu 16 QPI, Cek Layanan 8 IKL, Validasi, Prioritas Bina, hingga Resep Mutu.',
            badge: 'Aktivitas Utama • 6 Tahap',
            ctaLabel: 'Mulai Alur Audit',
            bgClass: 'bg-[#D8D0FF]',
            icon: <Compass className="h-5 w-5" />,
            stepsPreview: ['Data TK', 'Cek Mutu', 'Layanan', 'Validasi', 'Prioritas', 'Resep'],
            onClick: () => onStartGuidedFlow('AUDIT_6_STEP'),
          },
          {
            id: 'pengawas-validate',
            title: 'Validasi Data Masuk',
            description:
              'Periksa kelengkapan skor, bukti anonim, dan sahkan atau kembalikan revisi audit yang diajukan satuan TK.',
            badge: `${pendingValidationCount} Menunggu`,
            ctaLabel: 'Buka Validasi (M06)',
            bgClass: 'bg-[#FDE68A]',
            icon: <ShieldCheck className="h-5 w-5" />,
            onClick: () => onNavigate('M06'),
          },
          {
            id: 'pengawas-verify',
            title: 'Cek Hasil Aksi 30 Hari',
            description:
              'Verifikasi bukti tindak lanjut satuan TK (V0–V5) serta hitung capaian CRT secara independen.',
            badge: `${openActionsCount} Aksi Aktif`,
            ctaLabel: 'Buka Cek Hasil (M10)',
            bgClass: 'bg-[#BBF7D0]',
            icon: <CheckSquare className="h-5 w-5" />,
            onClick: () => onNavigate('M10'),
          },
          dashboardCard,
        ];

      case 'KEPALA_TK':
        return [
          {
            id: 'kepala-self-check',
            title: 'Isi Swa-Penilaian Mutu & Layanan',
            description:
              'Lengkapi draf 16 indikator Cek Mutu (QPI) dan 8 layanan PAUD HI (IKL) sekolah Anda secara bertahap.',
            badge: 'Aktivitas Utama • 2 Tahap',
            ctaLabel: 'Mulai Swa-Penilaian',
            bgClass: 'bg-[#D8D0FF]',
            icon: <ClipboardCheck className="h-5 w-5" />,
            stepsPreview: ['Cek Mutu (QPI)', 'Cek Layanan (IKL)'],
            onClick: () => onStartGuidedFlow('KEPALA_SELF_CHECK'),
          },
          {
            id: 'kepala-aksi',
            title: 'Kerjakan & Unggah Bukti Aksi 30 Hari',
            description:
              'Perbarui progres rencana pembinaan, unggah bukti agregat anonim, lalu cetak Paspor Mutu sekolah.',
            badge: `${openActionsCount} Aksi Berjalan`,
            ctaLabel: 'Buka Aksi 30 Hari',
            bgClass: 'bg-[#BBF7D0]',
            icon: <ListChecks className="h-5 w-5" />,
            stepsPreview: ['Rencana & Bukti', 'Paspor Mutu'],
            onClick: () => onStartGuidedFlow('KEPALA_AKSI'),
          },
          {
            id: 'kepala-profile',
            title: 'Perbarui Profil Satuan TK',
            description:
              'Periksa dan mutakhirkan jumlah guru, rombel, peserta didik, serta kontak resmi satuan TK Anda.',
            badge: 'Profil Terbatas',
            ctaLabel: 'Buka Data TK (M03)',
            bgClass: 'bg-[#FDE68A]',
            icon: <Building2 className="h-5 w-5" />,
            onClick: () => onNavigate('M03'),
          },
          dashboardCard,
        ];

      case 'KOORDINATOR':
        return [
          {
            id: 'koor-queue',
            title: 'Atur Antrean & SLA Prioritas Bina',
            description:
              'Kelola urutan pembinaan P0–P4, pantau waktu tunggu (WT) serta keterlambatan SLA di wilayah tugas Anda.',
            badge: p0Count > 0 ? `Aktivitas Utama • ${p0Count} P0` : 'Aktivitas Utama',
            ctaLabel: 'Buka Prioritas Bina (M07)',
            bgClass: 'bg-[#D8D0FF]',
            icon: <SlidersHorizontal className="h-5 w-5" />,
            onClick: () => onNavigate('M07'),
          },
          {
            id: 'koor-report',
            title: 'Unduh Laporan Agregat Wilayah',
            description:
              'Ekspor rekap CSV/Excel/PDF lintas kecamatan lengkap dengan versi rumus dan waktu generasi.',
            badge: 'CSV / Excel / PDF',
            ctaLabel: 'Buka Laporan (M12)',
            bgClass: 'bg-[#BBF7D0]',
            icon: <FileBarChart2 className="h-5 w-5" />,
            onClick: () => onNavigate('M12'),
          },
          dashboardCard,
        ];

      case 'ADMIN_DISPENDIK':
        return [
          {
            id: 'admin-schools',
            title: 'Kelola Master Data Satuan TK',
            description:
              'Tambah satuan TK baru (Negeri/Swasta), validasi NPSN unik, perbarui data master, atau arsipkan.',
            badge: `Aktivitas Utama • ${summary?.total_schools ?? 0} TK`,
            ctaLabel: 'Buka Data TK (M03)',
            bgClass: 'bg-[#D8D0FF]',
            icon: <Building2 className="h-5 w-5" />,
            onClick: () => onNavigate('M03'),
          },
          {
            id: 'admin-settings',
            title: 'Pengaturan Akun & Versi Rumus',
            description:
              'Kelola akun pengguna RBAC, sahkan versi konfigurasi aturan (PIN), dan periksa audit log sistem.',
            badge: 'DISPENDIK-02-v1.0',
            ctaLabel: 'Buka Pengaturan (M13)',
            bgClass: 'bg-[#FDE68A]',
            icon: <Settings className="h-5 w-5" />,
            onClick: () => onNavigate('M13'),
          },
          {
            id: 'admin-reports',
            title: 'Laporan Agregat Kota',
            description:
              'Unduh paket laporan agregat lintas kecamatan siap arsip CSV, Excel, maupun cetak PDF.',
            badge: 'CSV / Excel / PDF',
            ctaLabel: 'Buka Laporan (M12)',
            bgClass: 'bg-[#BBF7D0]',
            icon: <FileBarChart2 className="h-5 w-5" />,
            onClick: () => onNavigate('M12'),
          },
          dashboardCard,
        ];

      default: // PIMPINAN
        return [
          {
            id: 'pimpinan-report',
            title: 'Unduh & Cetak Laporan Eksekutif',
            description:
              'Tinjau dan cetak ringkasan agregat mutu PAUD lintas kecamatan untuk bahan rapat pimpinan.',
            badge: 'Aktivitas Utama • PDF/CSV',
            ctaLabel: 'Buka Laporan (M12)',
            bgClass: 'bg-[#BBF7D0]',
            icon: <FileBarChart2 className="h-5 w-5" />,
            onClick: () => onNavigate('M12'),
          },
          {
            id: 'pimpinan-passport',
            title: 'Ringkasan Paspor Mutu TK',
            description:
              'Lihat profil capaian dan riwayat pembinaan masing-masing satuan TK secara read-only.',
            badge: 'Read-Only',
            ctaLabel: 'Buka Paspor (M11)',
            bgClass: 'bg-[#FDE68A]',
            icon: <Award className="h-5 w-5" />,
            onClick: () => onNavigate('M11'),
          },
          dashboardCard,
        ];
    }
  };

  const intentCards = cardsByRole();

  return (
    <div className="space-y-6">
      <PageHeroHeading
        prefix={`Halo ${firstName}, ingin mulai aktivitas`}
        highlight="apa hari ini?"
        highlightClass="bg-[#D8D0FF]"
        subtitle={`Masuk sebagai ${roleMeta.label} • Pilih tugas utama Anda di bawah ini.`}
        rightSlot={
          dashboardUnlocked ? (
            <button
              type="button"
              onClick={() => onNavigate('M02')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#BBF7D0] px-4 py-2 text-xs font-extrabold text-[#111827] shadow-soft transition-colors hover:bg-[#111827] hover:text-white"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Buka Peta Mutu (Dashboard) →
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-[#6B7280] shadow-soft">
              <Lock className="h-3.5 w-3.5" />
              Dashboard terbuka setelah aktivitas utama
            </span>
          )
        }
      />

      {/* Urgent P0 Banner — only for roles allowed to manage M07 */}
      {p0Count > 0 && allowedMenus.includes('M07') && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={SPRING_SNAPPY}
          className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-[#FCA5A5] bg-[#FEF2F2] px-5 py-3.5 text-xs text-[#991B1B] shadow-soft"
        >
          <div className="flex items-center gap-2.5">
            <AlertOctagon className="h-4 w-4 shrink-0 text-[#DC2626]" />
            <p className="font-bold">
              Terdapat <strong>{p0Count} satuan TK berstatus Eskalasi P0</strong> yang memerlukan penanganan segera.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('M07')}
            className="rounded-full bg-[#DC2626] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#B91C1C]"
          >
            Tangani P0 Sekarang
          </button>
        </motion.div>
      )}

      {/* School Focus Picker for Pengawas & Kepala TK */}
      {audits.length > 0 && (session.role === 'PENGAWAS' || session.role === 'KEPALA_TK') && (
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE_PREMIUM }}
          className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-[#E5E7EB] bg-white p-4 shadow-soft"
        >
          <div>
            <p className="text-xs font-extrabold text-[#111827]">Satuan TK Fokus Aktif</p>
            <p className="text-[11px] text-[#6B7280]">
              Pilihan TK ini otomatis terbawa ke seluruh tahapan Cek Mutu, Cek Layanan, hingga Resep Mutu.
            </p>
          </div>
          <select
            aria-label="Pilih Satuan TK Fokus"
            value={selectedAuditId}
            onChange={(e) => onSelectAudit(e.target.value)}
            className="rounded-full border border-[#E5E7EB] bg-[#F7F8FC] px-4 py-2 text-xs font-extrabold text-[#111827] focus:border-[#111827] focus:bg-white focus:outline-none"
          >
            {audits.map((a) => (
              <option key={a.audit_id} value={a.audit_id}>
                {a.school_name} • {a.district_name} ({a.priority_level})
              </option>
            ))}
          </select>
        </motion.section>
      )}

      {/* Role-Tailored Pastel Bento Intent Cards */}
      <StaggerContainer
        className={`grid grid-cols-1 gap-5 ${
          intentCards.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
        }`}
      >
        {intentCards.map((card) => (
          <StaggerItem key={card.id}>
            <motion.button
              type="button"
              whileHover={card.locked ? undefined : { y: -5, scale: 1.01 }}
              whileTap={card.locked ? undefined : { scale: 0.985 }}
              transition={SPRING_SNAPPY}
              onClick={card.onClick}
              className={`group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[28px] p-6 text-left shadow-soft ${card.bgClass} ${
                card.locked ? 'border border-dashed border-[#D1D5DB] opacity-80' : ''
              }`}
            >
              <div className="pointer-events-none absolute -bottom-10 -right-10 h-36 w-36 rounded-full bg-white/25 transition-transform duration-300 group-hover:scale-125" />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#111827] shadow-sm transition-transform duration-300 group-hover:rotate-6">
                    {card.icon}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-extrabold shadow-sm ${
                      card.locked ? 'bg-[#E5E7EB] text-[#6B7280]' : 'bg-white/90 text-[#111827]'
                    }`}
                  >
                    {card.badge}
                  </span>
                </div>

                <h2 className="mt-5 text-lg font-extrabold leading-snug text-[#111827]">
                  {card.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#111827]/80">
                  {card.description}
                </p>

                {card.stepsPreview && (
                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    {card.stepsPreview.map((st, idx) => (
                      <span
                        key={st}
                        className="inline-flex items-center gap-1 rounded-full bg-white/75 px-2.5 py-0.5 text-[10px] font-bold text-[#111827]"
                      >
                        <span className="font-mono text-[9px] text-[#6B7280]">{idx + 1}.</span>
                        {st}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative z-10 mt-6 flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-2 rounded-full py-1.5 pl-4 pr-1.5 text-xs font-extrabold shadow-soft ${
                    card.locked
                      ? 'bg-[#E5E7EB] pr-4 text-[#6B7280]'
                      : 'bg-[#111827] text-white'
                  }`}
                >
                  <span>{card.ctaLabel}</span>
                  {!card.locked && (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#111827] transition-transform duration-300 group-hover:translate-x-0.5">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  )}
                </span>
              </div>
            </motion.button>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </div>
  );
};
