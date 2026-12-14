import React from 'react';
import { ACTIVE_CYCLE_LABEL } from '../lib/plainLanguage';

interface PrintFormalHeaderProps {
  documentTitle: string;
  documentSubtitle: string;
  documentCode?: string;
  scopeLabel?: string;
}

/**
 * Kop dokumen formal khusus cetak PDF dengan identitas MUTU PAUD 360+.
 * Hanya muncul saat dicetak (hidden di layar, tampil rapi saat @media print).
 */
export const PrintFormalHeader: React.FC<PrintFormalHeaderProps> = ({
  documentTitle,
  documentSubtitle,
  documentCode = 'DOK-MP360',
  scopeLabel = 'Satuan PAUD (PAUD / KB / TK)',
}) => {
  const printedDate = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <header className="print-only mb-6 border-b-[3px] border-double border-[#111827] pb-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {/* Formal Identity Mark MUTU PAUD 360+ */}
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[#111827] bg-[#EDE9FE]">
            <svg
              viewBox="0 0 64 64"
              className="h-9 w-9"
              aria-hidden="true"
            >
              <circle cx="32" cy="32" r="24" fill="none" stroke="#111827" strokeWidth="4" />
              <path
                d="M20 34l8 8 16-18"
                fill="none"
                stroke="#15803D"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#4B5563]">
              Sistem Pendukung Pembinaan Satuan Pendidikan Anak Usia Dini
            </p>
            <h1 className="text-xl font-extrabold tracking-tight text-[#111827]">
              MUTU PAUD 360+
            </h1>
            <p className="text-xs font-semibold text-[#374151]">
              {scopeLabel} • {ACTIVE_CYCLE_LABEL}
            </p>
          </div>
        </div>

        <div className="text-right text-xs text-[#374151]">
          <p className="font-mono font-bold text-[#111827]">{documentCode}</p>
          <p className="mt-0.5">Tanggal Cetak: {printedDate}</p>
        </div>
      </div>

      <div className="mt-4 rounded-xl bg-[#F3F4F6] px-4 py-2.5">
        <h2 className="text-base font-extrabold uppercase tracking-wide text-[#111827]">
          {documentTitle}
        </h2>
        <p className="mt-0.5 text-xs text-[#374151]">{documentSubtitle}</p>
      </div>
    </header>
  );
};

interface PrintFormalFooterProps {
  leftRole?: string;
  leftName?: string;
  rightRole?: string;
  rightName?: string;
  disclaimer?: string;
}

export const PrintFormalFooter: React.FC<PrintFormalFooterProps> = ({
  leftRole = 'Kepala Satuan PAUD',
  leftName = '( ........................................ )',
  rightRole = 'Pengawas PAUD / Pejabat Berwenang',
  rightName = '( ........................................ )',
  disclaimer = 'Dokumen ini dicetak secara otomatis melalui sistem MUTU PAUD 360+ untuk keperluan pendampingan dan peningkatan mutu satuan PAUD.',
}) => {
  return (
    <footer className="print-only mt-8 break-inside-avoid border-t border-[#9CA3AF] pt-5 text-xs text-[#111827]">
      <div className="grid grid-cols-2 gap-8 text-center">
        <div>
          <p className="font-semibold">Mengetahui,</p>
          <p className="font-bold">{leftRole}</p>
          <div className="h-16" />
          <p className="font-bold">{leftName}</p>
        </div>
        <div>
          <p className="font-semibold">Diperiksa dan Disahkan,</p>
          <p className="font-bold">{rightRole}</p>
          <div className="h-16" />
          <p className="font-bold">{rightName}</p>
        </div>
      </div>
      <p className="mt-5 border-t border-[#E5E7EB] pt-2.5 text-center text-[10px] text-[#4B5563]">
        {disclaimer}
      </p>
    </footer>
  );
};
