import React, { useState } from 'react';
import { Lock, ShieldAlert, UploadCloud } from 'lucide-react';
import { APP_DISCLAIMERS } from '../data/srsMasterData';

export interface UploadedEvidenceMeta {
  fileName: string;
  mimeType: string;
  sizeKb: number;
  base64Data: string;
  piiChecked: boolean;
}

interface PrivateEvidenceUploaderProps {
  disabled?: boolean;
  helperText?: string;
  onUpload: (meta: UploadedEvidenceMeta) => Promise<void>;
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Gagal membaca isi berkas.'));
    reader.readAsDataURL(file);
  });
}

export const PrivateEvidenceUploader: React.FC<PrivateEvidenceUploaderProps> = ({
  disabled = false,
  helperText,
  onUpload,
}) => {
  const [piiConfirmed, setPiiConfirmed] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !piiConfirmed) return;

    setErrorMsg(null);
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Ukuran berkas melebihi batas 5 MB. Pilih berkas yang lebih kecil.');
      e.target.value = '';
      return;
    }

    setSelectedName(file.name);
    setUploading(true);
    try {
      const base64Data = await readFileAsBase64(file);
      await onUpload({
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
        base64Data,
        piiChecked: true,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membaca berkas.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2]/60 p-4">
      <div className="flex items-start gap-2.5">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
        <div className="text-sm text-[#991B1B]">
          <p className="font-bold">Perlindungan Data Pribadi Anak &amp; Penyimpanan Terbatas</p>
          <p className="mt-0.5 leading-relaxed">{APP_DISCLAIMERS.antiPiiChild}</p>
          {helperText && (
            <p className="mt-1 text-xs font-medium text-[#7F1D1D]">{helperText}</p>
          )}
        </div>
      </div>

      <label className="mt-3 flex cursor-pointer items-start gap-2.5 text-sm font-medium text-[#111827]">
        <input
          type="checkbox"
          checked={piiConfirmed}
          onChange={(e) => setPiiConfirmed(e.target.checked)}
          className="mt-1 h-4 w-4 rounded border-[#CBD5E1] text-[#059669] focus:ring-[#059669]"
        />
        <span>
          Saya memastikan berkas ini adalah bukti umum lembaga dan{' '}
          <strong>tidak memuat nama, foto wajah, atau data medis anak</strong>.
        </span>
      </label>

      {errorMsg && (
        <p className="mt-2 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-[#DC2626]">
          {errorMsg}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
            piiConfirmed && !disabled && !uploading
              ? 'bg-[#111827] text-white hover:bg-[#1F2937]'
              : 'cursor-not-allowed bg-[#E5E7EB] text-[#6B7280]'
          }`}
        >
          <UploadCloud className="h-4 w-4" aria-hidden="true" />
          <span>{uploading ? 'Mengirim berkas...' : 'Pilih Berkas Bukti (PDF / JPG / PNG)'}</span>
          <input
            type="file"
            accept=".pdf,image/jpeg,image/png,image/webp"
            disabled={!piiConfirmed || disabled || uploading}
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B7280]">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          Hanya dapat dilihat petugas berwenang (maks. 5 MB)
        </span>

        {selectedName && (
          <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#111827]">
            Berkas terakhir: {selectedName}
          </span>
        )}
      </div>
    </div>
  );
};
