import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { KeyRound, ShieldCheck, X } from 'lucide-react';
import { IS_DEMO_MODE, IS_LIVE_BACKEND } from '../lib/gasClient';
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1E24]/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pin-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={SPRING_SNAPPY}
            className="w-full max-w-md rounded-3xl border border-[#ECE7E2] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF0F3] text-[#F05A7E]">
                  <KeyRound className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 id="pin-modal-title" className="text-base font-extrabold text-[#111827]">
                    Masukkan Kode Pengesahan
                  </h2>
                  <p className="text-sm text-[#6B7280]">Konfirmasi untuk tindakan penting</p>
                </div>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={onClose}
                className="rounded-xl p-1.5 text-[#6B7280] hover:bg-[#FAF7F5] hover:text-[#111827]"
                aria-label="Tutup dialog kode pengesahan"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>

            <div className="mt-4 rounded-2xl border border-[#FBCFE8] bg-[#FFF0F3]/60 px-4 py-3 text-sm text-[#374151]">
              Tindakan yang akan disahkan:{' '}
              <strong className="font-bold text-[#111827]">{actionLabel}</strong>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="stepup-pin-input"
                  className="mb-1.5 block text-sm font-bold text-[#374151]"
                >
                  Kode Pengesahan (6 angka)
                </label>
                <input
                  id="stepup-pin-input"
                  type="password"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="Masukkan 6 angka"
                  className="w-full rounded-xl border border-[#ECE7E2] bg-[#FAF7F5] px-4 py-3 text-center font-mono text-lg tracking-[0.35em] text-[#111827] outline-none transition focus:border-[#F05A7E] focus:bg-white focus:ring-2 focus:ring-[#F05A7E]/15"
                  autoFocus
                />
                {IS_DEMO_MODE && !IS_LIVE_BACKEND && (
                  <p className="mt-2 text-xs text-[#6B7280]">
                    Mode pratinjau lokal aktif — gunakan kode uji standar perangkat ini.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={onClose}
                  className="rounded-xl border border-[#ECE7E2] bg-white px-4 py-2.5 text-sm font-bold text-[#374151] hover:bg-[#FAF7F5]"
                >
                  Batal
                </motion.button>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.96 }}
                  disabled={submitting || pin.length < 6}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F05A7E] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#DF476C] disabled:opacity-50"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{submitting ? 'Memeriksa...' : 'Sahkan Tindakan'}</span>
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
