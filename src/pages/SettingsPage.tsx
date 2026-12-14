import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  CheckCircle2,
  History,
  KeyRound,
  Plus,
  Power,
  Search,
  Settings,
  Trash2,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PageHeroHeading, SPRING_SNAPPY } from '../components/MotionPrimitives';
import { RECIPE_BANK } from '../data/srsMasterData';
import { ROLE_LABELS } from '../lib/plainLanguage';
import type { AppConfigRecord, AuditLogRecord, RoleCode, UserSession } from '../types/mutu';

export interface ManageUserPayload {
  operation: 'create' | 'toggle_active' | 'reset_password';
  user_id?: string;
  full_name?: string;
  email?: string;
  role?: RoleCode;
  passphrase?: string;
  district_name?: string;
  meta_detail?: string;
}

export interface SaveBankRecipePayload {
  title: string;
  action_steps: string;
  target_indicator: string;
  estimated_days: number;
  actor_code: string;
}

interface SettingsPageProps {
  session: UserSession;
  config: AppConfigRecord | null;
  users: {
    user_id: string;
    username: string;
    full_name: string;
    role: string;
    active: boolean;
    status?: 'ACTIVE' | 'PENDING' | 'REJECTED';
    meta_detail?: string;
  }[];
  onApproveUser?: (userId: string, decision: 'APPROVE' | 'REJECT') => Promise<void>;
  onManageUser?: (payload: ManageUserPayload) => Promise<void>;
  onSaveBankRecipe?: (payload: SaveBankRecipePayload) => Promise<void>;
  logs: AuditLogRecord[];
  onApproveConfig: (updates?: {
    weights?: AppConfigRecord['weights'];
    sla_days?: AppConfigRecord['sla_days'];
  }) => Promise<void>;
  onPurgeSeed: () => Promise<void>;
}

function formatRoleDisplay(role: string): string {
  return (ROLE_LABELS as Record<string, string>)[role] ?? role;
}

function formatActivityAction(action: string): string {
  const map: Record<string, string> = {
    'auth.login': 'Masuk ke Sistem',
    'auth.logout': 'Keluar dari Sistem',
    'auth.register': 'Pendaftaran Akun Baru',
    'users.approve': 'Persetujuan Akun Pengguna',
    'users.manage': 'Pengelolaan Akun Internal',
    'schools.create': 'Tambah Data Satuan Pendidikan',
    'schools.update': 'Pembaruan Data Satuan Pendidikan',
    'audits.saveDraft': 'Penyimpanan Draf Penilaian',
    'audits.submitValidation': 'Pengiriman Penilaian ke Pengawas',
    'audits.validate': 'Pengesahan Penilaian Pengawas',
    'actions.updateProgress': 'Pembaruan Rencana 30 Hari',
    'recipes.assignCoaching': 'Penerapan Resep Pembinaan Koordinator',
    'recipes.saveBank': 'Penambahan Templat Bank Resep',
    'verification.submit': 'Pemeriksaan Hasil Tindak Lanjut',
    'config.approveVersion': 'Pengesahan Konfigurasi Sistem',
    'admin.purgeSeed': 'Pembersihan Data Contoh',
  };
  return map[action] ?? 'Aktivitas Sistem';
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  session,
  config,
  users,
  onApproveUser,
  onManageUser,
  onSaveBankRecipe,
  logs,
  onApproveConfig,
  onPurgeSeed,
}) => {
  const [tab, setTab] = useState<'config' | 'users' | 'bank' | 'logs'>('config');
  const isAdmin = session.role === 'ADMIN_DISPENDIK';

  // Interactive Config Editor State
  const [weights, setWeights] = useState({
    pendidik: config?.weights.pendidik ?? 30,
    tata_kelola: config?.weights.tata_kelola ?? 20,
    sarana: config?.weights.sarana ?? 25,
    perkembangan: config?.weights.perkembangan ?? 25,
  });
  const [slaDays, setSlaDays] = useState({
    P1: config?.sla_days.P1 ?? 30,
    P2: config?.sla_days.P2 ?? 60,
    P3: config?.sla_days.P3 ?? 90,
    P4: config?.sla_days.P4 ?? 180,
    BV_WORKDAYS: config?.sla_days.BV_WORKDAYS ?? 14,
  });

  useEffect(() => {
    if (config) {
      setWeights(config.weights);
      setSlaDays(config.sla_days);
    }
  }, [config]);

  const totalWeight =
    weights.pendidik + weights.tata_kelola + weights.sarana + weights.perkembangan;

  // Users Filter & Modals
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [newUser, setNewUser] = useState({
    full_name: '',
    email: '',
    role: 'PENGAWAS' as RoleCode,
    district_name: 'Semua Wilayah Surabaya',
    passphrase: '',
  });
  const [resetTarget, setResetTarget] = useState<{ user_id: string; full_name: string } | null>(
    null
  );
  const [resetPass, setResetPass] = useState('');

  // Bank Resep Modal
  const [showBankModal, setShowBankModal] = useState(false);
  const [newRecipe, setNewRecipe] = useState<SaveBankRecipePayload>({
    title: '',
    action_steps: '',
    target_indicator: 'Dimensi Pendidik',
    estimated_days: 30,
    actor_code: 'Kepala Satuan & Pengawas',
  });

  // Logs Filter
  const [logSearch, setLogSearch] = useState('');
  const [logStatusFilter, setLogStatusFilter] = useState<'ALL' | 'SUCCESS' | 'DENIED'>('ALL');

  // Universal Confirmation Modal state
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    variant?: 'warning' | 'danger';
    action: () => Promise<void>;
  } | null>(null);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.full_name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        (u.meta_detail ?? '').toLowerCase().includes(q)
      );
    });
  }, [users, userSearch, roleFilter]);

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return logs.filter((l) => {
      if (logStatusFilter !== 'ALL' && l.result !== logStatusFilter) return false;
      if (!q) return true;
      return (
        l.actor_name.toLowerCase().includes(q) ||
        l.detail.toLowerCase().includes(q) ||
        formatActivityAction(l.action).toLowerCase().includes(q)
      );
    });
  }, [logs, logSearch, logStatusFilter]);

  const pendingUsersCount = users.filter((u) => u.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      <ConfirmDialog
        open={confirmState !== null}
        title={confirmState?.title ?? ''}
        description={confirmState?.description ?? ''}
        confirmLabel={confirmState?.confirmLabel ?? 'Ya, Lanjutkan'}
        cancelLabel="Batal"
        variant={confirmState?.variant ?? 'warning'}
        onConfirm={async () => {
          const fn = confirmState?.action;
          setConfirmState(null);
          if (fn) await fn();
        }}
        onCancel={() => setConfirmState(null)}
      />

      <PageHeroHeading
        prefix="Pusat kendali"
        highlight="Admin Master"
        highlightClass="bg-[#EDE9FE]"
        subtitle="Kelola bobot penilaian, batas waktu penanganan, akun internal & persetujuan Kepala Satuan, Bank Resep pembinaan, serta riwayat aktivitas."
      />

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'config', label: 'Konfigurasi & Bobot', icon: Settings },
          {
            id: 'users',
            label:
              pendingUsersCount > 0
                ? `Manajemen Pengguna (${pendingUsersCount} Menunggu)`
                : 'Manajemen Pengguna',
            icon: Users,
          },
          { id: 'bank', label: `Bank Resep (${RECIPE_BANK.length})`, icon: BookOpen },
          { id: 'logs', label: 'Riwayat Aktivitas', icon: History },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              onClick={() => setTab(item.id as 'config' | 'users' | 'bank' | 'logs')}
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

      {/* TAB 1: KONFIGURASI & BOBOT */}
      {tab === 'config' && config && (
        <section className="rounded-[26px] border border-[#E5E7EB] bg-white p-6 shadow-soft">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E7EB] pb-4">
            <div>
              <h2 className="text-base font-extrabold text-[#111827]">
                Pengaturan Siklus &amp; Rumus Penilaian Aktif
              </h2>
              <p className="text-xs text-[#6B7280]">
                Disahkan oleh <strong>{config.approved_by}</strong> • Total bobot 4 dimensi wajib
                tepat 100%.
              </p>
            </div>
            {isAdmin && (
              <div className="flex flex-wrap gap-2">
                <motion.button
                  type="button"
                  disabled={totalWeight !== 100}
                  whileTap={{ scale: 0.96 }}
                  onClick={() =>
                    setConfirmState({
                      title: 'Konfirmasi Pengesahan Konfigurasi Baru',
                      description: `Simpan perubahan bobot dimensi (Total ${totalWeight}%) dan batas waktu penanganan baru? Anda akan diminta memasukkan kode pengesahan Admin.`,
                      confirmLabel: 'Ya, Sahkan Konfigurasi',
                      action: async () => onApproveConfig({ weights, sla_days: slaDays }),
                    })
                  }
                  className="rounded-full bg-[#111827] px-4 py-2 text-xs font-bold text-white hover:bg-[#1F2937] disabled:opacity-45"
                >
                  Simpan &amp; Sahkan Versi Baru
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() =>
                    setConfirmState({
                      title: 'Hapus Data Contoh Awal?',
                      description:
                        'Seluruh data simulasi/contoh awal akan dibersihkan dari tampilan produksi. Data asli lembaga tidak terpengaruh.',
                      confirmLabel: 'Ya, Bersihkan Data Contoh',
                      variant: 'danger',
                      action: onPurgeSeed,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DC2626] bg-[#FEF2F2] px-4 py-2 text-xs font-bold text-[#991B1B]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus Data Contoh
                </motion.button>
              </div>
            )}
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {/* Editable Dimension Weights */}
            <div className="rounded-[22px] bg-[#EDE9FE]/80 p-4 text-xs">
              <div className="flex items-center justify-between">
                <p className="font-extrabold text-[#111827]">Bobot Dimensi Penilaian</p>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-extrabold ${
                    totalWeight === 100
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : 'bg-[#FEE2E2] text-[#991B1B]'
                  }`}
                >
                  Total: {totalWeight}%
                </span>
              </div>
              <div className="mt-3 space-y-2">
                {(
                  [
                    { key: 'pendidik', label: 'Pendidik & Pembelajaran' },
                    { key: 'tata_kelola', label: 'Tata Kelola & Kurikulum' },
                    { key: 'sarana', label: 'Sarana & Keselamatan' },
                    { key: 'perkembangan', label: 'Perkembangan & Inklusi' },
                  ] as const
                ).map((item) => (
                  <label key={item.key} className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#111827]">{item.label}</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      disabled={!isAdmin}
                      value={weights[item.key]}
                      onChange={(e) =>
                        setWeights((prev) => ({
                          ...prev,
                          [item.key]: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                        }))
                      }
                      className="w-16 rounded-xl border border-[#D1D5DB] bg-white px-2 py-1 text-right font-mono font-bold text-[#111827]"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Editable SLA Days */}
            <div className="rounded-[22px] bg-[#FEF3C7]/80 p-4 text-xs">
              <p className="font-extrabold text-[#111827]">Batas Waktu Penanganan (Hari)</p>
              <div className="mt-3 space-y-2">
                {(
                  [
                    { key: 'P1', label: 'Sangat Mendesak' },
                    { key: 'P2', label: 'Mendesak' },
                    { key: 'P3', label: 'Sedang' },
                    { key: 'P4', label: 'Terpantau Baik' },
                    { key: 'BV_WORKDAYS', label: 'Belum Diperiksa (Hari Kerja)' },
                  ] as const
                ).map((item) => (
                  <label key={item.key} className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#111827]">{item.label}</span>
                    <input
                      type="number"
                      min={1}
                      max={365}
                      disabled={!isAdmin}
                      value={slaDays[item.key]}
                      onChange={(e) =>
                        setSlaDays((prev) => ({
                          ...prev,
                          [item.key]: Math.max(1, Number(e.target.value) || 1),
                        }))
                      }
                      className="w-16 rounded-xl border border-[#D1D5DB] bg-white px-2 py-1 text-right font-mono font-bold text-[#111827]"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Equity Targets */}
            <div className="rounded-[22px] bg-[#DCFCE7]/80 p-4 text-xs">
              <p className="font-extrabold text-[#111827]">Target Pemerataan Wilayah</p>
              <ul className="mt-3 space-y-2 font-medium text-[#111827]">
                <li className="rounded-xl bg-white/80 p-2.5">
                  Pembinaan Mendesak Tepat Waktu:{' '}
                  <strong className="font-mono">
                    min {config.equity_targets.p1_timely_min_percent}%
                  </strong>
                </li>
                <li className="rounded-xl bg-white/80 p-2.5">
                  Batas Selisih Antarwilayah:{' '}
                  <strong className="font-mono">
                    maks {config.equity_targets.equity_gap_max_pp} poin
                  </strong>
                </li>
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: MANAJEMEN PENGGUNA */}
      {tab === 'users' && (
        <section className="rounded-[26px] border border-[#E5E7EB] bg-white p-6 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#111827]">
                Manajemen Akun &amp; Persetujuan Pendaftaran
              </h2>
              <p className="text-xs text-[#6B7280]">
                Kepala Satuan mendaftar mandiri (diverifikasi NPSN pusat). Akun Pengawas,
                Koordinator, Pimpinan, dan Admin dibuat langsung oleh Admin Master.
              </p>
            </div>
            {isAdmin && onManageUser && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setShowCreateUserModal(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-4 py-2 text-xs font-bold text-white hover:bg-[#1F2937]"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Buat Akun Internal
              </motion.button>
            )}
          </div>

          {pendingUsersCount > 0 && (
            <div className="mt-4 rounded-2xl border border-[#F59E0B] bg-[#FEF3C7]/70 p-3.5 text-xs font-semibold text-[#92400E]">
              Terdapat <strong>{pendingUsersCount} permohonan pendaftaran Kepala Satuan</strong>{' '}
              yang menunggu persetujuan Anda.
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Cari nama, email, atau keterangan satuan..."
                className="w-full rounded-full border border-[#E5E7EB] bg-[#F7F8FC] py-2 pl-9 pr-4 text-xs text-[#111827]"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-full border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 text-xs font-bold text-[#111827]"
            >
              <option value="ALL">Semua Peran ({users.length})</option>
              <option value="KEPALA_TK">Kepala Satuan / Sekolah</option>
              <option value="PENGAWAS">Pengawas</option>
              <option value="KOORDINATOR">Koordinator</option>
              <option value="PIMPINAN">Pimpinan Dinas</option>
              <option value="ADMIN_DISPENDIK">Admin Dinas</option>
            </select>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[11px] uppercase text-[#6B7280]">
                  <th className="py-2.5">Pengguna</th>
                  <th className="py-2.5">Peran</th>
                  <th className="py-2.5">Status</th>
                  {isAdmin && <th className="py-2.5 text-right">Aksi Admin</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]/60">
                {filteredUsers.map((u) => (
                  <tr key={u.user_id} className="hover:bg-[#EDE9FE]/25">
                    <td className="py-3 pr-3">
                      <p className="font-extrabold text-[#111827]">{u.full_name}</p>
                      <p className="font-mono text-[11px] text-[#6B7280]">{u.username}</p>
                      {u.meta_detail && (
                        <p className="mt-0.5 text-[11px] text-[#4B5563]">{u.meta_detail}</p>
                      )}
                    </td>
                    <td className="py-3 pr-3 font-semibold text-[#374151]">
                      {formatRoleDisplay(u.role)}
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          u.status === 'PENDING'
                            ? 'bg-[#FEF3C7] text-[#92400E]'
                            : u.status === 'REJECTED' || !u.active
                              ? 'bg-[#FEE2E2] text-[#991B1B]'
                              : 'bg-[#DCFCE7] text-[#15803D]'
                        }`}
                      >
                        {u.status === 'PENDING'
                          ? 'Menunggu Persetujuan'
                          : u.status === 'REJECTED'
                            ? 'Ditolak / Nonaktif'
                            : u.active
                              ? 'Aktif'
                              : 'Nonaktif'}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="py-3 text-right">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {u.status === 'PENDING' && onApproveUser ? (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmState({
                                    title: 'Setujui Pendaftaran Kepala Satuan',
                                    description: `Aktifkan akun ${u.full_name} (${u.username}) agar dapat masuk dan mengisi penilaian mutu?`,
                                    confirmLabel: 'Ya, Setujui & Aktifkan',
                                    action: async () => onApproveUser(u.user_id, 'APPROVE'),
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-full bg-[#15803D] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#166534]"
                              >
                                <CheckCircle2 className="h-3 w-3" />
                                Setujui
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmState({
                                    title: 'Tolak Pendaftaran Akun',
                                    description: `Tolak permohonan pendaftaran dari ${u.full_name} (${u.username})?`,
                                    confirmLabel: 'Ya, Tolak',
                                    variant: 'danger',
                                    action: async () => onApproveUser(u.user_id, 'REJECT'),
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-full border border-[#DC2626] px-3 py-1 text-[11px] font-bold text-[#DC2626] hover:bg-[#FEF2F2]"
                              >
                                <XCircle className="h-3 w-3" />
                                Tolak
                              </button>
                            </>
                          ) : (
                            onManageUser && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmState({
                                      title: u.active
                                        ? 'Nonaktifkan Akun Pengguna?'
                                        : 'Aktifkan Kembali Akun?',
                                      description: `Ubah status aktif untuk ${u.full_name} (${u.username})?`,
                                      confirmLabel: u.active ? 'Nonaktifkan' : 'Aktifkan',
                                      variant: u.active ? 'danger' : 'warning',
                                      action: async () =>
                                        onManageUser({
                                          operation: 'toggle_active',
                                          user_id: u.user_id,
                                        }),
                                    })
                                  }
                                  className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] bg-[#F7F8FC] px-2.5 py-1 text-[11px] font-bold text-[#374151] hover:bg-[#EDE9FE]"
                                >
                                  <Power className="h-3 w-3" />
                                  {u.active ? 'Nonaktifkan' : 'Aktifkan'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setResetTarget({ user_id: u.user_id, full_name: u.full_name });
                                    setResetPass('');
                                  }}
                                  className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] bg-[#F7F8FC] px-2.5 py-1 text-[11px] font-bold text-[#374151] hover:bg-[#FEF3C7]"
                                >
                                  <KeyRound className="h-3 w-3" />
                                  Reset Sandi
                                </button>
                              </>
                            )
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: BANK RESEP PEMBINAAN */}
      {tab === 'bank' && (
        <section className="rounded-[26px] border border-[#E5E7EB] bg-white p-6 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#111827]">
                Bank Resep Pembinaan &amp; Rekomendasi Mutu
              </h2>
              <p className="text-xs text-[#6B7280]">
                Templat langkah pembinaan yang otomatis dipasangkan saat Pengawas mengesahkan audit
                dan tersedia di Perangkai Pembinaan Koordinator.
              </p>
            </div>
            {isAdmin && onSaveBankRecipe && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setShowBankModal(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-4 py-2 text-xs font-bold text-white hover:bg-[#1F2937]"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Templat Resep
              </motion.button>
            )}
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {RECIPE_BANK.map((r) => (
              <div
                key={r.code}
                className="rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-4 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-extrabold text-[#111827]">{r.title}</p>
                  <span className="shrink-0 rounded-full bg-[#EDE9FE] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#5B21B6]">
                    {r.target_days} hari
                  </span>
                </div>
                <p className="mt-1.5 leading-relaxed text-[#4B5563]">{r.action_summary}</p>
                <p className="mt-2 text-[11px] font-semibold text-[#6B7280]">
                  Pelaksana: {r.actor_code}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: RIWAYAT AKTIVITAS */}
      {tab === 'logs' && (
        <section className="rounded-[26px] border border-[#E5E7EB] bg-white p-6 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#111827]">Riwayat Aktivitas Sistem</h2>
              <p className="mt-0.5 text-xs text-[#6B7280]">
                Mencatat seluruh aktivitas penting secara kronologis (khusus Admin Dinas &amp;
                Pimpinan Dinas).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
                <input
                  type="search"
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  placeholder="Cari aktor atau detail..."
                  className="rounded-full border border-[#E5E7EB] bg-[#F7F8FC] py-1.5 pl-8 pr-3 text-xs text-[#111827]"
                />
              </div>
              <select
                value={logStatusFilter}
                onChange={(e) =>
                  setLogStatusFilter(e.target.value as 'ALL' | 'SUCCESS' | 'DENIED')
                }
                className="rounded-full border border-[#E5E7EB] bg-[#F7F8FC] px-3 py-1.5 text-xs font-bold text-[#111827]"
              >
                <option value="ALL">Semua Status</option>
                <option value="SUCCESS">Berhasil</option>
                <option value="DENIED">Ditolak</option>
              </select>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {filteredLogs.length === 0 ? (
              <p className="text-xs text-[#6B7280]">
                Belum ada riwayat aktivitas yang sesuai filter.
              </p>
            ) : (
              filteredLogs.map((l) => (
                <div
                  key={l.log_id}
                  className="flex flex-wrap items-start justify-between gap-2 rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#111827]">
                      {formatActivityAction(l.action)} • {l.actor_name} (
                      {formatRoleDisplay(l.actor_role)})
                    </p>
                    <p className="mt-0.5 text-[#374151]">{l.detail}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      l.result === 'DENIED'
                        ? 'bg-[#FEF2F2] text-[#991B1B]'
                        : 'bg-[#DCFCE7] text-[#15803D]'
                    }`}
                  >
                    {l.result === 'DENIED' ? 'Ditolak' : 'Berhasil'}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* Modal: Buat Akun Internal */}
      <AnimatePresence>
        {showCreateUserModal && onManageUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/45 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={SPRING_SNAPPY}
              className="w-full max-w-md rounded-[28px] border border-[#E5E7EB] bg-white p-6 shadow-floating"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-[#111827]">
                    Buat Akun Internal Dinas
                  </h3>
                  <p className="text-xs text-[#6B7280]">
                    Akun langsung aktif setelah dibuat oleh Admin Master.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreateUserModal(false)}
                  className="rounded-full p-1.5 text-[#6B7280] hover:bg-[#F3F4F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setConfirmState({
                    title: 'Konfirmasi Pembuatan Akun Internal',
                    description: `Buat akun ${formatRoleDisplay(newUser.role)} untuk ${newUser.full_name} (${newUser.email})?`,
                    confirmLabel: 'Ya, Buat & Aktifkan',
                    action: async () => {
                      await onManageUser({
                        operation: 'create',
                        ...newUser,
                        meta_detail: `Wilayah: ${newUser.district_name}`,
                      });
                      setShowCreateUserModal(false);
                      setNewUser({
                        full_name: '',
                        email: '',
                        role: 'PENGAWAS',
                        district_name: 'Semua Wilayah Surabaya',
                        passphrase: '',
                      });
                    },
                  });
                }}
                className="mt-4 space-y-3"
              >
                <div>
                  <label className="block text-xs font-bold text-[#374151]">Peran Akun</label>
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value as RoleCode })}
                    className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 text-xs font-bold text-[#111827]"
                  >
                    <option value="PENGAWAS">Pengawas</option>
                    <option value="KOORDINATOR">Koordinator Pembinaan</option>
                    <option value="PIMPINAN">Pimpinan Dinas</option>
                    <option value="ADMIN_DISPENDIK">Admin Dinas</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#374151]">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={newUser.full_name}
                    onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                    className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 text-xs text-[#111827]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#374151]">Email Resmi</label>
                  <input
                    type="email"
                    required
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 text-xs text-[#111827]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#374151]">
                    Wilayah Tugas / Keterangan
                  </label>
                  <input
                    type="text"
                    value={newUser.district_name}
                    onChange={(e) => setNewUser({ ...newUser, district_name: e.target.value })}
                    className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 text-xs text-[#111827]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#374151]">
                    Kata Sandi Awal (Minimal 12 karakter)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={12}
                    value={newUser.passphrase}
                    onChange={(e) => setNewUser({ ...newUser, passphrase: e.target.value })}
                    className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 text-xs text-[#111827]"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateUserModal(false)}
                    className="rounded-full border border-[#E5E7EB] px-4 py-2 text-xs font-bold text-[#374151]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="rounded-full bg-[#111827] px-5 py-2 text-xs font-bold text-white"
                  >
                    Buat Akun
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal: Reset Kata Sandi */}
      <AnimatePresence>
        {resetTarget && onManageUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/45 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={SPRING_SNAPPY}
              className="w-full max-w-sm rounded-[28px] border border-[#E5E7EB] bg-white p-6 shadow-floating"
            >
              <h3 className="text-base font-extrabold text-[#111827]">Reset Kata Sandi</h3>
              <p className="mt-1 text-xs text-[#6B7280]">
                Tetapkan kata sandi baru minimal 12 karakter untuk{' '}
                <strong>{resetTarget.full_name}</strong>.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const target = resetTarget;
                  const pass = resetPass;
                  setResetTarget(null);
                  setConfirmState({
                    title: 'Konfirmasi Reset Kata Sandi',
                    description: `Simpan kata sandi baru untuk akun ${target.full_name}?`,
                    confirmLabel: 'Ya, Reset Sandi',
                    action: async () =>
                      onManageUser({
                        operation: 'reset_password',
                        user_id: target.user_id,
                        passphrase: pass,
                      }),
                  });
                }}
                className="mt-4 space-y-3"
              >
                <input
                  type="password"
                  required
                  minLength={12}
                  value={resetPass}
                  onChange={(e) => setResetPass(e.target.value)}
                  placeholder="Minimal 12 karakter..."
                  className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2.5 text-xs text-[#111827]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setResetTarget(null)}
                    className="rounded-full border border-[#E5E7EB] px-4 py-2 text-xs font-bold text-[#374151]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="rounded-full bg-[#111827] px-4 py-2 text-xs font-bold text-white"
                  >
                    Simpan Sandi Baru
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal: Tambah Templat Bank Resep */}
      <AnimatePresence>
        {showBankModal && onSaveBankRecipe && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/45 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={SPRING_SNAPPY}
              className="w-full max-w-md rounded-[28px] border border-[#E5E7EB] bg-white p-6 shadow-floating"
            >
              <div className="flex items-start justify-between">
                <h3 className="text-base font-extrabold text-[#111827]">
                  Tambah Templat Bank Resep
                </h3>
                <button
                  type="button"
                  onClick={() => setShowBankModal(false)}
                  className="rounded-full p-1.5 text-[#6B7280] hover:bg-[#F3F4F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setConfirmState({
                    title: 'Konfirmasi Tambah Bank Resep',
                    description: `Simpan templat pembinaan "${newRecipe.title}" ke Bank Resep pusat?`,
                    confirmLabel: 'Ya, Simpan Templat',
                    action: async () => {
                      await onSaveBankRecipe(newRecipe);
                      setShowBankModal(false);
                      setNewRecipe({
                        title: '',
                        action_steps: '',
                        target_indicator: 'Dimensi Pendidik',
                        estimated_days: 30,
                        actor_code: 'Kepala Satuan & Pengawas',
                      });
                    },
                  });
                }}
                className="mt-4 space-y-3"
              >
                <div>
                  <label className="block text-xs font-bold text-[#374151]">Judul Resep</label>
                  <input
                    type="text"
                    required
                    value={newRecipe.title}
                    onChange={(e) => setNewRecipe({ ...newRecipe, title: e.target.value })}
                    placeholder="Contoh: Coaching Penyusunan Modul Ajar Bermain"
                    className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 text-xs text-[#111827]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#374151]">
                    Langkah Pembinaan / Aksi Konkret
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={newRecipe.action_steps}
                    onChange={(e) => setNewRecipe({ ...newRecipe, action_steps: e.target.value })}
                    placeholder="Uraikan langkah praktis selama 30 hari..."
                    className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-3 text-xs text-[#111827]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-[#374151]">
                      Estimasi (Hari)
                    </label>
                    <input
                      type="number"
                      min={7}
                      max={180}
                      value={newRecipe.estimated_days}
                      onChange={(e) =>
                        setNewRecipe({
                          ...newRecipe,
                          estimated_days: Math.max(7, Number(e.target.value) || 30),
                        })
                      }
                      className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 font-mono text-xs font-bold text-[#111827]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#374151]">Pelaksana</label>
                    <input
                      type="text"
                      value={newRecipe.actor_code}
                      onChange={(e) => setNewRecipe({ ...newRecipe, actor_code: e.target.value })}
                      className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 text-xs text-[#111827]"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowBankModal(false)}
                    className="rounded-full border border-[#E5E7EB] px-4 py-2 text-xs font-bold text-[#374151]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="rounded-full bg-[#111827] px-5 py-2 text-xs font-bold text-white"
                  >
                    Simpan ke Bank Resep
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
