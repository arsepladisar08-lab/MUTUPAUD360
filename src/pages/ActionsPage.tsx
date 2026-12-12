import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  CalendarClock,
  ClipboardList,
  Clock,
  FileCheck2,
  Save,
  Target,
} from 'lucide-react';
import {
  EASE_PREMIUM,
  PageHeroHeading,
  SPRING_SNAPPY,
  StaggerContainer,
  StaggerItem,
  StitchBentoStat,
} from '../components/MotionPrimitives';
import { VerificationBadge } from '../components/PriorityBadge';
import { PrivateEvidenceUploader } from '../components/PrivateEvidenceUploader';
import { ACTORS_MASTER } from '../data/srsMasterData';
import type { ActionItemRecord, ExecutionStatus, UserSession } from '../types/mutu';

interface ActionsPageProps {
  session: UserSession;
  actions: ActionItemRecord[];
  onUpdateProgress: (payload: {
    action_id: string;
    execution_status: ExecutionStatus;
    evidence_note: string;
    evidence_file_name?: string;
  }) => Promise<void>;
}

const EXEC_STATUS_OPTIONS: ExecutionStatus[] = [
  'draft',
  'disetujui',
  'berjalan',
  'bukti_diajukan',
  'pemeriksaan',
  'selesai',
  'revisi',
];

const WEEKLY_DATA = [
  { day: 'Sen', pct: 48, label: '2 aksi diperbarui' },
  { day: 'Sel', pct: 65, label: '3 bukti diunggah' },
  { day: 'Rab', pct: 82, label: '4 sesi coaching' },
  { day: 'Kam', pct: 56, label: '2 telaah dokumen' },
  { day: 'Jum', pct: 92, label: '5 verifikasi aktif' },
  { day: 'Sab', pct: 34, label: '1 ringkasan mingguan' },
  { day: 'Min', pct: 24, label: 'Pemantauan pasif' },
];

export const ActionsPage: React.FC<ActionsPageProps> = ({
  session,
  actions,
  onUpdateProgress,
}) => {
  const [selectedId, setSelectedId] = useState(actions[0]?.action_id ?? '');
  const [selectedDayIdx, setSelectedDayIdx] = useState(4); // Jum default active
  const selected = actions.find((a) => a.action_id === selectedId) ?? actions[0];
  const [execStatus, setExecStatus] = useState<ExecutionStatus>(
    selected?.execution_status ?? 'berjalan'
  );
  const [note, setNote] = useState(selected?.evidence_note ?? '');
  const [fileName, setFileName] = useState(selected?.evidence_file_name ?? '');

  React.useEffect(() => {
    if (selected) {
      setExecStatus(selected.execution_status);
      setNote(selected.evidence_note);
      setFileName(selected.evidence_file_name ?? '');
    }
  }, [selected?.action_id]);

  const canUpdate = session.role === 'KEPALA_TK' || session.role === 'PENGAWAS';

  const avgProgressPercent = useMemo(() => {
    if (actions.length === 0) return 0;
    const weights: Record<ExecutionStatus, number> = {
      draft: 15,
      disetujui: 30,
      berjalan: 55,
      revisi: 45,
      bukti_diajukan: 78,
      pemeriksaan: 88,
      selesai: 100,
    };
    const total = actions.reduce((acc, item) => {
      if (item.verification_status === 'V4') return acc + 100;
      return acc + (weights[item.execution_status] ?? 40);
    }, 0);
    return Math.round(total / actions.length);
  }, [actions]);

  return (
    <div className="space-y-6">
      {/* 1:1 with m09_rencana_pembinaan_pastel_desktop */}
      <PageHeroHeading
        prefix="Rencana"
        highlight="pembinaan"
        highlightClass="bg-[#BBF7D0]"
        subtitle="Siklus 30 Hari • Status pelaksanaan dipisah tegas dari status verifikasi V0–V5."
        rightSlot={
          <span className="rounded-full bg-[#FDE68A] px-3.5 py-1.5 text-xs font-extrabold text-[#111827] shadow-soft">
            {selected?.school_name ?? 'Siklus 30 Hari'}
          </span>
        }
      />

      {/* Exact 3-Column Pastel Bento Stat Cards from m09_rencana_pembinaan_pastel */}
      <StaggerContainer className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StaggerItem>
          <StitchBentoStat
            label="Indikator QPI"
            value="16"
            sublabel="4 dimensi mutu berbobot"
            bgClass="bg-[#D8D0FF]"
            icon={<BookOpen className="h-5 w-5" />}
          />
        </StaggerItem>
        <StaggerItem>
          <StitchBentoStat
            label="Layanan IKL"
            value="8"
            sublabel="PAUD HI agregat anonim"
            bgClass="bg-[#F3BCEB]"
            icon={<ClipboardList className="h-5 w-5" />}
          />
        </StaggerItem>
        <StaggerItem>
          <StitchBentoStat
            label="Aksi 30 Hari"
            value={actions.length}
            sublabel={`${actions.filter((a) => a.verification_status === 'V4').length} terverifikasi V4`}
            bgClass="bg-[#FDE68A]"
            icon={<CalendarClock className="h-5 w-5" />}
          />
        </StaggerItem>
      </StaggerContainer>

      {/* Exact Stitch M09 2-Column Analytics: Progres Rata-Rata Slider + Progres Mingguan 7-Day Bar Chart */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-[26px] border border-[#E5E7EB] bg-white p-6 shadow-soft lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold text-[#6B7280]">Progres rata-rata</p>
              <p className="mt-1 font-mono text-4xl font-extrabold tracking-tight text-[#111827] tabular-nums">
                {avgProgressPercent}%
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">
                {actions.filter((a) => a.verification_status === 'V4').length} dari {actions.length}{' '}
                aksi telah ditutup sah (V4)
              </p>
            </div>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#BBF7D0] text-[#111827] shadow-sm">
              <Target className="h-5 w-5" />
            </span>
          </div>

          <div className="mt-6">
            <div className="relative h-3.5 w-full rounded-full bg-[#EDE9FE]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, Math.max(8, avgProgressPercent))}%` }}
                transition={{ duration: 0.85, ease: EASE_PREMIUM }}
                className="relative h-full rounded-full bg-[#F3BCEB]"
              >
                <span className="absolute -right-2 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border-2 border-[#111827] bg-white shadow-sm" />
              </motion.div>
            </div>
            <div className="mt-2.5 flex items-center justify-between font-mono text-[11px] font-bold text-[#6B7280]">
              <span>0%</span>
              <span>Target 30 Hari</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        <div className="rounded-[26px] border border-[#E5E7EB] bg-white p-6 shadow-soft lg:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold text-[#6B7280]">Progres mingguan</p>
              <p className="mt-1 text-base font-extrabold text-[#111827]">
                {WEEKLY_DATA[selectedDayIdx].day} • {WEEKLY_DATA[selectedDayIdx].label}
              </p>
            </div>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FDE68A] text-[#111827] shadow-sm">
              <Clock className="h-5 w-5" />
            </span>
          </div>

          <div className="mt-5 grid h-36 grid-cols-7 items-end gap-2.5 pt-2">
            {WEEKLY_DATA.map((item, idx) => {
              const isSelected = idx === selectedDayIdx;
              return (
                <button
                  key={item.day}
                  type="button"
                  onClick={() => setSelectedDayIdx(idx)}
                  className="group flex h-full flex-col items-center justify-end gap-2 focus:outline-none"
                >
                  <div className="relative flex h-24 w-full max-w-[34px] items-end overflow-hidden rounded-full bg-[#F7F8FC]">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${item.pct}%` }}
                      transition={{ duration: 0.65, delay: idx * 0.05, ease: EASE_PREMIUM }}
                      className={`w-full rounded-full transition-colors ${
                        isSelected
                          ? 'bg-[#111827]'
                          : 'bg-[#D8D0FF] group-hover:bg-[#F3BCEB]'
                      }`}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-bold ${
                      isSelected ? 'text-[#111827]' : 'text-[#6B7280]'
                    }`}
                  >
                    {item.day}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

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
                    : 'border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#DCFCE7]/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold">
                    {a.recipe_code} • {a.action_id}
                  </span>
                  <VerificationBadge status={a.verification_status} />
                </div>
                <p className="mt-1 text-xs font-extrabold">{a.title}</p>
                <p className={`mt-1 text-[11px] ${active ? 'text-[#BBF7D0]' : 'text-[#6B7280]'}`}>
                  Pelaksana: {a.executor_name} ({ACTORS_MASTER[a.actor_code] ?? a.actor_code})
                </p>
                <p
                  className={`mt-1 font-mono text-[10px] ${
                    active ? 'text-[#FDE68A]' : 'text-[#374151]'
                  }`}
                >
                  Pelaksanaan: {a.execution_status} • Tenggat: {a.due_date}
                </p>
              </motion.button>
            );
          })}
        </section>

        <section className="rounded-[26px] border border-[#E5E7EB] bg-white p-6 shadow-soft lg:col-span-7">
          {selected ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E7EB] pb-4">
                <div>
                  <h3 className="text-base font-extrabold text-[#111827]">{selected.title}</h3>
                  <p className="text-xs text-[#6B7280]">
                    {selected.school_name} • Pelaksana: {selected.executor_name}
                  </p>
                </div>
                <VerificationBadge status={selected.verification_status} />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-[#374151]">
                    Status Pelaksanaan (Execution Status)
                  </label>
                  <select
                    disabled={!canUpdate}
                    value={execStatus}
                    onChange={(e) => setExecStatus(e.target.value as ExecutionStatus)}
                    className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 text-xs font-bold"
                  >
                    {EXEC_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="rounded-2xl bg-[#F7F8FC] p-3">
                  <p className="text-[10px] font-bold uppercase text-[#6B7280]">
                    Berkas Bukti Aktif (PRIVATE)
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 font-mono text-xs font-bold text-[#111827]">
                    <FileCheck2 className="h-4 w-4 text-[#15803D]" />
                    {fileName || 'Belum ada berkas'}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#374151]">Catatan Progres Aksi</label>
                <textarea
                  rows={3}
                  disabled={!canUpdate}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-3 text-xs"
                />
              </div>

              <PrivateEvidenceUploader
                disabled={!canUpdate}
                onUpload={async (meta) => {
                  setFileName(meta.fileName);
                  setExecStatus('bukti_diajukan');
                  await onUpdateProgress({
                    action_id: selected.action_id,
                    execution_status: 'bukti_diajukan',
                    evidence_note: note,
                    evidence_file_name: meta.fileName,
                  });
                }}
              />

              <div className="flex justify-end">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  disabled={!canUpdate}
                  onClick={() =>
                    onUpdateProgress({
                      action_id: selected.action_id,
                      execution_status: execStatus,
                      evidence_note: note,
                      evidence_file_name: fileName,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1F2937] disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  Simpan Progres Aksi
                </motion.button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#6B7280]">Belum ada aksi 30 hari.</p>
          )}
        </section>
      </div>
    </div>
  );
};
