import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ClipboardList, Lightbulb, Lock, Printer, Save } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PageHeroHeading, SPRING_SNAPPY } from '../components/MotionPrimitives';
import { PrintFormalFooter, PrintFormalHeader } from '../components/PrintFormalHeader';
import { VerificationBadge } from '../components/PriorityBadge';
import {
  PrivateEvidenceUploader,
  type UploadedEvidenceMeta,
} from '../components/PrivateEvidenceUploader';
import { calculateCRT } from '../lib/mutuEngine';
import { formatExecutionStatus, formatPercentId } from '../lib/plainLanguage';
import type {
  ActionItemRecord,
  AuditRecord,
  ExecutionStatus,
  RecipeRecord,
  UserSession,
} from '../types/mutu';

interface ActionsPageProps {
  session: UserSession;
  actions: ActionItemRecord[];
  audits?: AuditRecord[];
  recipes?: RecipeRecord[];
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
  audits = [],
  recipes = [],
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
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);

  useEffect(() => {
    if (selected) {
      setStatus(selected.execution_status);
      setNote(selected.evidence_note ?? '');
      setAttachedFileName(selected.evidence_file_name);
    }
  }, [selected?.action_id]);

  // Saran langkah perbaikan (dari Resep Mutu yang disatukan ke Rencana 30 Hari)
  const schoolRecipe = useMemo(() => {
    const sid = selected?.school_id ?? focusSchoolId;
    if (!sid) return recipes[0];
    return recipes.find((r) => r.school_id === sid) ?? recipes[0];
  }, [recipes, selected?.school_id, focusSchoolId]);

  const relevantAudit = useMemo(() => {
    const sid = selected?.school_id ?? focusSchoolId ?? session.assigned_schools[0];
    return audits.find((a) => a.school_id === sid);
  }, [audits, selected?.school_id, focusSchoolId, session.assigned_schools]);

  const isLockedByValidation =
    audits.length > 0 &&
    Boolean(relevantAudit) &&
    relevantAudit?.status !== 'VALID' &&
    orderedActions.length === 0;

  const canEdit = (session.role === 'KEPALA_TK' || session.role === 'PENGAWAS') && !isLockedByValidation;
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
    setAttachedFileName(meta.fileName);
  };

  return (
    <div className="space-y-6">
      <ConfirmDialog
        open={confirmSaveOpen && Boolean(selected)}
        title="Konfirmasi Kirim Kemajuan Rencana 30 Hari"
        description={`Anda akan menyimpan status "${formatExecutionStatus(status)}" untuk kegiatan "${selected?.title ?? ''}". Jika memilih "Bukti Diajukan", data akan langsung masuk ke antrean pemeriksaan Pengawas.`}
        confirmLabel="Ya, Simpan & Kirim"
        cancelLabel="Periksa Lagi"
        onConfirm={async () => {
          if (!selected) return;
          setConfirmSaveOpen(false);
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
        onCancel={() => setConfirmSaveOpen(false)}
      />
      <div className="no-print">
        <PageHeroHeading
          prefix="Rencana"
          highlight="perbaikan 30 hari"
          highlightClass="bg-[#BBF7D0]"
          subtitle="Lihat saran perbaikan untuk satuan pendidikan, catat kemajuan pelaksanaan, dan lampirkan bukti sebelum diperiksa pengawas."
          rightSlot={
            <motion.button
              type="button"
              disabled={isLockedByValidation}
              whileTap={!isLockedByValidation ? { scale: 0.96 } : undefined}
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-full bg-[#111827] px-5 py-2.5 text-sm font-bold text-white shadow-soft hover:bg-[#1F2937] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Printer className="h-4 w-4" />
              Cetak Rencana (PDF)
            </motion.button>
          }
        />
      </div>

      {/* Formal PDF Print Container */}
      <div className="print-only">
        <PrintFormalHeader
          documentTitle="Rencana Perbaikan 30 Hari Satuan Pendidikan"
          documentSubtitle="Daftar kegiatan perbaikan prioritas beserta saran langkah tindak lanjut."
          documentCode="REN-30H-2026"
        />
      </div>

      {isLockedByValidation && (
        <div className="no-print flex flex-col items-center justify-center rounded-[28px] border border-[#F59E0B]/40 bg-[#FEF3C7]/70 p-8 text-center shadow-soft">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F59E0B] text-white">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-extrabold text-[#111827]">
            Rencana 30 Hari Terkunci — Menunggu Pengesahan Pengawas
          </h2>
          <p className="mt-2 max-w-xl text-sm text-[#4B5563]">
            Daftar kegiatan perbaikan 30 hari otomatis dibentuk dari hasil <strong>Cek Mutu</strong> &amp; <strong>Cek Layanan</strong> setelah disahkan oleh Pengawas (atau setelah Koordinator menerapkan paket pembinaan). Selesaikan dan kirim penilaian terlebih dahulu.
          </p>
        </div>
      )}

      <div className="no-print grid gap-4 sm:grid-cols-3">
        <div className="stitch-bento-card bg-[#DCFCE7] p-5">
          <p className="text-xs font-extrabold uppercase text-[#15803D]">Total Rencana Aktif</p>
          <p className="mt-1 font-mono text-3xl font-extrabold text-[#111827] tabular-nums">
            {actions.length} kegiatan
          </p>
          <p className="mt-1 text-xs text-[#14532D]">
            {submittedOrDoneCount} kegiatan sudah mengirim bukti atau selesai
          </p>
        </div>
        <div className="stitch-bento-card bg-[#FEF3C7] p-5">
          <p className="text-xs font-extrabold uppercase text-[#92400E]">
            Capaian Penyelesaian
          </p>
          <p className="mt-1 font-mono text-3xl font-extrabold text-[#111827] tabular-nums">
            {crt.crt_percent !== null ? formatPercentId(crt.crt_percent) : 'Belum ada'}
          </p>
          <p className="mt-1 text-xs text-[#374151]">Berdasarkan hasil pemeriksaan pengawas</p>
        </div>
        <div className="stitch-bento-card bg-[#EDE9FE] p-5">
          <p className="text-xs font-extrabold uppercase text-[#5B21B6]">Terbukti Berhasil</p>
          <p className="mt-1 font-mono text-3xl font-extrabold text-[#111827] tabular-nums">
            {crt.v4_closed_count} kegiatan
          </p>
          <p className="mt-1 text-xs text-[#374151]">Sudah dinyatakan tuntas oleh pengawas</p>
        </div>
      </div>

      {/* Merged Recommended Improvement Steps (formerly separate Resep Mutu page) */}
      {schoolRecipe && (schoolRecipe.approved_items.length > 0 || schoolRecipe.system_items.length > 0) && (
        <section className="rounded-[26px] border border-[#D8D0FF] bg-[#EDE9FE]/45 p-5 shadow-soft">
          <div className="flex items-center gap-2 text-[#4C1D95]">
            <Lightbulb className="h-5 w-5" />
            <h2 className="text-base font-extrabold text-[#111827]">
              Saran Langkah Perbaikan untuk {schoolRecipe.school_name}
            </h2>
          </div>
          <p className="mt-1 text-sm text-[#374151]">
            Gunakan saran di bawah ini sebagai panduan pelaksanaan kegiatan perbaikan selama 30 hari.
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {(schoolRecipe.approved_items.length > 0 ? schoolRecipe.approved_items : schoolRecipe.system_items).map((item) => (
              <div
                key={item.code}
                className="rounded-2xl border border-white/80 bg-white p-3.5 text-sm shadow-sm"
              >
                <p className="font-extrabold text-[#111827]">{item.title}</p>
                <p className="mt-1 text-xs text-[#4B5563]">{item.action_summary}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        <section className="no-print space-y-2.5 lg:col-span-5">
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
                <p className="text-sm font-extrabold">{a.title}</p>
                <p className={`mt-1 text-xs ${active ? 'text-[#BBF7D0]' : 'text-[#4B5563]'}`}>
                  Status satuan pendidikan: <strong>{formatExecutionStatus(a.execution_status)}</strong>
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
                    Pelaksana: <strong>{selected.executor_name}</strong> • Batas waktu:{' '}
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

              <div className="no-print">
                <p className="mb-2 text-sm font-extrabold text-[#111827]">
                  Status Pekerjaan Satuan Pendidikan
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
                  placeholder="Tuliskan kegiatan perbaikan yang sudah dilakukan beserta hasilnya (tanpa data pribadi anak)..."
                  className="mt-1.5 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-3 text-sm text-[#111827] outline-none focus:border-[#15803D] focus:bg-white"
                />
              </div>

              <div className="no-print">
                <p className="mb-2 text-sm font-extrabold text-[#111827]">
                  Lampirkan Berkas Bukti (Opsional)
                </p>
                <PrivateEvidenceUploader
                  disabled={!canEdit}
                  helperText="Mengunggah berkas tidak mengubah status secara otomatis. Tekan tombol Simpan Kemajuan setelah selesai."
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
                <div className="no-print flex justify-end pt-2">
                  <motion.button
                    type="button"
                    disabled={saving}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setConfirmSaveOpen(true)}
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

      <PrintFormalFooter />
    </div>
  );
};
