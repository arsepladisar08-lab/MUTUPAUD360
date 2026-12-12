import React, { useMemo, useState } from 'react';
import { Save, Send } from 'lucide-react';
import { PrivateEvidenceUploader } from '../components/PrivateEvidenceUploader';
import { IKL_INDICATORS } from '../data/srsMasterData';
import { calculateIKL } from '../lib/mutuEngine';
import type { AuditRecord, ScoreValue, UserSession } from '../types/mutu';

interface AuditIklPageProps {
  session: UserSession;
  audits: AuditRecord[];
  selectedAuditId: string;
  onSelectAudit: (id: string) => void;
  onSaveDraft: (auditId: string, hScores: Record<string, ScoreValue>) => Promise<void>;
  onSubmitValidation: (auditId: string, hScores: Record<string, ScoreValue>) => Promise<void>;
  onUploadEvidence: (payload: {
    school_id: string;
    audit_id: string;
    file_name: string;
    mime_type: string;
    size_kb: number;
    pii_checked: boolean;
  }) => Promise<void>;
}

const SCORE_OPTIONS: { value: ScoreValue; label: string }[] = [
  { value: 0, label: '0' },
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: null, label: 'BV' },
];

export const AuditIklPage: React.FC<AuditIklPageProps> = ({
  session,
  audits,
  selectedAuditId,
  onSelectAudit,
  onSaveDraft,
  onSubmitValidation,
  onUploadEvidence,
}) => {
  const current = audits.find((a) => a.audit_id === selectedAuditId) ?? audits[0];
  const [hScores, setHScores] = useState<Record<string, ScoreValue>>(current?.h_scores ?? {});

  React.useEffect(() => {
    if (current) setHScores(current.h_scores);
  }, [current?.audit_id]);

  const liveIkl = useMemo(() => calculateIKL(hScores), [hScores]);
  const canEdit = session.role === 'PENGAWAS' || session.role === 'KEPALA_TK';

  if (!current) {
    return (
      <div className="rounded-3xl border border-[#E5E7EB] bg-white p-8 text-center text-sm text-[#6B7280]">
        Tidak ada audit tersedia untuk peran ini.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-soft">
        <div>
          <label htmlFor="ikl-audit-select" className="block text-[11px] font-bold uppercase text-[#6B7280]">
            Pilih Satuan TK (Cek Layanan H01–H08 / Alias I01–I08)
          </label>
          <select
            id="ikl-audit-select"
            value={current.audit_id}
            onChange={(e) => onSelectAudit(e.target.value)}
            className="mt-1 rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 text-xs font-bold text-[#111827]"
          >
            {audits.map((a) => (
              <option key={a.audit_id} value={a.audit_id}>
                {a.school_name} ({a.audit_id})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-4 rounded-2xl bg-[#DCFCE7] px-5 py-3">
          <div>
            <p className="text-[10px] font-bold uppercase text-[#15803D]">Indeks IKL</p>
            <p className="font-mono text-2xl font-extrabold text-[#111827] tabular-nums">
              {liveIkl.ikl_display}
            </p>
          </div>
          <div className="border-l border-[#15803D]/20 pl-4">
            <p className="text-[10px] font-bold uppercase text-[#15803D]">Indikator Rendah (0–1)</p>
            <p className="font-mono text-2xl font-extrabold text-[#111827] tabular-nums">
              {liveIkl.low_count}
            </p>
          </div>
        </div>
      </div>

      {/* Anti-PII Private Uploader */}
      <PrivateEvidenceUploader
        disabled={!canEdit}
        onUpload={async (meta) => {
          await onUploadEvidence({
            school_id: current.school_id,
            audit_id: current.audit_id,
            file_name: meta.fileName,
            mime_type: meta.mimeType,
            size_kb: meta.sizeKb,
            pii_checked: meta.piiChecked,
          });
        }}
      />

      {/* H01-H08 / I01-I08 Cards */}
      <div className="grid gap-3 md:grid-cols-2">
        {IKL_INDICATORS.map((ind) => {
          const val = hScores[ind.code] ?? null;
          return (
            <div
              key={ind.code}
              className="rounded-3xl border border-[#E5E7EB] bg-white p-4 shadow-soft"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full bg-[#BBF7D0] px-2.5 py-0.5 font-mono text-xs font-bold text-[#111827]">
                      {ind.code} / {ind.alias_code}
                    </span>
                    {val !== null && val <= 1 && (
                      <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold text-[#92400E]">
                        Rendah
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-xs font-extrabold text-[#111827]">{ind.title}</h3>
                  <p className="mt-0.5 text-[11px] text-[#6B7280]">{ind.description}</p>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-1.5">
                {SCORE_OPTIONS.map((opt) => {
                  const selected = val === opt.value;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={!canEdit}
                      onClick={() => setHScores((prev) => ({ ...prev, [ind.code]: opt.value }))}
                      className={`h-8 flex-1 rounded-full font-mono text-xs font-bold transition-colors ${
                        selected
                          ? 'bg-[#15803D] text-white'
                          : 'border border-[#E5E7EB] bg-[#F7F8FC] text-[#374151] hover:bg-[#DCFCE7]'
                      } disabled:opacity-60`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          disabled={!canEdit}
          onClick={() => onSaveDraft(current.audit_id, hScores)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#111827] bg-white px-4 py-2 text-xs font-bold text-[#111827] disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          Simpan Draft
        </button>
        <button
          type="button"
          disabled={!canEdit}
          onClick={() => onSubmitValidation(current.audit_id, hScores)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          Ajukan Validasi
        </button>
      </div>
    </div>
  );
};
