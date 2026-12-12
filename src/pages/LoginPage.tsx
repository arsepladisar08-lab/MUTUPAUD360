import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Download,
  Lock,
  Star,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import {
  EASE_PREMIUM,
  SPRING_SNAPPY,
  StickerBadge,
  StitchHeroIllustration,
} from '../components/MotionPrimitives';
import { ROLE_METADATA } from '../data/srsMasterData';
import { usePwaInstall } from '../hooks/usePwaInstall';
import type { RoleCode } from '../types/mutu';

interface LoginPageProps {
  onLogin: (payload: { username: string; passphrase: string; role: RoleCode }) => Promise<void>;
}

const ROLES: RoleCode[] = [
  'PENGAWAS',
  'KEPALA_TK',
  'KOORDINATOR',
  'ADMIN_DISPENDIK',
  'PIMPINAN',
];

const ONBOARDING_SLIDES = [
  {
    prefix: 'Selamat Datang di MUTU PAUD',
    highlight: '360+',
    highlightBg: 'bg-[#FDE68A]',
    desc: 'Diagnosis mutu satuan TK menyeluruh berbasis 16 indikator QPI berbobot dan 8 layanan PAUD HI dalam satu tampilan yang jernih dan terukur.',
  },
  {
    prefix: 'Pantau 16 QPI & 8 Layanan',
    highlight: 'IKL',
    highlightBg: 'bg-[#BBF7D0]',
    desc: 'Hitung Indeks Kesenjangan Mutu (IKM) serta ketersediaan layanan esensial PAUD HI secara agregat tanpa menyimpan data pribadi anak.',
  },
  {
    prefix: 'Aksi 30 Hari Lebih',
    highlight: 'Terarah',
    highlightBg: 'bg-[#F3BCEB]',
    desc: 'Ubah hasil validasi Pengawas menjadi Resep Mutu prioritas P0–P4 lengkap dengan verifikasi independen V0–V5 dan Paspor Mutu.',
  },
];

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RoleCode>('PENGAWAS');
  const [username, setUsername] = useState('demo_pengawas');
  const [passphrase, setPassphrase] = useState('mutu360-demo');
  const [loading, setLoading] = useState(false);
  const { canInstall, promptInstall } = usePwaInstall();

  const currentSlide = ONBOARDING_SLIDES[slideIdx];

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
    <div className="flex min-h-screen flex-col justify-between bg-[#F7F8FC] text-[#111827]">
      {/* Exact Stitch Frosted Pastel Top Navbar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/70 bg-[#EDE9FE]/70 px-4 py-3.5 backdrop-blur-md sm:px-8">
        <BrandLogo />
        <div className="flex items-center gap-2.5">
          {canInstall && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => void promptInstall()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#BBF7D0] px-4 py-2 text-xs font-extrabold text-[#111827] shadow-soft"
            >
              <Download className="h-3.5 w-3.5" />
              Pasang Aplikasi
            </motion.button>
          )}
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setLoginModalOpen(true)}
            className="rounded-full bg-white px-5 py-2 text-xs font-extrabold text-[#111827] shadow-soft transition-colors hover:bg-[#111827] hover:text-white"
          >
            Masuk Akun
          </motion.button>
        </div>
      </header>

      {/* Main Centered Split Showcase — 1:1 with m01_selamat_datang_pastel_desktop */}
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: EASE_PREMIUM }}
          className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-[32px] border border-[#E5E7EB] bg-white shadow-soft lg:grid-cols-12"
        >
          {/* Left Pastel Lavender Hero Zone */}
          <section className="stitch-hero-lavender relative flex min-h-[480px] flex-col justify-between overflow-hidden p-7 sm:p-9 lg:col-span-6">
            <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-white/25" />
            <div className="pointer-events-none absolute -left-12 bottom-8 h-48 w-48 rounded-full border-2 border-dashed border-[#111827]/10" />

            {/* Top Carousel Dots + Lewati Pill */}
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Slide pengenalan">
                {ONBOARDING_SLIDES.map((s, idx) => (
                  <button
                    key={s.prefix}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      slideIdx === idx
                        ? 'w-7 bg-[#111827]'
                        : 'w-2 bg-[#111827]/25 hover:bg-[#111827]/45'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setLoginModalOpen(true)}
                className="rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#111827] shadow-soft transition-colors hover:bg-[#F7F8FC]"
              >
                Lewati
              </button>
            </div>

            {/* Tilted White-Bordered Hero Photo Card + 3 Floating Sticker Badges */}
            <div className="relative z-10 mx-auto my-8 flex h-[310px] w-[290px] items-center justify-center">
              <StitchHeroIllustration />

              <div className="animate-float-slow absolute -right-4 -top-2">
                <StickerBadge bgClass="bg-white" rotateClass="rotate-2">
                  <Award className="h-3.5 w-3.5 text-[#111827]" />
                  <span className="tabular-nums">16 QPI + 8 IKL</span>
                </StickerBadge>
              </div>

              <div className="animate-float-delayed absolute -left-5 bottom-5">
                <StickerBadge bgClass="bg-[#FDE68A]" rotateClass="-rotate-3">
                  <Star className="h-3.5 w-3.5 fill-[#111827] text-[#111827]" />
                  <span className="tabular-nums">IKM 67,50</span>
                </StickerBadge>
              </div>

              <div className="animate-float-slow absolute -bottom-2 -right-3">
                <StickerBadge bgClass="bg-[#BBF7D0]" rotateClass="rotate-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" />
                  <span>V4 Terverifikasi</span>
                </StickerBadge>
              </div>
            </div>

            <div className="relative z-10 text-center">
              <p className="text-[11px] font-bold tracking-wide text-[#111827]/70">
                Sistem Diagnosis, Prioritas Bina &amp; Paspor Mutu Satuan TK
              </p>
            </div>
          </section>

          {/* Right Editorial Copy & Split-Pill CTA matching Stitch M01 */}
          <section className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-6">
            <div>
              <span className="inline-flex items-center rounded-full bg-[#EDE9FE] px-3.5 py-1 text-[11px] font-extrabold text-[#111827]">
                Siklus Pembinaan Q4 2026
              </span>

              <AnimatePresence mode="wait">
                <motion.div
                  key={slideIdx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.24, ease: EASE_PREMIUM }}
                  className="mt-6"
                >
                  <h1 className="text-3xl font-extrabold leading-[1.18] tracking-tight text-[#111827] sm:text-[34px]">
                    {currentSlide.prefix}{' '}
                    <span
                      className={`inline-block rounded-2xl px-3 py-0.5 ${currentSlide.highlightBg}`}
                    >
                      {currentSlide.highlight}
                    </span>
                  </h1>
                  <p className="mt-4 text-sm leading-relaxed text-[#6B7280]">
                    {currentSlide.desc}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Exact 3 Mini Pastel Highlight Pills */}
              <div className="mt-7 flex flex-wrap gap-2.5">
                <span className="rounded-full bg-[#EDE9FE] px-3.5 py-2 text-xs font-extrabold text-[#111827]">
                  16 Indikator QPI
                </span>
                <span className="rounded-full bg-[#DCFCE7] px-3.5 py-2 text-xs font-extrabold text-[#15803D]">
                  8 Layanan IKL
                </span>
                <span className="rounded-full bg-[#FEF3C7] px-3.5 py-2 text-xs font-extrabold text-[#111827]">
                  30 Hari Aksi
                </span>
              </div>
            </div>

            {/* Bottom Action Row: Circular Prev + Obsidian Split-Pill CTA */}
            <div className="mt-10 flex items-center gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                onClick={() =>
                  setSlideIdx((prev) => (prev - 1 + ONBOARDING_SLIDES.length) % ONBOARDING_SLIDES.length)
                }
                aria-label="Slide sebelumnya"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F7F8FC] text-[#111827] transition-colors hover:bg-[#EDE9FE]"
              >
                <ArrowLeft className="h-5 w-5" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                transition={SPRING_SNAPPY}
                onClick={() => {
                  if (slideIdx < ONBOARDING_SLIDES.length - 1) {
                    setSlideIdx((prev) => prev + 1);
                  } else {
                    setLoginModalOpen(true);
                  }
                }}
                className="group flex flex-1 items-center justify-between rounded-full bg-[#111827] py-2 pl-6 pr-2 text-sm font-extrabold text-white shadow-soft transition-colors hover:bg-[#1F2937]"
              >
                <span>
                  {slideIdx < ONBOARDING_SLIDES.length - 1 ? 'Lanjutkan' : 'Mulai Sekarang'}
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D8D0FF] text-[#111827] transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </motion.button>
            </div>
          </section>
        </motion.div>
      </main>

      {/* Clean Public-Ready Login Modal */}
      <AnimatePresence>
        {loginModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLoginModalOpen(false)}
              className="fixed inset-0 bg-[#111827]/45 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.24, ease: EASE_PREMIUM }}
              className="relative z-10 w-full max-w-lg rounded-[28px] border border-[#E5E7EB] bg-white p-6 shadow-floating sm:p-7"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#111827]">
                    <Lock className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="text-lg font-extrabold text-[#111827]">Masuk ke MUTU PAUD 360+</h2>
                    <p className="text-xs text-[#6B7280]">
                      Pilih peran akses Anda untuk masuk ke ruang kerja pembinaan.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setLoginModalOpen(false)}
                  aria-label="Tutup dialog masuk"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7F8FC] text-[#111827] hover:bg-[#EDE9FE]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <p className="mb-2 text-xs font-bold text-[#374151]">Peran Pengguna</p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {ROLES.map((role) => {
                      const meta = ROLE_METADATA[role];
                      const active = selectedRole === role;
                      return (
                        <motion.button
                          key={role}
                          type="button"
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.97 }}
                          transition={SPRING_SNAPPY}
                          onClick={() => handleRoleSelect(role)}
                          className={`rounded-2xl border p-3 text-left transition-colors ${
                            active
                              ? 'border-[#111827] bg-[#111827] text-white shadow-soft'
                              : 'border-[#E5E7EB] bg-[#F7F8FC] text-[#111827] hover:bg-[#EDE9FE]/60'
                          }`}
                        >
                          <p className="text-xs font-extrabold">{meta.label}</p>
                          <p
                            className={`mt-0.5 truncate text-[11px] ${
                              active ? 'text-[#D8D0FF]' : 'text-[#6B7280]'
                            }`}
                          >
                            {meta.demoName}
                          </p>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="login-user" className="block text-xs font-bold text-[#374151]">
                      Nama Pengguna
                    </label>
                    <input
                      id="login-user"
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2.5 text-sm font-medium text-[#111827] transition-all focus:border-[#111827] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="login-pass" className="block text-xs font-bold text-[#374151]">
                      Kata Sandi
                    </label>
                    <input
                      id="login-pass"
                      type="password"
                      required
                      value={passphrase}
                      onChange={(e) => setPassphrase(e.target.value)}
                      className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2.5 text-sm font-medium text-[#111827] transition-all focus:border-[#111827] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  transition={SPRING_SNAPPY}
                  disabled={loading}
                  className="group flex w-full items-center justify-between rounded-full bg-[#111827] py-2 pl-6 pr-2 text-sm font-extrabold text-white shadow-soft transition-colors hover:bg-[#1F2937] disabled:opacity-50"
                >
                  <span>
                    {loading
                      ? 'Memproses Sesi...'
                      : `Masuk sebagai ${ROLE_METADATA[selectedRole].label}`}
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D8D0FF] text-[#111827] transition-transform duration-300 group-hover:translate-x-0.5">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </motion.button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
