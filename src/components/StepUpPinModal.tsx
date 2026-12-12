import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { KeyRound, X } from 'lucide-react';
import { SPRING_SNAPPY } from './MotionPrimitives';

interface StepUpPinModalProps {
  open: boolean;
  actionLabel: string;
  onClose: () => void;
  onConfirm: (pin: string) => Promise<void>;
}

export const StepUpPinModal: React.FC<StepUpPinModalProps> = ({
  open,
  actionLabel,
  onClose,
  onConfirm,
}) => {
  const [pin, setPin] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) return;
    setSubmitting(true);
    try {
      await onConfirm(pin.trim());
      setPin('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pin-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={SPRING_SNAPPY}
            className="w-full max-w-md rounded-[28px] border border-[#E5E7EB] bg-white p-6 shadow-floating"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D8D0FF] text-[#111827]">
                  <KeyRound className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 id="pin-modal-title" className="text-base font-extrabold text-[#111827]">
                    Otorisasi PIN Langkah Lanjut
                  </h2>
                  <p className="text-xs text-[#6B7280]">{actionLabel}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup dialog PIN"
                className="rounded-full p-1.5 text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="stepup-pin-input" className="block text-xs font-semibold text-[#374151]">
                  Masukkan PIN Otorisasi (Demo: <code className="font-mono font-bold">3602026</code>)
                </label>
                <input
                  id="stepup-pin-input"
                  type="password"
                  inputMode="numeric"
                  autoFocus
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="•••••••"
                  className="mt-1.5 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-4 py-3 font-mono text-base tracking-widest text-[#111827] transition-all focus:border-[#111827] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#374151] hover:bg-[#F7F8FC]"
                >
                  Batal
                </button>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  disabled={submitting || !pin.trim()}
                  className="rounded-full bg-[#111827] px-5 py-2 text-xs font-bold text-white hover:bg-[#1F2937] disabled:opacity-50"
                >
                  {submitting ? 'Memverifikasi...' : 'Verifikasi & Lanjutkan'}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
