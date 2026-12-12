import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckSquare, ShieldAlert } from 'lucide-react';
import {
  PageHeroHeading,
  SPRING_SNAPPY,
  StaggerContainer,
  StaggerItem,
} from '../components/MotionPrimitives';
import { VerificationBadge } from '../components/PriorityBadge';
import { VERIFICATION_LABELS } from '../data/srsMasterData';
import { calculateCRT } from '../lib/mutuEngine';
import type { ActionItemRecord, UserSession, VerificationStatus } from '../types/mutu';

interface VerificationPageProps {
  session: UserSession;
  actions: ActionItemRecord[];
  onSubmitVerification: (payload: {
    action_id: string;
    verification_status: VerificationStatus;
    achievement_score: 0 | 1 | 2 | 3;
    reason?: string;
  }) => Promise<void>;
}

const V_CODES: VerificationStatus[] = ['V0', 'V1', 'V2', 'V3', 'V4', 'V5'];

export const VerificationPage: React.FC<VerificationPageProps> = ({
  session,
  actions,
  onSubmitVerification,
}) => {
  const [selectedId, setSelectedId] = useState(
    actions.find((a) => a.action_id === 'ACT-DUMMY-002')?.action_id ?? actions[0]?.action_id ?? ''
  );
  const selected = actions.find((a) => a.action_id === selectedId) ?? actions[0];
  const [targetV, setTargetV] = useState<VerificationStatus>(selected?.verification_status ?? 'V4');
  const [score, setScore] = useState<0 | 1 | 2 | 3>(selected?.achievement_score ?? 3);
  const [reason, setReason] = useState('');

  React.useEffect(() => {
    if (selected) {
      setTargetV(selected.verification_status === 'V1' ? 'V4' : selected.verification_status);
      setScore(selected.achievement_score ?? 3);
    }
  }, [selected?.action_id]);

  const crt = useMemo(() => calculateCRT(actions), [actions]);
  const isSelfExecuted = selected && selected.executor_user_id === session.user_id;

  return (
    <div className="space-y-6">
      <PageHeroHeading
        prefix="Verifikasi"
        highlight="cek hasil"
        suffix="(V0–V5 & CRT)"
        highlightClass="bg-[#FDE68A]"
        subtitle="Hanya V4 yang menutup temuan; V5 membuka ulang; Pengawas dilarang menutup aksi sendiri (TC15)."
      />

      <StaggerContainer className="grid gap-4 sm:grid-cols-3">
        <StaggerItem>
          <div className="stitch-bento-card bg-[#FEF3C7] p-5">
            <p className="text-[11px] font-extrabold uppercase text-[#92400E]">CRT Kohort</p>
            <p className="mt-1 font-mono text-3xl font-extrabold text-[#111827] tabular-nums">
              {crt.crt_percent !== null ? `${crt.crt_percent.toFixed(2)}%` : 'NA'}
            </p>
            <p className="mt-1 text-[11px] font-medium text-[#374151]">
              Σ skor (0..3) ÷ (3 × {crt.evaluated_count} aksi) × 100
            </p>
          </div>
        </StaggerItem>
        <StaggerItem>
          <div className="stitch-bento-card bg-[#DCFCE7] p-5">
            <p className="text-[11px] font-extrabold uppercase text-[#15803D]">Tutup Sah (V4)</p>
            <p className="mt-1 font-mono text-3xl font-extrabold text-[#111827] tabular-nums">
              {crt.v4_closed_count}
            </p>
            <p className="mt-1 text-[11px] font-medium text-[#374151]">Skor 3 tidak otomatis menjadi V4</p>
          </div>
        </StaggerItem>
        <StaggerItem>
          <div className="stitch-bento-card bg-[#FEF2F2] p-5">
            <p className="text-[11px] font-extrabold uppercase text-[#991B1B]">Dibuka Ulang (V5)</p>
            <p className="mt-1 font-mono text-3xl font-extrabold text-[#111827] tabular-nums">
              {crt.v5_reopened_count}
            </p>
            <p className="mt-1 text-[11px] font-medium text-[#374151]">Wajib tindak lanjut ulang</p>
          </div>
        </StaggerItem>
      </StaggerContainer>

      <div className="grid gap-5 lg:grid-cols-12">
        <section className="space-y-2.5 lg:col-span-5">
          {actions.map((a) => {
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
                  <span className="font-mono text-[11px] font-bold">{a.action_id}</span>
                  <VerificationBadge status={a.verification_status} />
                </div>
                <p className="mt-1 text-xs font-extrabold">{a.title}</p>
                <p className={`mt-1 text-[11px] ${active ? 'text-[#FDE68A]' : 'text-[#6B7280]'}`}>
                  Pelaksana: {a.executor_name} ({a.executor_user_id})
                </p>
              </motion.button>
            );
          })}
        </section>

        <section className="rounded-[26px] border border-[#E5E7EB] bg-white p-6 shadow-soft lg:col-span-7">
          {selected ? (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-extrabold text-[#111827]">{selected.title}</h3>
                <p className="text-xs text-[#6B7280]">
                  Pelaksana: <strong>{selected.executor_name}</strong> • Status pelaksanaan: <code className="font-mono">{selected.execution_status}</code>
                </p>
              </div>

              {isSelfExecuted && (
                <div className="rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] p-3.5 text-xs text-[#991B1B]">
                  <p className="flex items-center gap-1.5 font-extrabold">
                    <ShieldAlert className="h-4 w-4" />
                    Pengujian SRS TC15 — Larangan Tutup Aksi Sendiri
                  </p>
                  <p className="mt-1">
                    Aksi ini dieksekusi oleh akun yang sama dengan sesi aktif (<code className="font-mono">{session.user_id}</code>). Memilih <strong>V4</strong> akan ditolak secara paksa dengan galat <code className="font-mono font-bold">FORBIDDEN (TC15)</code>.
                  </p>
                </div>
              )}

              <div>
                <p className="mb-2 text-xs font-bold text-[#374151]">Pilih Status Verifikasi (V0–V5)</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {V_CODES.map((v) => (
                    <motion.button
                      key={v}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setTargetV(v)}
                      className={`rounded-2xl border p-2.5 text-left transition-colors ${
                        targetV === v
                          ? 'border-[#111827] bg-[#111827] text-white'
                          : 'border-[#E5E7EB] bg-[#F7F8FC] text-[#111827] hover:bg-[#EDE9FE]'
                      }`}
                    >
                      <p className="font-mono text-xs font-bold">{v}</p>
                      <p className={`mt-0.5 text-[10px] ${targetV === v ? 'text-[#D8D0FF]' : 'text-[#6B7280]'}`}>
                        {VERIFICATION_LABELS[v].label.replace(`${v} — `, '')}
                      </p>
                    </motion.button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-bold text-[#374151]">Skor Capaian Aksi (0–3)</p>
                <div className="flex gap-2">
                  {([0, 1, 2, 3] as const).map((n) => (
                    <motion.button
                      key={n}
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      onClick={() => setScore(n)}
                      className={`h-10 flex-1 rounded-full font-mono text-sm font-extrabold ${
                        score === n
                          ? 'bg-[#15803D] text-white shadow-sm'
                          : 'border border-[#E5E7EB] bg-[#F7F8FC] text-[#111827]'
                      }`}
                    >
                      {n}
                    </motion.button>
                  ))}
                </div>
              </div>

              {targetV === 'V5' && (
                <div>
                  <label className="block text-xs font-bold text-[#991B1B]">
                    Alasan Buka Ulang (V5)
                  </label>
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Jelaskan temuan lapangan yang belum tuntas..."
                    className="mt-1 w-full rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2 text-xs"
                  />
                </div>
              )}

              <div className="flex justify-end pt-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() =>
                    onSubmitVerification({
                      action_id: selected.action_id,
                      verification_status: targetV,
                      achievement_score: score,
                      reason,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1F2937]"
                >
                  <CheckSquare className="h-3.5 w-3.5" />
                  Simpan Verifikasi {targetV} (PIN)
                </motion.button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#6B7280]">Pilih aksi untuk diverifikasi.</p>
          )}
        </section>
      </div>
    </div>
  );
};
