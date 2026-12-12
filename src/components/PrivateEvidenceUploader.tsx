import React, { useState } from 'react';
import { Lock, ShieldAlert, UploadCloud } from 'lucide-react';
import { APP_DISCLAIMERS } from '../data/srsMasterData';

interface PrivateEvidenceUploaderProps {
  disabled?: boolean;
  onUpload: (meta: { fileName: string; mimeType: string; sizeKb: number; piiChecked: boolean }) => Promise<void>;
}

export const PrivateEvidenceUploader: React.FC<PrivateEvidenceUploaderProps> = ({
  disabled = false,
  onUpload,
}) => {
  const [piiConfirmed, setPiiConfirmed] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedName, setSelectedName] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!piiConfirmed) return;
    setSelectedName(file.name);
    setUploading(true);
    try {
      await onUpload({
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
        piiChecked: true,
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2]/60 p-4">
      <div className="flex items-start gap-2.5">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
        <div className="text-xs text-[#991B1B]">
          <p className="font-bold">Perlindungan Data Anak (Anti-PII) &amp; Drive PRIVATE</p>
          <p className="mt-0.5 leading-relaxed">{APP_DISCLAIMERS.antiPiiChild}</p>
        </div>
      </div>

      <label className="mt-3 flex cursor-pointer items-start gap-2 text-xs font-medium text-[#111827]">
        <input
          type="checkbox"
          checked={piiConfirmed}
          disabled={disabled}
          onChange={(e) => setPiiConfirmed(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[#111827] text-[#111827] focus:ring-[#111827]"
        />
        <span>
          Saya memastikan berkas ini bersifat agregat/anonim dan <strong>tidak memuat nama anak, NIK, atau rekam medis individu</strong>.
        </span>
      </label>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <label
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
            piiConfirmed && !disabled && !uploading
              ? 'cursor-pointer bg-[#111827] text-white hover:bg-[#1F2937]'
              : 'cursor-not-allowed bg-[#E5E7EB] text-[#6B7280]'
          }`}
        >
          <UploadCloud className="h-4 w-4" aria-hidden="true" />
          <span>{uploading ? 'Mengunggah (PRIVATE)...' : 'Pilih Berkas Bukti (PDF / JPG / PNG)'}</span>
          <input
            type="file"
            accept=".pdf,image/png,image/jpeg"
            disabled={!piiConfirmed || disabled || uploading}
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>

        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-[#374151] ring-1 ring-[#E5E7EB]">
          <Lock className="h-3 w-3 text-[#15803D]" aria-hidden="true" />
          PRIVATE DRIVE
        </span>
      </div>

      {selectedName && (
        <p className="mt-2 font-mono text-[11px] text-[#374151]">
          Terakhir dipilih: {selectedName}
        </p>
      )}
    </div>
  );
};
