import React from 'react';
import { motion } from 'framer-motion';
import { FileSpreadsheet, Printer } from 'lucide-react';
import { PageHeroHeading } from '../components/MotionPrimitives';
import { PrintFormalFooter, PrintFormalHeader } from '../components/PrintFormalHeader';
import { PriorityBadge } from '../components/PriorityBadge';
import {
  ACTIVE_CYCLE_LABEL,
  describeIklService,
  describeIkmGap,
  formatAuditStatus,
  formatDecimalId,
  formatOverdueLabel,
  formatPercentId,
  ROLE_LABELS,
} from '../lib/plainLanguage';
import type { AuditRecord, QueueRecord, UserSession } from '../types/mutu';

interface ReportsPageProps {
  session: UserSession;
  audits: AuditRecord[];
  queues: QueueRecord[];
  isDemoMode: boolean;
  onLogExport: (format: 'EXCEL_CSV' | 'PDF_PRINT') => Promise<void>;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({
  session,
  audits,
  queues,
  onLogExport,
}) => {
  const downloadExcelCsv = async () => {
    const header = [
      'Nama Satuan / Sekolah',
      'Status Penilaian',
      'Nilai Masalah Mutu',
      'Kategori Mutu',
      'Kelengkapan Layanan (%)',
      'Kategori Layanan',
      'Tingkat Pembinaan',
      'Status Waktu',
    ].join(',');

    const rows = audits.map((a) => {
      const q = queues.find((item) => item.school_id === a.school_id);
      const statusWaktu = q
        ? formatOverdueLabel(q.overdue_days, q.wt_days ?? 0, q.sla_days ?? 60)
        : 'Belum masuk antrean';
      return [
        `"${a.school_name.replace(/"/g, '""')}"`,
        `"${formatAuditStatus(a.status)}"`,
        `"${formatDecimalId(a.ikm_raw)}"`,
        `"${describeIkmGap(a.ikm_raw)}"`,
        `"${formatPercentId(a.ikl_raw)}"`,
        `"${describeIklService(a.ikl_raw)}"`,
        `"${a.priority_level}"`,
        `"${statusWaktu}"`,
      ].join(',');
    });

    const content = '\uFEFF' + [header, ...rows].join('\n');
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan_mutu_paud_360_excel.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    await onLogExport('EXCEL_CSV');
  };

  const handlePrint = async () => {
    await onLogExport('PDF_PRINT');
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <PageHeroHeading
          prefix="Laporan &"
          highlight="unduhan resmi"
          highlightClass="bg-[#FCE7F3]"
          subtitle="Unduh rekapitulasi mutu satuan pendidikan (PAUD, KB, dan TK) dalam format Excel atau cetak dokumen resmi PDF."
        />
      </div>

      {/* Only 2 export options: CSV untuk Excel & Cetak Laporan PDF */}
      <div className="no-print grid gap-4 sm:grid-cols-2">
        <motion.button
          type="button"
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => void downloadExcelCsv()}
          className="stitch-bento-card flex flex-col justify-between border border-[#E5E7EB] bg-white p-6 text-left shadow-soft hover:bg-[#DCFCE7]/40"
        >
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#15803D]">
              <FileSpreadsheet className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-base font-extrabold text-[#111827]">
              Unduh CSV untuk Excel
            </h2>
            <p className="mt-1 text-sm text-[#4B5563]">
              Berkas tabel siap dibuka langsung di Microsoft Excel atau Google Sheets dengan kolom
              berbahasa Indonesia yang rapi.
            </p>
          </div>
          <span className="mt-4 inline-flex w-fit rounded-full bg-[#15803D] px-4 py-1.5 text-xs font-bold text-white">
            Unduh Berkas Excel (.csv)
          </span>
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => void handlePrint()}
          className="stitch-bento-card flex flex-col justify-between border border-[#E5E7EB] bg-white p-6 text-left shadow-soft hover:bg-[#EDE9FE]/40"
        >
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#5B21B6]">
              <Printer className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-base font-extrabold text-[#111827]">
              Cetak Laporan Formal (PDF)
            </h2>
            <p className="mt-1 text-sm text-[#4B5563]">
              Mencetak rekapitulasi lengkap berformat dokumen resmi A4 dengan kop MUTU PAUD 360+ dan
              kolom pengesahan.
            </p>
          </div>
          <span className="mt-4 inline-flex w-fit rounded-full bg-[#111827] px-4 py-1.5 text-xs font-bold text-white">
            Cetak / Simpan PDF
          </span>
        </motion.button>
      </div>

      {/* Printable Formal Report Section */}
      <article className="rounded-[28px] border border-[#E5E7EB] bg-white p-6 shadow-soft sm:p-8">
        <PrintFormalHeader
          documentTitle="Laporan Rekapitulasi Mutu & Pembinaan Satuan Pendidikan"
          documentSubtitle={`Ringkasan kondisi mutu pendidikan dan kelengkapan layanan anak seluruh jenjang (PAUD, KB, dan TK) — ${ACTIVE_CYCLE_LABEL}.`}
          documentCode="LAP-MP360-2026"
          scopeLabel={`Dicetak oleh: ${session.full_name} (${ROLE_LABELS[session.role]})`}
        />

        <div className="no-print mb-4 border-b border-[#E5E7EB] pb-3">
          <h2 className="text-lg font-extrabold text-[#111827]">
            Pratinjau Rekapitulasi Satuan Pendidikan ({ACTIVE_CYCLE_LABEL})
          </h2>
          <p className="text-sm text-[#4B5563]">
            Tabel di bawah ini otomatis diformat dengan kop resmi MUTU PAUD 360+ saat dicetak ke PDF.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7F8FC] text-xs uppercase text-[#374151]">
              <tr>
                <th className="px-4 py-3">No.</th>
                <th className="px-4 py-3">Nama Satuan / Sekolah</th>
                <th className="px-4 py-3">Kondisi Mutu</th>
                <th className="px-4 py-3">Layanan Anak</th>
                <th className="px-4 py-3">Status Penilaian</th>
                <th className="px-4 py-3">Prioritas &amp; Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {audits.map((a, idx) => {
                const q = queues.find((item) => item.school_id === a.school_id);
                return (
                  <tr key={a.audit_id}>
                    <td className="px-4 py-3 font-mono text-xs">{idx + 1}</td>
                    <td className="px-4 py-3 font-bold text-[#111827]">{a.school_name}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#111827]">{describeIkmGap(a.ikm_raw)}</p>
                      <p className="text-xs text-[#6B7280]">Nilai: {formatDecimalId(a.ikm_raw)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#15803D]">{describeIklService(a.ikl_raw)}</p>
                      <p className="text-xs text-[#6B7280]">{formatPercentId(a.ikl_raw)}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-[#374151]">
                      {formatAuditStatus(a.status)}
                    </td>
                    <td className="px-4 py-3">
                      <PriorityBadge level={a.priority_level} compact />
                      {q && (
                        <p className="mt-1 text-xs text-[#4B5563]">
                          {formatOverdueLabel(q.overdue_days, q.wt_days ?? 0, q.sla_days ?? 60)}
                        </p>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <PrintFormalFooter
          leftRole="Pembuat Laporan"
          leftName={session.full_name}
          rightRole="Pimpinan / Kepala Bidang PAUD"
        />
      </article>
    </div>
  );
};
