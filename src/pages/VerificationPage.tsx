import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckSquare, Info } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  PageHeroHeading,
  SPRING_SNAPPY,
  StaggerContainer,
  StaggerItem,
} from '../components/MotionPrimitives';
import { VerificationBadge } from '../components/PriorityBadge';
import { calculateCRT } from '../lib/mutuEngine';
import {
  formatExecutionStatus,
  formatPercentId,
  formatVerificationStatus,
} from '../lib/plainLanguage';
import type { ActionItemRecord, UserSession, VerificationStatus } from '../types/mutu';

interface VerificationPageProps {
  session: UserSession;
  actions: ActionItemRecord[];
  focusSchoolId?: string;
  onSubmitVerification: (payload: {
    action_id: string;
    verification_status: VerificationStatus;
    achievement_score: 0 | 1 | 2 | 3;
    reason?: string;
  }) => Promise<void>;
}

const V_CODES: VerificationStatus[] = ['V0', 'V1', 'V2', 'V3', 'V4', 'V5'];

const SCORE_MEANINGS: Record<0 | 1 | 2 | 3, string> = {
  0: 'Belum tercapai',
  1: 'Tercapai sebagian kecil',
  2: 'Hampir tercapai',
  3: 'Tercapai penuh',
};

export const VerificationPage: React.FC<VerificationPageProps> = ({
  session,
  actions,
  focusSchoolId,
  onSubmitVerification,
}) => {
  const orderedActions = useMemo(() => {
    const copy = [...actions];
    copy.sort((a, b) => {
      const aFocus = focusSchoolId && a.school_id === focusSchoolId ? 0 : 1;
      const bFocus = focusSchoolId && b.school_id === focusSchoolId ? 0 : 1;
      if (aFocus !== bFocus) return aFocus - bFocus;
      const aPending = a.verification_status === 'V0' || a.execution_status === 'bukti_diajukan' ? 0 : 1;
      const bPending = b.verification_status === 'V0' || b.execution_status === 'bukti_diajukan' ? 0 : 1;
      return aPending - bPending;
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
  const isSelfExecuted = Boolean(selected && selected.executor_user_id === session.user_id);

  const [targetV, setTargetV] = useState<VerificationStatus>(
    selected?.verification_status ?? 'V2'
  );
  const [score, setScore] = useState<0 | 1 | 2 | 3>(selected?.achievement_score ?? 2);
  const [reason, setReason] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (selected) {
      const initialV =
        selected.verification_status === 'V0'
          ? isSelfExecuted
            ? 'V2'
            : 'V4'
          : selected.verification_status;
      setTargetV(initialV === 'V4' && isSelfExecuted ? 'V3' : initialV);
      setScore(selected.achievement_score ?? 2);
      setReason('');
    }
  }, [selected?.action_id, isSelfExecuted]);

  const crt = useMemo(() => calculateCRT(actions), [actions]);
  const v5MissingReason = targetV === 'V5' && !reason.trim();

  return (
    <div className="space-y-6">
      <ConfirmDialog
        open={confirmOpen && Boolean(selected)}
        title="Konfirmasi Simpan Hasil Pemeriksaan"
        description={`Anda akan menetapkan status "${formatVerificationStatus(targetV)}" dengan skor capaian ${score}/3 (${SCORE_MEANINGS[score]}) untuk rencana "${selected?.title ?? ''}". Lanjutkan pengiriman hasil ke tahap berikutnya?`}
        confirmLabel="Ya, Simpan Hasil"
        cancelLabel="Periksa Lagi"
        variant={targetV === 'V5' ? 'danger' : 'warning'}
        onConfirm={async () => {
          if (!selected) return;
          setConfirmOpen(false);
          await onSubmitVerification({
            action_id: selected.action_id,
            verification_status: targetV,
            achievement_score: score,
            reason: reason.trim() || undefined,
          });
        }}
        onCancel={() => setConfirmOpen(false)}
      />
      <PageHeroHeading
        prefix="Cek hasil"
        highlight="tindak lanjut"
        highlightClass="bg-[#FDE68A]"
        subtitle="Periksa bukti pelaksanaan rencana 30 hari dari satuan pendidikan, lalu tetapkan hasil pemeriksaan dan skor capaiannya."
      />

      <StaggerContainer className="grid gap-4 sm:grid-cols-3">
        <StaggerItem>
          <div className="stitch-bento-card bg-[#FEF3C7] p-5">
            <p className="text-xs font-extrabold uppercase text-[#92400E]">Capaian Tindak Lanjut</p>
            <p className="mt-1 font-mono text-3xl font-extrabold text-[#111827] tabular-nums">
              {crt.crt_percent !== null ? formatPercentId(crt.crt_percent) : 'Belum ada'}
            </p>
            <p className="mt-1 text-xs font-medium text-[#374151]">
              Dihitung dari {crt.evaluated_count} rencana yang sudah diperiksa
            </p>
          </div>
        </StaggerItem>
        <StaggerItem>
          <div className="stitch-bento-card bg-[#DCFCE7] p-5">
            <p className="text-xs font-extrabold uppercase text-[#15803D]">Terbukti Efektif</p>
            <p className="mt-1 font-mono text-3xl font-extrabold text-[#111827] tabular-nums">
              {crt.v4_closed_count} rencana
            </p>
            <p className="mt-1 text-xs font-medium text-[#374151]">
              temuan dinyatakan selesai
            </p>
          </div>
        </StaggerItem>
        <StaggerItem>
          <div className="stitch-bento-card bg-[#FEF2F2] p-5">
            <p className="text-xs font-extrabold uppercase text-[#991B1B]">Dibuka Kembali</p>
            <p className="mt-1 font-mono text-3xl font-extrabold text-[#111827] tabular-nums">
              {crt.v5_reopened_count} rencana
            </p>
            <p className="mt-1 text-xs font-medium text-[#374151]">
              perlu tindak lanjut ulang
            </p>
          </div>
        </StaggerItem>
      </StaggerContainer>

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
                    : 'border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#FEF3C7]/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-extrabold">{a.title}</p>
                </div>
                <p className={`mt-1 text-xs ${active ? 'text-[#FDE68A]' : 'text-[#4B5563]'}`}>
                  Pelaksana: {a.executor_name} • {formatExecutionStatus(a.execution_status)}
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
              <div className="border-b border-[#E5E7EB] pb-4">
                <h3 className="text-lg font-extrabold text-[#111827]">{selected.title}</h3>
                <p className="mt-1 text-sm text-[#4B5563]">
                  Pelaksana: <strong>{selected.executor_name}</strong> • Status pekerjaan satuan pendidikan:{' '}
                  <strong>{formatExecutionStatus(selected.execution_status)}</strong>
                </p>
                {selected.evidence_note && (
                  <p className="mt-2 rounded-2xl bg-[#F7F8FC] px-3.5 py-2.5 text-sm text-[#374151]">
                    <strong>Catatan bukti:</strong> {selected.evidence_note}
                  </p>
                )}
              </div>

              {isSelfExecuted && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-[#F59E0B] bg-[#FEF3C7]/70 p-3.5 text-sm text-[#92400E]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>
                    Rencana ini Anda laksanakan sendiri, sehingga status{' '}
                    <strong>Terbukti berhasil &amp; selesai</strong> dinonaktifkan dan perlu
                    diperiksa oleh pengawas lain.
                  </p>
                </div>
              )}

              {/* Step 1: Evidence & verification status */}
              <div>
                <p className="mb-2 text-sm font-extrabold text-[#111827]">
                  Langkah 1 — Apakah bukti pelaksanaan memadai?
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {V_CODES.map((v) => {
                    const disabledV4 = v === 'V4' && isSelfExecuted;
                    const active = targetV === v;
                    return (
                      <motion.button
                        key={v}
                        type="button"
                        disabled={disabledV4}
                        whileTap={!disabledV4 ? { scale: 0.97 } : undefined}
                        onClick={() => setTargetV(v)}
                        className={`rounded-2xl border p-3 text-left text-sm transition-colors ${
                          active
                            ? 'border-[#111827] bg-[#111827] text-white'
                            : 'border-[#E5E7EB] bg-[#F7F8FC] text-[#111827] hover:bg-[#EDE9FE]'
                        } disabled:cursor-not-allowed disabled:opacity-45`}
                      >
                        <p className="font-bold">{formatVerificationStatus(v)}</p>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Achievement score */}
              <div>
                <p className="mb-2 text-sm font-extrabold text-[#111827]">
                  Langkah 2 — Seberapa tercapai target perbaikannya?
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {([0, 1, 2, 3] as const).map((n) => (
                    <motion.button
                      key={n}
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setScore(n)}
                      className={`rounded-2xl border px-3 py-2.5 text-center transition-colors ${
                        score === n
                          ? 'border-[#15803D] bg-[#15803D] text-white shadow-sm'
                          : 'border-[#E5E7EB] bg-[#F7F8FC] text-[#111827] hover:bg-[#DCFCE7]/60'
                      }`}
                    >
                      <p className="font-mono text-base font-extrabold">{n}</p>
                      <p className={`text-xs ${score === n ? 'text-[#DCFCE7]' : 'text-[#4B5563]'}`}>
                        {SCORE_MEANINGS[n]}
                      </p>
                    </motion.button>
                  ))}
                </div>
              </div>

              {targetV === 'V5' && (
                <div>
                  <label className="block text-sm font-bold text-[#991B1B]">
                    Alasan Membuka Ulang (Wajib diisi)
                  </label>
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Jelaskan bagian yang belum tuntas di lapangan..."
                    className="mt-1.5 w-full rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#111827]"
                  />
                </div>
              )}

              <div className="flex justify-end pt-2">
                <motion.button
                  type="button"
                  disabled={v5MissingReason}
                  whileTap={!v5MissingReason ? { scale: 0.96 } : undefined}
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#111827] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#1F2937] disabled:opacity-50"
                >
                  <CheckSquare className="h-4 w-4" />
                  Simpan Hasil Pemeriksaan
                </motion.button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#4B5563]">Pilih rencana di sebelah kiri untuk diperiksa.</p>
          )}
        </section>
      </div>
    </div>
  );
};
