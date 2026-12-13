import React from 'react';
import { motion } from 'framer-motion';
import { Download, FileSpreadsheet, Printer, ShieldAlert } from 'lucide-react';
import { PageHeroHeading, SPRING_SNAPPY } from '../components/MotionPrimitives';
import { PriorityBadge } from '../components/PriorityBadge';
import { APP_DISCLAIMERS } from '../data/srsMasterData';
import { IS_LIVE_BACKEND } from '../lib/gasClient';
import type { AuditRecord, QueueRecord, UserSession } from '../types/mutu';

interface ReportsPageProps {
  session: UserSession;
  audits: AuditRecord[];
  queues: QueueRecord[];
  isDemoMode: boolean;
  onLogExport: (format: 'CSV' | 'EXCEL_CSV' | 'PDF_PRINT') => Promise<void>;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({
  session,
  audits,
  queues,
  isDemoMode: _isDemoMode,
  onLogExport,
}) => {
  const canExport = session.role !== 'KEPALA_TK';
  const generatedLabel = new Date().toLocaleString('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
  });

  const downloadCsv = async (format: 'CSV' | 'EXCEL_CSV') => {
    await onLogExport(format);
    const nowIso = new Date().toISOString();
    const metaLines = [
      `# MUTU PAUD 360+ — LAPORAN AGREGAT`,
      `# SISTEM: MUTU PAUD 360+ — DISPENDIK-02`,
      `# SUMBER DATA: ${IS_LIVE_BACKEND ? 'DATA_RIIL' : 'DATA_UJI'}`,
      `# VERSI RUMUS: DISPENDIK-02-v1.0 (SRS Draft 1.0)`,
      `# PERIODE: Semester Ganjil 2026/2027`,
      `# WAKTU GENERASI: ${nowIso}`,
      `# BATASAN: ${APP_DISCLAIMERS.nonOfficial}`,
      '',
    ];
    const header = [
      'audit_id',
      'school_id',
      'npsn',
      'school_name',
      'district_name',
      'status',
      'priority_level',
      'ikm_display',
      'ikl_display',
      'low_ikl_count',
      'wt_days',
      'overdue_days',
      'e05_score',
    ].join(',');

    const rows = audits.map((a) => {
      const q = queues.find((item) => item.audit_id === a.audit_id);
      return [
        a.audit_id,
        a.school_id,
        a.npsn,
        `"${a.school_name.replace(/"/g, '""')}"`,
        a.district_name,
        a.status,
        a.priority_level,
        a.ikm_display,
        a.ikl_display,
        a.low_ikl_count,
        q?.wt_days ?? '',
        q?.overdue_days ?? '',
        q?.e05_score ?? '',
      ].join(',');
    });

    const content =
      (format === 'EXCEL_CSV' ? '\uFEFF' : '') + [...metaLines, header, ...rows].join('\n');
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mutu-paud-360-laporan-agregat.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = async () => {
    await onLogExport('PDF_PRINT');
    setTimeout(() => {
      window.print();
    }, 120);
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <PageHeroHeading
          prefix="Pusat"
          highlight="laporan agregat"
          highlightClass="bg-[#FCE7F3]"
          subtitle="Setiap ekspor menyertakan periode, versi rumus DISPENDIK-02-v1.0, dan waktu generasi laporan."
        />
      </div>

      {!canExport && (
        <div className="no-print flex items-start gap-2.5 rounded-[26px] border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-xs text-[#991B1B]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Ekspor laporan agregat lintas kecamatan hanya tersedia untuk peran{' '}
            <strong>Admin Dispendik, Koordinator, Pengawas, atau Pimpinan</strong>. Kepala TK dapat
            mencetak Paspor Mutu sekolah sendiri melalui menu <strong>M11</strong>.
          </p>
        </div>
      )}

      <section className="no-print rounded-[26px] border border-[#E5E7EB] bg-white p-6 shadow-soft">
        <div className="grid gap-4 sm:grid-cols-3">
          <motion.button
            type="button"
            whileHover={{ y: -4, scale: 1.015 }}
            whileTap={{ scale: 0.97 }}
            transition={SPRING_SNAPPY}
            disabled={!canExport}
            onClick={() => void downloadCsv('CSV')}
            className="flex flex-col items-start rounded-[26px] bg-[#D8D0FF] p-5 text-left shadow-soft disabled:opacity-50"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#111827]">
              <Download className="h-5 w-5" />
            </span>
            <p className="mt-4 text-sm font-extrabold text-[#111827]">Unduh CSV Standar</p>
            <p className="mt-1 text-xs text-[#111827]/75">
              Siap olah analitik + header metadata SRS.
            </p>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -4, scale: 1.015 }}
            whileTap={{ scale: 0.97 }}
            transition={SPRING_SNAPPY}
            disabled={!canExport}
            onClick={() => void downloadCsv('EXCEL_CSV')}
            className="flex flex-col items-start rounded-[26px] bg-[#BBF7D0] p-5 text-left shadow-soft disabled:opacity-50"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#15803D]">
              <FileSpreadsheet className="h-5 w-5" />
            </span>
            <p className="mt-4 text-sm font-extrabold text-[#111827]">Unduh Excel (UTF-8 BOM)</p>
            <p className="mt-1 text-xs text-[#111827]/75">
              Langsung rapi dibuka di Microsoft Excel.
            </p>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -4, scale: 1.015 }}
            whileTap={{ scale: 0.97 }}
            transition={SPRING_SNAPPY}
            disabled={!canExport}
            onClick={() => void handlePrint()}
            className="flex flex-col items-start rounded-[26px] bg-[#F3BCEB] p-5 text-left shadow-soft disabled:opacity-50"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#111827]">
              <Printer className="h-5 w-5" />
            </span>
            <p className="mt-4 text-sm font-extrabold text-[#111827]">Cetak Ringkasan PDF</p>
            <p className="mt-1 text-xs text-[#111827]/75">
              Cetak tabel rekap lintas kecamatan siap arsip PDF.
            </p>
          </motion.button>
        </div>
      </section>

      {/* Printable Executive Aggregate Report Table */}
      <article className="rounded-[26px] border border-[#E5E7EB] bg-white p-6 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E7EB] pb-4">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
              MUTU PAUD 360+ • VERSI RUMUS DISPENDIK-02-v1.0
            </p>
            <h2 className="mt-1 text-base font-extrabold text-[#111827]">
              Rekapitulasi Agregat Mutu &amp; Prioritas Bina Satuan TK
            </h2>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              Periode Semester Ganjil 2026/2027 • Dicetak: {generatedLabel} • Sumber:{' '}
              {IS_LIVE_BACKEND ? 'DATA_RIIL' : 'DATA_UJI'}
            </p>
          </div>
          <span className="rounded-full bg-[#EDE9FE] px-3 py-1 font-mono text-xs font-extrabold text-[#111827]">
            {audits.length} Satuan TK
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-[11px] uppercase tracking-wider text-[#6B7280]">
                <th className="py-2.5 pr-3">Satuan TK</th>
                <th className="px-2 py-2.5">Kecamatan</th>
                <th className="px-2 py-2.5">Prioritas</th>
                <th className="px-2 py-2.5 text-right">IKM</th>
                <th className="px-2 py-2.5 text-right">IKL</th>
                <th className="px-2 py-2.5 text-right">WT / Overdue</th>
                <th className="py-2.5 pl-2 text-right">E05</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]/70">
              {audits.map((a) => {
                const q = queues.find((item) => item.audit_id === a.audit_id);
                return (
                  <tr key={a.audit_id}>
                    <td className="py-2.5 pr-3">
                      <p className="font-extrabold text-[#111827]">{a.school_name}</p>
                      <p className="font-mono text-[10px] text-[#6B7280]">{a.npsn}</p>
                    </td>
                    <td className="px-2 py-2.5 text-[#374151]">{a.district_name}</td>
                    <td className="px-2 py-2.5">
                      <PriorityBadge level={a.priority_level} compact />
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono font-bold tabular-nums">
                      {a.ikm_display}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono font-bold text-[#15803D] tabular-nums">
                      {a.ikl_display}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono tabular-nums">
                      {q?.wt_days !== null && q?.wt_days !== undefined
                        ? `${q.wt_days}h / ${q.overdue_days}h`
                        : '—'}
                    </td>
                    <td className="py-2.5 pl-2 text-right font-mono font-bold tabular-nums">
                      {q?.e05_score ?? '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-4 border-t border-[#E5E7EB] pt-3 text-[11px] text-[#6B7280]">
          {APP_DISCLAIMERS.nonOfficial}
        </p>
      </article>
    </div>
  );
};
