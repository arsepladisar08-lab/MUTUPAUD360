import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertOctagon, Calculator, ChevronLeft, Save, Send } from 'lucide-react';
import {
  PageHeroHeading,
  SPRING_SNAPPY,
  StaggerContainer,
  StaggerItem,
} from '../components/MotionPrimitives';
import { AuditStatusBadge, PriorityBadge } from '../components/PriorityBadge';
import { QPI_INDICATORS } from '../data/srsMasterData';
import { calculateIKM, classifyPriority, QPI_DIMENSION_GROUPS } from '../lib/mutuEngine';
import type { AuditRecord, ScoreValue, UserSession } from '../types/mutu';

interface AuditQpiPageProps {
  session: UserSession;
  audits: AuditRecord[];
  selectedAuditId: string;
  onSelectAudit: (id: string) => void;
  onSaveDraft: (auditId: string, qScores: Record<string, ScoreValue>, notes: string) => Promise<void>;
  onSubmitValidation: (auditId: string, qScores: Record<string, ScoreValue>, notes: string) => Promise<void>;
  onEscalateP0: (auditId: string, reason: string) => Promise<void>;
  onBack: () => void;
}

const SCORE_OPTIONS: { value: ScoreValue; label: string }[] = [
  { value: 0, label: '0' },
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: null, label: 'BV' },
];

export const AuditQpiPage: React.FC<AuditQpiPageProps> = ({
  session,
  audits,
  selectedAuditId,
  onSelectAudit,
  onSaveDraft,
  onSubmitValidation,
  onEscalateP0,
  onBack,
}) => {
  const current = audits.find((a) => a.audit_id === selectedAuditId) ?? audits[0];
  const [activeDim, setActiveDim] = useState<string>(QPI_DIMENSION_GROUPS[0].key);
  const [localScores, setLocalScores] = useState<Record<string, ScoreValue>>(
    current?.q_scores ?? {}
  );
  const [notes, setNotes] = useState(current?.notes ?? '');
  const [p0Reason, setP0Reason] = useState('');
  const [showP0Box, setShowP0Box] = useState(false);
  const [previewComputed, setPreviewComputed] = useState(false);

  React.useEffect(() => {
    if (current) {
      setLocalScores(current.q_scores);
      setNotes(current.notes);
      setPreviewComputed(false);
    }
  }, [current?.audit_id]);

  const liveIkm = useMemo(() => calculateIKM(localScores), [localScores]);
  const previewPriority = useMemo(
    () =>
      classifyPriority({
        ikmRaw: liveIkm.ikm_raw,
        e01: current?.e_scores.E01,
        e02: current?.e_scores.E02,
        p0Flag: current?.p0_flag,
        isValidated: current?.status === 'VALID',
      }),
    [liveIkm.ikm_raw, current]
  );

  if (!current) {
    return (
      <div className="rounded-[26px] border border-[#E5E7EB] bg-white p-8 text-center text-sm text-[#6B7280]">
        Belum ada data audit pada cakupan peran ini.
      </div>
    );
  }

  const canEdit = session.role === 'PENGAWAS' || session.role === 'KEPALA_TK';
  const dimDef = QPI_DIMENSION_GROUPS.find((d) => d.key === activeDim) ?? QPI_DIMENSION_GROUPS[0];
  const dimIndicators = QPI_INDICATORS.filter((ind) => (dimDef.codes as readonly string[]).includes(ind.code));

  return (
    <div className="space-y-6">
      <PageHeroHeading
        prefix="Instrumen"
        highlight="cek mutu"
        suffix="(Q01–Q16)"
        highlightClass="bg-[#D8D0FF]"
        subtitle="Skor 0 (tanpa kesenjangan) hingga 3 (berat) atau BV. Bobot SRS: 30% / 20% / 25% / 25%."
      />

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[26px] border border-[#E5E7EB] bg-white p-5 shadow-soft">
        <div className="space-y-1.5">
          <label htmlFor="qpi-audit-select" className="block text-[11px] font-bold uppercase text-[#6B7280]">
            Pilih Satuan TK
          </label>
          <select
            id="qpi-audit-select"
            value={current.audit_id}
            onChange={(e) => onSelectAudit(e.target.value)}
            className="rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 text-xs font-bold text-[#111827]"
          >
            {audits.map((a) => (
              <option key={a.audit_id} value={a.audit_id}>
                {a.school_name} ({a.audit_id})
              </option>
            ))}
          </select>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <AuditStatusBadge status={current.status} />
            <PriorityBadge level={previewPriority} />
          </div>
        </div>

        <motion.div
          key={liveIkm.ikm_display}
          initial={{ scale: 0.94 }}
          animate={{ scale: 1 }}
          transition={SPRING_SNAPPY}
          className="rounded-[22px] bg-[#D8D0FF] px-5 py-3.5 shadow-soft"
        >
          <p className="text-[10px] font-extrabold uppercase text-[#111827]/75">
            {previewComputed ? 'Pratinjau IKM (Hitung)' : 'Skor IKM Saat Ini'}
          </p>
          <p className="font-mono text-2xl font-extrabold text-[#111827] tabular-nums">
            {liveIkm.ikm_display}
          </p>
          <p className="text-[11px] font-semibold text-[#111827]/75">
            {liveIkm.missing_codes.length > 0
              ? `${liveIkm.missing_codes.length} indikator BV`
              : '16/16 indikator terisi'}
          </p>
        </motion.div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {QPI_DIMENSION_GROUPS.map((dim) => {
          const active = dim.key === activeDim;
          const avg = liveIkm.dimension_averages[dim.key];
          return (
            <motion.button
              key={dim.key}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={SPRING_SNAPPY}
              onClick={() => setActiveDim(dim.key)}
              className={`rounded-[22px] border p-3.5 text-left transition-colors ${
                active
                  ? 'border-[#111827] bg-[#111827] text-white shadow-soft'
                  : 'border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#EDE9FE]/60'
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[11px] font-bold">
                <span>Bobot {dim.weight}%</span>
                <span className={active ? 'text-[#FDE68A]' : 'text-[#6B7280]'}>
                  {avg !== null && avg !== undefined ? `Avg ${avg.toFixed(2)}` : 'BV'}
                </span>
              </div>
              <p className="mt-1 text-xs font-extrabold leading-snug">{dim.label}</p>
            </motion.button>
          );
        })}
      </div>

      <StaggerContainer key={activeDim} className="space-y-3">
        {dimIndicators.map((ind) => {
          const val = localScores[ind.code] ?? null;
          return (
            <StaggerItem key={ind.code}>
              <div className="rounded-[26px] border border-[#E5E7EB] bg-white p-5 shadow-soft">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#D8D0FF] px-2.5 py-0.5 font-mono text-xs font-bold text-[#111827]">
                        {ind.code}
                      </span>
                      <h3 className="text-sm font-extrabold text-[#111827]">{ind.title}</h3>
                    </div>
                    <p className="mt-1 text-xs text-[#6B7280]">{ind.description}</p>
                  </div>

                  <div className="flex items-center gap-1.5" role="radiogroup" aria-label={`Skor ${ind.code}`}>
                    {SCORE_OPTIONS.map((opt) => {
                      const selected = val === opt.value;
                      return (
                        <motion.button
                          key={opt.label}
                          type="button"
                          whileTap={{ scale: 0.9 }}
                          transition={SPRING_SNAPPY}
                          disabled={!canEdit}
                          onClick={() =>
                            setLocalScores((prev) => ({ ...prev, [ind.code]: opt.value }))
                          }
                          className={`h-9 min-w-[42px] rounded-full font-mono text-xs font-extrabold transition-colors ${
                            selected
                              ? opt.value === 3
                                ? 'bg-[#DC2626] text-white shadow-sm'
                                : 'bg-[#111827] text-white shadow-sm'
                              : 'border border-[#E5E7EB] bg-[#F7F8FC] text-[#374151] hover:bg-[#EDE9FE]'
                          } disabled:opacity-60`}
                        >
                          {opt.label}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-3 grid gap-1.5 rounded-2xl bg-[#F7F8FC] p-3 text-[11px] text-[#374151] sm:grid-cols-2">
                  <p><strong>0:</strong> {ind.rubric_0}</p>
                  <p><strong>1:</strong> {ind.rubric_1}</p>
                  <p><strong>2:</strong> {ind.rubric_2}</p>
                  <p><strong>3:</strong> {ind.rubric_3}</p>
                </div>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerContainer>

      <div className="rounded-[26px] border border-[#FCA5A5] bg-[#FEF2F2] p-4 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#991B1B]">
            <AlertOctagon className="h-4 w-4" />
            <span>Pemicu Darurat P0 (E01=3 Keselamatan Fisik / E02=3 Perlindungan Anak)</span>
          </div>
          {canEdit && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setShowP0Box((v) => !v)}
              className="rounded-full bg-[#DC2626] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#B91C1C]"
            >
              {showP0Box ? 'Tutup Form P0' : 'Eskalasi P0 Segera'}
            </motion.button>
          )}
        </div>
        {showP0Box && (
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={p0Reason}
              onChange={(e) => setP0Reason(e.target.value)}
              placeholder="Tuliskan alasan darurat keselamatan / perlindungan anak (tanpa nama anak)..."
              className="flex-1 rounded-2xl border border-[#FCA5A5] bg-white px-3.5 py-2 text-xs"
            />
            <button
              type="button"
              onClick={async () => {
                if (!p0Reason.trim()) return;
                await onEscalateP0(current.audit_id, p0Reason.trim());
                setP0Reason('');
                setShowP0Box(false);
              }}
              className="rounded-full bg-[#991B1B] px-4 py-2 text-xs font-bold text-white"
            >
              Konfirmasi P0
            </button>
          </div>
        )}
      </div>

      <div className="rounded-[26px] border border-[#E5E7EB] bg-white p-5 shadow-soft">
        <label htmlFor="qpi-notes" className="block text-xs font-bold text-[#374151]">
          Catatan Observasi Audit (Anonim)
        </label>
        <textarea
          id="qpi-notes"
          rows={2}
          disabled={!canEdit}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="mt-1.5 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-3 text-xs text-[#111827]"
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-bold text-[#374151] hover:bg-[#F7F8FC]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Kembali
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setPreviewComputed(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#EDE9FE] px-4 py-2 text-xs font-bold text-[#111827] hover:bg-[#D8D0FF]"
            >
              <Calculator className="h-3.5 w-3.5" />
              Hitung (Sementara)
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              disabled={!canEdit}
              onClick={() => onSaveDraft(current.audit_id, localScores, notes)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#111827] bg-white px-4 py-2 text-xs font-bold text-[#111827] hover:bg-[#F7F8FC] disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              Simpan Draft
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              disabled={!canEdit}
              onClick={() => onSubmitValidation(current.audit_id, localScores, notes)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-5 py-2 text-xs font-bold text-white hover:bg-[#1F2937] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              Ajukan Validasi
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
};
