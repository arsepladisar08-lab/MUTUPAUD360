import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowUpDown, HardDrive, Lock, Save, Send } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PageHeroHeading, SPRING_SNAPPY } from '../components/MotionPrimitives';
import {
  PrivateEvidenceUploader,
  type UploadedEvidenceMeta,
} from '../components/PrivateEvidenceUploader';
import { IKL_INDICATORS } from '../data/srsMasterData';
import { calculateIKL } from '../lib/mutuEngine';
import { describeIklService, formatPercentId } from '../lib/plainLanguage';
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
    base64_data: string;
    pii_checked: boolean;
  }) => Promise<void>;
}

const IKL_SCORE_CHOICES: { value: ScoreValue; shortLabel: string; numLabel: string }[] = [
  { value: 0, numLabel: '0', shortLabel: 'Belum ada' },
  { value: 1, numLabel: '1', shortLabel: 'Baru mulai' },
  { value: 2, numLabel: '2', shortLabel: 'Sebagian' },
  { value: 3, numLabel: '3', shortLabel: 'Konsisten' },
  { value: null, numLabel: '—', shortLabel: 'Belum dicek' },
];

const IKL_DRAFT_PREFIX = 'mutu360_draft_ikl_';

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
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [localSavedAt, setLocalSavedAt] = useState<string | null>(null);
  const [pendingSwitchId, setPendingSwitchId] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);

  useEffect(() => {
    if (!current) return;
    setSubmitSuccess(false);
    const key = `${IKL_DRAFT_PREFIX}${current.audit_id}`;
    try {
      const savedRaw = localStorage.getItem(key);
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw) as {
          h_scores?: Record<string, ScoreValue>;
          savedAt?: string;
        };
        if (parsed.h_scores) {
          setHScores(parsed.h_scores);
          setLocalSavedAt(parsed.savedAt ?? null);
          setIsDirty(true);
          return;
        }
      }
    } catch {
      // ignore
    }
    setHScores(current.h_scores);
    setLocalSavedAt(null);
    setIsDirty(false);
  }, [current?.audit_id]);

  useEffect(() => {
    if (!current || !isDirty) return;
    const savedAt = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    try {
      localStorage.setItem(
        `${IKL_DRAFT_PREFIX}${current.audit_id}`,
        JSON.stringify({ h_scores: hScores, savedAt })
      );
      setLocalSavedAt(savedAt);
    } catch {
      // ignore
    }
  }, [current?.audit_id, isDirty, hScores]);

  const clearLocalDraft = (auditId: string) => {
    try {
      localStorage.removeItem(`${IKL_DRAFT_PREFIX}${auditId}`);
    } catch {
      // ignore
    }
    setIsDirty(false);
    setLocalSavedAt(null);
  };

  const liveIkl = useMemo(() => calculateIKL(hScores), [hScores]);
  const filledCount = useMemo(
    () => IKL_INDICATORS.filter((ind) => hScores[ind.code] !== undefined).length,
    [hScores]
  );
  const isKepalaLocked =
    session.role === 'KEPALA_TK' &&
    (current?.status === 'MENUNGGU_VALIDASI' ||
      current?.status === 'VALID' ||
      current?.status === 'ESKALASI_P0');
  const isPengawasReadOnly = session.role === 'PENGAWAS';
  const canEdit = session.role === 'KEPALA_TK' && !isKepalaLocked;

  if (!current) {
    return (
      <div className="rounded-[26px] border border-[#E5E7EB] bg-white p-8 text-center text-sm text-[#4B5563]">
        Tidak ada data penilaian layanan untuk peran ini.
      </div>
    );
  }

  const handleUpload = async (meta: UploadedEvidenceMeta) => {
    await onUploadEvidence({
      school_id: current.school_id,
      audit_id: current.audit_id,
      file_name: meta.fileName,
      mime_type: meta.mimeType,
      size_kb: meta.sizeKb,
      base64_data: meta.base64Data,
      pii_checked: meta.piiChecked,
    });
  };

  return (
    <div className="space-y-5">
      <ConfirmDialog
        open={pendingSwitchId !== null}
        title="Perubahan Belum Dikirim"
        description="Perubahan skor Cek Layanan baru tersimpan di perangkat ini. Pindah ke lembaga lain tanpa mengirim ke server?"
        confirmLabel="Ya, Pindah Lembaga"
        cancelLabel="Tetap di Sini"
        onConfirm={() => {
          if (pendingSwitchId) onSelectAudit(pendingSwitchId);
          setPendingSwitchId(null);
        }}
        onCancel={() => setPendingSwitchId(null)}
      />
      <ConfirmDialog
        open={confirmSubmitOpen}
        title="Konfirmasi Kirim Cek Layanan ke Pengawas"
        description={`Anda akan mengirim ${filledCount} dari ${IKL_INDICATORS.length} layanan esensial untuk ${current.school_name}. Setelah dikirim, formulir otomatis terkunci dan tidak dapat diubah kecuali Pengawas meminta perbaikan.`}
        confirmLabel="Ya, Kirim & Kunci Data"
        cancelLabel="Periksa Lagi"
        onConfirm={async () => {
          setConfirmSubmitOpen(false);
          setSaving(true);
          try {
            await onSubmitValidation(current.audit_id, hScores);
            clearLocalDraft(current.audit_id);
            setSubmitSuccess(true);
          } finally {
            setSaving(false);
          }
        }}
        onCancel={() => setConfirmSubmitOpen(false)}
      />

      <PageHeroHeading
        prefix="Cek"
        highlight="layanan esensial"
        highlightClass="bg-[#BBF7D0]"
        subtitle="Nilai 8 layanan kesehatan, gizi, pengasuhan, dan perlindungan anak di satuan pendidikan (tanpa data pribadi anak)."
      />

      {/* Score Direction Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-[#15803D]/25 bg-[#DCFCE7] px-4 py-3.5 text-sm text-[#111827]">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#15803D] text-white">
            <ArrowUpDown className="h-4 w-4" />
          </span>
          <div>
            <p className="font-extrabold">
              Arah Penilaian: 0 = Belum ada → 3 = Konsisten (makin besar makin baik)
            </p>
            <p className="text-xs text-[#14532D]">
              Kebalikan dari Cek Mutu: skor lebih tinggi berarti layanan esensial lebih lengkap.
            </p>
          </div>
        </div>
        {localSavedAt && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#15803D] shadow-sm">
            <HardDrive className="h-3.5 w-3.5" />
            Tersimpan di perangkat ini saja ({localSavedAt}), belum dikirim
          </span>
        )}
      </div>

      {isKepalaLocked && (
        <div className="flex items-start gap-3 rounded-[22px] border border-[#F59E0B]/40 bg-[#FEF3C7] px-4 py-3.5 text-sm text-[#92400E]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
          <div>
            <p className="font-extrabold">Formulir Cek Layanan Terkunci</p>
            <p className="mt-0.5 text-xs">
              Data telah dikirim ke Pengawas atau sudah disahkan. Pengeditan terkunci sampai Pengawas meminta perbaikan.
            </p>
          </div>
        </div>
      )}

      {isPengawasReadOnly && (
        <div className="flex items-start gap-3 rounded-[22px] border border-[#93C5FD] bg-[#EFF6FF] px-4 py-3.5 text-sm text-[#1E3A8A]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
          <div>
            <p className="font-extrabold">Mode Baca Saja (Pengawas)</p>
            <p className="mt-0.5 text-xs">
              Pengawas hanya memeriksa hasil dan bukti dukung tanpa mengubah isian Kepala Satuan. Lakukan pengesahan atau permintaan perbaikan pada menu <strong>Validasi Pengawas</strong>.
            </p>
          </div>
        </div>
      )}

      {current.status === 'REVISI' && session.role === 'KEPALA_TK' && (
        <div className="flex items-start gap-3 rounded-[22px] border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3.5 text-sm text-[#991B1B]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
          <div>
            <p className="font-extrabold">Perbaikan Diminta Pengawas</p>
            <p className="mt-0.5 text-xs">
              Catatan Pengawas: <strong>{current.revision_reason || 'Mohon periksa kembali kelengkapan layanan dan unggah bukti pendukung.'}</strong>
            </p>
          </div>
        </div>
      )}

      {submitSuccess && (
        <div className="rounded-[22px] border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3.5 text-sm text-[#14532D]">
          <p className="font-extrabold">Data Cek Layanan berhasil dikirim.</p>
          <p className="mt-0.5">
            Selanjutnya Pengawas akan memeriksa kelengkapan skor dan bukti layanan untuk pengesahan.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[26px] border border-[#E5E7EB] bg-white p-5 shadow-soft">
        <div>
          <label
            htmlFor="ikl-audit-select"
            className="block text-xs font-bold uppercase text-[#4B5563]"
          >
            Satuan Pendidikan yang Dinilai ({filledCount} dari {IKL_INDICATORS.length} indikator terisi)
          </label>
          <select
            id="ikl-audit-select"
            value={current.audit_id}
            onChange={(e) => {
              const nextId = e.target.value;
              if (isDirty) {
                setPendingSwitchId(nextId);
              } else {
                onSelectAudit(nextId);
              }
            }}
            className="mt-1.5 rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2.5 text-sm font-bold text-[#111827]"
          >
            {audits.map((a) => (
              <option key={a.audit_id} value={a.audit_id}>
                {a.school_name}
              </option>
            ))}
          </select>
        </div>
        <div className="text-right">
          <p className="text-xs font-bold text-[#4B5563]">Nilai Layanan Esensial</p>
          <p className="text-xl font-extrabold text-[#15803D] tabular-nums">
            {describeIklService(liveIkl.ikl_raw)}
          </p>
          <p className="font-mono text-xs text-[#6B7280]">
            Capaian {formatPercentId(liveIkl.ikl_raw)} • {liveIkl.low_count} layanan perlu penguatan
          </p>
        </div>
      </div>

      {/* 8 Kelengkapan Layanan Indicators with full rubric display */}
      <div className="space-y-3">
        {IKL_INDICATORS.map((ind, idx) => {
          const val = hScores[ind.code];
          const isUnfilled = val === undefined;
          const activeRubricText =
            val === 0
              ? ind.rubric_0
              : val === 1
                ? ind.rubric_1
                : val === 2
                  ? ind.rubric_2
                  : val === 3
                    ? ind.rubric_3
                    : val === null
                      ? 'Bukti layanan belum diperiksa pengawas.'
                      : 'Pilih salah satu tingkat layanan di bawah untuk melihat kriterianya.';

          return (
            <div
              key={ind.code}
              className="rounded-[24px] border border-[#E5E7EB] bg-white p-5 shadow-soft"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-extrabold text-[#111827]">{ind.title}</h4>
                    <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-xs font-bold text-[#15803D]">
                      Layanan {idx + 1}
                    </span>
                    {isUnfilled && (
                      <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-bold text-[#92400E]">
                        Belum diisi
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-[#4B5563]">{ind.description}</p>
                </div>
              </div>

              {/* Active Rubric explanation */}
              <div className="mt-3 rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2.5 text-sm text-[#374151]">
                <strong className="text-[#111827]">Kriteria pilihan:</strong> {activeRubricText}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {IKL_SCORE_CHOICES.map((choice) => {
                  const active = val === choice.value;
                  return (
                    <motion.button
                      key={String(choice.value)}
                      type="button"
                      disabled={!canEdit}
                      whileTap={canEdit ? { scale: 0.95 } : undefined}
                      transition={SPRING_SNAPPY}
                      onClick={() => {
                        setHScores((prev) => ({ ...prev, [ind.code]: choice.value }));
                        setIsDirty(true);
                      }}
                      className={`rounded-2xl border px-3.5 py-2 text-sm font-bold transition-colors ${
                        active
                          ? 'border-[#15803D] bg-[#15803D] text-white shadow-sm'
                          : 'border-[#E5E7EB] bg-white text-[#374151] hover:bg-[#DCFCE7]/50'
                      } disabled:opacity-50`}
                    >
                      <span className="font-mono">{choice.numLabel}</span> • {choice.shortLabel}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* General Service Evidence Uploader */}
      <div className="rounded-[26px] border border-[#E5E7EB] bg-white p-5 shadow-soft">
        <h3 className="text-base font-extrabold text-[#111827]">
          Unggah Bukti Umum Layanan Esensial
        </h3>
        <p className="mt-1 text-sm text-[#4B5563]">
          Lampirkan rekap kegiatan kesehatan, gizi, atau jadwal kelas orang tua (berlaku sebagai bukti pendukung seluruh indikator layanan di atas).
        </p>
        <div className="mt-3">
          <PrivateEvidenceUploader
            disabled={!canEdit}
            helperText="Contoh: foto papan jadwal PMT, rekap absensi kelas parenting, atau MOU Puskesmas."
            onUpload={handleUpload}
          />
        </div>
      </div>

      {canEdit && (
        <div className="flex flex-wrap items-center justify-end gap-3 rounded-[26px] border border-[#E5E7EB] bg-white p-4 shadow-soft">
          <motion.button
            type="button"
            disabled={saving}
            whileTap={{ scale: 0.96 }}
            onClick={async () => {
              setSaving(true);
              try {
                await onSaveDraft(current.audit_id, hScores);
                clearLocalDraft(current.audit_id);
              } finally {
                setSaving(false);
              }
            }}
            className="inline-flex items-center gap-2 rounded-full border border-[#111827] bg-white px-5 py-2.5 text-sm font-bold text-[#111827] hover:bg-[#F3F4F6] disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            Simpan Sementara
          </motion.button>
          <motion.button
            type="button"
            disabled={saving}
            whileTap={{ scale: 0.96 }}
            onClick={() => setConfirmSubmitOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#15803D] px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#166534] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            Kirim untuk Pengesahan
          </motion.button>
        </div>
      )}
    </div>
  );
};
