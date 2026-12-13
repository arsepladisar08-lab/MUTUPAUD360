import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ClipboardList, Save } from 'lucide-react';
import { PageHeroHeading, SPRING_SNAPPY } from '../components/MotionPrimitives';
import { VerificationBadge } from '../components/PriorityBadge';
import {
  PrivateEvidenceUploader,
  type UploadedEvidenceMeta,
} from '../components/PrivateEvidenceUploader';
import { calculateCRT } from '../lib/mutuEngine';
import {
  formatExecutionStatus,
  formatPercentId,
} from '../lib/plainLanguage';
import type { ActionItemRecord, ExecutionStatus, UserSession } from '../types/mutu';

interface ActionsPageProps {
  session: UserSession;
  actions: ActionItemRecord[];
  focusSchoolId?: string;
  onUpdateProgress: (payload: {
    action_id: string;
    execution_status: ExecutionStatus;
    evidence_note: string;
    evidence_file_name?: string;
  }) => Promise<void>;
  onUploadEvidence: (payload: {
    school_id: string;
    action_id: string;
    file_name: string;
    mime_type: string;
    size_kb: number;
    base64_data: string;
    pii_checked: boolean;
  }) => Promise<void>;
}

const EXECUTION_STATUSES: ExecutionStatus[] = [
  'draft',
  'disetujui',
  'berjalan',
  'bukti_diajukan',
  'selesai',
];

export const ActionsPage: React.FC<ActionsPageProps> = ({
  session,
  actions,
  focusSchoolId,
  onUpdateProgress,
  onUploadEvidence,
}) => {
  const orderedActions = useMemo(() => {
    const copy = [...actions];
    copy.sort((a, b) => {
      const aFocus = focusSchoolId && a.school_id === focusSchoolId ? 0 : 1;
      const bFocus = focusSchoolId && b.school_id === focusSchoolId ? 0 : 1;
      return aFocus - bFocus;
    });
    return copy;
  }, [actions, focusSchoolId]);

  const [selectedId, setSelectedId] = useState(orderedActions[0]?.action_id ?? '');

  useEffect(() => {
    if (focusSchoolId) {
      const match = orderedActions.find((a) => a.school_id === focusSchoolId);
      if (match) {
        setSelectedId(match.action_id);
        return;
      }
    }
    if (!orderedActions.some((a) => a.action_id === selectedId) && orderedActions[0]) {
      setSelectedId(orderedActions[0].action_id);
    }
  }, [focusSchoolId, orderedActions]);

  const selected = orderedActions.find((a) => a.action_id === selectedId) ?? orderedActions[0];
  const [status, setStatus] = useState<ExecutionStatus>(selected?.execution_status ?? 'berjalan');
  const [note, setNote] = useState(selected?.evidence_note ?? '');
  const [attachedFileName, setAttachedFileName] = useState<string | undefined>(
    selected?.evidence_file_name
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (selected) {
      setStatus(selected.execution_status);
      setNote(selected.evidence_note ?? '');
      setAttachedFileName(selected.evidence_file_name);
    }
  }, [selected?.action_id]);

  const canEdit = session.role === 'KEPALA_TK' || session.role === 'PENGAWAS';
  const crt = useMemo(() => calculateCRT(actions), [actions]);
  const submittedOrDoneCount = actions.filter(
    (a) => a.execution_status === 'bukti_diajukan' || a.execution_status === 'selesai'
  ).length;

  const handleEvidenceUpload = async (meta: UploadedEvidenceMeta) => {
    if (!selected) return;
    await onUploadEvidence({
      school_id: selected.school_id,
      action_id: selected.action_id,
      file_name: meta.fileName,
      mime_type: meta.mimeType,
      size_kb: meta.sizeKb,
      base64_data: meta.base64Data,
      pii_checked: meta.piiChecked,
    });
    // Do NOT silently change status on upload; let the user confirm with Simpan Kemajuan
    setAttachedFileName(meta.fileName);
  };

  return (
    <div className="space-y-6">
      <PageHeroHeading
        prefix="Rencana"
        highlight="30 hari"
        highlightClass="bg-[#BBF7D0]"
        subtitle="Catat kemajuan pelaksanaan perbaikan di satuan TK dan lampirkan bukti pendukung sebelum diperiksa pengawas."
      />

      {/* Real summary metrics (no static fake chart or made-up progress weights) */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="stitch-bento-card bg-[#DCFCE7] p-5">
          <p className="text-xs font-extrabold uppercase text-[#15803D]">Total Rencana Aktif</p>
          <p className="mt-1 font-mono text-3xl font-extrabold text-[#111827] tabular-nums">
            {actions.length} rencana
          </p>
          <p className="mt-1 text-xs text-[#14532D]">
            {submittedOrDoneCount} rencana sudah mengirim bukti atau selesai
          </p>
        </div>
        <div className="stitch-bento-card bg-[#FEF3C7] p-5">
          <p className="text-xs font-extrabold uppercase text-[#92400E]">Capaian Tindak Lanjut</p>
          <p className="mt-1 font-mono text-3xl font-extrabold text-[#111827] tabular-nums">
            {crt.crt_percent !== null ? formatPercentId(crt.crt_percent) : 'Belum ada'}
          </p>
          <p className="mt-1 text-xs text-[#374151]">
            Dihitung dari hasil pemeriksaan pengawas (CRT)
          </p>
        </div>
        <div className="stitch-bento-card bg-[#EDE9FE] p-5">
          <p className="text-xs font-extrabold uppercase text-[#5B21B6]">Terbukti Efektif</p>
          <p className="mt-1 font-mono text-3xl font-extrabold text-[#111827] tabular-nums">
            {crt.v4_closed_count} rencana
          </p>
          <p className="mt-1 text-xs text-[#374151]">Sudah dinyatakan tuntas oleh pengawas (V4)</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <section className="space-y-2.5 lg:col-span-5">
          {orderedActions.map((a) => {
            const active = selected?.action_id === a.action_id;
            return (
              <motion.button
                key={a.action_id}
                type="button"
                whileHover={{ x: 3 }}
                whileTap={{ scale: 0.985 }}
                transition={SPRING_SNAPPY}
                onClick={() => setSelectedId(a.action_id)}
                className={`w-full rounded-[24px] border p-4 text-left transition-colors ${
                  active
                    ? 'border-[#111827] bg-[#111827] text-white shadow-soft'
                    : 'border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#DCFCE7]/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-extrabold">{a.title}</p>
                </div>
                <p className={`mt-1 text-xs ${active ? 'text-[#BBF7D0]' : 'text-[#4B5563]'}`}>
                  Status pekerjaan TK: <strong>{formatExecutionStatus(a.execution_status)}</strong>
                </p>
                <div className="mt-2">
                  <VerificationBadge status={a.verification_status} />
                </div>
              </motion.button>
            );
          })}
        </section>

        <section className="rounded-[26px] border border-[#E5E7EB] bg-white p-6 shadow-soft lg:col-span-7">
          {selected ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E7EB] pb-4">
                <div>
                  <h3 className="text-lg font-extrabold text-[#111827]">{selected.title}</h3>
                  <p className="mt-1 text-sm text-[#4B5563]">
                    Pelaksana: <strong>{selected.executor_name}</strong> • Tenggat:{' '}
                    <span className="font-mono">{selected.due_date}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-[#6B7280]">Hasil Pemeriksaan Pengawas</p>
                  <div className="mt-1">
                    <VerificationBadge status={selected.verification_status} />
                  </div>
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-extrabold text-[#111827]">
                  Status Pekerjaan Satuan TK
                </p>
                <div className="flex flex-wrap gap-2">
                  {EXECUTION_STATUSES.map((st) => {
                    const active = status === st;
                    return (
                      <motion.button
                        key={st}
                        type="button"
                        disabled={!canEdit}
                        whileTap={canEdit ? { scale: 0.95 } : undefined}
                        onClick={() => setStatus(st)}
                        className={`rounded-2xl border px-3.5 py-2 text-sm font-bold transition-colors ${
                          active
                            ? 'border-[#15803D] bg-[#15803D] text-white'
                            : 'border-[#E5E7EB] bg-[#F7F8FC] text-[#374151] hover:bg-[#DCFCE7]'
                        } disabled:opacity-50`}
                      >
                        {formatExecutionStatus(st)}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="action-evidence-note"
                  className="block text-sm font-extrabold text-[#111827]"
                >
                  Catatan Kemajuan Pelaksanaan
                </label>
                <textarea
                  id="action-evidence-note"
                  rows={3}
                  disabled={!canEdit}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Tuliskan kegiatan perbaikan yang sudah dilakukan dan hasilnya (tanpa data pribadi anak)..."
                  className="mt-1.5 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-3 text-sm text-[#111827] outline-none focus:border-[#15803D] focus:bg-white"
                />
              </div>

              <div>
                <p className="mb-2 text-sm font-extrabold text-[#111827]">
                  Lampirkan Berkas Bukti (Opsional)
                </p>
                <PrivateEvidenceUploader
                  disabled={!canEdit}
                  helperText="Mengunggah berkas tidak mengubah status secara otomatis. Tekan tombol Simpan Kemajuan di bawah setelah selesai."
                  onUpload={handleEvidenceUpload}
                />
                {attachedFileName && (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-[#DCFCE7] px-3 py-1.5 text-xs font-bold text-[#14532D]">
                    <CheckCircle2 className="h-4 w-4" />
                    Berkas terlampir: {attachedFileName}
                  </p>
                )}
              </div>

              {canEdit && (
                <div className="flex justify-end pt-2">
                  <motion.button
                    type="button"
                    disabled={saving}
                    whileTap={{ scale: 0.96 }}
                    onClick={async () => {
                      setSaving(true);
                      try {
                        await onUpdateProgress({
                          action_id: selected.action_id,
                          execution_status: status,
                          evidence_note: note,
                          evidence_file_name: attachedFileName,
                        });
                      } finally {
                        setSaving(false);
                      }
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#111827] px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#1F2937] disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {saving ? 'Menyimpan...' : 'Simpan Kemajuan'}
                  </motion.button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-center text-sm text-[#4B5563]">
              <ClipboardList className="mb-2 h-8 w-8 text-[#9CA3AF]" />
              Pilih salah satu rencana 30 hari di sebelah kiri.
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
