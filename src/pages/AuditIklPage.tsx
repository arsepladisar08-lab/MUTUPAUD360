import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Save, Send } from 'lucide-react';
import {
  PageHeroHeading,
  SPRING_SNAPPY,
  StaggerContainer,
  StaggerItem,
} from '../components/MotionPrimitives';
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
      <div className="rounded-[26px] border border-[#E5E7EB] bg-white p-8 text-center text-sm text-[#6B7280]">
        Tidak ada audit tersedia untuk peran ini.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeroHeading
        prefix="Cek layanan"
        highlight="PAUD HI"
        suffix="(H01–H08)"
        highlightClass="bg-[#BBF7D0]"
        subtitle="Indikator layanan holistik integratif agregat/anonim (alias I01–I08) tanpa data pribadi anak."
      />

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[26px] border border-[#E5E7EB] bg-white p-5 shadow-soft">
        <div>
          <label htmlFor="ikl-audit-select" className="block text-[11px] font-bold uppercase text-[#6B7280]">
            Pilih Satuan TK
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

        <motion.div
          key={liveIkl.ikl_display}
          initial={{ scale: 0.94 }}
          animate={{ scale: 1 }}
          transition={SPRING_SNAPPY}
          className="flex items-center gap-4 rounded-[22px] bg-[#BBF7D0] px-5 py-3 shadow-soft"
        >
          <div>
            <p className="text-[10px] font-extrabold uppercase text-[#111827]/75">Indeks IKL</p>
            <p className="font-mono text-2xl font-extrabold text-[#111827] tabular-nums">
              {liveIkl.ikl_display}
            </p>
          </div>
          <div className="border-l border-[#111827]/15 pl-4">
            <p className="text-[10px] font-extrabold uppercase text-[#111827]/75">Rendah (0–1)</p>
            <p className="font-mono text-2xl font-extrabold text-[#111827] tabular-nums">
              {liveIkl.low_count}
            </p>
          </div>
        </motion.div>
      </div>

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

      <StaggerContainer className="grid gap-3.5 md:grid-cols-2">
        {IKL_INDICATORS.map((ind) => {
          const val = hScores[ind.code] ?? null;
          return (
            <StaggerItem key={ind.code}>
              <div className="rounded-[26px] border border-[#E5E7EB] bg-white p-4 shadow-soft">
                <div className="flex items-center gap-1.5">
                  <span className="rounded-full bg-[#BBF7D0] px-2.5 py-0.5 font-mono text-xs font-bold text-[#111827]">
                    {ind.code} / {ind.alias_code}
                  </span>
                  {val !== null && val <= 1 && (
                    <span className="rounded-full bg-[#FDE68A] px-2 py-0.5 text-[10px] font-bold text-[#111827]">
                      Rendah
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-xs font-extrabold text-[#111827]">{ind.title}</h3>
                <p className="mt-0.5 text-[11px] text-[#6B7280]">{ind.description}</p>

                <div className="mt-3 flex items-center gap-1.5">
                  {SCORE_OPTIONS.map((opt) => {
                    const selected = val === opt.value;
                    return (
                      <motion.button
                        key={opt.label}
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        transition={SPRING_SNAPPY}
                        disabled={!canEdit}
                        onClick={() => setHScores((prev) => ({ ...prev, [ind.code]: opt.value }))}
                        className={`h-8 flex-1 rounded-full font-mono text-xs font-extrabold transition-colors ${
                          selected
                            ? 'bg-[#15803D] text-white shadow-sm'
                            : 'border border-[#E5E7EB] bg-[#F7F8FC] text-[#374151] hover:bg-[#DCFCE7]'
                        } disabled:opacity-60`}
                      >
                        {opt.label}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerContainer>

      <div className="flex flex-wrap justify-end gap-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          disabled={!canEdit}
          onClick={() => onSaveDraft(current.audit_id, hScores)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#111827] bg-white px-4 py-2 text-xs font-bold text-[#111827] disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          Simpan Draft
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          disabled={!canEdit}
          onClick={() => onSubmitValidation(current.audit_id, hScores)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          Ajukan Validasi
        </motion.button>
      </div>
    </div>
  );
};
