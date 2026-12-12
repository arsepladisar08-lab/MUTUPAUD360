import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Printer } from 'lucide-react';
import { PageHeroHeading } from '../components/MotionPrimitives';
import { PriorityBadge, VerificationBadge } from '../components/PriorityBadge';
import { APP_DISCLAIMERS } from '../data/srsMasterData';
import { calculateCRT } from '../lib/mutuEngine';
import type { ActionItemRecord, AuditRecord, SchoolRecord } from '../types/mutu';

interface PassportPageProps {
  schools: SchoolRecord[];
  audits: AuditRecord[];
  actions: ActionItemRecord[];
  isDemoMode: boolean;
}

export const PassportPage: React.FC<PassportPageProps> = ({
  schools,
  audits,
  actions,
  isDemoMode: _isDemoMode,
}) => {
  const [schoolId, setSchoolId] = useState(schools[0]?.school_id ?? '');
  const school = schools.find((s) => s.school_id === schoolId) ?? schools[0];
  const schoolAudits = audits.filter((a) => a.school_id === school?.school_id);
  const latestAudit = schoolAudits[0];
  const schoolActions = actions.filter((a) => a.school_id === school?.school_id);
  const crt = useMemo(() => calculateCRT(schoolActions), [schoolActions]);

  if (!school) {
    return (
      <div className="rounded-[26px] border border-[#E5E7EB] bg-white p-8 text-center text-xs text-[#6B7280]">
        Data satuan TK tidak tersedia.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="no-print">
        <PageHeroHeading
          prefix="Paspor"
          highlight="mutu satuan"
          highlightClass="bg-[#D8D0FF]"
          subtitle="Ringkasan resmi per satuan TK siap cetak dengan indikator IKM, IKL, CRT, dan riwayat verifikasi."
        />
      </div>

      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-[26px] border border-[#E5E7EB] bg-white p-4 shadow-soft">
        <select
          value={school.school_id}
          onChange={(e) => setSchoolId(e.target.value)}
          className="rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 text-xs font-bold text-[#111827]"
        >
          {schools.map((s) => (
            <option key={s.school_id} value={s.school_id}>
              {s.school_name} ({s.npsn})
            </option>
          ))}
        </select>

        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-5 py-2 text-xs font-bold text-white hover:bg-[#1F2937]"
        >
          <Printer className="h-3.5 w-3.5" />
          Cetak Paspor Mutu (PDF)
        </motion.button>
      </div>

      <article className="rounded-[28px] border border-[#E5E7EB] bg-white p-6 shadow-soft sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E7EB] pb-5">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D8D0FF] text-[#111827] shadow-sm">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#111827] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#FDE68A]">
                  PASPOR MUTU PAUD 360+
                </span>
              </div>
              <h2 className="mt-2 text-xl font-extrabold text-[#111827]">{school.school_name}</h2>
              <p className="font-mono text-xs text-[#6B7280]">
                NPSN {school.npsn} • Kec. {school.district_name}, Kel. {school.kelurahan} • Kepala TK: {school.principal_name}
              </p>
            </div>
          </div>

          {latestAudit && <PriorityBadge level={latestAudit.priority_level} />}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-[22px] bg-[#EDE9FE] p-4">
            <p className="text-[11px] font-extrabold uppercase text-[#374151]">IKM (Q01–Q16)</p>
            <p className="mt-1 font-mono text-3xl font-extrabold text-[#111827] tabular-nums">
              {latestAudit?.ikm_display ?? 'BV'}
            </p>
            <p className="mt-1 text-[11px] text-[#374151]">
              Periode: {latestAudit?.period_label ?? '-'}
            </p>
          </div>
          <div className="rounded-[22px] bg-[#DCFCE7] p-4">
            <p className="text-[11px] font-extrabold uppercase text-[#15803D]">IKL (H01–H08)</p>
            <p className="mt-1 font-mono text-3xl font-extrabold text-[#111827] tabular-nums">
              {latestAudit?.ikl_display ?? 'BV'}
            </p>
            <p className="mt-1 text-[11px] text-[#374151]">
              Indikator rendah: {latestAudit?.low_ikl_count ?? 0}
            </p>
          </div>
          <div className="rounded-[22px] bg-[#FEF3C7] p-4">
            <p className="text-[11px] font-extrabold uppercase text-[#92400E]">CRT Tindak Lanjut</p>
            <p className="mt-1 font-mono text-3xl font-extrabold text-[#111827] tabular-nums">
              {crt.crt_percent !== null ? `${crt.crt_percent.toFixed(2)}%` : 'NA'}
            </p>
            <p className="mt-1 text-[11px] text-[#374151]">
              Tutup sah V4: {crt.v4_closed_count} dari {schoolActions.length} aksi
            </p>
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
            Riwayat Aksi 30 Hari &amp; Verifikasi
          </h3>
          <div className="mt-2.5 divide-y divide-[#E5E7EB] rounded-2xl border border-[#E5E7EB]">
            {schoolActions.length === 0 ? (
              <p className="p-4 text-xs text-[#6B7280]">Belum ada aksi 30 hari tercatat.</p>
            ) : (
              schoolActions.map((a) => (
                <div key={a.action_id} className="flex flex-wrap items-center justify-between gap-2 p-3.5 text-xs">
                  <div>
                    <p className="font-bold text-[#111827]">{a.title}</p>
                    <p className="font-mono text-[11px] text-[#6B7280]">
                      {a.recipe_code} • Status: {a.execution_status} • Skor Capaian: {a.achievement_score ?? '-'}
                    </p>
                  </div>
                  <VerificationBadge status={a.verification_status} />
                </div>
              ))
            )}
          </div>
        </div>

        <footer className="mt-6 border-t border-[#E5E7EB] pt-4 text-[11px] text-[#6B7280]">
          <p>
            <strong>Catatan SRS:</strong> {APP_DISCLAIMERS.nonOfficial} Rumus versi <code className="font-mono">DISPENDIK-02-v1.0</code>.
          </p>
        </footer>
      </article>
    </div>
  );
};
