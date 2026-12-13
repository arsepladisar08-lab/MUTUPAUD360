import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, SlidersHorizontal, X } from 'lucide-react';
import { PageHeroHeading, SPRING_SNAPPY } from '../components/MotionPrimitives';
import { PriorityBadge } from '../components/PriorityBadge';
import { formatOverdueLabel } from '../lib/plainLanguage';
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
  const canOverride = session.role === 'KOORDINATOR';
  const [overrideTarget, setOverrideTarget] = useState<QueueRecord | null>(null);
  const [newPriority, setNewPriority] = useState<PriorityLevel>('P2');
  const [reason, setReason] = useState('');

  const handleOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideTarget || !reason.trim() || !canOverride) return;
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
        subtitle="Urutan satuan TK yang perlu dibina, mulai dari yang paling mendesak hingga yang terpantau aman."
        rightSlot={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDE68A] px-3.5 py-1.5 text-xs font-extrabold text-[#111827] shadow-soft">
            <Clock className="h-3.5 w-3.5" />
            Batas waktu: Sangat Tinggi 30 hari • Tinggi 60 hari • Sedang 90 hari • Rendah 180 hari
          </span>
        }
      />

      <div className="overflow-hidden rounded-[26px] border border-[#E5E7EB] bg-white shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-[#F7F8FC] text-xs uppercase tracking-wider text-[#4B5563]">
              <tr>
                <th className="px-5 py-3.5">Satuan TK</th>
                <th className="px-3 py-3.5">Tingkat Prioritas</th>
                <th className="px-3 py-3.5">Masuk Antrean</th>
                <th className="px-3 py-3.5">Batas Waktu</th>
                <th className="px-3 py-3.5">Status Waktu</th>
                <th className="px-3 py-3.5 text-center">Risiko Keterlambatan</th>
                {canOverride && <th className="px-5 py-3.5 text-right">Ubah Manual</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {queues.map((q) => {
                const statusText =
                  q.priority_level === 'P0'
                    ? 'Ditangani segera'
                    : formatOverdueLabel(q.overdue_days, q.wt_days ?? 0, q.sla_days ?? 60);
                return (
                  <tr key={q.queue_id} className="transition-colors hover:bg-[#EDE9FE]/30">
                    <td className="px-5 py-3.5">
                      <p className="font-extrabold text-[#111827]">{q.school_name}</p>
                      <p className="text-xs text-[#4B5563]">
                        Kec. {q.district_name} • Pengawas: {q.assigned_pengawas}
                      </p>
                      {q.override_reason && (
                        <p className="mt-1 inline-block rounded-lg bg-[#EDE9FE] px-2.5 py-0.5 text-xs font-semibold text-[#111827]">
                          Diubah oleh {q.override_by}: {q.override_reason}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3.5">
                      <PriorityBadge level={q.priority_level} compact />
                    </td>
                    <td className="px-3 py-3.5 font-mono text-xs tabular-nums">
                      {q.queue_entry_date}
                    </td>
                    <td className="px-3 py-3.5 font-mono text-xs tabular-nums">
                      {q.due_date ?? 'Segera'}
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
                          q.overdue_days > 0 || q.priority_level === 'P0'
                            ? 'bg-[#FEE2E2] text-[#991B1B]'
                            : 'bg-[#DCFCE7] text-[#15803D]'
                        }`}
                      >
                        {statusText}
                      </span>
                      {q.wt_days !== null && (
                        <p className="mt-0.5 text-xs text-[#6B7280]">
                          Sudah menunggu {q.wt_days} hari
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3.5 text-center text-xs font-bold">
                      {q.e05_score !== null ? (
                        <span
                          title="Skor ketepatan pembinaan (E05)"
                          className={`rounded-full px-2.5 py-1 ${
                            q.e05_score >= 2
                              ? 'bg-[#FEF2F2] text-[#991B1B]'
                              : 'bg-[#DCFCE7] text-[#15803D]'
                          }`}
                        >
                          {q.e05_score >= 2 ? 'Perlu perhatian' : 'Terkendali'} (E05={q.e05_score})
                        </span>
                      ) : (
                        <span className="text-[#6B7280]">Tidak berlaku</span>
                      )}
                    </td>
                    {canOverride && (
                      <td className="px-5 py-3.5 text-right">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.94 }}
                          onClick={() => {
                            setOverrideTarget(q);
                            setNewPriority(q.priority_level);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-1.5 text-xs font-bold text-[#111827] hover:bg-[#D8D0FF]"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                          Ubah Prioritas
                        </motion.button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {overrideTarget && canOverride && (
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
                  <h3 className="text-base font-extrabold text-[#111827]">
                    Ubah Prioritas Secara Manual
                  </h3>
                  <p className="text-sm text-[#4B5563]">{overrideTarget.school_name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOverrideTarget(null)}
                  className="rounded-full p-1.5 text-[#6B7280] hover:bg-[#F3F4F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleOverride} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-sm font-bold text-[#374151]">
                    Pilih Prioritas Baru
                  </label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as PriorityLevel)}
                    className="mt-1.5 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2.5 text-sm font-bold text-[#111827]"
                  >
                    <option value="P0">Darurat (P0) — Ditangani segera</option>
                    <option value="P1">Sangat Tinggi (P1) — Batas 30 hari</option>
                    <option value="P2">Tinggi (P2) — Batas 60 hari</option>
                    <option value="P3">Sedang (P3) — Batas 90 hari</option>
                    <option value="P4">Rendah (P4) — Batas 180 hari</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-[#374151]">
                    Alasan Perubahan (Wajib diisi)
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Jelaskan alasan kebijakan lapangan dan pertimbangan koordinator..."
                    className="mt-1.5 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-3 text-sm text-[#111827]"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setOverrideTarget(null)}
                    className="rounded-full border border-[#E5E7EB] px-4 py-2 text-sm font-semibold text-[#374151]"
                  >
                    Batal
                  </button>
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.96 }}
                    disabled={!reason.trim()}
                    className="rounded-full bg-[#111827] px-5 py-2 text-sm font-bold text-white disabled:opacity-50"
                  >
                    Simpan Perubahan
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
