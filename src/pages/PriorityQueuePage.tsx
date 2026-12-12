import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, ShieldAlert, SlidersHorizontal, X } from 'lucide-react';
import { PageHeroHeading, SPRING_SNAPPY } from '../components/MotionPrimitives';
import { PriorityBadge } from '../components/PriorityBadge';
import type { PriorityLevel, QueueRecord, UserSession } from '../types/mutu';

interface PriorityQueuePageProps {
  session: UserSession;
  queues: QueueRecord[];
  onOverrideQueue: (queueId: string, priority: PriorityLevel, reason: string) => Promise<void>;
}

export const PriorityQueuePage: React.FC<PriorityQueuePageProps> = ({
  session,
  queues,
  onOverrideQueue,
}) => {
  const [overrideTarget, setOverrideTarget] = useState<QueueRecord | null>(null);
  const [newPriority, setNewPriority] = useState<PriorityLevel>('P1');
  const [reason, setReason] = useState('');

  const handleOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideTarget || !reason.trim()) return;
    await onOverrideQueue(overrideTarget.queue_id, newPriority, reason.trim());
    setOverrideTarget(null);
    setReason('');
  };

  return (
    <div className="space-y-6">
      <PageHeroHeading
        prefix="Antrean"
        highlight="prioritas bina"
        highlightClass="bg-[#F3BCEB]"
        subtitle="Tanggal masuk antrean tidak direset saat audit ulang; P2 terlambat tidak pernah auto-upgrade menjadi P1."
        rightSlot={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDE68A] px-3.5 py-1.5 font-mono text-xs font-extrabold text-[#111827] shadow-soft">
            <Clock className="h-3.5 w-3.5" />
            P1: 30h • P2: 60h • P3: 90h • P4: 180h
          </span>
        }
      />

      <div className="overflow-hidden rounded-[26px] border border-[#E5E7EB] bg-white shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="bg-[#F7F8FC] text-[11px] uppercase tracking-wider text-[#6B7280]">
              <tr>
                <th className="px-5 py-3.5">Satuan TK</th>
                <th className="px-3 py-3.5">Prioritas</th>
                <th className="px-3 py-3.5">Masuk Antrean</th>
                <th className="px-3 py-3.5">Tenggat SLA</th>
                <th className="px-3 py-3.5 text-right">WT (Hari)</th>
                <th className="px-3 py-3.5 text-right">Overdue</th>
                <th className="px-3 py-3.5 text-center">Skor E05</th>
                <th className="px-5 py-3.5 text-right">Aksi Koordinator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {queues.map((q) => (
                <tr key={q.queue_id} className="transition-colors hover:bg-[#EDE9FE]/30">
                  <td className="px-5 py-3.5">
                    <p className="font-extrabold text-[#111827]">{q.school_name}</p>
                    <p className="font-mono text-[11px] text-[#6B7280]">
                      {q.district_name} • Pengawas: {q.assigned_pengawas}
                    </p>
                    {q.override_reason && (
                      <p className="mt-1 inline-block rounded-lg bg-[#EDE9FE] px-2 py-0.5 text-[10px] font-semibold text-[#111827]">
                        Override oleh {q.override_by}: {q.override_reason}
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-3.5">
                    <PriorityBadge level={q.priority_level} compact />
                  </td>
                  <td className="px-3 py-3.5 font-mono tabular-nums">{q.queue_entry_date}</td>
                  <td className="px-3 py-3.5 font-mono tabular-nums">
                    {q.due_date ?? 'Segera (Non-SLA)'}
                  </td>
                  <td className="px-3 py-3.5 text-right font-mono font-bold tabular-nums">
                    {q.wt_days ?? '-'}
                  </td>
                  <td className="px-3 py-3.5 text-right font-mono font-bold tabular-nums">
                    <span className={q.overdue_days > 0 ? 'text-[#DC2626]' : 'text-[#15803D]'}>
                      {q.overdue_days > 0 ? `+${q.overdue_days}h` : '0h'}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 text-center font-mono font-bold tabular-nums">
                    {q.e05_score !== null ? (
                      <span
                        className={`rounded-full px-2.5 py-0.5 ${
                          q.e05_score >= 2
                            ? 'bg-[#FEF2F2] text-[#991B1B]'
                            : 'bg-[#DCFCE7] text-[#15803D]'
                        }`}
                      >
                        E05={q.e05_score}
                      </span>
                    ) : (
                      'NA'
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => {
                        setOverrideTarget(q);
                        setNewPriority(q.priority_level === 'P2' ? 'P1' : q.priority_level);
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-1.5 text-[11px] font-bold text-[#111827] hover:bg-[#D8D0FF]"
                    >
                      <SlidersHorizontal className="h-3 w-3" />
                      Override
                    </motion.button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {overrideTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/45 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={SPRING_SNAPPY}
              className="w-full max-w-md rounded-[28px] border border-[#E5E7EB] bg-white p-6 shadow-floating"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-[#111827]">Override Prioritas Antrean</h3>
                  <p className="text-xs text-[#6B7280]">{overrideTarget.school_name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOverrideTarget(null)}
                  className="rounded-full p-1.5 text-[#6B7280] hover:bg-[#F3F4F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {session.role !== 'KOORDINATOR' && (
                <div className="mt-3 flex items-start gap-2 rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] p-3 text-xs text-[#991B1B]">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>
                    Peran aktif Anda adalah <strong>{session.role}</strong>. Pengiriman akan ditolak oleh RBAC karena hanya <strong>KOORDINATOR</strong> yang berwenang.
                  </p>
                </div>
              )}

              <form onSubmit={handleOverride} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#374151]">Prioritas Baru</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as PriorityLevel)}
                    className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 text-xs font-bold"
                  >
                    <option value="P0">P0 — Darurat Segera</option>
                    <option value="P1">P1 — SLA 30 Hari</option>
                    <option value="P2">P2 — SLA 60 Hari</option>
                    <option value="P3">P3 — SLA 90 Hari</option>
                    <option value="P4">P4 — SLA 180 Hari</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#374151]">
                    Alasan Override Beralasan (Wajib)
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Jelaskan alasan kebijakan lapangan dan persetujuan koordinator..."
                    className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-3 text-xs"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setOverrideTarget(null)}
                    className="rounded-full border border-[#E5E7EB] px-4 py-2 text-xs font-semibold text-[#374151]"
                  >
                    Batal
                  </button>
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.96 }}
                    className="rounded-full bg-[#111827] px-5 py-2 text-xs font-bold text-white"
                  >
                    Terapkan Override (PIN)
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
