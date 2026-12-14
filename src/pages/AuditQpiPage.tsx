import { ConfirmDialog } from '../components/ConfirmDialog';
import { describeIkmGap, formatDecimalId } from '../lib/plainLanguage';
import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowUpDown,
  HardDrive,
  Lock,
  Save,
  Send,
  ShieldAlert,
} from 'lucide-react';
import {
  PageHeroHeading,
  SPRING_SNAPPY,
  StaggerContainer,
  StaggerItem,
} from '../components/MotionPrimitives';
import { AuditStatusBadge, PriorityBadge } from '../components/PriorityBadge';
import { QPI_INDICATORS } from '../data/srsMasterData';
import {
  calculateIKM,
  classifyPriority,
  DEFAULT_RULE_CONFIG_V1,
  QPI_DIMENSION_GROUPS,
} from '../lib/mutuEngine';
import type { AuditRecord, ScoreValue, UserSession } from '../types/mutu';

interface AuditQpiPageProps {
  session: UserSession;
  audits: AuditRecord[];
  selectedAuditId: string;
  onSelectAudit: (id: string) => void;
  onSaveDraft: (
    auditId: string,
    qScores: Record<string, ScoreValue>,
    notes: string,
    eScores?: Record<string, ScoreValue>
  ) => Promise<void>;
  onSubmitValidation: (
    auditId: string,
    qScores: Record<string, ScoreValue>,
    notes: string,
    eScores?: Record<string, ScoreValue>
  ) => Promise<void>;
  onEscalateP0: (auditId: string, reason: string) => Promise<void>;
  onBack?: () => void;
}

const SCORE_OPTIONS: { value: ScoreValue; label: string; word: string }[] = [
  { value: 0, label: '0', word: 'Baik' },
  { value: 1, label: '1', word: 'Ringan' },
  { value: 2, label: '2', word: 'Sedang' },
  { value: 3, label: '3', word: 'Berat' },
  { value: null, label: '—', word: 'Belum dicek' },
];

const RISK_ITEMS = [
  {
    code: 'E01',
    title: 'Risiko Keselamatan Fisik & Lingkungan',
    desc: 'Skor 3 memicu penanganan darurat segera tanpa menunggu pemeriksaan lengkap.',
    critical: true,
  },
  {
    code: 'E02',
    title: 'Risiko Perlindungan & Keamanan Anak',
    desc: 'Skor 3 memicu penanganan darurat segera (tanpa data pribadi anak).',
    critical: true,
  },
  {
    code: 'E07',
    title: 'Hambatan Akses & Geografis Layanan',
    desc: 'Keterjangkauan akses jalan, transportasi, atau wilayah binaan.',
    critical: false,
  },
  {
    code: 'E08',
    title: 'Keterbatasan Kapasitas Satuan & Guru',
    desc: 'Rasio guru-anak, ketersediaan perangkat ajar, atau beban operasional.',
    critical: false,
  },
] as const;

const DRAFT_STORAGE_PREFIX = 'mutu360_qpi_draft_';

export const AuditQpiPage: React.FC<AuditQpiPageProps> = ({
  session,
  audits,
  selectedAuditId,
  onSelectAudit,
  onSaveDraft,
  onSubmitValidation,
  onEscalateP0,
}) => {
  const current = audits.find((a) => a.audit_id === selectedAuditId) ?? audits[0];
  const [activeDim, setActiveDim] = useState<string>(QPI_DIMENSION_GROUPS[0].key);
  const [localScores, setLocalScores] = useState<Record<string, ScoreValue>>(
    current?.q_scores ?? {}
  );
  const [localRiskScores, setLocalRiskScores] = useState<Record<string, ScoreValue>>(
    current?.e_scores ?? {}
  );
  const [notes, setNotes] = useState(current?.notes ?? '');
  const [p0Reason, setP0Reason] = useState('');
  const [showP0Box, setShowP0Box] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [localSavedAt, setLocalSavedAt] = useState<string | null>(null);

  // Load server record or restore PWA local draft if present
  useEffect(() => {
    if (!current) return;
    try {
      const raw = localStorage.getItem(`${DRAFT_STORAGE_PREFIX}${current.audit_id}`);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          q_scores: Record<string, ScoreValue>;
          e_scores?: Record<string, ScoreValue>;
          notes: string;
          savedAt: string;
        };
        setLocalScores(parsed.q_scores);
        setLocalRiskScores(parsed.e_scores ?? current.e_scores);
        setNotes(parsed.notes);
        setLocalSavedAt(parsed.savedAt);
        setIsDirty(true);
        return;
      }
    } catch {
      // ignore storage errors
    }
    setLocalScores(current.q_scores);
    setLocalRiskScores(current.e_scores);
    setNotes(current.notes);
    setLocalSavedAt(null);
    setIsDirty(false);
  }, [current?.audit_id]);

  // PWA Local Draft Auto-Save whenever dirty
  useEffect(() => {
    if (!current || !isDirty) return;
    const savedAt = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    try {
      localStorage.setItem(
        `${DRAFT_STORAGE_PREFIX}${current.audit_id}`,
        JSON.stringify({
          q_scores: localScores,
          e_scores: localRiskScores,
          notes,
          savedAt,
        })
      );
      setLocalSavedAt(savedAt);
    } catch {
      // ignore quota errors
    }
  }, [current?.audit_id, isDirty, localScores, localRiskScores, notes]);

  const clearLocalDraft = (auditId: string) => {
    try {
      localStorage.removeItem(`${DRAFT_STORAGE_PREFIX}${auditId}`);
    } catch {
      // ignore
    }
    setIsDirty(false);
    setLocalSavedAt(null);
  };

  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);

  const confirmLeaveIfDirty = (action: () => void) => {
    if (isDirty) {
      setPendingAction(() => action);
      return;
    }
    action();
  };

  const liveIkm = useMemo(
    () => calculateIKM(localScores, DEFAULT_RULE_CONFIG_V1),
    [localScores]
  );
  const previewPriority = useMemo(
    () =>
      classifyPriority({
        ikmRaw: liveIkm.ikm_raw,
        e01: localRiskScores.E01 ?? current?.e_scores.E01,
        e02: localRiskScores.E02 ?? current?.e_scores.E02,
        p0Flag: current?.p0_flag,
        isValidated: current?.status === 'VALID' && !isDirty,
        ruleConfig: DEFAULT_RULE_CONFIG_V1,
      }),
    [liveIkm.ikm_raw, localRiskScores, current, isDirty]
  );

  if (!current) {
    return (
      <div className="rounded-[26px] border border-[#E5E7EB] bg-white p-8 text-center text-sm text-[#6B7280]">
        Belum ada data audit pada cakupan peran ini.
      </div>
    );
  }

  const isKepalaLocked =
    session.role === 'KEPALA_TK' &&
    (current.status === 'MENUNGGU_VALIDASI' ||
      current.status === 'VALID' ||
      current.status === 'ESKALASI_P0');
  const isPengawasReadOnly = session.role === 'PENGAWAS';
  const canEdit = session.role === 'KEPALA_TK' && !isKepalaLocked;
  const dimDef = QPI_DIMENSION_GROUPS.find((d) => d.key === activeDim) ?? QPI_DIMENSION_GROUPS[0];
  const dimIndicators = QPI_INDICATORS.filter((ind) =>
    (dimDef.codes as readonly string[]).includes(ind.code)
  );
  const originLabel =
    (current.audit_origin ?? (current.created_by_role === 'KEPALA_TK' ? 'SELF_ASSESSMENT' : 'SUPERVISOR_AUDIT')) ===
    'SELF_ASSESSMENT'
      ? 'Penilaian Mandiri Kepala Satuan / Sekolah'
      : 'Pemeriksaan Resmi Pengawas';

  const filledTotal = QPI_INDICATORS.filter((ind) => localScores[ind.code] !== undefined).length;

  return (
    <div className="space-y-5">
      <ConfirmDialog
        open={pendingAction !== null}
        title="Perubahan Belum Dikirim"
        description="Perubahan skor Cek Mutu baru tersimpan di perangkat ini saja. Tetap berpindah tanpa mengirim ke server?"
        confirmLabel="Ya, Tetap Pindah"
        cancelLabel="Tetap di Sini"
        onConfirm={() => {
          const fn = pendingAction;
          setPendingAction(null);
          fn?.();
        }}
        onCancel={() => setPendingAction(null)}
      />
      <ConfirmDialog
        open={confirmSubmitOpen}
        title="Konfirmasi Kirim Cek Mutu ke Pengawas"
        description={`Anda akan mengirim ${filledTotal} dari 16 indikator Cek Mutu untuk ${current.school_name}. Setelah dikirim, formulir akan otomatis terkunci dan tidak dapat diedit kecuali Pengawas meminta perbaikan.`}
        confirmLabel="Ya, Kirim & Kunci Data"
        cancelLabel="Periksa Lagi"
        onConfirm={async () => {
          setConfirmSubmitOpen(false);
          await onSubmitValidation(current.audit_id, localScores, notes, localRiskScores);
          clearLocalDraft(current.audit_id);
          setSubmitSuccess(true);
        }}
        onCancel={() => setConfirmSubmitOpen(false)}
      />
      <PageHeroHeading
        prefix="Instrumen"
        highlight="cek mutu"
        suffix=""
        highlightClass="bg-[#D8D0FF]"
        subtitle="Nilai 16 indikator mutu pendidikan. Skor 0 berarti kondisi baik, skor 3 berarti kesenjangan berat."
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white px-3 py-1.5 font-mono text-[11px] font-bold text-[#111827] shadow-soft">
              {current.config_version_id ?? DEFAULT_RULE_CONFIG_V1.version_id}
            </span>
            <span className="rounded-full bg-[#EDE9FE] px-3 py-1.5 text-[11px] font-extrabold text-[#111827]">
              {originLabel}
            </span>
          </div>
        }
      />

      {/* PRD Bab 12 #2: High-Contrast Score Direction Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-[#111827]/15 bg-[#EDE9FE] px-4 py-3 text-xs text-[#111827]">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#111827] text-[#FDE68A]">
            <ArrowUpDown className="h-4 w-4" />
          </span>
          <div>
            <p className="font-extrabold">
              Arah Skor Cek Mutu: 0 = Baik / Tanpa Kesenjangan → 3 = Kesenjangan Berat
            </p>
            <p className="text-[11px] text-[#374151]">
              Semakin tinggi tingkat masalah mutu, semakin besar kebutuhan pendampingan (berlawanan dengan arah skor kelengkapan layanan).
            </p>
          </div>
        </div>
        {localSavedAt && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#15803D] shadow-sm">
            <HardDrive className="h-3.5 w-3.5" />
            Tersimpan di perangkat ini saja ({localSavedAt}), belum dikirim
          </span>
        )}
      </div>

      {isKepalaLocked && (
        <div className="flex items-start gap-3 rounded-[22px] border border-[#F59E0B]/40 bg-[#FEF3C7] px-4 py-3.5 text-xs text-[#92400E]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
          <div>
            <p className="font-extrabold">Formulir Terkunci Otomatis</p>
            <p className="mt-0.5">
              Hasil Cek Mutu telah dikirim ke Pengawas atau sudah disahkan. Perubahan skor dikunci untuk menjaga keaslian data, kecuali Pengawas mengembalikan berkas untuk perbaikan.
            </p>
          </div>
        </div>
      )}

      {isPengawasReadOnly && (
        <div className="flex items-start gap-3 rounded-[22px] border border-[#93C5FD] bg-[#EFF6FF] px-4 py-3.5 text-xs text-[#1E3A8A]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
          <div>
            <p className="font-extrabold">Mode Baca Saja (Pengawas)</p>
            <p className="mt-0.5">
              Pengawas tidak dapat mengubah skor yang diisi Kepala Satuan. Silakan buka halaman <strong>Validasi Pengawas</strong> untuk menyetujui hasil (membentuk resep otomatis) atau mengembalikan untuk perbaikan beserta catatan.
            </p>
          </div>
        </div>
      )}

      {current.status === 'REVISI' && session.role === 'KEPALA_TK' && (
        <div className="flex items-start gap-3 rounded-[22px] border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3.5 text-xs text-[#991B1B]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
          <div>
            <p className="font-extrabold">Kunci Dibuka — Pengawas Meminta Perbaikan</p>
            <p className="mt-0.5">
              Catatan Pengawas: <strong>{current.revision_reason || 'Mohon lengkapi indikator dan bukti dukung sebelum mengirim ulang.'}</strong>
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[26px] border border-[#E5E7EB] bg-white p-5 shadow-soft">
        <div className="space-y-1.5">
          <label htmlFor="qpi-audit-select" className="block text-[11px] font-bold uppercase text-[#6B7280]">
            Pilih Satuan Pendidikan
          </label>
          <select
            id="qpi-audit-select"
            value={current.audit_id}
            onChange={(e) => {
              const nextId = e.target.value;
              confirmLeaveIfDirty(() => onSelectAudit(nextId));
            }}
            className="rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 text-xs font-bold text-[#111827]"
          >
            {audits.map((a) => (
              <option key={a.audit_id} value={a.audit_id}>
                {a.school_name}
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
          <p className="text-xs font-extrabold text-[#111827]/75">
            Nilai Kesenjangan Mutu (makin kecil makin baik)
          </p>
          <p className="text-xl font-extrabold text-[#111827] tabular-nums">
            {describeIkmGap(liveIkm.ikm_raw)}
          </p>
          <p className="font-mono text-xs font-semibold text-[#111827]/80">
            Nilai {formatDecimalId(liveIkm.ikm_raw)} • {filledTotal}/16 indikator terisi
          </p>
        </motion.div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {QPI_DIMENSION_GROUPS.map((dim) => {
          const active = dim.key === activeDim;
          const avg = liveIkm.dimension_averages[dim.key];
          const dimFilled = (dim.codes as readonly string[]).filter((c) => localScores[c] !== undefined).length;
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
                <span>{dimFilled}/{dim.codes.length} terisi</span>
                <span className={active ? 'text-[#FDE68A]' : 'text-[#6B7280]'}>
                  {avg !== null && avg !== undefined ? formatDecimalId(avg) : 'Belum dicek'}
                </span>
              </div>
              <p className="mt-1 text-xs font-extrabold leading-snug">{dim.label}</p>
            </motion.button>
          );
        })}
      </div>

      <StaggerContainer key={activeDim} className="space-y-3">
        {dimIndicators.map((ind, idx) => {
          const val = localScores[ind.code];
          const isUnfilled = val === undefined;
          const activeRubric =
            val === 0
              ? ind.rubric_0
              : val === 1
                ? ind.rubric_1
                : val === 2
                  ? ind.rubric_2
                  : val === 3
                    ? ind.rubric_3
                    : val === null
                      ? 'Bukti belum diperiksa oleh pengawas.'
                      : 'Pilih salah satu tingkat kesenjangan di bawah untuk melihat kriterianya.';
          return (
            <StaggerItem key={ind.code}>
              <div className="rounded-[26px] border border-[#E5E7EB] bg-white p-5 shadow-soft">
                <div className="space-y-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-extrabold text-[#111827]">{ind.title}</h3>
                      <span className="rounded-full bg-[#D8D0FF] px-2.5 py-0.5 font-mono text-xs font-bold text-[#111827]">
                        Indikator {idx + 1}
                      </span>
                      {isUnfilled && (
                        <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-bold text-[#92400E]">
                          Belum diisi
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-[#4B5563]">{ind.description}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label={`Skor $Indikator {idx + 1}`}>
                    {SCORE_OPTIONS.map((opt) => {
                      const selected = val === opt.value;
                      return (
                        <motion.button
                          key={opt.label}
                          type="button"
                          whileTap={{ scale: 0.94 }}
                          transition={SPRING_SNAPPY}
                          disabled={!canEdit}
                          onClick={() => {
                            setLocalScores((prev) => ({ ...prev, [ind.code]: opt.value }));
                            setIsDirty(true);
                          }}
                          className={`rounded-2xl border px-3.5 py-2 text-sm font-bold transition-colors ${
                            selected
                              ? opt.value === 3
                                ? 'border-[#DC2626] bg-[#DC2626] text-white shadow-sm'
                                : 'border-[#111827] bg-[#111827] text-white shadow-sm'
                              : 'border-[#E5E7EB] bg-[#F7F8FC] text-[#374151] hover:bg-[#EDE9FE]'
                          } disabled:opacity-60`}
                        >
                          <span className="font-mono">{opt.label}</span> • {opt.word}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-3 rounded-2xl bg-[#F7F8FC] p-3.5 text-sm text-[#374151]">
                  <p>
                    <strong className="text-[#111827]">Kriteria pilihan:</strong> {activeRubric}
                  </p>
                  <details className="mt-2 text-xs text-[#4B5563]">
                    <summary className="cursor-pointer font-bold text-[#111827] hover:underline">
                      Lihat semua kriteria skor (0–3)
                    </summary>
                    <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                      <p><strong>0 (Baik):</strong> {ind.rubric_0}</p>
                      <p><strong>1 (Ringan):</strong> {ind.rubric_1}</p>
                      <p><strong>2 (Sedang):</strong> {ind.rubric_2}</p>
                      <p><strong>3 (Berat):</strong> {ind.rubric_3}</p>
                    </div>
                  </details>
                </div>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerContainer>

      {/* PRD Bab 12 #3: Dedicated Risk Check Panel */}
      <section className="rounded-[26px] border border-[#E5E7EB] bg-white p-5 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] pb-3.5">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#FEF2F2] text-[#DC2626]">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-[#111827]">
                Pemeriksaan Risiko Khusus
              </h3>
              <p className="text-xs text-[#6B7280]">
                Skor 0 (aman) hingga 3 (kritis). Temuan keselamatan atau perlindungan anak berat akan langsung ditandai Darurat.
              </p>
            </div>
          </div>
          {canEdit && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setShowP0Box((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#DC2626] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#B91C1C]"
            >
              <AlertOctagon className="h-3.5 w-3.5" />
              {showP0Box ? 'Tutup Formulir Darurat' : 'Tandai Darurat Segera'}
            </motion.button>
          )}
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {RISK_ITEMS.map((item, rIdx) => {
            const val = localRiskScores[item.code] ?? null;
            return (
              <div
                key={item.code}
                className={`rounded-2xl border p-3.5 ${
                  item.critical && val === 3
                    ? 'border-[#FCA5A5] bg-[#FEF2F2]'
                    : 'border-[#E5E7EB] bg-[#F7F8FC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                      item.critical ? 'bg-[#FEE2E2] text-[#991B1B]' : 'bg-[#EDE9FE] text-[#111827]'
                    }`}
                  >
                    Risiko {rIdx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    {SCORE_OPTIONS.map((opt) => {
                      const sel = val === opt.value;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          disabled={!canEdit}
                          onClick={() => {
                            setLocalRiskScores((prev) => ({ ...prev, [item.code]: opt.value }));
                            setIsDirty(true);
                          }}
                          className={`h-7 min-w-[32px] rounded-full font-mono text-[11px] font-extrabold transition-colors ${
                            sel
                              ? opt.value === 3 && item.critical
                                ? 'bg-[#DC2626] text-white'
                                : 'bg-[#111827] text-white'
                              : 'border border-[#E5E7EB] bg-white text-[#374151] hover:bg-[#EDE9FE]'
                          } disabled:opacity-55`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <p className="mt-2 text-xs font-extrabold text-[#111827]">{item.title}</p>
                <p className="mt-0.5 text-[11px] text-[#6B7280]">{item.desc}</p>
              </div>
            );
          })}
        </div>

        {showP0Box && (
          <div className="mt-4 flex flex-col gap-2 rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] p-3.5 sm:flex-row">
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
              className="rounded-full bg-[#DC2626] px-4 py-2 text-xs font-bold text-white hover:bg-[#B91C1C]"
            >
              Konfirmasi Status Darurat
            </button>
          </div>
        )}
      </section>

      <div className="rounded-[26px] border border-[#E5E7EB] bg-white p-5 shadow-soft">
        <label htmlFor="qpi-notes" className="block text-xs font-extrabold text-[#111827]">
          Catatan Observasi Lapangan (Tanpa Data Pribadi Anak)
        </label>
        <textarea
          id="qpi-notes"
          rows={3}
          disabled={!canEdit}
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            setIsDirty(true);
          }}
          placeholder="Ringkasan temuan kelas, perangkat ajar, atau tindak lanjut awal..."
          className="mt-2 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-3 text-xs focus:border-[#111827] focus:bg-white focus:outline-none"
        />
      </div>

      {submitSuccess && (
        <div className="rounded-[22px] border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3.5 text-sm text-[#14532D]">
          <p className="font-extrabold">Data Cek Mutu berhasil dikirim untuk pengesahan.</p>
          <p className="mt-0.5">
            Selanjutnya Pengawas akan memeriksa hasil penilaian dan bukti lembaga sebelum menetapkan prioritas pembinaan.
          </p>
        </div>
      )}

      {/* Pre-submit summary & clean action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[26px] border border-[#E5E7EB] bg-white p-4 shadow-soft">
        <div className="text-sm text-[#374151]">
          <span className="font-extrabold text-[#111827]">Cek sebelum kirim:</span>{' '}
          {filledTotal} dari 16 indikator terisi • Nilai {describeIkmGap(liveIkm.ikm_raw)} (Nilai{' '}
          {formatDecimalId(liveIkm.ikm_raw)})
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            disabled={!canEdit}
            onClick={async () => {
              await onSaveDraft(current.audit_id, localScores, notes, localRiskScores);
              clearLocalDraft(current.audit_id);
            }}
            className="inline-flex items-center gap-2 rounded-full border border-[#111827] bg-white px-5 py-2.5 text-sm font-bold text-[#111827] hover:bg-[#F3F4F6] disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            Simpan Sementara
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            disabled={!canEdit}
            onClick={() => setConfirmSubmitOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#111827] px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#1F2937] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            Kirim untuk Pengesahan
          </motion.button>
        </div>
      </div>
    </div>
  );
};
