import React from 'react';
import { AlertOctagon, ArrowUpRight, CheckCircle2, Sparkles } from 'lucide-react';
import { NAV_ITEMS } from '../components/AppShell';
import { PriorityBadge } from '../components/PriorityBadge';
import { ScoreDonutCard } from '../components/ScoreDonutCard';
import { APP_DISCLAIMERS, ROLE_METADATA } from '../data/srsMasterData';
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

const MOBILE_HUB_IDS: MenuId[] = ['M04', 'M05', 'M06', 'M07', 'M08', 'M09'];

export const DashboardPage: React.FC<DashboardPageProps> = ({
  session,
  summary,
  audits,
  actions,
  onNavigate,
}) => {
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
    <div className="space-y-6">
      {/* Stitch Mobile Home Hero + 2x3 Pastel Tile Grid (md:hidden) */}
      <section className="space-y-4 md:hidden">
        <div className="rounded-[2rem] bg-[#F3BCEB]/75 p-5 shadow-soft ring-1 ring-[#111827]/5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-[#111827]">
                <Sparkles className="h-3 w-3 text-[#D97706]" />
                {ROLE_METADATA[session.role].label}
              </span>
              <h2 className="mt-2 text-lg font-extrabold text-[#111827]">
                Halo, {session.full_name.split(',')[0]}
              </h2>
              <p className="mt-1 text-xs text-[#374151]">
                Pantau diagnosis mutu, antrean SLA, dan verifikasi aksi 30 hari dari satu layar.
              </p>
            </div>
            {/* Inline SVG Avatar (zero external hotlink) */}
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#111827] font-mono text-sm font-bold text-[#FDE68A]">
              {session.full_name.slice(0, 2).toUpperCase()}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {MOBILE_HUB_IDS.map((id) => {
            const item = NAV_ITEMS.find((n) => n.id === id)!;
            const Icon = item.icon;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`flex flex-col items-start justify-between rounded-3xl p-4 text-left shadow-soft ring-1 ring-[#111827]/5 transition-transform active:scale-[0.98] ${item.tileBg}`}
              >
                <div className="flex w-full items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/90 text-[#111827]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="font-mono text-[10px] font-bold text-[#374151]">{item.id}</span>
                </div>
                <p className="mt-3 text-xs font-extrabold text-[#111827]">{item.label}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* P0 Emergency Alert Banner if any P0 exists */}
      {p0Audits.length > 0 && (
        <section
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-[#991B1B] shadow-sm"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#DC2626] text-white">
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
          <button
            type="button"
            onClick={() => onNavigate('M07')}
            className="inline-flex items-center gap-1 rounded-full bg-[#DC2626] px-4 py-2 text-xs font-bold text-white hover:bg-[#B91C1C]"
          >
            Buka Prioritas Bina (M07)
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </section>
      )}

      {/* 4 Stitch Pastel Donut KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ScoreDonutCard
          title="Rata-rata IKM (QPI)"
          subtitle="Indeks Kesenjangan Mutu (0–100)"
          valueDisplay={summary?.avg_ikm !== null && summary?.avg_ikm !== undefined ? summary.avg_ikm.toFixed(2) : 'BV'}
          percent={summary?.avg_ikm ?? null}
          accentBg="bg-[#EDE9FE]"
          ringColor="#111827"
          footerText={`${summary?.validated_audits ?? 0} dari ${summary?.total_schools ?? 0} TK tervalidasi`}
        />
        <ScoreDonutCard
          title="Rata-rata IKL (PAUD HI)"
          subtitle="Indeks Ketersediaan Layanan"
          valueDisplay={summary?.avg_ikl !== null && summary?.avg_ikl !== undefined ? `${summary.avg_ikl.toFixed(2)}%` : 'BV'}
          percent={summary?.avg_ikl ?? null}
          accentBg="bg-[#DCFCE7]"
          ringColor="#15803D"
          footerText="Skor 0–3 agregat (tanpa PII anak)"
        />
        <ScoreDonutCard
          title="CRT Tindak Lanjut"
          subtitle="Completion & Resolution Rate"
          valueDisplay={summary?.crt_percent !== null && summary?.crt_percent !== undefined ? `${summary.crt_percent.toFixed(2)}%` : 'NA'}
          percent={summary?.crt_percent ?? null}
          accentBg="bg-[#FEF3C7]"
          ringColor="#D97706"
          footerText={`${actions.filter((a) => a.verification_status === 'V4').length} aksi tutup sah (V4)`}
        />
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
      </section>

      {/* Main Analytics Grid: Priority Bar Chart + District Equity Heatmap */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-soft lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-[#111827]">Distribusi Prioritas Bina</h2>
              <p className="text-xs text-[#6B7280]">Klasifikasi nilai mentah IKM (tanpa auto-upgrade overdue)</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('M07')}
              className="rounded-full bg-[#F7F8FC] px-3 py-1 text-xs font-semibold text-[#111827] hover:bg-[#EDE9FE]"
            >
              Lihat Antrean
            </button>
          </div>

          <div className="mt-5 space-y-3">
            {priorityBars.map((b) => {
              const pct = Math.round((b.count / totalForBars) * 100);
              return (
                <div key={b.label}>
                  <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#374151]">{b.label}</span>
                    <span className="font-mono text-[#111827] tabular-nums">{b.count} TK</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-[#F3F4F6]">
                    <div
                      className={`h-full rounded-full ${b.color}`}
                      style={{ width: `${Math.max(b.count > 0 ? 10 : 0, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-soft lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-[#111827]">Peta Ekuitas Antar Kecamatan (E09)</h2>
              <p className="text-xs text-[#6B7280]">Target SRS: Cakupan P1 tepat waktu &gt;= 90%, Equity Gap &lt;= 15 pp</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('M12')}
              className="rounded-full bg-[#F7F8FC] px-3 py-1 text-xs font-semibold text-[#111827] hover:bg-[#EDE9FE]"
            >
              Ekspor M12
            </button>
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
                  <tr key={row.district_name} className="hover:bg-[#F7F8FC]">
                    <td className="py-2.5 pr-3 font-bold text-[#111827]">{row.district_name}</td>
                    <td className="px-2 py-2.5 text-right font-mono tabular-nums">{row.total_schools}</td>
                    <td className="px-2 py-2.5 text-right font-mono tabular-nums">
                      {row.avg_ikm !== null ? row.avg_ikm.toFixed(2) : 'BV'}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono tabular-nums text-[#15803D]">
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

      {/* Recent Audits & Action Summary */}
      <section className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-[#111827]">Ringkasan Satuan TK Terkini</h2>
            <p className="text-xs text-[#6B7280]">Klik sekolah untuk membuka Paspor Mutu (M11) atau Audit (M04)</p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6B7280]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" />
            {APP_DISCLAIMERS.nonOfficial}
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {audits.map((a) => (
            <div
              key={a.audit_id}
              className="flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-extrabold text-[#111827]">{a.school_name}</p>
                  <PriorityBadge level={a.priority_level} compact />
                </div>
                <p className="mt-0.5 font-mono text-[11px] text-[#6B7280]">
                  {a.npsn} • {a.district_name}
                </p>
                <div className="mt-3 flex items-center gap-3 font-mono text-xs tabular-nums">
                  <span className="rounded-lg bg-[#EDE9FE] px-2 py-1 font-bold text-[#111827]">
                    IKM: {a.ikm_display}
                  </span>
                  <span className="rounded-lg bg-[#DCFCE7] px-2 py-1 font-bold text-[#15803D]">
                    IKL: {a.ikl_display}
                  </span>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 border-t border-[#E5E7EB] pt-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('M11')}
                  className="rounded-full bg-[#111827] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#1F2937]"
                >
                  Paspor M11
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('M04')}
                  className="rounded-full border border-[#E5E7EB] bg-white px-3 py-1 text-[11px] font-semibold text-[#111827] hover:bg-[#EDE9FE]"
                >
                  Cek Mutu
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
