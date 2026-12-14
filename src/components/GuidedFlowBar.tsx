import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Compass, X } from 'lucide-react';
import type { MenuId } from '../types/mutu';
import { SPRING_SNAPPY } from './MotionPrimitives';

export type GuidedFlowId = 'AUDIT_6_STEP' | 'KEPALA_SELF_CHECK' | 'KEPALA_AKSI';

export interface GuidedStepDef {
  menu: MenuId;
  shortTitle: string;
  desc: string;
}

export const GUIDED_FLOWS: Record<
  GuidedFlowId,
  { title: string; badge: string; steps: GuidedStepDef[] }
> = {
  AUDIT_6_STEP: {
    title: 'Alur Pemeriksaan & Pembinaan Satuan PAUD (6 Tahap)',
    badge: 'Alur MVP',
    steps: [
      { menu: 'M03', shortTitle: '1. Satuan PAUD', desc: 'Profil & data satuan' },
      { menu: 'M04', shortTitle: '2. Cek Mutu', desc: '16 indikator QPI & Risiko' },
      { menu: 'M05', shortTitle: '3. Cek Layanan', desc: '8 indikator IKL-PAUD HI' },
      { menu: 'M06', shortTitle: '4. Validasi', desc: 'Kelengkapan & pengesahan' },
      { menu: 'M07', shortTitle: '5. Prioritas Bina', desc: 'Antrean P0–P4 & SLA' },
      { menu: 'M08', shortTitle: '6. Resep Mutu', desc: 'Rekomendasi tindakan' },
    ],
  },
  KEPALA_SELF_CHECK: {
    title: 'Alur Swa-Penilaian Satuan PAUD (2 Tahap)',
    badge: 'Swa-Penilaian',
    steps: [
      { menu: 'M04', shortTitle: '1. Cek Mutu (QPI)', desc: 'Isi 16 indikator & risiko' },
      { menu: 'M05', shortTitle: '2. Cek Layanan (IKL)', desc: 'Isi 8 layanan PAUD HI' },
    ],
  },
  KEPALA_AKSI: {
    title: 'Tindak Lanjut Aksi 30 Hari & Paspor',
    badge: 'Aksi 30 Hari',
    steps: [
      { menu: 'M09', shortTitle: '1. Rencana & Bukti Aksi', desc: 'Unggah progres 30 hari' },
      { menu: 'M11', shortTitle: '2. Paspor Mutu', desc: 'Lihat & cetak ringkasan' },
    ],
  },
};

interface GuidedFlowHeaderProps {
  flowId: GuidedFlowId;
  activeMenu: MenuId;
  activeSchoolName?: string;
  onJumpStep: (menu: MenuId) => void;
  onExitFlow: () => void;
}

export const GuidedFlowHeader: React.FC<GuidedFlowHeaderProps> = ({
  flowId,
  activeMenu,
  activeSchoolName,
  onJumpStep,
  onExitFlow,
}) => {
  const flow = GUIDED_FLOWS[flowId];
  const currentIdx = flow.steps.findIndex((s) => s.menu === activeMenu);
  if (currentIdx === -1) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING_SNAPPY}
      className="no-print mb-6 rounded-[26px] border border-[#D8D0FF] bg-white p-4 shadow-soft sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E5E7EB] pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-3 py-1 text-[11px] font-extrabold text-[#FDE68A]">
            <Compass className="h-3.5 w-3.5" />
            {flow.badge}
          </span>
          <span className="text-xs font-extrabold text-[#111827]">{flow.title}</span>
          {activeSchoolName && (
            <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-[11px] font-bold text-[#111827]">
              Fokus: {activeSchoolName}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onExitFlow}
          className="inline-flex items-center gap-1 rounded-full bg-[#F7F8FC] px-3 py-1 text-[11px] font-bold text-[#6B7280] transition-colors hover:bg-[#EDE9FE] hover:text-[#111827]"
        >
          <X className="h-3.5 w-3.5" />
          Pilihan Aktivitas
        </button>
      </div>

      <div className="mt-3.5 flex items-center gap-2 overflow-x-auto pb-1">
        {flow.steps.map((step, idx) => {
          const isCurrent = idx === currentIdx;
          const isDone = idx < currentIdx;
          return (
            <button
              key={step.menu}
              type="button"
              onClick={() => onJumpStep(step.menu)}
              className={`group flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-left transition-all ${
                isCurrent
                  ? 'border-[#111827] bg-[#111827] text-white shadow-soft'
                  : isDone
                  ? 'border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D] hover:bg-[#BBF7D0]'
                  : 'border-[#E5E7EB] bg-[#F7F8FC] text-[#6B7280] hover:border-[#D8D0FF] hover:bg-[#EDE9FE]/50 hover:text-[#111827]'
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-extrabold ${
                  isCurrent
                    ? 'bg-[#D8D0FF] text-[#111827]'
                    : isDone
                    ? 'bg-[#15803D] text-white'
                    : 'bg-white text-[#6B7280]'
                }`}
              >
                {isDone ? <Check className="h-3 w-3" /> : idx + 1}
              </span>
              <span className="text-xs font-extrabold">{step.shortTitle.replace(/^\d+\.\s*/, '')}</span>
            </button>
          );
        })}
      </div>
    </motion.section>
  );
};

interface GuidedFlowFooterProps {
  flowId: GuidedFlowId;
  activeMenu: MenuId;
  onJumpStep: (menu: MenuId) => void;
  onFinishFlow: () => void;
}

export const GuidedFlowFooter: React.FC<GuidedFlowFooterProps> = ({
  flowId,
  activeMenu,
  onJumpStep,
  onFinishFlow,
}) => {
  const flow = GUIDED_FLOWS[flowId];
  const currentIdx = flow.steps.findIndex((s) => s.menu === activeMenu);
  if (currentIdx === -1) return null;

  const prevStep = currentIdx > 0 ? flow.steps[currentIdx - 1] : null;
  const nextStep = currentIdx < flow.steps.length - 1 ? flow.steps[currentIdx + 1] : null;

  return (
    <div className="no-print mt-8 flex flex-wrap items-center justify-between gap-3 rounded-[26px] border border-[#E5E7EB] bg-white p-4 shadow-soft">
      <div>
        {prevStep ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => onJumpStep(prevStep.menu)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F7F8FC] px-4 py-2 text-xs font-bold text-[#111827] hover:bg-[#EDE9FE]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Tahap Sebelumnya: {prevStep.shortTitle}
          </motion.button>
        ) : (
          <button
            type="button"
            onClick={onFinishFlow}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F7F8FC] px-4 py-2 text-xs font-bold text-[#6B7280] hover:text-[#111827]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Pilihan Aktivitas
          </button>
        )}
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden font-mono text-[11px] font-bold text-[#6B7280] sm:inline">
          Tahap {currentIdx + 1} dari {flow.steps.length}
        </span>
        {nextStep ? (
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => onJumpStep(nextStep.menu)}
            className="group inline-flex items-center gap-2 rounded-full bg-[#111827] py-1.5 pl-5 pr-1.5 text-xs font-extrabold text-white shadow-soft hover:bg-[#1F2937]"
          >
            <span>Lanjut: {nextStep.shortTitle}</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#D8D0FF] text-[#111827] transition-transform group-hover:translate-x-0.5">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </motion.button>
        ) : (
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            onClick={onFinishFlow}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#15803D] px-5 py-2.5 text-xs font-extrabold text-white shadow-soft hover:bg-[#166534]"
          >
            <Check className="h-4 w-4" />
            Selesai &amp; Buka Peta Mutu (Dashboard)
          </motion.button>
        )}
      </div>
    </div>
  );
};
