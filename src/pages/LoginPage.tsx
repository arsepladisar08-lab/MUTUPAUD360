import React, { useState } from 'react';
import { ArrowRight, Lock, ShieldAlert, Sparkles } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { APP_DISCLAIMERS, ROLE_METADATA } from '../data/srsMasterData';
import type { RoleCode } from '../types/mutu';

interface LoginPageProps {
  isDemoMode: boolean;
  onLogin: (payload: { username: string; passphrase: string; role: RoleCode }) => Promise<void>;
}

const ROLES: RoleCode[] = [
  'PENGAWAS',
  'KEPALA_TK',
  'KOORDINATOR',
  'ADMIN_DISPENDIK',
  'PIMPINAN',
];

export const LoginPage: React.FC<LoginPageProps> = ({ isDemoMode, onLogin }) => {
  const [selectedRole, setSelectedRole] = useState<RoleCode>('PENGAWAS');
  const [username, setUsername] = useState('demo_pengawas');
  const [passphrase, setPassphrase] = useState('mutu360-demo');
  const [loading, setLoading] = useState(false);

  const handleRoleSelect = (role: RoleCode) => {
    setSelectedRole(role);
    setUsername(ROLE_METADATA[role].demoUsername);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onLogin({ username, passphrase, role: selectedRole });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] px-4 py-8 sm:py-12">
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-12">
        {/* Left Hero Card (Stitch Pastel Lavender-to-Pink) */}
        <section className="stitch-sidebar-gradient flex flex-col justify-between rounded-[2rem] border border-[#E5E7EB] p-6 shadow-soft sm:p-8 lg:col-span-6">
          <div>
            <div className="inline-block rounded-3xl bg-white/95 p-3 shadow-sm">
              <BrandLogo />
            </div>

            <h1 className="mt-6 text-2xl font-extrabold leading-tight tracking-tight text-[#111827] sm:text-3xl">
              Diagnosis Mutu, Prioritas Bina &amp; Paspor Mutu TK yang Terukur.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#374151]">
              {APP_DISCLAIMERS.scope}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/90 p-3.5 shadow-sm">
                <p className="font-mono text-xs font-bold text-[#6B7280]">QPI • 4 DIMENSI</p>
                <p className="mt-1 text-sm font-extrabold text-[#111827]">Q01–Q16 (IKM)</p>
                <p className="mt-0.5 text-[11px] text-[#374151]">Bobot 30 / 20 / 25 / 25%</p>
              </div>
              <div className="rounded-2xl bg-white/90 p-3.5 shadow-sm">
                <p className="font-mono text-xs font-bold text-[#6B7280]">PAUD HI • ANONIM</p>
                <p className="mt-1 text-sm font-extrabold text-[#111827]">H01–H08 (IKL)</p>
                <p className="mt-0.5 text-[11px] text-[#374151]">Tanpa PII/medis anak</p>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-[#111827]/10 bg-white/85 p-4 text-xs text-[#374151]">
            <div className="flex items-start gap-2">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
              <p className="leading-relaxed">
                <strong>Batasan Sistem:</strong> {APP_DISCLAIMERS.nonOfficial}
              </p>
            </div>
          </div>
        </section>

        {/* Right Login Form (M01) */}
        <section className="rounded-[2rem] border border-[#E5E7EB] bg-white p-6 shadow-soft sm:p-8 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="rounded-full bg-[#EDE9FE] px-2.5 py-1 font-mono text-[11px] font-bold text-[#111827]">
                M01 • MASUK SISTEM
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-[#111827]">Akses Berbasis Peran</h2>
            </div>
            <Lock className="h-5 w-5 text-[#6B7280]" />
          </div>

          {isDemoMode && (
            <div className="mt-4 rounded-2xl border border-[#F59E0B] bg-[#FEF3C7] p-3.5 text-xs text-[#111827]">
              <p className="flex items-center gap-1.5 font-bold">
                <Sparkles className="h-4 w-4 text-[#D97706]" />
                Mode Simulasi Innovathon Aktif
              </p>
              <p className="mt-1 text-[#374151]">
                Pilih salah satu dari 5 peran di bawah untuk langsung menguji penegakan RBAC pada dataset <code className="font-mono font-bold">DUMMY-TK-*</code>.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <p className="mb-2 text-xs font-bold text-[#374151]">Pilih Peran Uji / Akun</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {ROLES.map((role) => {
                  const meta = ROLE_METADATA[role];
                  const active = selectedRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => handleRoleSelect(role)}
                      className={`rounded-2xl border p-3 text-left transition-all ${
                        active
                          ? 'border-[#111827] bg-[#111827] text-white shadow-sm'
                          : 'border-[#E5E7EB] bg-[#F7F8FC] text-[#111827] hover:bg-[#EDE9FE]/50'
                      }`}
                    >
                      <p className="text-xs font-bold">{meta.label}</p>
                      <p
                        className={`mt-0.5 truncate text-[11px] ${
                          active ? 'text-[#D8D0FF]' : 'text-[#6B7280]'
                        }`}
                      >
                        {meta.demoName}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="login-user" className="block text-xs font-semibold text-[#374151]">
                  Nama Pengguna
                </label>
                <input
                  id="login-user"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2.5 text-sm font-medium text-[#111827] focus:border-[#111827] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="login-pass" className="block text-xs font-semibold text-[#374151]">
                  Kata Sandi / Passphrase
                </label>
                <input
                  id="login-pass"
                  type="password"
                  required
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2.5 text-sm font-medium text-[#111827] focus:border-[#111827] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#111827] px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#1F2937] disabled:opacity-50"
            >
              <span>{loading ? 'Memproses Sesi...' : `Masuk sebagai ${ROLE_METADATA[selectedRole].label}`}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
