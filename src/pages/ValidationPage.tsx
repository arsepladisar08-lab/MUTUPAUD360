import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, FileCheck2, RotateCcw } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PageHeroHeading, SPRING_SNAPPY } from '../components/MotionPrimitives';
import { AuditStatusBadge, PriorityBadge } from '../components/PriorityBadge';
import { IKL_INDICATORS, QPI_INDICATORS } from '../data/srsMasterData';

const QPI_DIMS = [
  { key: 'D1', label: 'Kualitas Pendidik', weight: 30, codes: ['Q01', 'Q02', 'Q03', 'Q04'] },
  { key: 'D2', label: 'Tata Kelola & Kurikulum', weight: 20, codes: ['Q05', 'Q06', 'Q07', 'Q08'] },
  { key: 'D3', label: 'Sarana & Lingkungan Aman', weight: 25, codes: ['Q09', 'Q10', 'Q11', 'Q12'] },
  { key: 'D4', label: 'Keterlibatan & Perkembangan', weight: 25, codes: ['Q13', 'Q14', 'Q15', 'Q16'] },
] as const;
import {
  describeIklService,
  describeIkmGap,
  formatDecimalId,
  formatPercentId,
  ROLE_LABELS,
} from '../lib/plainLanguage';
import type { AuditRecord, EvidenceFileRecord, UserSession } from '../types/mutu';

interface ValidationPageProps {
  session: UserSession;
  audits: AuditRecord[];
  evidences?: EvidenceFileRecord[];
  selectedAuditId?: string;
  onValidate: (auditId: string, decision: 'APPROVE' | 'REVISE', reason?: string) => Promise<void>;
}

export const ValidationPage: React.FC<ValidationPageProps> = ({
  audits,
  evidences = [],
  selectedAuditId,
  onValidate,
}) => {
  const [selectedId, setSelectedId] = useState(
    selectedAuditId ||
      audits.find((a) => a.status === 'MENUNGGU_VALIDASI')?.audit_id ||
      audits[0]?.audit_id ||
      ''
  );
  const [reviseReason, setReviseReason] = useState('');
  const [pendingDecision, setPendingDecision] = useState<'APPROVE' | 'REVISE' | null>(null);

  const selected = audits.find((a) => a.audit_id === selectedId) ?? audits[0];

  const dimensionBreakdown = useMemo(() => {
    if (!selected) return [];
    return QPI_DIMS.map((dim) => {
      const codes = dim.codes as readonly string[];
      const numericVals = codes
        .map((c) => selected.q_scores[c])
        .filter((v): v is 0 | 1 | 2 | 3 => typeof v === 'number');
      const avg =
        numericVals.length > 0
          ? (numericVals.reduce<number>((acc, n) => acc + n, 0) / (numericVals.length * 3)) * 100
          : null;
      return {
        key: dim.key,
        label: dim.label,
        weight: dim.weight,
        filled: numericVals.length,
        total: codes.length,
        gapPercent: avg,
      };
    });
  }, [selected]);

  const attentionIndicators = useMemo(() => {
    if (!selected) return [];
    const qIssues = QPI_INDICATORS.filter((ind) => {
      const val = selected.q_scores[ind.code];
      return typeof val === 'number' && val >= 2;
    }).map((ind) => ({
      code: ind.code,
      title: ind.title,
      detail: `Kesenjangan ${selected.q_scores[ind.code] === 3 ? 'Berat' : 'Sedang'} (skor ${selected.q_scores[ind.code]})`,
      tone: selected.q_scores[ind.code] === 3 ? 'high' : 'med',
    }));

    const hIssues = IKL_INDICATORS.filter((ind) => {
      const val = selected.h_scores[ind.code];
      return typeof val === 'number' && val <= 1;
    }).map((ind) => ({
      code: ind.code,
      title: ind.title,
      detail: `Layanan ${selected.h_scores[ind.code] === 0 ? 'Belum ada' : 'Baru mulai'} (skor ${selected.h_scores[ind.code]})`,
      tone: selected.h_scores[ind.code] === 0 ? 'high' : 'med',
    }));

    return [...qIssues, ...hIssues];
  }, [selected]);

  const relatedEvidences = useMemo(() => {
    if (!selected) return [];
    return evidences.filter(
      (e) => e.audit_id === selected.audit_id || e.school_id === selected.school_id
    );
  }, [evidences, selected]);

  const canRevise = reviseReason.trim().length > 0;

  return (
    <div className="space-y-6">
      <ConfirmDialog
        open={pendingDecision !== null && Boolean(selected)}
        title={
          pendingDecision === 'APPROVE'
            ? 'Konfirmasi Pengesahan Penilaian'
            : 'Konfirmasi Pengembalian untuk Perbaikan'
        }
        description={
          pendingDecision === 'APPROVE'
            ? `Anda akan mengesahkan penilaian ${selected?.school_name ?? ''}. Sistem akan otomatis menghitung tingkat prioritas, membentuk resep pembinaan 30 hari berdasarkan rumus, dan membuka akses Rapor Mutu.`
            : `Berkas ${selected?.school_name ?? ''} akan dikembalikan kepada Kepala Satuan agar kunci edit terbuka dengan catatan: "${reviseReason.trim()}". Lanjutkan?`
        }
        confirmLabel={
          pendingDecision === 'APPROVE' ? 'Ya, Sahkan & Bentuk Resep' : 'Ya, Kembalikan untuk Perbaikan'
        }
        cancelLabel="Periksa Lagi"
        variant={pendingDecision === 'REVISE' ? 'danger' : 'warning'}
        onConfirm={async () => {
          if (!selected || !pendingDecision) return;
          const decision = pendingDecision;
          setPendingDecision(null);
          await onValidate(
            selected.audit_id,
            decision,
            decision === 'REVISE' ? reviseReason.trim() : undefined
          );
          if (decision === 'REVISE') setReviseReason('');
        }}
        onCancel={() => setPendingDecision(null)}
      />
      <PageHeroHeading
        prefix="Validasi"
        highlight="pengawas"
        highlightClass="bg-[#FDE68A]"
        subtitle="Pengawas memeriksa data & bukti tanpa mengubah isian lembaga, lalu memutuskan Setuju (membentuk resep pembinaan otomatis sesuai rumus) atau Minta Perbaikan disertai catatan."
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
                onClick={() => {
                  setSelectedId(a.audit_id);
                  setReviseReason('');
                }}
                className={`w-full rounded-[24px] border p-4 text-left transition-colors ${
                  active
                    ? 'border-[#111827] bg-[#111827] text-white shadow-soft'
                    : 'border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#EDE9FE]/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-extrabold">{a.school_name}</p>
                  <PriorityBadge level={a.priority_level} compact />
                </div>
                <p
                  className={`mt-1 text-xs ${
                    active ? 'text-[#D8D0FF]' : 'text-[#4B5563]'
                  }`}
                >
                  Kesenjangan {formatDecimalId(a.ikm_raw)} • Layanan {formatPercentId(a.ikl_raw)}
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
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E7EB] pb-4">
                <div>
                  <h3 className="text-lg font-extrabold text-[#111827]">{selected.school_name}</h3>
                  <p className="mt-0.5 text-sm text-[#4B5563]">
                    Diajukan oleh <strong>{selected.created_by}</strong> (
                    {ROLE_LABELS[selected.created_by_role] ?? selected.created_by_role})
                  </p>
                </div>
                <AuditStatusBadge status={selected.status} />
              </div>

              {/* Main summary metrics in plain language */}
              <div className="grid grid-cols-1 gap-3 rounded-2xl bg-[#F7F8FC] p-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-bold text-[#4B5563]">Nilai Kesenjangan Mutu</p>
                  <p className="mt-1 text-lg font-extrabold text-[#111827] tabular-nums">
                    {describeIkmGap(selected.ikm_raw)}
                  </p>
                  <p className="font-mono text-xs text-[#6B7280]">
                    Nilai {formatDecimalId(selected.ikm_raw)} (makin kecil makin baik)
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#4B5563]">Nilai Layanan Esensial</p>
                  <p className="mt-1 text-lg font-extrabold text-[#15803D] tabular-nums">
                    {describeIklService(selected.ikl_raw)}
                  </p>
                  <p className="font-mono text-xs text-[#6B7280]">
                    Capaian {formatPercentId(selected.ikl_raw)} (makin besar makin baik)
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#4B5563]">Layanan Perlu Penguatan</p>
                  <p className="mt-1 text-lg font-extrabold text-[#D97706] tabular-nums">
                    {selected.low_ikl_count} indikator
                  </p>
                  <p className="text-xs text-[#6B7280]">Skor 0 atau 1 pada Cek Layanan</p>
                </div>
              </div>

              {/* Per-dimension breakdown so Pengawas can actually inspect before approving */}
              <div>
                <h4 className="text-sm font-extrabold text-[#111827]">
                  Ringkasan Kesenjangan per Dimensi Mutu
                </h4>
                <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                  {dimensionBreakdown.map((dim) => (
                    <div
                      key={dim.key}
                      className="rounded-2xl border border-[#E5E7EB] bg-[#FAF7F5] px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-[#374151]">
                        <span>{dim.label}</span>
                        <span className="text-[#6B7280]">
                          {dim.filled}/{dim.total} terisi
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-extrabold text-[#111827]">
                        {dim.gapPercent !== null
                          ? `Kesenjangan ${formatDecimalId(dim.gapPercent)}`
                          : 'Belum diisi'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Indicators needing attention */}
              <div>
                <h4 className="text-sm font-extrabold text-[#111827]">
                  Indikator yang Memerlukan Perhatian ({attentionIndicators.length})
                </h4>
                {attentionIndicators.length > 0 ? (
                  <ul className="mt-2 max-h-44 space-y-1.5 overflow-y-auto pr-1">
                    {attentionIndicators.map((item) => (
                      <li
                        key={item.code}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm"
                      >
                        <span className="font-medium text-[#111827]">
                          {item.title}{' '}
                          
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            item.tone === 'high'
                              ? 'bg-[#FEE2E2] text-[#991B1B]'
                              : 'bg-[#FEF3C7] text-[#92400E]'
                          }`}
                        >
                          {item.detail}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1.5 text-sm text-[#4B5563]">
                    Tidak ada indikator dengan kesenjangan berat atau layanan rendah.
                  </p>
                )}
              </div>

              {/* Evidence list */}
              <div>
                <h4 className="text-sm font-extrabold text-[#111827]">
                  Berkas Bukti Terlampir ({relatedEvidences.length})
                </h4>
                {relatedEvidences.length > 0 ? (
                  <ul className="mt-2 space-y-1.5">
                    {relatedEvidences.map((ev) => (
                      <li
                        key={ev.file_id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#E5E7EB] bg-[#F7F8FC] px-3 py-2 text-sm"
                      >
                        <span className="inline-flex items-center gap-2 font-semibold text-[#111827]">
                          <FileCheck2 className="h-4 w-4 text-[#15803D]" />
                          {ev.file_name}
                        </span>
                        <span className="text-xs text-[#6B7280]">
                          {ev.size_kb} KB • {ev.uploaded_by}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1.5 rounded-xl bg-[#FEF3C7]/60 px-3 py-2 text-sm text-[#92400E]">
                    Belum ada berkas bukti yang diunggah untuk audit ini.
                  </p>
                )}
              </div>

              <div className="rounded-2xl bg-[#F7F8FC] p-3.5 text-sm text-[#374151]">
                <p className="font-bold text-[#111827]">Catatan Audit</p>
                <p className="mt-1">{selected.notes || 'Tidak ada catatan tambahan.'}</p>
              </div>

              <div>
                <label
                  htmlFor="revise-reason"
                  className="block text-sm font-bold text-[#374151]"
                >
                  Catatan Perbaikan (Wajib diisi jika mengembalikan data)
                </label>
                <textarea
                  id="revise-reason"
                  rows={2}
                  value={reviseReason}
                  onChange={(e) => setReviseReason(e.target.value)}
                  placeholder="Contoh: Mohon lengkapi bukti observasi kelas dan rekap layanan kesehatan..."
                  className="mt-1.5 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-3 text-sm text-[#111827] outline-none focus:border-[#F05A7E] focus:bg-white"
                />
                {!canRevise && (
                  <p className="mt-1 text-xs text-[#6B7280]">
                    Tombol Minta Perbaikan akan aktif setelah Anda menuliskan catatan di atas.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-2.5 pt-2">
                <motion.button
                  type="button"
                  whileTap={canRevise ? { scale: 0.96 } : undefined}
                  disabled={!canRevise}
                  onClick={() => setPendingDecision('REVISE')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DC2626] bg-white px-4 py-2.5 text-sm font-bold text-[#DC2626] hover:bg-[#FEF2F2] disabled:cursor-not-allowed disabled:border-[#E5E7EB] disabled:text-[#9CA3AF]"
                >
                  <RotateCcw className="h-4 w-4" />
                  Minta Perbaikan
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setPendingDecision('APPROVE')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#15803D] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#166534]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Setujui &amp; Sahkan
                </motion.button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#6B7280]">
              Pilih lembaga di sebelah kiri untuk memeriksa rincian audit.
            </p>
          )}
        </section>
      </div>
    </div>
  );
};
