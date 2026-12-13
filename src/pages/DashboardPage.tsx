import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertOctagon,
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
} from 'lucide-react';
import {
  EASE_PREMIUM,
  PageHeroHeading,
  SPRING_SNAPPY,
  StaggerContainer,
  StaggerItem,
  StitchBentoStat,
  StitchHeroIllustration,
} from '../components/MotionPrimitives';
import { PriorityBadge } from '../components/PriorityBadge';
import { ScoreDonutCard } from '../components/ScoreDonutCard';
import { APP_DISCLAIMERS } from '../data/srsMasterData';
import { ROLE_ALLOWED_MENUS } from '../lib/roleAccess';
import type {
  ActionItemRecord,
  AuditRecord,
  DashboardSummary,
  MenuId,
  UserSession,
} from '../types/mutu';

interface DashboardPageProps {
  session: UserSession;
  summary: DashboardSummary | null;
  audits: AuditRecord[];
  actions: ActionItemRecord[];
  onNavigate: (menu: MenuId) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  session,
  summary,
  audits,
  actions,
  onNavigate,
}) => {
  const allowed = ROLE_ALLOWED_MENUS[session.role];
  const p0Audits = audits.filter((a) => a.priority_level === 'P0');
  const distRows = summary?.district_equity ?? [];
  const totalForBars = Math.max(1, summary?.total_schools ?? 1);

  const priorityBars = [
    { label: 'P0 Darurat', count: summary?.p0_count ?? 0, color: 'bg-[#DC2626]' },
    { label: 'P1 (30h)', count: summary?.p1_count ?? 0, color: 'bg-[#F3BCEB]' },
    { label: 'P2 (60h)', count: summary?.p2_count ?? 0, color: 'bg-[#FDE68A]' },
    { label: 'P3 (90h)', count: summary?.p3_count ?? 0, color: 'bg-[#D8D0FF]' },
    { label: 'P4 (180h)', count: summary?.p4_count ?? 0, color: 'bg-[#BBF7D0]' },
    { label: 'BV', count: summary?.bv_count ?? 0, color: 'bg-[#D1D5DB]' },
  ];

  return (
    <div className="space-y-7">
      {/* Stitch Editorial Headline with Lavender Highlight Pill */}
      <PageHeroHeading
        prefix="Siap pantau"
        highlight="mutu"
        suffix="hari ini?"
        highlightClass="bg-[#D8D0FF]"
        rightSlot={
          <span className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#6B7280] shadow-soft">
            Siklus Q4 2026 • {summary?.total_schools ?? 0} Satuan Binaan
          </span>
        }
      />

      {/* P0 Emergency Alert Banner */}
      {p0Audits.length > 0 && allowed.includes('M07') && (
        <motion.section
          role="alert"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={SPRING_SNAPPY}
          className="flex flex-wrap items-center justify-between gap-3 rounded-[26px] border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-[#991B1B] shadow-soft"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#DC2626] text-white shadow-sm">
              <AlertOctagon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wide">
                Eskalasi P0 Aktif ({p0Audits.length} Satuan TK) — Penanganan Segera Tanpa SLA Numerik
              </p>
              <p className="mt-0.5 text-xs text-[#7F1D1D]">
                {p0Audits.map((a) => `${a.school_name} (${a.p0_reason ?? 'E01/E02=3'})`).join(' • ')}
              </p>
            </div>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => onNavigate('M07')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#DC2626] px-4 py-2 text-xs font-bold text-white hover:bg-[#B91C1C]"
          >
            Buka Prioritas Bina (M07)
            <ArrowUpRight className="h-3.5 w-3.5" />
          </motion.button>
        </motion.section>
      )}

      {/* Exact Stitch Featured Pink Hero Card */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: EASE_PREMIUM }}
        whileHover={{ y: -3 }}
        className="relative overflow-hidden rounded-[28px] bg-[#F3BCEB] p-6 shadow-soft sm:p-7"
      >
        <div className="pointer-events-none absolute -bottom-12 -right-12 h-52 w-52 rounded-full bg-white/25" />
        <div className="relative z-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="max-w-lg">
            <p className="mb-1 text-xs font-extrabold uppercase tracking-wider text-[#111827]/75">
              SIKLUS Q4 2026
            </p>
            <h2 className="text-2xl font-extrabold leading-tight text-[#111827] sm:text-[28px]">
              Peta Mutu 360+
            </h2>
            <p className="mt-2 text-xs font-medium leading-relaxed text-[#111827]/80 sm:text-sm">
              Pantau 16 indikator QPI berbobot, 8 layanan PAUD HI anonim, serta progres aksi pembinaan 30 hari seluruh satuan TK binaan.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {allowed.includes('M09') && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onNavigate('M09')}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#111827] py-2 pl-5 pr-2 text-xs font-extrabold text-white shadow-soft"
              >
                <span>Mulai Rencana Pembinaan</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#111827] transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </motion.button>
              )}
              {allowed.includes('M06') && (
              <button
                type="button"
                onClick={() => onNavigate('M06')}
                className="rounded-full bg-white/80 px-4 py-2.5 text-xs font-extrabold text-[#111827] shadow-soft backdrop-blur-sm transition-colors hover:bg-white"
              >
                Validasi ({audits.filter((a) => a.status === 'MENUNGGU_VALIDASI').length})
              </button>
              )}
            </div>
          </div>

          <div className="shrink-0 self-center sm:self-auto">
            <StitchHeroIllustration compact />
          </div>
        </div>
      </motion.section>

      {/* Exact Stitch "Aktivitas Anda" 3-Column Pastel Bento Cards with Overlapping Indicator Pills */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold tracking-tight text-[#111827]">Aktivitas Anda</h2>
          <button
            type="button"
            onClick={() => onNavigate('M03')}
            className="text-xs font-bold text-[#6B7280] hover:text-[#111827]"
          >
            Lihat semua TK →
          </button>
        </div>

        <StaggerContainer className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <StaggerItem>
            <StitchBentoStat
              label="Cek Mutu (IKM)"
              value={
                summary?.avg_ikm !== null && summary?.avg_ikm !== undefined
                  ? summary.avg_ikm.toFixed(2)
                  : 'BV'
              }
              sublabel="16 indikator QPI • 4 dimensi"
              bgClass="bg-[#D8D0FF]"
              icon={<BookOpenCheck className="h-5 w-5" />}
              pills={['Q1', 'Q2', 'Q3', '16']}
              onClick={() => onNavigate('M04')}
            />
          </StaggerItem>
          <StaggerItem>
            <StitchBentoStat
              label="Cek Layanan (IKL)"
              value={
                summary?.avg_ikl !== null && summary?.avg_ikl !== undefined
                  ? `${summary.avg_ikl.toFixed(1)}%`
                  : 'BV'
              }
              sublabel="8 layanan PAUD HI anonim"
              bgClass="bg-[#FDE68A]"
              icon={<ClipboardList className="h-5 w-5" />}
              pills={['H1', 'H2', 'H3', '8']}
              onClick={() => onNavigate('M05')}
            />
          </StaggerItem>
          <StaggerItem>
            <StitchBentoStat
              label="Aksi 30 Hari (CRT)"
              value={
                summary?.crt_percent !== null && summary?.crt_percent !== undefined
                  ? `${summary.crt_percent.toFixed(0)}%`
                  : `${actions.length}`
              }
              sublabel={`${actions.filter((a) => a.verification_status === 'V4').length} dari ${actions.length} tutup sah V4`}
              bgClass="bg-[#BBF7D0]"
              icon={<CalendarClock className="h-5 w-5" />}
              pills={['V1', 'V3', 'V4']}
              onClick={() => onNavigate('M09')}
            />
          </StaggerItem>
        </StaggerContainer>
      </section>

      {/* 4 Animated Donut KPI Cards */}
      <StaggerContainer className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StaggerItem>
          <ScoreDonutCard
            title="Rata-rata IKM (QPI)"
            subtitle="Indeks Kesenjangan Mutu"
            valueDisplay={
              summary?.avg_ikm !== null && summary?.avg_ikm !== undefined
                ? summary.avg_ikm.toFixed(2)
                : 'BV'
            }
            percent={summary?.avg_ikm ?? null}
            accentBg="bg-[#EDE9FE]"
            ringColor="#111827"
            footerText={`${summary?.validated_audits ?? 0} dari ${summary?.total_schools ?? 0} TK tervalidasi`}
          />
        </StaggerItem>
        <StaggerItem>
          <ScoreDonutCard
            title="Rata-rata IKL (PAUD HI)"
            subtitle="Ketersediaan Layanan"
            valueDisplay={
              summary?.avg_ikl !== null && summary?.avg_ikl !== undefined
                ? `${summary.avg_ikl.toFixed(2)}%`
                : 'BV'
            }
            percent={summary?.avg_ikl ?? null}
            accentBg="bg-[#DCFCE7]"
            ringColor="#15803D"
            footerText="Skor 0–3 agregat (tanpa PII)"
          />
        </StaggerItem>
        <StaggerItem>
          <ScoreDonutCard
            title="CRT Tindak Lanjut"
            subtitle="Completion & Resolution"
            valueDisplay={
              summary?.crt_percent !== null && summary?.crt_percent !== undefined
                ? `${summary.crt_percent.toFixed(2)}%`
                : 'NA'
            }
            percent={summary?.crt_percent ?? null}
            accentBg="bg-[#FEF3C7]"
            ringColor="#D97706"
            footerText={`${actions.filter((a) => a.verification_status === 'V4').length} aksi tutup sah (V4)`}
          />
        </StaggerItem>
        <StaggerItem>
          <ScoreDonutCard
            title="Ekuitas P1 (E09)"
            subtitle="Cakupan P1 Tepat Waktu"
            valueDisplay={
              summary?.p1_timely_overall_percent !== null &&
              summary?.p1_timely_overall_percent !== undefined
                ? `${summary.p1_timely_overall_percent.toFixed(2)}%`
                : 'NA'
            }
            percent={summary?.p1_timely_overall_percent ?? null}
            accentBg="bg-[#FCE7F3]"
            ringColor="#DC2626"
            footerText={`Equity Gap: ${
              summary?.equity_gap_pp !== null && summary?.equity_gap_pp !== undefined
                ? `${summary.equity_gap_pp.toFixed(2)} pp`
                : 'NA'
            } (target <= 15 pp)`}
          />
        </StaggerItem>
      </StaggerContainer>

      {/* Priority Bars + Regional Equity Table */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="stitch-bento-card border border-[#E5E7EB] bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-[#111827]">Distribusi Prioritas Bina</h2>
              <p className="text-xs text-[#6B7280]">Klasifikasi nilai mentah IKM (tanpa auto-upgrade)</p>
            </div>
            {allowed.includes('M07') && (
            <button
              type="button"
              onClick={() => onNavigate('M07')}
              className="rounded-full bg-[#F7F8FC] px-3 py-1 text-xs font-bold text-[#111827] hover:bg-[#EDE9FE]"
            >
              Antrean
            </button>
            )}
          </div>

          <div className="mt-5 space-y-3">
            {priorityBars.map((b, idx) => {
              const pct = Math.round((b.count / totalForBars) * 100);
              return (
                <div key={b.label}>
                  <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#374151]">{b.label}</span>
                    <span className="font-mono font-bold text-[#111827] tabular-nums">{b.count} TK</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-[#F3F4F6]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(b.count > 0 ? 12 : 0, pct)}%` }}
                      transition={{ duration: 0.7, delay: idx * 0.06, ease: EASE_PREMIUM }}
                      className={`h-full rounded-full ${b.color}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="stitch-bento-card border border-[#E5E7EB] bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-[#111827]">Peta Ekuitas Antar Kecamatan (E09)</h2>
              <p className="text-xs text-[#6B7280]">Target SRS: P1 tepat waktu &gt;= 90%, Equity Gap &lt;= 15 pp</p>
            </div>
            {allowed.includes('M12') && (
            <button
              type="button"
              onClick={() => onNavigate('M12')}
              className="rounded-full bg-[#F7F8FC] px-3 py-1 text-xs font-bold text-[#111827] hover:bg-[#EDE9FE]"
            >
              Ekspor M12
            </button>
            )}
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[460px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[11px] uppercase tracking-wider text-[#6B7280]">
                  <th className="py-2.5 pr-3">Kecamatan</th>
                  <th className="px-2 py-2.5 text-right">TK</th>
                  <th className="px-2 py-2.5 text-right">Rata IKM</th>
                  <th className="px-2 py-2.5 text-right">Rata IKL</th>
                  <th className="px-2 py-2.5 text-right">P1 Tepat Waktu</th>
                  <th className="py-2.5 pl-2 text-right">P0/P1</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]/60">
                {distRows.map((row) => (
                  <tr key={row.district_name} className="transition-colors hover:bg-[#EDE9FE]/30">
                    <td className="py-2.5 pr-3 font-extrabold text-[#111827]">{row.district_name}</td>
                    <td className="px-2 py-2.5 text-right font-mono tabular-nums">{row.total_schools}</td>
                    <td className="px-2 py-2.5 text-right font-mono tabular-nums">
                      {row.avg_ikm !== null ? row.avg_ikm.toFixed(2) : 'BV'}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono font-bold tabular-nums text-[#15803D]">
                      {row.avg_ikl !== null ? `${row.avg_ikl.toFixed(2)}%` : 'BV'}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono font-bold tabular-nums">
                      {row.p1_timely_percent !== null ? `${row.p1_timely_percent.toFixed(0)}%` : 'NA'}
                    </td>
                    <td className="py-2.5 pl-2 text-right font-mono tabular-nums">
                      {row.p0_count} / {row.p1_count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* School Cards */}
      <section className="rounded-[26px] border border-[#E5E7EB] bg-white p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-[#111827]">Ringkasan Satuan TK Terkini</h2>
            <p className="text-xs text-[#6B7280]">Akses cepat Paspor Mutu (M11) atau Audit (M04)</p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6B7280]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" />
            {APP_DISCLAIMERS.nonOfficial}
          </span>
        </div>

        <StaggerContainer className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {audits.map((a) => (
            <StaggerItem key={a.audit_id}>
              <motion.div
                whileHover={{ y: -3 }}
                transition={SPRING_SNAPPY}
                className="flex h-full flex-col justify-between rounded-[22px] border border-[#E5E7EB] bg-[#F7F8FC] p-4 transition-colors hover:border-[#D8D0FF] hover:bg-white"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-extrabold text-[#111827]">{a.school_name}</p>
                    <PriorityBadge level={a.priority_level} compact />
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-[#6B7280]">
                    {a.npsn} • {a.district_name}
                  </p>
                  <div className="mt-3 flex items-center gap-2 font-mono text-xs tabular-nums">
                    <span className="rounded-xl bg-[#EDE9FE] px-2.5 py-1 font-bold text-[#111827]">
                      IKM: {a.ikm_display}
                    </span>
                    <span className="rounded-xl bg-[#DCFCE7] px-2.5 py-1 font-bold text-[#15803D]">
                      IKL: {a.ikl_display}
                    </span>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2 border-t border-[#E5E7EB] pt-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('M11')}
                    className="rounded-full bg-[#111827] px-3.5 py-1.5 text-[11px] font-bold text-white transition-transform active:scale-95"
                  >
                    Paspor M11
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('M04')}
                    className="rounded-full border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-[11px] font-bold text-[#111827] hover:bg-[#EDE9FE]"
                  >
                    Cek Mutu
                  </button>
                </div>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>
    </div>
  );
};
