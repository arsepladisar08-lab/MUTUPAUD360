import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Clock, Plus, SlidersHorizontal, Sparkles, Trash2, X } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PageHeroHeading, SPRING_SNAPPY } from '../components/MotionPrimitives';
import { PriorityBadge } from '../components/PriorityBadge';
import { RECIPE_BANK } from '../data/srsMasterData';
import { formatOverdueLabel } from '../lib/plainLanguage';
import type { PriorityLevel, QueueRecord, UserSession } from '../types/mutu';

export interface AssignCoachingPayload {
  school_id: string;
  school_name: string;
  audit_id: string;
  title: string;
  owner_name: string;
  target_days: number;
  steps: string[];
}

interface PriorityQueuePageProps {
  session: UserSession;
  queues: QueueRecord[];
  onOverrideQueue: (queueId: string, priority: PriorityLevel, reason: string) => Promise<void>;
  onAssignCoaching?: (payload: AssignCoachingPayload) => Promise<void>;
}

export const PriorityQueuePage: React.FC<PriorityQueuePageProps> = ({
  session,
  queues,
  onOverrideQueue,
  onAssignCoaching,
}) => {
  const canCoordinate = session.role === 'KOORDINATOR' || session.role === 'ADMIN_DISPENDIK';
  const canOverride = session.role === 'KOORDINATOR';

  // Override Priority state
  const [overrideTarget, setOverrideTarget] = useState<QueueRecord | null>(null);
  const [newPriority, setNewPriority] = useState<PriorityLevel>('P2');
  const [reason, setReason] = useState('');
  const [confirmOverrideOpen, setConfirmOverrideOpen] = useState(false);

  // Coaching Recipe Builder state
  const [coachingTarget, setCoachingTarget] = useState<QueueRecord | null>(null);
  const [packageTitle, setPackageTitle] = useState('Paket Pendampingan & Coaching 30 Hari');
  const [mentorName, setMentorName] = useState('');
  const [targetDays, setTargetDays] = useState(30);
  const [selectedBankCodes, setSelectedBankCodes] = useState<string[]>([]);
  const [customSteps, setCustomSteps] = useState<string[]>([]);
  const [customInput, setCustomInput] = useState('');
  const [confirmCoachingOpen, setConfirmCoachingOpen] = useState(false);
  const [submittingCoaching, setSubmittingCoaching] = useState(false);

  const openCoachingBuilder = (q: QueueRecord) => {
    setCoachingTarget(q);
    setPackageTitle(`Paket Pembinaan 30 Hari — ${q.school_name}`);
    setMentorName(q.assigned_pengawas || session.full_name);
    setTargetDays(30);
    setSelectedBankCodes([]);
    setCustomSteps([]);
    setCustomInput('');
  };

  const toggleBankRecipe = (code: string) => {
    setSelectedBankCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const addCustomStep = () => {
    const trimmed = customInput.trim();
    if (!trimmed) return;
    setCustomSteps((prev) => [...prev, trimmed]);
    setCustomInput('');
  };

  const combinedCoachingSteps = [
    ...RECIPE_BANK.filter((r) => selectedBankCodes.includes(r.code)).map(
      (r) => `${r.title} — ${r.action_summary}`
    ),
    ...customSteps,
  ];

  const handleConfirmOverride = async () => {
    if (!overrideTarget || !reason.trim() || !canOverride) return;
    setConfirmOverrideOpen(false);
    await onOverrideQueue(overrideTarget.queue_id, newPriority, reason.trim());
    setOverrideTarget(null);
    setReason('');
  };

  const handleConfirmCoaching = async () => {
    if (!coachingTarget || !onAssignCoaching || combinedCoachingSteps.length === 0) return;
    setConfirmCoachingOpen(false);
    setSubmittingCoaching(true);
    try {
      await onAssignCoaching({
        school_id: coachingTarget.school_id,
        school_name: coachingTarget.school_name,
        audit_id: coachingTarget.audit_id,
        title: packageTitle.trim() || 'Paket Pembinaan 30 Hari',
        owner_name: mentorName.trim() || session.full_name,
        target_days: targetDays,
        steps: combinedCoachingSteps,
      });
      setCoachingTarget(null);
    } finally {
      setSubmittingCoaching(false);
    }
  };

  return (
    <div className="space-y-6">
      <ConfirmDialog
        open={confirmOverrideOpen && Boolean(overrideTarget)}
        title="Konfirmasi Perubahan Prioritas"
        description={`Anda akan mengubah tingkat prioritas ${overrideTarget?.school_name ?? ''} menjadi ${newPriority} dengan alasan: "${reason.trim()}". Perubahan akan tercatat pada riwayat sistem.`}
        confirmLabel="Ya, Simpan Perubahan"
        cancelLabel="Periksa Lagi"
        onConfirm={handleConfirmOverride}
        onCancel={() => setConfirmOverrideOpen(false)}
      />

      <ConfirmDialog
        open={confirmCoachingOpen && Boolean(coachingTarget)}
        title="Konfirmasi Terapkan Resep Pembinaan"
        description={`Anda akan menerapkan ${combinedCoachingSteps.length} langkah pembinaan (${packageTitle.trim()}) ke Rencana 30 Hari milik ${coachingTarget?.school_name ?? ''} dengan pendamping ${mentorName.trim() || session.full_name}.`}
        confirmLabel="Ya, Terapkan ke Lembaga"
        cancelLabel="Periksa Lagi"
        onConfirm={handleConfirmCoaching}
        onCancel={() => setConfirmCoachingOpen(false)}
      />

      <PageHeroHeading
        prefix="Antrean"
        highlight="prioritas & pembinaan"
        highlightClass="bg-[#F3BCEB]"
        subtitle="Urutan satuan pendidikan yang perlu dibina. Koordinator dapat merangkai resep pembinaan (coaching) dan menerapkannya langsung ke Rencana 30 Hari lembaga."
        rightSlot={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDE68A] px-3.5 py-1.5 text-xs font-extrabold text-[#111827] shadow-soft">
            <Clock className="h-3.5 w-3.5" />
            Batas waktu: Sangat Tinggi 30 hari • Tinggi 60 hari • Sedang 90 hari • Rendah 180 hari
          </span>
        }
      />

      <div className="overflow-hidden rounded-[26px] border border-[#E5E7EB] bg-white shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-[#F7F8FC] text-xs uppercase tracking-wider text-[#4B5563]">
              <tr>
                <th className="px-5 py-3.5">Satuan Pendidikan</th>
                <th className="px-3 py-3.5">Tingkat Prioritas</th>
                <th className="px-3 py-3.5">Masuk Antrean</th>
                <th className="px-3 py-3.5">Batas Waktu</th>
                <th className="px-3 py-3.5">Status Waktu</th>
                <th className="px-3 py-3.5 text-center">Risiko Keterlambatan</th>
                {canCoordinate && <th className="px-5 py-3.5 text-right">Aksi Koordinator</th>}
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
                          className={`rounded-full px-2.5 py-1 ${
                            q.e05_score >= 2
                              ? 'bg-[#FEF2F2] text-[#991B1B]'
                              : 'bg-[#DCFCE7] text-[#15803D]'
                          }`}
                        >
                          {q.e05_score >= 2 ? 'Perlu perhatian' : 'Terkendali'}
                        </span>
                      ) : (
                        <span className="text-[#6B7280]">Tidak berlaku</span>
                      )}
                    </td>
                    {canCoordinate && (
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex flex-wrap justify-end gap-2">
                          {onAssignCoaching && (
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.94 }}
                              onClick={() => openCoachingBuilder(q)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#1F2937]"
                            >
                              <Sparkles className="h-3.5 w-3.5 text-[#FDE68A]" />
                              Rangkai Pembinaan
                            </motion.button>
                          )}
                          {canOverride && (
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
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal 1: Coordinator Coaching Recipe Builder */}
      <AnimatePresence>
        {coachingTarget && canCoordinate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={SPRING_SNAPPY}
              className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-[28px] border border-[#E5E7EB] bg-white p-6 shadow-floating"
            >
              <div className="flex items-start justify-between border-b border-[#E5E7EB] pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDE9FE] px-3 py-1 text-[11px] font-extrabold text-[#5B21B6]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Perangkai Resep Pembinaan &amp; Coaching
                  </span>
                  <h3 className="mt-2 text-lg font-extrabold text-[#111827]">
                    {coachingTarget.school_name}
                  </h3>
                  <p className="text-xs text-[#6B7280]">
                    Pilih templat dari Bank Resep dan/atau tambahkan langkah coaching khusus untuk langsung diterapkan ke Rencana 30 Hari lembaga.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCoachingTarget(null)}
                  className="rounded-full p-2 text-[#6B7280] hover:bg-[#F3F4F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex-1 space-y-4 overflow-y-auto pr-1">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#374151]">
                      Nama Paket Pembinaan
                    </label>
                    <input
                      type="text"
                      value={packageTitle}
                      onChange={(e) => setPackageTitle(e.target.value)}
                      className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 text-sm text-[#111827]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#374151]">
                      Target Waktu (Hari)
                    </label>
                    <input
                      type="number"
                      min={7}
                      max={180}
                      value={targetDays}
                      onChange={(e) => setTargetDays(Math.max(7, Number(e.target.value) || 30))}
                      className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 font-mono text-sm font-bold text-[#111827]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#374151]">
                    Pendamping / Mentor Pembinaan
                  </label>
                  <input
                    type="text"
                    value={mentorName}
                    onChange={(e) => setMentorName(e.target.value)}
                    placeholder="Nama Pengawas atau Mentor Lapangan"
                    className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 text-sm text-[#111827]"
                  />
                </div>

                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#4B5563]">
                    1. Pilih dari Bank Resep ({selectedBankCodes.length} dipilih)
                  </p>
                  <div className="mt-2 grid max-h-48 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                    {RECIPE_BANK.map((r) => {
                      const picked = selectedBankCodes.includes(r.code);
                      return (
                        <button
                          key={r.code}
                          type="button"
                          onClick={() => toggleBankRecipe(r.code)}
                          className={`flex items-start gap-2.5 rounded-2xl border p-3 text-left transition-colors ${
                            picked
                              ? 'border-[#111827] bg-[#EDE9FE] text-[#111827]'
                              : 'border-[#E5E7EB] bg-[#F7F8FC] text-[#374151] hover:bg-[#EDE9FE]/40'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                              picked
                                ? 'border-[#111827] bg-[#111827] text-white'
                                : 'border-[#D1D5DB] bg-white'
                            }`}
                          >
                            {picked && <Check className="h-3.5 w-3.5" />}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-[#111827]">{r.title}</p>
                            <p className="mt-0.5 line-clamp-2 text-[11px] text-[#4B5563]">
                              {r.action_summary}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#4B5563]">
                    2. Tambah Langkah Coaching / Pendampingan Khusus
                  </p>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCustomStep();
                        }
                      }}
                      placeholder="Contoh: Pendampingan penyusunan modul ajar bermain kontekstual bersama pengawas..."
                      className="flex-1 rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 text-sm text-[#111827]"
                    />
                    <button
                      type="button"
                      onClick={addCustomStep}
                      className="inline-flex items-center gap-1 rounded-2xl bg-[#111827] px-4 py-2 text-xs font-bold text-white hover:bg-[#1F2937]"
                    >
                      <Plus className="h-4 w-4" />
                      Tambah
                    </button>
                  </div>
                  {customSteps.length > 0 && (
                    <ul className="mt-2 space-y-1.5">
                      {customSteps.map((st, idx) => (
                        <li
                          key={`${st}-${idx}`}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[#E5E7EB] bg-[#FAF7F5] px-3 py-2 text-xs font-semibold text-[#111827]"
                        >
                          <span>{st}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setCustomSteps((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="text-[#DC2626] hover:opacity-75"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-4">
                <p className="text-xs font-bold text-[#4B5563]">
                  Total dirangkai: <strong className="text-[#111827]">{combinedCoachingSteps.length} langkah pembinaan</strong>
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCoachingTarget(null)}
                    className="rounded-full border border-[#E5E7EB] px-4 py-2 text-xs font-bold text-[#374151]"
                  >
                    Batal
                  </button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    disabled={combinedCoachingSteps.length === 0 || submittingCoaching}
                    onClick={() => setConfirmCoachingOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#15803D] px-5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#166534] disabled:opacity-50"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Terapkan ke Rencana 30 Hari
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal 2: Override Priority */}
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

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!reason.trim()) return;
                  setConfirmOverrideOpen(true);
                }}
                className="mt-4 space-y-3.5"
              >
                <div>
                  <label className="block text-sm font-bold text-[#374151]">
                    Pilih Prioritas Baru
                  </label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as PriorityLevel)}
                    className="mt-1.5 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2.5 text-sm font-bold text-[#111827]"
                  >
                    <option value="P0">Darurat — Ditangani segera</option>
                    <option value="P1">Sangat Mendesak — Batas 30 hari</option>
                    <option value="P2">Mendesak — Batas 60 hari</option>
                    <option value="P3">Sedang — Batas 90 hari</option>
                    <option value="P4">Terpantau Baik — Batas 180 hari</option>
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
