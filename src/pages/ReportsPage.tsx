import React from 'react';
import { Download, FileSpreadsheet, Printer, ShieldAlert } from 'lucide-react';
import { APP_DISCLAIMERS } from '../data/srsMasterData';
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
  isDemoMode,
  onLogExport,
}) => {
  const canExport = session.role !== 'KEPALA_TK';

  const downloadCsv = async (format: 'CSV' | 'EXCEL_CSV') => {
    await onLogExport(format);
    const nowIso = new Date().toISOString();
    const metaLines = [
      `# MUTU PAUD 360+ — LAPORAN AGREGAT`,
      `# LABEL DATA: ${isDemoMode ? 'DATA DUMMY — MODE SIMULASI INNOVATHON' : 'DATA PRODUKSI'}`,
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

    const content = (format === 'EXCEL_CSV' ? '\uFEFF' : '') + [...metaLines, header, ...rows].join('\n');
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mutu-paud-360-${isDemoMode ? 'DATA-DUMMY' : 'laporan'}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {!canExport && (
        <div className="flex items-start gap-2.5 rounded-3xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-xs text-[#991B1B]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Ekspor laporan agregat lintas kecamatan hanya tersedia untuk peran <strong>Admin Dispendik, Koordinator, Pengawas, atau Pimpinan</strong>. Kepala TK dapat mencetak Paspor Mutu sekolah sendiri melalui menu <strong>M11</strong>.
          </p>
        </div>
      )}

      <section className="rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-[#111827]">
              Pusat Ekspor Laporan Agregat (M12)
            </h2>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              Setiap berkas ekspor wajib menyertakan metadata periode, versi rumus (<code className="font-mono">DISPENDIK-02-v1.0</code>), waktu generasi, dan label{' '}
              <strong className="text-[#92400E]">{isDemoMode ? 'DATA DUMMY' : 'DATA PRODUKSI'}</strong>.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <button
            type="button"
            disabled={!canExport}
            onClick={() => downloadCsv('CSV')}
            className="flex flex-col items-start rounded-3xl border border-[#E5E7EB] bg-[#EDE9FE]/60 p-5 text-left transition-colors hover:bg-[#D8D0FF] disabled:opacity-50"
          >
            <Download className="h-5 w-5 text-[#111827]" />
            <p className="mt-3 text-sm font-extrabold text-[#111827]">Unduh CSV Standar</p>
            <p className="mt-1 text-xs text-[#374151]">Siap olah analitik + header metadata SRS.</p>
          </button>

          <button
            type="button"
            disabled={!canExport}
            onClick={() => downloadCsv('EXCEL_CSV')}
            className="flex flex-col items-start rounded-3xl border border-[#E5E7EB] bg-[#DCFCE7]/70 p-5 text-left transition-colors hover:bg-[#BBF7D0] disabled:opacity-50"
          >
            <FileSpreadsheet className="h-5 w-5 text-[#15803D]" />
            <p className="mt-3 text-sm font-extrabold text-[#111827]">Unduh Excel (UTF-8 BOM)</p>
            <p className="mt-1 text-xs text-[#374151]">Langsung rapi dibuka di Microsoft Excel.</p>
          </button>

          <button
            type="button"
            disabled={!canExport}
            onClick={async () => {
              await onLogExport('PDF_PRINT');
              window.print();
            }}
            className="flex flex-col items-start rounded-3xl border border-[#E5E7EB] bg-[#FCE7F3]/70 p-5 text-left transition-colors hover:bg-[#F3BCEB] disabled:opacity-50"
          >
            <Printer className="h-5 w-5 text-[#111827]" />
            <p className="mt-3 text-sm font-extrabold text-[#111827]">Cetak Ringkasan PDF</p>
            <p className="mt-1 text-xs text-[#374151]">Cetak rekap lintas kecamatan dengan label DATA DUMMY.</p>
          </button>
        </div>
      </section>
    </div>
  );
};
