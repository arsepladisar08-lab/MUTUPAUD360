import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertOctagon,
  ArrowRight,
  Award,
  Building2,
  CheckSquare,
  ClipboardCheck,
  FileBarChart2,
  HeartPulse,
  ListChecks,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import type { GuidedFlowId } from '../components/GuidedFlowBar';
import { SPRING_SNAPPY, StaggerContainer, StaggerItem } from '../components/MotionPrimitives';
import { AuditStatusBadge, PriorityBadge } from '../components/PriorityBadge';
import {
  ACTIVE_CYCLE_LABEL,
  describeIklService,
  describeIkmGap,
  formatDecimalId,
  formatExecutionStatus,
  formatPercentId,
  ROLE_GREETINGS,
} from '../lib/plainLanguage';
import type {
  ActionItemRecord,
  AuditRecord,
  DashboardSummary,
  MenuId,
  QueueRecord,
  SchoolRecord,
  UserSession,
} from '../types/mutu';

interface DashboardPageProps {
  session: UserSession;
  summary: DashboardSummary | null;
  schools: SchoolRecord[];
  audits: AuditRecord[];
  queues: QueueRecord[];
  actions: ActionItemRecord[];
  pendingUsersCount?: number;
  selectedAuditId: string;
  onSelectAudit: (auditId: string) => void;
  onStartGuidedFlow: (flowId: GuidedFlowId) => void;
  onNavigate: (menu: MenuId) => void;
}

/**
 * Halaman Beranda Terpadu (menggabungkan Beranda & Ringkasan Mutu).
 * - Tampil langsung setelah masuk.
 * - Menggunakan gambar latar menyatu di dalam Bento Banner.
 * - Menampilkan sapaan, metrik, dan visual sesuai hierarki masing-masing peran.
 * - Menampilkan kondisi awal bersih apabila belum ada aktivitas sama sekali.
 */
export const DashboardPage: React.FC<DashboardPageProps> = ({
  session,
  summary,
  schools,
  audits,
  queues,
  actions,
  pendingUsersCount = 0,
  selectedAuditId,
  onSelectAudit,
  onStartGuidedFlow,
  onNavigate,
}) => {
  const greeting = ROLE_GREETINGS[session.role];

  const hasActivity =
    session.role === 'ADMIN_DISPENDIK'
      ? schools.length > 0 || pendingUsersCount > 0
      : session.role === 'PIMPINAN'
        ? Boolean(summary && summary.total_schools > 0)
        : audits.length > 0 || actions.length > 0 || queues.length > 0;

  const p0Queues = queues.filter((q) => q.priority_level === 'P0');
  const overdueQueues = queues.filter((q) => q.overdue_days > 0);
  const waitingValidation = audits.filter((a) => a.status === 'MENUNGGU_VALIDASI');
  const waitingCheckResult = actions.filter(
    (a) => a.verification_status === 'V0' || a.execution_status === 'bukti_diajukan'
  );

  // Primary action button in the Bento Banner tailored to each role
  const primaryBannerAction = (() => {
    switch (session.role) {
      case 'KEPALA_TK':
        return { label: 'Mulai Cek Mutu Lembaga', onClick: () => onStartGuidedFlow('KEPALA_SELF_CHECK') };
      case 'PENGAWAS':
        return { label: 'Mulai Pemeriksaan Satuan Pendidikan', onClick: () => onStartGuidedFlow('AUDIT_6_STEP') };
      case 'KOORDINATOR':
        return { label: 'Buka Antrean Pembinaan', onClick: () => onNavigate('M07') };
      case 'ADMIN_DISPENDIK':
        return { label: 'Kelola Data Satuan Pendidikan', onClick: () => onNavigate('M03') };
      case 'PIMPINAN':
      default:
        return { label: 'Buka Laporan & Unduhan', onClick: () => onNavigate('M12') };
    }
  })();

  const ownAudit = audits[0];

  return (
    <div className="space-y-6">
      {/* Panoramic Startup-Style Hero Banner (matching reference composition) */}
      <section className="relative overflow-hidden rounded-[28px] border border-[#DCE8F8] bg-[#F8FBFF] shadow-[0_14px_38px_-14px_rgba(15,37,68,0.14)]">
        {/* Seamless panoramic photograph anchored right so subject shines clearly */}
        <img
          src="/hero-vision-muslim.jpg"
          alt="Pendampingan mutu pendidikan yang ramah, bermutu, dan berakhlak"
          className="h-52 w-full object-cover object-right sm:h-64 lg:absolute lg:inset-0 lg:h-full lg:w-full"
        />
        {/* Luminous left-to-right airy fade on desktop (exact reference style) */}
        <div className="pointer-events-none hidden lg:absolute lg:inset-0 lg:block lg:bg-gradient-to-r lg:from-[#F8FBFF] lg:via-[#F4F9FF]/95 lg:via-[43%] lg:to-transparent" />

        <div className="relative z-10 p-6 sm:p-8 lg:max-w-[56%] lg:px-10 lg:py-10">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#1D6FE2]">
            MUTU PAUD 360+ • {ACTIVE_CYCLE_LABEL}
          </p>

          <h1 className="mt-2.5 text-2xl font-extrabold leading-[1.15] tracking-tight text-[#0F2544] sm:text-[32px]">
            <span className="block">Pendidikan Bermutu &amp;</span>
            <span className="block text-[#1D6FE2]">Masa Depan Lebih Cerah</span>
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#334155]">
            {greeting.subtitle}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={primaryBannerAction.onClick}
              className="inline-flex items-center gap-2 rounded-full bg-[#FFD426] px-6 py-2.5 text-sm font-extrabold text-[#0F2544] shadow-[0_6px_18px_-4px_rgba(250,204,21,0.55)] transition-colors hover:bg-[#FACC15]"
            >
              <ArrowRight className="h-4 w-4" />
              <span>{primaryBannerAction.label}</span>
            </motion.button>

            {session.role === 'PENGAWAS' && audits.length > 0 && (
              <select
                aria-label="Pilih satuan pendidikan binaan"
                value={selectedAuditId}
                onChange={(e) => onSelectAudit(e.target.value)}
                className="rounded-full border border-[#CBD5E1] bg-white/95 px-4 py-2.5 text-sm font-bold text-[#0F2544] shadow-sm backdrop-blur-sm"
              >
                {audits.map((a) => (
                  <option key={a.audit_id} value={a.audit_id}>
                    Fokus: {a.school_name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </section>

      {/* Clean Empty State when there is no activity yet */}
      {!hasActivity && (
        <section className="rounded-[28px] border border-dashed border-[#D8D0FF] bg-white p-8 text-center shadow-soft">
          <h2 className="text-lg font-extrabold text-[#111827]">Belum Ada Aktivitas Tercatat</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#4B5563]">{greeting.emptyHint}</p>
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={primaryBannerAction.onClick}
              className="inline-flex items-center gap-2 rounded-full bg-[#111827] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#1F2937]"
            >
              <span>{primaryBannerAction.label}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* ==================== HIERARKI 1: KEPALA SATUAN PAUD ==================== */}
      {hasActivity && session.role === 'KEPALA_TK' && (
        <div className="space-y-6">
          <StaggerContainer className="grid gap-4 sm:grid-cols-3">
            <StaggerItem>
              <div className="stitch-bento-card bg-[#EDE9FE] p-5">
                <p className="text-xs font-extrabold uppercase text-[#4C1D95]">
                  Kondisi Mutu Lembaga
                </p>
                <p className="mt-2 text-xl font-extrabold text-[#111827]">
                  {describeIkmGap(ownAudit?.ikm_raw)}
                </p>
                <p className="mt-1 text-sm text-[#374151]">
                  Nilai masalah mutu: <strong>{formatDecimalId(ownAudit?.ikm_raw)}</strong> (makin
                  kecil, makin baik)
                </p>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="stitch-bento-card bg-[#DCFCE7] p-5">
                <p className="text-xs font-extrabold uppercase text-[#15803D]">
                  Kelengkapan Layanan Anak
                </p>
                <p className="mt-2 text-xl font-extrabold text-[#111827]">
                  {describeIklService(ownAudit?.ikl_raw)}
                </p>
                <p className="mt-1 text-sm text-[#14532D]">
                  Tingkat kelengkapan: <strong>{formatPercentId(ownAudit?.ikl_raw)}</strong> (makin
                  besar, makin baik)
                </p>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="stitch-bento-card bg-[#FEF3C7] p-5">
                <p className="text-xs font-extrabold uppercase text-[#92400E]">
                  Rencana Perbaikan 30 Hari
                </p>
                <p className="mt-2 text-xl font-extrabold text-[#111827]">
                  {actions.length} kegiatan aktif
                </p>
                <p className="mt-1 text-sm text-[#374151]">
                  Status penilaian: {ownAudit ? <AuditStatusBadge status={ownAudit.status} /> : '-'}
                </p>
              </div>
            </StaggerItem>
          </StaggerContainer>

          {/* Quick Task Cards strictly for Kepala Satuan / Sekolah */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Cek Mutu',
                desc: 'Isi 16 pertanyaan kondisi pembelajaran dan pengelolaan lembaga.',
                icon: ClipboardCheck,
                bg: 'bg-[#EDE9FE]',
                menu: 'M04' as MenuId,
              },
              {
                title: 'Cek Layanan',
                desc: 'Catat 8 layanan kesehatan, gizi, dan pengasuhan anak.',
                icon: HeartPulse,
                bg: 'bg-[#DCFCE7]',
                menu: 'M05' as MenuId,
              },
              {
                title: 'Rencana 30 Hari',
                desc: 'Lihat saran perbaikan dan unggah bukti pelaksanaan lembaga.',
                icon: ListChecks,
                bg: 'bg-[#FEF3C7]',
                menu: 'M09' as MenuId,
              },
              {
                title: 'Rapor Mutu',
                desc: 'Lihat dan cetak ringkasan resmi kondisi satuan pendidikan Anda.',
                icon: Award,
                bg: 'bg-[#FCE7F3]',
                menu: 'M11' as MenuId,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <motion.button
                  key={card.title}
                  type="button"
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => onNavigate(card.menu)}
                  className="stitch-bento-card border border-[#E5E7EB] bg-white p-5 text-left"
                >
                  <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${card.bg} text-[#111827]`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-base font-extrabold text-[#111827]">{card.title}</h3>
                  <p className="mt-1 text-sm text-[#4B5563]">{card.desc}</p>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== HIERARKI 2: PENGAWAS PAUD ==================== */}
      {hasActivity && session.role === 'PENGAWAS' && (
        <div className="space-y-6">
          {p0Queues.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[26px] border border-[#FCA5A5] bg-[#FEF2F2] p-5">
              <div className="flex items-start gap-3">
                <AlertOctagon className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" />
                <div>
                  <p className="text-base font-extrabold text-[#991B1B]">
                    {p0Queues.length} Satuan Pendidikan Memerlukan Penanganan Darurat
                  </p>
                  <p className="text-sm text-[#7F1D1D]">
                    Segera tinjau daftar Antrean Pembinaan untuk pendampingan prioritas utama.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('M07')}
                className="rounded-full bg-[#DC2626] px-5 py-2 text-sm font-bold text-white hover:bg-[#B91C1C]"
              >
                Buka Antrean Pembinaan
              </button>
            </div>
          )}

          <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StaggerItem>
              <button
                type="button"
                onClick={() => onNavigate('M06')}
                className="stitch-bento-card w-full bg-[#FEF3C7] p-5 text-left"
              >
                <p className="text-xs font-extrabold uppercase text-[#92400E]">Menunggu Pengesahan</p>
                <p className="mt-2 text-3xl font-extrabold text-[#111827] tabular-nums">
                  {waitingValidation.length}
                </p>
                <p className="mt-1 text-sm text-[#374151]">Penilaian siap diperiksa</p>
              </button>
            </StaggerItem>
            <StaggerItem>
              <button
                type="button"
                onClick={() => onNavigate('M07')}
                className="stitch-bento-card w-full bg-[#FCE7F3] p-5 text-left"
              >
                <p className="text-xs font-extrabold uppercase text-[#9D174D]">Melewati Batas Waktu</p>
                <p className="mt-2 text-3xl font-extrabold text-[#111827] tabular-nums">
                  {overdueQueues.length}
                </p>
                <p className="mt-1 text-sm text-[#374151]">Satuan Pendidikan terlambat dibina</p>
              </button>
            </StaggerItem>
            <StaggerItem>
              <button
                type="button"
                onClick={() => onNavigate('M10')}
                className="stitch-bento-card w-full bg-[#DCFCE7] p-5 text-left"
              >
                <p className="text-xs font-extrabold uppercase text-[#15803D]">Perlu Cek Hasil</p>
                <p className="mt-2 text-3xl font-extrabold text-[#111827] tabular-nums">
                  {waitingCheckResult.length}
                </p>
                <p className="mt-1 text-sm text-[#14532D]">Rencana 30 hari siap dinilai</p>
              </button>
            </StaggerItem>
            <StaggerItem>
              <button
                type="button"
                onClick={() => onNavigate('M03')}
                className="stitch-bento-card w-full bg-[#EDE9FE] p-5 text-left"
              >
                <p className="text-xs font-extrabold uppercase text-[#5B21B6]">Satuan Binaan</p>
                <p className="mt-2 text-3xl font-extrabold text-[#111827] tabular-nums">
                  {schools.length}
                </p>
                <p className="mt-1 text-sm text-[#374151]">Lembaga PAUD, KB, dan TK</p>
              </button>
            </StaggerItem>
          </StaggerContainer>

          {/* Supervised PAUD list */}
          <section className="rounded-[28px] border border-[#E5E7EB] bg-white p-6 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#111827]">Daftar Satuan Pendidikan Binaan</h2>
                <p className="text-sm text-[#4B5563]">
                  Pilih lembaga untuk langsung memeriksa penilaian atau mencetak Rapor Mutu.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('M06')}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-4 py-2 text-sm font-bold text-white"
              >
                <ShieldCheck className="h-4 w-4" />
                Halaman Pengesahan
              </button>
            </div>
            <div className="divide-y divide-[#E5E7EB]">
              {audits.map((a) => (
                <div
                  key={a.audit_id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                >
                  <div>
                    <p className="text-base font-extrabold text-[#111827]">{a.school_name}</p>
                    <p className="text-sm text-[#4B5563]">
                      {describeIkmGap(a.ikm_raw)} • {describeIklService(a.ikl_raw)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <PriorityBadge level={a.priority_level} compact />
                    <AuditStatusBadge status={a.status} />
                    <button
                      type="button"
                      onClick={() => {
                        onSelectAudit(a.audit_id);
                        onNavigate('M04');
                      }}
                      className="rounded-full border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-1.5 text-xs font-bold text-[#111827] hover:bg-[#EDE9FE]"
                    >
                      Buka Penilaian
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ==================== HIERARKI 3: KOORDINATOR PENGAWAS ==================== */}
      {hasActivity && session.role === 'KOORDINATOR' && (
        <div className="space-y-6">
          <StaggerContainer className="grid gap-4 sm:grid-cols-3">
            <StaggerItem>
              <div className="stitch-bento-card bg-[#FCE7F3] p-5">
                <p className="text-xs font-extrabold uppercase text-[#9D174D]">Total Antrean Bina</p>
                <p className="mt-2 text-3xl font-extrabold text-[#111827] tabular-nums">
                  {queues.length} lembaga
                </p>
                <p className="mt-1 text-sm text-[#374151]">
                  {overdueQueues.length} lembaga melewati batas waktu
                </p>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="stitch-bento-card bg-[#FEF3C7] p-5">
                <p className="text-xs font-extrabold uppercase text-[#92400E]">
                  Pembinaan Tepat Waktu
                </p>
                <p className="mt-2 text-3xl font-extrabold text-[#111827] tabular-nums">
                  {formatPercentId(summary?.p1_timely_overall_percent)}
                </p>
                <p className="mt-1 text-sm text-[#374151]">
                  Rata-rata ketepatan jadwal wilayah
                </p>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="stitch-bento-card bg-[#EDE9FE] p-5">
                <p className="text-xs font-extrabold uppercase text-[#5B21B6]">
                  Selisih Antarwilayah
                </p>
                <p className="mt-2 text-3xl font-extrabold text-[#111827] tabular-nums">
                  {summary?.equity_gap_pp !== null && summary?.equity_gap_pp !== undefined
                    ? `${formatDecimalId(summary.equity_gap_pp, 1)} poin`
                    : 'Belum tersedia'}
                </p>
                <p className="mt-1 text-sm text-[#374151]">
                  Perbedaan capaian kecamatan tertinggi dan terendah
                </p>
              </div>
            </StaggerItem>
          </StaggerContainer>

          <section className="rounded-[28px] border border-[#E5E7EB] bg-white p-6 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
              <h2 className="text-lg font-extrabold text-[#111827]">
                Pemerataan Pembinaan per Kecamatan
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('M07')}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-4 py-2 text-sm font-bold text-white"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Kelola Antrean Pembinaan
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F8FC] text-xs uppercase text-[#4B5563]">
                  <tr>
                    <th className="px-4 py-3">Kecamatan</th>
                    <th className="px-4 py-3 text-right">Total Satuan Pendidikan</th>
                    <th className="px-4 py-3 text-right">Sangat Mendesak</th>
                    <th className="px-4 py-3 text-right">Persentase Capaian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {(summary?.district_equity ?? []).map((row) => (
                    <tr key={row.district_name}>
                      <td className="px-4 py-3 font-bold text-[#111827]">{row.district_name}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{row.total_schools}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{row.p1_count}</td>
                      <td className="px-4 py-3 text-right font-bold tabular-nums">
                        {formatPercentId(row.p1_timely_percent)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* ==================== HIERARKI 4: ADMIN DINAS PENDIDIKAN ==================== */}
      {hasActivity && session.role === 'ADMIN_DISPENDIK' && (
        <div className="space-y-6">
          <StaggerContainer className="grid gap-4 sm:grid-cols-3">
            <StaggerItem>
              <button
                type="button"
                onClick={() => onNavigate('M03')}
                className="stitch-bento-card w-full bg-[#EDE9FE] p-5 text-left"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold uppercase text-[#5B21B6]">
                    Satuan Pendidikan Terdaftar
                  </p>
                  <Building2 className="h-5 w-5 text-[#5B21B6]" />
                </div>
                <p className="mt-2 text-3xl font-extrabold text-[#111827] tabular-nums">
                  {schools.length} lembaga
                </p>
                <p className="mt-1 text-sm text-[#374151]">Mencakup jenjang PAUD, KB, dan TK</p>
              </button>
            </StaggerItem>
            <StaggerItem>
              <button
                type="button"
                onClick={() => onNavigate('M13')}
                className="stitch-bento-card w-full bg-[#FEF3C7] p-5 text-left"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold uppercase text-[#92400E]">
                    Pendaftaran Akun Baru
                  </p>
                  <Users className="h-5 w-5 text-[#92400E]" />
                </div>
                <p className="mt-2 text-3xl font-extrabold text-[#111827] tabular-nums">
                  {pendingUsersCount} menunggu
                </p>
                <p className="mt-1 text-sm text-[#374151]">Perlu persetujuan di menu Pengaturan</p>
              </button>
            </StaggerItem>
            <StaggerItem>
              <button
                type="button"
                onClick={() => onNavigate('M13')}
                className="stitch-bento-card w-full bg-[#DCFCE7] p-5 text-left"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold uppercase text-[#15803D]">Siklus Aktif</p>
                  <Settings className="h-5 w-5 text-[#15803D]" />
                </div>
                <p className="mt-2 text-xl font-extrabold text-[#111827]">{ACTIVE_CYCLE_LABEL}</p>
                <p className="mt-1 text-sm text-[#14532D]">Kelola aturan dan arsip data</p>
              </button>
            </StaggerItem>
          </StaggerContainer>
        </div>
      )}

      {/* ==================== HIERARKI 5: PIMPINAN DINAS ==================== */}
      {hasActivity && session.role === 'PIMPINAN' && (
        <div className="space-y-6">
          <StaggerContainer className="grid gap-4 sm:grid-cols-3">
            <StaggerItem>
              <div className="stitch-bento-card bg-[#EDE9FE] p-5">
                <p className="text-xs font-extrabold uppercase text-[#5B21B6]">
                  Satuan Pendidikan Terpantau
                </p>
                <p className="mt-2 text-3xl font-extrabold text-[#111827] tabular-nums">
                  {summary?.total_schools ?? schools.length} lembaga
                </p>
                <p className="mt-1 text-sm text-[#374151]">Jenjang PAUD, KB, dan TK</p>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="stitch-bento-card bg-[#DCFCE7] p-5">
                <p className="text-xs font-extrabold uppercase text-[#15803D]">
                  Rata-Rata Kelengkapan Layanan
                </p>
                <p className="mt-2 text-3xl font-extrabold text-[#111827] tabular-nums">
                  {formatPercentId(summary?.avg_ikl)}
                </p>
                <p className="mt-1 text-sm text-[#14532D]">
                  {describeIklService(summary?.avg_ikl)}
                </p>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="stitch-bento-card bg-[#FEF3C7] p-5">
                <p className="text-xs font-extrabold uppercase text-[#92400E]">
                  Capaian Perbaikan 30 Hari
                </p>
                <p className="mt-2 text-3xl font-extrabold text-[#111827] tabular-nums">
                  {formatPercentId(summary?.crt_percent)}
                </p>
                <p className="mt-1 text-sm text-[#374151]">
                  Tingkat penyelesaian perbaikan lapangan
                </p>
              </div>
            </StaggerItem>
          </StaggerContainer>

          <section className="rounded-[28px] border border-[#E5E7EB] bg-white p-6 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#111827]">
                  Ringkasan Wilayah &amp; Laporan Pimpinan
                </h2>
                <p className="text-sm text-[#4B5563]">
                  Unduh rekapitulasi dalam bentuk Excel atau cetak dokumen resmi PDF.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('M11')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F7F8FC] px-4 py-2 text-sm font-bold text-[#111827] hover:bg-[#EDE9FE]"
                >
                  <Award className="h-4 w-4" />
                  Rapor Mutu
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('M12')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-4 py-2 text-sm font-bold text-white hover:bg-[#1F2937]"
                >
                  <FileBarChart2 className="h-4 w-4" />
                  Laporan &amp; Unduhan
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F8FC] text-xs uppercase text-[#4B5563]">
                  <tr>
                    <th className="px-4 py-3">Kecamatan</th>
                    <th className="px-4 py-3 text-right">Total Satuan Pendidikan</th>
                    <th className="px-4 py-3 text-right">Sangat Mendesak</th>
                    <th className="px-4 py-3 text-right">Capaian Wilayah</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {(summary?.district_equity ?? []).map((row) => (
                    <tr key={row.district_name}>
                      <td className="px-4 py-3 font-bold text-[#111827]">{row.district_name}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{row.total_schools}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{row.p1_count}</td>
                      <td className="px-4 py-3 text-right font-bold tabular-nums">
                        {formatPercentId(row.p1_timely_percent)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* Compact task checklist for Kepala Satuan / Sekolah if actions exist */}
      {hasActivity && session.role === 'KEPALA_TK' && actions.length > 0 && (
        <section className="rounded-[28px] border border-[#E5E7EB] bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between pb-3">
            <h2 className="text-base font-extrabold text-[#111827]">
              Rencana Perbaikan 30 Hari Lembaga Anda
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('M09')}
              className="inline-flex items-center gap-1 text-sm font-bold text-[#6D28D9] hover:underline"
            >
              <CheckSquare className="h-4 w-4" />
              Kelola Semua
            </button>
          </div>
          <div className="divide-y divide-[#E5E7EB]">
            {actions.slice(0, 3).map((act) => (
              <div key={act.action_id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="text-sm font-bold text-[#111827]">{act.title}</p>
                  <p className="text-xs text-[#4B5563]">
                    Batas waktu: {act.due_date} • Status: {formatExecutionStatus(act.execution_status)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('M09')}
                  className="rounded-full bg-[#F7F8FC] px-3.5 py-1.5 text-xs font-bold text-[#111827] hover:bg-[#DCFCE7]"
                >
                  Perbarui
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
