import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, RotateCcw, ShieldAlert } from 'lucide-react';
import { PageHeroHeading, SPRING_SNAPPY } from '../components/MotionPrimitives';
import { AuditStatusBadge, PriorityBadge } from '../components/PriorityBadge';
import type { AuditRecord, UserSession } from '../types/mutu';

interface ValidationPageProps {
  session: UserSession;
  audits: AuditRecord[];
  onValidate: (auditId: string, decision: 'APPROVE' | 'REVISE', reason?: string) => Promise<void>;
}

export const ValidationPage: React.FC<ValidationPageProps> = ({
  session,
  audits,
  onValidate,
}) => {
  const [selectedId, setSelectedId] = useState(
    audits.find((a) => a.status === 'MENUNGGU_VALIDASI')?.audit_id ?? audits[0]?.audit_id ?? ''
  );
  const [reviseReason, setReviseReason] = useState('');

  const selected = audits.find((a) => a.audit_id === selectedId) ?? audits[0];

  return (
    <div className="space-y-6">
      <PageHeroHeading
        prefix="Validasi"
        highlight="data audit"
        highlightClass="bg-[#FDE68A]"
        subtitle="Hanya PENGAWAS yang berwenang menyetujui audit atau mengembalikan revisi beralasan."
      />

      <div className="grid gap-5 lg:grid-cols-12">
        <section className="space-y-2.5 lg:col-span-5">
          {audits.map((a) => {
            const active = selected?.audit_id === a.audit_id;
            return (
              <motion.button
                key={a.audit_id}
                type="button"
                whileHover={{ x: 3 }}
                whileTap={{ scale: 0.985 }}
                transition={SPRING_SNAPPY}
                onClick={() => setSelectedId(a.audit_id)}
                className={`w-full rounded-[24px] border p-4 text-left transition-colors ${
                  active
                    ? 'border-[#111827] bg-[#111827] text-white shadow-soft'
                    : 'border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#EDE9FE]/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-extrabold">{a.school_name}</p>
                  <PriorityBadge level={a.priority_level} compact />
                </div>
                <p className={`mt-1 font-mono text-[11px] ${active ? 'text-[#D8D0FF]' : 'text-[#6B7280]'}`}>
                  {a.audit_id} • IKM {a.ikm_display} • IKL {a.ikl_display}
                </p>
                <div className="mt-2">
                  <AuditStatusBadge status={a.status} />
                </div>
              </motion.button>
            );
          })}
        </section>

        <section className="rounded-[26px] border border-[#E5E7EB] bg-white p-6 shadow-soft lg:col-span-7">
          {selected ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E7EB] pb-4">
                <div>
                  <h3 className="text-base font-extrabold text-[#111827]">{selected.school_name}</h3>
                  <p className="font-mono text-xs text-[#6B7280]">
                    {selected.audit_id} • Diajukan oleh {selected.created_by} ({selected.created_by_role})
                  </p>
                </div>
                <AuditStatusBadge status={selected.status} />
              </div>

              <div className="grid grid-cols-3 gap-3 rounded-2xl bg-[#F7F8FC] p-4 font-mono">
                <div>
                  <p className="text-[10px] font-bold text-[#6B7280]">IKM (QPI)</p>
                  <p className="mt-1 text-lg font-extrabold text-[#111827] tabular-nums">{selected.ikm_display}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#6B7280]">IKL (PAUD HI)</p>
                  <p className="mt-1 text-lg font-extrabold text-[#15803D] tabular-nums">{selected.ikl_display}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#6B7280]">INDIKATOR RENDAH</p>
                  <p className="mt-1 text-lg font-extrabold text-[#D97706] tabular-nums">{selected.low_ikl_count}</p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F7F8FC] p-3.5 text-xs text-[#374151]">
                <p className="font-bold text-[#111827]">Catatan Audit</p>
                <p className="mt-1">{selected.notes || '-'}</p>
              </div>

              {session.role !== 'PENGAWAS' && (
                <div className="rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] p-3.5 text-xs text-[#991B1B]">
                  <p className="flex items-center gap-1.5 font-extrabold">
                    <ShieldAlert className="h-4 w-4" />
                    Penegakan RBAC Validasi Pengawas
                  </p>
                  <p className="mt-1">
                    Anda sedang masuk sebagai <strong>{session.role}</strong>. Tombol Setujui tetap dapat diklik untuk mendemonstrasikan penolakan <code className="font-mono font-bold">FORBIDDEN</code> secara langsung.
                  </p>
                </div>
              )}

              <div>
                <label htmlFor="revise-reason" className="block text-xs font-bold text-[#374151]">
                  Alasan Revisi (Wajib diisi jika memilih tombol Revisi)
                </label>
                <textarea
                  id="revise-reason"
                  rows={2}
                  value={reviseReason}
                  onChange={(e) => setReviseReason(e.target.value)}
                  placeholder="Contoh: Lengkapi bukti observasi Q03 dan rekap agregat H04..."
                  className="mt-1.5 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-3 text-xs"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onValidate(selected.audit_id, 'REVISE', reviseReason)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DC2626] bg-white px-4 py-2 text-xs font-bold text-[#DC2626] hover:bg-[#FEF2F2]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Revisi (Wajib Alasan)
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onValidate(selected.audit_id, 'APPROVE')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#15803D] px-5 py-2 text-xs font-bold text-white hover:bg-[#166534]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Setujui Validasi (PIN)
                </motion.button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#6B7280]">Pilih audit di sebelah kiri untuk melihat detail.</p>
          )}
        </section>
      </div>
    </div>
  );
};
