import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import type { ToastMessage } from '../types/mutu';

interface SonnerToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const SonnerToast: React.FC<SonnerToastProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="no-print fixed bottom-20 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 lg:bottom-5"
    >
      {toasts.map((t) => {
        const icon =
          t.variant === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" />
          ) : t.variant === 'error' ? (
            <XCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
          ) : t.variant === 'warning' ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#D97706]" />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-[#111827]" />
          );

        const border =
          t.variant === 'error'
            ? 'border-[#FCA5A5] bg-[#FEF2F2]'
            : t.variant === 'warning'
            ? 'border-[#F59E0B] bg-[#FEF3C7]'
            : t.variant === 'success'
            ? 'border-[#BBF7D0] bg-[#DCFCE7]'
            : 'border-[#E5E7EB] bg-white';

        return (
          <div
            key={t.id}
            className={`flex items-start gap-2.5 rounded-2xl border p-3.5 shadow-floating ${border}`}
          >
            <div className="mt-0.5">{icon}</div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#111827]">{t.title}</p>
              {t.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-[#374151]">{t.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Tutup notifikasi"
              className="rounded-full p-1 text-[#6B7280] hover:bg-black/5 hover:text-[#111827]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
