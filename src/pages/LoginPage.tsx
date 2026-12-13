import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, LogIn, Mail, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { ROLE_METADATA } from '../data/srsMasterData';
import { IS_DEMO_MODE, IS_LIVE_BACKEND } from '../lib/gasClient';
import { ACTIVE_CYCLE_LABEL } from '../lib/plainLanguage';
import type { RoleCode } from '../types/mutu';
import { BrandLogo } from '../components/BrandLogo';
import { EASE_PREMIUM } from '../components/MotionPrimitives';

interface LoginPageProps {
  onLogin: (payload: { email: string; passphrase: string; role?: RoleCode }) => Promise<void>;
}

const DEMO_EMAIL_BY_ROLE: Record<RoleCode, string> = {
  PENGAWAS: 'pengawas@dispendik.surabaya.go.id',
  KEPALA_TK: 'kepala.tk@harapanbunda.sch.id',
  KOORDINATOR: 'koordinator@dispendik.surabaya.go.id',
  ADMIN_DISPENDIK: 'admin@dispendik.surabaya.go.id',
  PIMPINAN: 'pimpinan@dispendik.surabaya.go.id',
};

const ROLE_OPTIONS: RoleCode[] = [
  'PENGAWAS',
  'KEPALA_TK',
  'KOORDINATOR',
  'ADMIN_DISPENDIK',
  'PIMPINAN',
];

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const showDemoHelpers = IS_DEMO_MODE && !IS_LIVE_BACKEND;

  const [selectedRole, setSelectedRole] = useState<RoleCode>('PENGAWAS');
  const [email, setEmail] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);
    const trimmedEmail = email.trim();

    if (IS_LIVE_BACKEND) {
      if (!trimmedEmail || !trimmedEmail.includes('@')) {
        setErrorText('Masukkan alamat email dinas atau satuan TK yang terdaftar.');
        return;
      }
      if (passphrase.length < 12) {
        setErrorText('Kata sandi minimal 12 karakter.');
        return;
      }
    }

    setLoading(true);
    try {
      await onLogin({
        email: trimmedEmail || (showDemoHelpers ? DEMO_EMAIL_BY_ROLE[selectedRole] : ''),
        passphrase,
        role: showDemoHelpers ? selectedRole : undefined,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF7F5] p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: EASE_PREMIUM }}
        className="grid w-full max-w-5xl overflow-hidden rounded-[32px] border border-[#ECE7E2] bg-white shadow-xl lg:grid-cols-12"
      >
        {/* Left Visual Column */}
        <div className="relative hidden flex-col justify-between bg-[#F3E8FF] p-8 lg:col-span-6 lg:flex">
          <div className="flex items-center justify-between">
            <BrandLogo />
            <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#6D28D9]">
              {ACTIVE_CYCLE_LABEL}
            </span>
          </div>

          <div className="my-6 overflow-hidden rounded-3xl border border-white/80 bg-white shadow-md">
            <img
              src="/login-hero.jpg"
              alt="Ilustrasi suasana pembelajaran dan pendampingan mutu PAUD"
              className="h-64 w-full object-cover"
            />
          </div>

          <div>
            <h1 className="font-display text-2xl font-extrabold leading-snug text-[#111827]">
              Pembinaan mutu PAUD yang terukur, terarah, dan tepat waktu.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
              Catat kondisi lembaga, lihat prioritas pembinaan berdasarkan bukti, dan pantau hasil
              tindak lanjut 30 hari dalam satu alur kerja yang sederhana.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold text-[#374151]">
              <span className="rounded-full bg-white px-3 py-1.5 shadow-sm">
                16 Indikator Mutu
              </span>
              <span className="rounded-full bg-white px-3 py-1.5 shadow-sm">
                8 Layanan Esensial
              </span>
              <span className="rounded-full bg-white px-3 py-1.5 shadow-sm">
                Rencana 30 Hari
              </span>
            </div>
          </div>
        </div>

        {/* Right Direct Login Form Column */}
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-6">
          <div className="mb-6 lg:hidden">
            <BrandLogo />
          </div>

          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F3] px-3 py-1 text-xs font-bold text-[#F05A7E]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Portal Resmi Pembinaan PAUD
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-[#111827]">
              Masuk ke Akun Anda
            </h2>
            <p className="mt-1 text-sm text-[#4B5563]">
              Gunakan email terdaftar. Hak akses halaman otomatis menyesuaikan peran akun Anda.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-sm font-bold text-[#374151]"
              >
                Alamat Email
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@dispendik.surabaya.go.id"
                  className="w-full rounded-2xl border border-[#ECE7E2] bg-[#FAF7F5] py-3 pl-10 pr-4 text-sm text-[#111827] outline-none transition focus:border-[#F05A7E] focus:bg-white focus:ring-2 focus:ring-[#F05A7E]/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-passphrase"
                className="mb-1.5 block text-sm font-bold text-[#374151]"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
                  aria-hidden="true"
                />
                <input
                  id="login-passphrase"
                  type="password"
                  autoComplete="current-password"
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="Masukkan kata sandi akun Anda"
                  className="w-full rounded-2xl border border-[#ECE7E2] bg-[#FAF7F5] py-3 pl-10 pr-4 text-sm text-[#111827] outline-none transition focus:border-[#F05A7E] focus:bg-white focus:ring-2 focus:ring-[#F05A7E]/15"
                />
              </div>
            </div>

            {showDemoHelpers && (
              <div className="rounded-2xl border border-[#EDE9FE] bg-[#FAF7FF] p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#6D28D9]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Pilih Peran Pratinjau (Khusus Lingkungan Uji Lokal)
                </div>
                <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {ROLE_OPTIONS.map((role) => {
                    const active = selectedRole === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => {
                          setSelectedRole(role);
                          setEmail(DEMO_EMAIL_BY_ROLE[role]);
                        }}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                          active
                            ? 'border-[#F05A7E] bg-[#FFF0F3] text-[#111827]'
                            : 'border-[#ECE7E2] bg-white text-[#4B5563] hover:bg-[#FAF7F5]'
                        }`}
                      >
                        <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#F05A7E]" />
                        <span className="truncate">{ROLE_METADATA[role].label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {errorText && (
              <div className="rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm font-semibold text-[#B91C1C]">
                {errorText}
              </div>
            )}

            <motion.button
              type="submit"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.97 }}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#F05A7E] px-5 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#DF476C] disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{loading ? 'Memeriksa Akun...' : 'Masuk Sekarang'}</span>
            </motion.button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};
