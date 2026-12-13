import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { EASE_PREMIUM, SPRING_SNAPPY } from '../components/MotionPrimitives';
import { ROLE_METADATA } from '../data/srsMasterData';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { IS_DEMO_MODE, IS_LIVE_BACKEND } from '../lib/gasClient';
import { ACTIVE_CYCLE_LABEL } from '../lib/plainLanguage';
import type { RoleCode } from '../types/mutu';

interface LoginPageProps {
  onLogin: (payload: { email: string; passphrase: string; role?: RoleCode }) => Promise<void>;
}

const ONBOARDING_SLIDES = [
  {
    badge: 'Langkah 1 • Diagnosis Cepat',
    titlePrefix: 'Pantau mutu',
    titleHighlight: 'PAUD 360+',
    titleSuffix: 'berbasis bukti nyata',
    description:
      'Catat 16 indikator mutu pendidikan dan 8 layanan esensial kesehatan, gizi, serta pengasuhan dalam satu alur kerja yang tenang.',
    highlightBg: 'bg-[#FDE68A]',
    stickerTop: '16 Indikator Mutu',
    stickerBottom: '8 Layanan Esensial',
  },
  {
    badge: 'Langkah 2 • Prioritas Adil',
    titlePrefix: 'Tentukan',
    titleHighlight: 'prioritas bina',
    titleSuffix: 'tepat sasaran',
    description:
      'Sistem membantu mengurutkan satuan TK dari yang paling mendesak beserta batas waktu pembinaan dan rekomendasi tindakan 30 hari.',
    highlightBg: 'bg-[#F3BCEB]',
    stickerTop: 'Prioritas Terukur',
    stickerBottom: 'Resep Mutu 30 Hari',
  },
  {
    badge: 'Langkah 3 • Hasil Terverifikasi',
    titlePrefix: 'Pastikan',
    titleHighlight: 'dampak nyata',
    titleSuffix: 'di setiap satuan TK',
    description:
      'Unggah bukti perbaikan tanpa data pribadi anak, periksa hasilnya bersama pengawas, dan cetak Paspor Mutu siap pakai.',
    highlightBg: 'bg-[#BBF7D0]',
    stickerTop: ACTIVE_CYCLE_LABEL,
    stickerBottom: 'Paspor Mutu Siap Cetak',
  },
] as const;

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
  const { canInstall, promptInstall } = usePwaInstall();

  const [view, setView] = useState<'onboarding' | 'login'>('onboarding');
  const [slideIndex, setSlideIndex] = useState(0);
  const [selectedRole, setSelectedRole] = useState<RoleCode>('PENGAWAS');
  const [email, setEmail] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const slide = ONBOARDING_SLIDES[slideIndex];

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
    <div className="min-h-screen bg-[#F7F8FC] px-4 py-5 sm:px-6 sm:py-8">
      <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-5xl flex-col justify-between">
        {/* Top Stitch Header */}
        <header className="flex items-center justify-between gap-3">
          <BrandLogo />
          <div className="flex items-center gap-2">
            {canInstall && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => void promptInstall()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#BBF7D0] px-3.5 py-2 text-xs font-extrabold text-[#111827] shadow-soft"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Pasang Aplikasi</span>
              </motion.button>
            )}
            {view === 'onboarding' ? (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setView('login')}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-4 py-2 text-sm font-bold text-white shadow-soft hover:bg-[#1F2937]"
              >
                <LogIn className="h-4 w-4" />
                <span>Masuk Akun</span>
              </motion.button>
            ) : (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setView('onboarding')}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-bold text-[#111827] shadow-soft hover:bg-[#EDE9FE]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Lihat Pengantar</span>
              </motion.button>
            )}
          </div>
        </header>

        {/* Main Content Switcher */}
        <main className="my-6 flex-1 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {view === 'onboarding' ? (
              <motion.section
                key="onboarding-view"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.32, ease: EASE_PREMIUM }}
                className="grid w-full items-center gap-6 rounded-[36px] border border-white/80 bg-white p-5 shadow-floating sm:p-8 lg:grid-cols-12"
              >
                {/* Stitch Lavender Visual Hero Card */}
                <div className="stitch-hero-lavender relative overflow-hidden rounded-[30px] p-5 sm:p-6 lg:col-span-6">
                  <div className="relative overflow-hidden rounded-[24px] border-2 border-[#111827]/10 bg-white shadow-md">
                    <img
                      src="/login-hero.jpg"
                      alt="Ilustrasi suasana pembelajaran dan pendampingan mutu PAUD"
                      className="h-64 w-full object-cover sm:h-72"
                    />
                  </div>

                  {/* Playful Stitch Stickers (no fake dummy scores) */}
                  <motion.div
                    key={`top-${slideIndex}`}
                    initial={{ opacity: 0, y: -8, rotate: -3 }}
                    animate={{ opacity: 1, y: 0, rotate: -2 }}
                    transition={SPRING_SNAPPY}
                    className="stitch-sticker absolute left-8 top-8 rounded-full bg-[#FDE68A] px-3.5 py-1.5 text-xs font-extrabold text-[#111827]"
                  >
                    {slide.stickerTop}
                  </motion.div>

                  <motion.div
                    key={`bot-${slideIndex}`}
                    initial={{ opacity: 0, y: 8, rotate: 3 }}
                    animate={{ opacity: 1, y: 0, rotate: 2 }}
                    transition={SPRING_SNAPPY}
                    className="stitch-sticker absolute bottom-8 right-8 rounded-full bg-[#BBF7D0] px-3.5 py-1.5 text-xs font-extrabold text-[#111827]"
                  >
                    {slide.stickerBottom}
                  </motion.div>
                </div>

                {/* Right Onboarding Story & Controls */}
                <div className="flex flex-col justify-between space-y-6 px-1 sm:px-3 lg:col-span-6">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={slideIndex}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -14 }}
                      transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                      className="space-y-4"
                    >
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDE9FE] px-3.5 py-1.5 text-xs font-extrabold text-[#111827]">
                        <Sparkles className="h-3.5 w-3.5 text-[#7C3AED]" />
                        {slide.badge}
                      </span>

                      <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-[#111827] sm:text-4xl">
                        {slide.titlePrefix}{' '}
                        <span
                          className={`inline-block rounded-2xl px-2.5 py-0.5 ${slide.highlightBg}`}
                        >
                          {slide.titleHighlight}
                        </span>{' '}
                        {slide.titleSuffix}
                      </h1>

                      <p className="text-sm leading-relaxed text-[#4B5563] sm:text-base">
                        {slide.description}
                      </p>
                    </motion.div>
                  </AnimatePresence>

                  {/* Slide Dots + Actions */}
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center gap-2">
                      {ONBOARDING_SLIDES.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSlideIndex(idx)}
                          aria-label={`Slide ${idx + 1}`}
                          className={`h-2.5 rounded-full transition-all ${
                            idx === slideIndex
                              ? 'w-9 bg-[#111827]'
                              : 'w-2.5 bg-[#D8D0FF] hover:bg-[#A78BFA]'
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {slideIndex < ONBOARDING_SLIDES.length - 1 ? (
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => setSlideIndex((i) => i + 1)}
                          className="inline-flex items-center gap-2 rounded-full bg-[#111827] px-6 py-3 text-sm font-extrabold text-white shadow-soft hover:bg-[#1F2937]"
                        >
                          <span>Lanjut</span>
                          <ArrowRight className="h-4 w-4" />
                        </motion.button>
                      ) : (
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => setView('login')}
                          className="inline-flex items-center gap-2 rounded-full bg-[#111827] px-6 py-3 text-sm font-extrabold text-white shadow-soft hover:bg-[#1F2937]"
                        >
                          <span>Mulai Masuk Akun</span>
                          <ArrowRight className="h-4 w-4" />
                        </motion.button>
                      )}

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setView('login')}
                        className="rounded-full border border-[#E5E7EB] bg-[#F7F8FC] px-5 py-3 text-sm font-bold text-[#111827] hover:bg-[#EDE9FE]"
                      >
                        Langsung Masuk
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.section>
            ) : (
              <motion.section
                key="login-view"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.32, ease: EASE_PREMIUM }}
                className="grid w-full items-stretch overflow-hidden rounded-[36px] border border-white/80 bg-white shadow-floating lg:grid-cols-12"
              >
                {/* Left Stitch Lavender Visual Summary */}
                <div className="stitch-hero-lavender hidden flex-col justify-between p-8 lg:col-span-5 lg:flex">
                  <div className="space-y-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-extrabold text-[#111827] shadow-soft">
                      <ShieldCheck className="h-4 w-4 text-[#15803D]" />
                      Portal Resmi Pembinaan PAUD
                    </span>
                    <h2 className="text-2xl font-extrabold leading-snug text-[#111827]">
                      Satu akun, akses halaman otomatis sesuai peran Anda.
                    </h2>
                    <p className="text-sm leading-relaxed text-[#374151]">
                      Masuk dengan email terdaftar untuk melanjutkan penilaian mutu, validasi
                      pengawas, atau pemantauan rencana 30 hari.
                    </p>
                  </div>

                  <div className="mt-6 overflow-hidden rounded-[24px] border-2 border-white/80 bg-white shadow-md">
                    <img
                      src="/login-hero.jpg"
                      alt="Ilustrasi suasana pembelajaran dan pendampingan mutu PAUD"
                      className="h-48 w-full object-cover"
                    />
                  </div>
                </div>

                {/* Right Login Form with Current Rules (Email + Passphrase, live-safe) */}
                <div className="flex flex-col justify-center p-6 sm:p-9 lg:col-span-7">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDE9FE] px-3 py-1 text-xs font-extrabold text-[#111827]">
                      {ACTIVE_CYCLE_LABEL}
                    </span>
                    <h1 className="mt-3 text-2xl font-extrabold text-[#111827]">
                      Masuk ke MUTU PAUD 360+
                    </h1>
                    <p className="mt-1 text-sm text-[#4B5563]">
                      Gunakan alamat email dan kata sandi akun Anda.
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
                          className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
                          aria-hidden="true"
                        />
                        <input
                          id="login-email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="nama@dispendik.surabaya.go.id"
                          className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] py-3 pl-11 pr-4 text-sm text-[#111827] outline-none transition focus:border-[#111827] focus:bg-white"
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
                          className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
                          aria-hidden="true"
                        />
                        <input
                          id="login-passphrase"
                          type="password"
                          autoComplete="current-password"
                          value={passphrase}
                          onChange={(e) => setPassphrase(e.target.value)}
                          placeholder="Masukkan kata sandi akun Anda"
                          className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] py-3 pl-11 pr-4 text-sm text-[#111827] outline-none transition focus:border-[#111827] focus:bg-white"
                        />
                      </div>
                    </div>

                    {showDemoHelpers && (
                      <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-4">
                        <p className="text-xs font-extrabold text-[#4B5563]">
                          Pilih Peran Pratinjau (Lingkungan Uji Lokal)
                        </p>
                        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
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
                                className={`flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-left text-xs font-bold transition ${
                                  active
                                    ? 'border-[#111827] bg-[#111827] text-white shadow-soft'
                                    : 'border-[#E5E7EB] bg-white text-[#374151] hover:bg-[#EDE9FE]'
                                }`}
                              >
                                <UserCheck className="h-4 w-4 shrink-0" />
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
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-[#111827] px-6 py-3.5 text-sm font-extrabold text-white shadow-soft transition hover:bg-[#1F2937] disabled:opacity-60"
                    >
                      <LogIn className="h-4 w-4" aria-hidden="true" />
                      <span>{loading ? 'Memeriksa Akun...' : 'Masuk Sekarang'}</span>
                    </motion.button>
                  </form>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </main>

        {/* Subtle Footer */}
        <footer className="text-center text-xs text-[#6B7280]">
          MUTU PAUD 360+ • Sistem Pendukung Keputusan Pembinaan PAUD
        </footer>
      </div>
    </div>
  );
};
