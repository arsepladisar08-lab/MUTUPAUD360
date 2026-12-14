import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { History, Settings, Trash2, Users } from 'lucide-react';
import { PageHeroHeading, SPRING_SNAPPY } from '../components/MotionPrimitives';
import type { AppConfigRecord, AuditLogRecord, UserSession } from '../types/mutu';

interface SettingsPageProps {
  session: UserSession;
  config: AppConfigRecord | null;
  users: { user_id: string; username: string; full_name: string; role: string; active: boolean; status?: 'ACTIVE' | 'PENDING' | 'REJECTED'; meta_detail?: string }[];
  onApproveUser?: (userId: string, decision: 'APPROVE' | 'REJECT') => Promise<void>;
  logs: AuditLogRecord[];
  onApproveConfig: () => Promise<void>;
  onPurgeSeed: () => Promise<void>;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  session,
  config,
  users,
  onApproveUser,
  logs,
  onApproveConfig,
  onPurgeSeed,
}) => {
  const [tab, setTab] = useState<'config' | 'users' | 'logs'>('config');
  const isAdmin = session.role === 'ADMIN_DISPENDIK';

  return (
    <div className="space-y-6">
      <PageHeroHeading
        prefix="Pengaturan"
        highlight="tata kelola"
        highlightClass="bg-[#EDE9FE]"
        subtitle="Versi bobot SRS, manajemen pengguna RBAC, dan log audit imutabel (append-only)."
      />

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'config', label: 'Konfigurasi & Bobot SRS', icon: Settings },
          { id: 'users', label: 'Pengguna & RBAC', icon: Users },
          { id: 'logs', label: 'Log Audit Imutabel', icon: History },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              onClick={() => setTab(item.id as 'config' | 'users' | 'logs')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition-colors ${
                active
                  ? 'bg-[#111827] text-white shadow-soft'
                  : 'border border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#EDE9FE]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </motion.button>
          );
        })}
      </div>

      {tab === 'config' && config && (
        <section className="rounded-[26px] border border-[#E5E7EB] bg-white p-6 shadow-soft">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#111827]">
                Versi Konfigurasi {config.config_version} ({config.status})
              </h2>
              <p className="font-mono text-xs text-[#6B7280]">
                Formula: {config.formula_version} • Disahkan oleh {config.approved_by}
              </p>
            </div>
            {isAdmin && (
              <div className="flex flex-wrap gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={onApproveConfig}
                  className="rounded-full bg-[#111827] px-4 py-2 text-xs font-bold text-white"
                >
                  Sahkan Versi Baru (PIN)
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={onPurgeSeed}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DC2626] bg-[#FEF2F2] px-4 py-2 text-xs font-bold text-[#991B1B]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus Data Contoh (Perlu Kode Pengesahan)
                </motion.button>
              </div>
            )}
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-[22px] bg-[#EDE9FE]/80 p-4 text-xs">
              <p className="font-extrabold text-[#111827]">Bobot Dimensi QPI (100%)</p>
              <ul className="mt-2 space-y-1 font-mono">
                <li>Pendidik &amp; Pembelajaran: {config.weights.pendidik}%</li>
                <li>Tata Kelola: {config.weights.tata_kelola}%</li>
                <li>Sarana &amp; Keselamatan: {config.weights.sarana}%</li>
                <li>Perkembangan &amp; Inklusi: {config.weights.perkembangan}%</li>
              </ul>
            </div>
            <div className="rounded-[22px] bg-[#FEF3C7]/80 p-4 text-xs">
              <p className="font-extrabold text-[#111827]">Ketentuan SLA (Hari Kalender)</p>
              <ul className="mt-2 space-y-1 font-mono">
                <li>P1: {config.sla_days.P1} hari</li>
                <li>P2: {config.sla_days.P2} hari</li>
                <li>P3: {config.sla_days.P3} hari</li>
                <li>P4: {config.sla_days.P4} hari</li>
                <li>BV: maks {config.sla_days.BV_WORKDAYS} hari kerja</li>
              </ul>
            </div>
            <div className="rounded-[22px] bg-[#DCFCE7]/80 p-4 text-xs">
              <p className="font-extrabold text-[#111827]">Target Ekuitas Wilayah (E09)</p>
              <ul className="mt-2 space-y-1 font-mono">
                <li>Cakupan P1 Tepat Waktu: &gt;= {config.equity_targets.p1_timely_min_percent}%</li>
                <li>Equity Gap Maks: &lt;= {config.equity_targets.equity_gap_max_pp} pp</li>
              </ul>
            </div>
          </div>
        </section>
      )}

      {tab === 'users' && (
        <section className="rounded-[26px] border border-[#E5E7EB] bg-white p-6 shadow-soft">
          <h2 className="text-sm font-extrabold text-[#111827]">Daftar Pengguna &amp; Peran RBAC</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[11px] uppercase text-[#6B7280]">
                  <th className="py-2">Username</th>
                  <th className="py-2">Nama Lengkap</th>
                  <th className="py-2">Peran</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]/60">
                {users.some((u) => u.status === 'PENDING') && onApproveUser && (
              <div className="mb-3 rounded-2xl border border-[#F59E0B] bg-[#FEF3C7]/60 p-3.5 text-sm text-[#92400E]">
                Terdapat <strong>{users.filter((u) => u.status === 'PENDING').length}</strong> permohonan pendaftaran akun baru yang menunggu persetujuan Anda.
              </div>
            )}
            {users.map((u) => (
                  <tr key={u.user_id} className="hover:bg-[#EDE9FE]/30">
                    <td className="py-2.5 font-mono font-bold">{u.username}</td>
                    <td className="py-2.5 font-semibold text-[#111827]">{u.full_name}</td>
                    <td className="py-2.5 font-mono text-xs">{u.role}</td>
                    <td className="py-2.5">
                      <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[10px] font-bold text-[#15803D]">
                        {u.status === 'PENDING' ? 'Menunggu Persetujuan' : u.status === 'REJECTED' ? 'Ditolak' : u.active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'logs' && (
        <section className="rounded-[26px] border border-[#E5E7EB] bg-white p-6 shadow-soft">
          <h2 className="text-sm font-extrabold text-[#111827]">Log Audit Imutabel (Append-Only)</h2>
          <p className="mt-0.5 text-xs text-[#6B7280]">
            Mencatat setiap aksi sah maupun percobaan penolakan RBAC (hanya dapat dilihat oleh ADMIN_DISPENDIK &amp; PIMPINAN di backend).
          </p>
          <div className="mt-4 space-y-2">
            {logs.length === 0 ? (
              <p className="text-xs text-[#6B7280]">
                Log tidak ditampilkan untuk peran {session.role}. Beralih ke peran Admin Dispendik atau Pimpinan untuk melihat log penuh.
              </p>
            ) : (
              logs.map((l) => (
                <div
                  key={l.log_id}
                  className="flex flex-wrap items-start justify-between gap-2 rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-3 text-xs"
                >
                  <div>
                    <p className="font-mono text-[11px] font-bold text-[#111827]">
                      {l.action} • {l.actor_name} ({l.actor_role})
                    </p>
                    <p className="mt-0.5 text-[#374151]">{l.detail}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                      l.result === 'DENIED'
                        ? 'bg-[#FEF2F2] text-[#991B1B]'
                        : 'bg-[#DCFCE7] text-[#15803D]'
                    }`}
                  >
                    {l.result}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
};
