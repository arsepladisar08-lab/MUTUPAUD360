import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Lock, Printer } from 'lucide-react';
import { PageHeroHeading } from '../components/MotionPrimitives';
import { PrintFormalFooter, PrintFormalHeader } from '../components/PrintFormalHeader';
import { PriorityBadge, VerificationBadge } from '../components/PriorityBadge';
import { calculateCRT } from '../lib/mutuEngine';
import {
  ACTIVE_CYCLE_LABEL,
  describeIklService,
  describeIkmGap,
  formatDecimalId,
  formatExecutionStatus,
  formatPercentId,
} from '../lib/plainLanguage';
import type { ActionItemRecord, AuditRecord, SchoolRecord } from '../types/mutu';

interface PassportPageProps {
  schools: SchoolRecord[];
  audits: AuditRecord[];
  actions: ActionItemRecord[];
  focusSchoolId?: string;
  isDemoMode: boolean;
}

export const PassportPage: React.FC<PassportPageProps> = ({
  schools,
  audits,
  actions,
  focusSchoolId,
  isDemoMode: _isDemoMode,
}) => {
  const [schoolId, setSchoolId] = useState(focusSchoolId || schools[0]?.school_id || '');

  useEffect(() => {
    if (focusSchoolId && schools.some((s) => s.school_id === focusSchoolId)) {
      setSchoolId(focusSchoolId);
    }
  }, [focusSchoolId, schools]);

  const school = schools.find((s) => s.school_id === schoolId) ?? schools[0];
  const schoolAudits = audits.filter((a) => a.school_id === school?.school_id);
  const latestAudit = schoolAudits[0];
  const isValidated = latestAudit?.status === 'VALID';
  const schoolActions = actions.filter((a) => a.school_id === school?.school_id);
  const crt = useMemo(() => calculateCRT(schoolActions), [schoolActions]);

  if (!school) {
    return (
      <div className="rounded-[26px] border border-[#E5E7EB] bg-white p-8 text-center text-sm text-[#4B5563]">
        Data satuan pendidikan belum tersedia.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="no-print">
        <PageHeroHeading
          prefix="Rapor"
          highlight="mutu satuan pendidikan"
          highlightClass="bg-[#D8D0FF]"
          subtitle="Ringkasan profil mutu dan riwayat pendampingan per satuan pendidikan (PAUD, KB, dan TK) siap cetak dalam format PDF formal."
        />
      </div>

      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-[26px] border border-[#E5E7EB] bg-white p-4 shadow-soft">
        <select
          value={school.school_id}
          onChange={(e) => setSchoolId(e.target.value)}
          className="rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2.5 text-sm font-bold text-[#111827]"
        >
          {schools.map((s) => (
            <option key={s.school_id} value={s.school_id}>
              {s.school_name} ({s.npsn})
            </option>
          ))}
        </select>

        <motion.button
          type="button"
          disabled={!isValidated}
          whileHover={isValidated ? { scale: 1.03 } : undefined}
          whileTap={isValidated ? { scale: 0.96 } : undefined}
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-full bg-[#111827] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1F2937] disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isValidated ? <Printer className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
          {isValidated ? 'Cetak Rapor Mutu (PDF)' : 'Terkunci (Belum Disahkan)'}
        </motion.button>
      </div>

      {!isValidated ? (
        <div className="flex flex-col items-center justify-center rounded-[28px] border border-[#F59E0B]/40 bg-[#FEF3C7]/70 p-10 text-center shadow-soft">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F59E0B] text-white">
            <Lock className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-extrabold text-[#111827]">
            Rapor Mutu Belum Dapat Diakses — Menunggu Pengesahan Pengawas
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#4B5563]">
            Rapor Mutu <strong>{school.school_name}</strong> disusun otomatis dari hasil <strong>Cek Mutu</strong>, <strong>Cek Layanan Esensial</strong>, dan verifikasi <strong>Rencana 30 Hari</strong> yang telah disahkan oleh Pengawas. Tombol cetak PDF akan terbuka secara otomatis setelah Pengawas menyetujui penilaian lembaga.
          </p>
        </div>
      ) : (
      <article className="rounded-[28px] border border-[#E5E7EB] bg-white p-6 shadow-soft sm:p-8">
        <PrintFormalHeader
          documentTitle="Rapor Mutu Satuan Pendidikan Anak Usia Dini"
          documentSubtitle={`Ringkasan hasil penilaian mutu, kelengkapan layanan anak, dan tindak lanjut 30 hari — ${school.school_name}.`}
          documentCode={`RAPOR-${school.npsn}`}
          scopeLabel={`Kecamatan ${school.district_name}, Kelurahan ${school.kelurahan}`}
        />

        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E7EB] pb-5">
          <div className="flex items-start gap-3.5">
            <div className="no-print flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D8D0FF] text-[#111827] shadow-sm">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <span className="no-print rounded-full bg-[#111827] px-3 py-1 text-xs font-bold text-[#FDE68A]">
                RAPOR MUTU PAUD 360+ • {ACTIVE_CYCLE_LABEL}
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-[#111827]">{school.school_name}</h2>
              <p className="mt-0.5 text-sm text-[#4B5563]">
                NPSN {school.npsn} • Kec. {school.district_name}, Kel. {school.kelurahan} • Kepala
                Satuan Pendidikan: {school.principal_name}
              </p>
            </div>
          </div>

          {latestAudit && <PriorityBadge level={latestAudit.priority_level} />}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-[22px] border border-[#E5E7EB] bg-[#EDE9FE] p-4">
            <p className="text-xs font-extrabold uppercase text-[#374151]">
              Tingkat Masalah Mutu
            </p>
            <p className="mt-1 text-lg font-extrabold text-[#111827]">
              {describeIkmGap(latestAudit?.ikm_raw)}
            </p>
            <p className="mt-1 text-sm font-bold text-[#374151]">
              Nilai: {formatDecimalId(latestAudit?.ikm_raw)} (makin kecil, makin baik)
            </p>
          </div>
          <div className="rounded-[22px] border border-[#E5E7EB] bg-[#DCFCE7] p-4">
            <p className="text-xs font-extrabold uppercase text-[#15803D]">
              Kelengkapan Layanan Anak
            </p>
            <p className="mt-1 text-lg font-extrabold text-[#111827]">
              {describeIklService(latestAudit?.ikl_raw)}
            </p>
            <p className="mt-1 text-sm font-bold text-[#14532D]">
              Capaian: {formatPercentId(latestAudit?.ikl_raw)} • {latestAudit?.low_ikl_count ?? 0}{' '}
              layanan perlu dilengkapi
            </p>
          </div>
          <div className="rounded-[22px] border border-[#E5E7EB] bg-[#FEF3C7] p-4">
            <p className="text-xs font-extrabold uppercase text-[#92400E]">
              Capaian Penyelesaian Perbaikan
            </p>
            <p className="mt-1 font-mono text-2xl font-extrabold text-[#111827] tabular-nums">
              {crt.crt_percent !== null ? formatPercentId(crt.crt_percent) : 'Belum ada'}
            </p>
            <p className="mt-1 text-xs text-[#374151]">
              Terbukti berhasil: {crt.v4_closed_count} dari {schoolActions.length} rencana
            </p>
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#4B5563]">
            Riwayat Rencana Perbaikan 30 Hari &amp; Hasil Pemeriksaan
          </h3>
          <div className="mt-2.5 divide-y divide-[#E5E7EB] rounded-2xl border border-[#E5E7EB]">
            {schoolActions.length === 0 ? (
              <p className="p-4 text-sm text-[#4B5563]">Belum ada rencana 30 hari tercatat.</p>
            ) : (
              schoolActions.map((a) => (
                <div
                  key={a.action_id}
                  className="flex flex-wrap items-center justify-between gap-2 p-4 text-sm"
                >
                  <div>
                    <p className="font-bold text-[#111827]">{a.title}</p>
                    <p className="mt-0.5 text-xs text-[#4B5563]">
                      Status pekerjaan: {formatExecutionStatus(a.execution_status)} • Penilaian
                      capaian: {a.achievement_score ?? '-'} dari 3
                    </p>
                  </div>
                  <VerificationBadge status={a.verification_status} />
                </div>
              ))
            )}
          </div>
        </div>

        <footer className="no-print mt-6 border-t border-[#E5E7EB] pt-4 text-xs text-[#4B5563]">
          <p>
            Dokumen ini merupakan ringkasan pendampingan mutu internal satuan pendidikan dan bukan
            sertifikat akreditasi resmi.
          </p>
        </footer>

        <PrintFormalFooter
          leftRole="Kepala Satuan / Sekolah"
          leftName={school.principal_name}
          rightRole="Pengawas Pembina"
        />
      </article>
      )}
    </div>
  );
};
