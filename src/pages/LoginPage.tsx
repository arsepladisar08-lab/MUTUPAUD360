import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Download,
  Lock,
  LogIn,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { EASE_PREMIUM, SPRING_SNAPPY } from '../components/MotionPrimitives';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { IS_DEMO_MODE, IS_LIVE_BACKEND } from '../lib/gasClient';
import { ACTIVE_CYCLE_LABEL, ROLE_LABELS } from '../lib/plainLanguage';
import type { RoleCode } from '../types/mutu';

export interface RegisterPayload {
  role: Exclude<RoleCode, 'ADMIN_DISPENDIK'>;
  full_name: string;
  email: string;
  passphrase: string;
  jenjang?: 'PAUD' | 'KB' | 'TK';
  npsn?: string;
  school_name?: string;
  district_name?: string;
  kelurahan?: string;
  nip?: string;
  jabatan?: string;
  whatsapp?: string;
}

interface LoginPageProps {
  onLogin: (payload: { email: string; passphrase: string; role?: RoleCode }) => Promise<void>;
  onRegister: (payload: RegisterPayload) => Promise<boolean>;
}

const ONBOARDING_SLIDES = [
  {
    badge: 'Langkah 1 • Penilaian Menyeluruh',
    titlePrefix: 'Pantau mutu',
    titleHighlight: 'Satuan Pendidikan',
    titleSuffix: 'berbasis bukti nyata',
    description:
      'Catat kondisi mutu pembelajaran serta kelengkapan layanan kesehatan, gizi, dan pengasuhan untuk jenjang PAUD, KB, maupun TK dalam satu tempat.',
    highlightBg: 'bg-[#FDE68A]',
    stickerTop: 'Semua Jenjang: PAUD • KB • TK',
    stickerBottom: 'Bahasa Sederhana & Jelas',
  },
  {
    badge: 'Langkah 2 • Pembinaan Tepat Sasaran',
    titlePrefix: 'Tentukan',
    titleHighlight: 'urutan pembinaan',
    titleSuffix: 'secara adil',
    description:
      'Susun urutan satuan pendidikan dari yang paling membutuhkan pendampingan beserta batas waktu pembinaan dan rencana perbaikan 30 hari.',
    highlightBg: 'bg-[#F3BCEB]',
    stickerTop: 'Antrean Pembinaan Tertib',
    stickerBottom: 'Rencana Perbaikan 30 Hari',
  },
  {
    badge: 'Langkah 3 • Hasil Terukur',
    titlePrefix: 'Pastikan',
    titleHighlight: 'perbaikan nyata',
    titleSuffix: 'di setiap lembaga',
    description:
      'Unggah bukti perbaikan tanpa data pribadi anak, periksa hasilnya bersama pengawas, dan cetak Rapor Mutu resmi siap pakai.',
    highlightBg: 'bg-[#BBF7D0]',
    stickerTop: ACTIVE_CYCLE_LABEL,
    stickerBottom: 'Rapor Mutu Formal PDF',
  },
] as const;

const DEMO_EMAIL_BY_ROLE: Record<RoleCode, string> = {
  PENGAWAS: 'pengawas@dispendik.surabaya.go.id',
  KEPALA_TK: 'kepala.paud@harapanbunda.sch.id',
  KOORDINATOR: 'koordinator@dispendik.surabaya.go.id',
  ADMIN_DISPENDIK: 'admin@dispendik.surabaya.go.id',
  PIMPINAN: 'pimpinan@dispendik.surabaya.go.id',
};

const ALL_ROLES: RoleCode[] = [
  'KEPALA_TK',
  'PENGAWAS',
  'KOORDINATOR',
  'ADMIN_DISPENDIK',
  'PIMPINAN',
];

const REGISTER_ROLES: Exclude<RoleCode, 'ADMIN_DISPENDIK'>[] = [
  'KEPALA_TK',
  'PENGAWAS',
  'KOORDINATOR',
  'PIMPINAN',
];

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onRegister }) => {
  const showDemoHelpers = IS_DEMO_MODE && !IS_LIVE_BACKEND;
  const { canInstall, promptInstall } = usePwaInstall();

  const [view, setView] = useState<'onboarding' | 'login' | 'register'>('onboarding');
  const [slideIndex, setSlideIndex] = useState(0);

  // Login state
  const [selectedRole, setSelectedRole] = useState<RoleCode>('PENGAWAS');
  const [email, setEmail] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Register state
  const [regRole, setRegRole] = useState<Exclude<RoleCode, 'ADMIN_DISPENDIK'>>('KEPALA_TK');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassphrase, setRegPassphrase] = useState('');
  const [regJenjang, setRegJenjang] = useState<'PAUD' | 'KB' | 'TK'>('TK');
  const [regNpsn, setRegNpsn] = useState('');
  const [regSchoolName, setRegSchoolName] = useState('');
  const [regDistrict, setRegDistrict] = useState('');
  const [regKelurahan, setRegKelurahan] = useState('');
  const [regNip, setRegNip] = useState('');
  const [regJabatan, setRegJabatan] = useState('');
  const [regWhatsapp, setRegWhatsapp] = useState('');
  const [regSuccess, setRegSuccess] = useState(false);

  const slide = ONBOARDING_SLIDES[slideIndex];

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);
    const trimmedEmail = email.trim();

    if (IS_LIVE_BACKEND) {
      if (!trimmedEmail || !trimmedEmail.includes('@')) {
        setErrorText('Masukkan alamat email yang terdaftar.');
        return;
      }
      if (passphrase.length < 12) {
        setErrorText('Kata sandi minimal terdiri atas 12 karakter.');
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

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);

    if (!regName.trim() || !regEmail.trim().includes('@')) {
      setErrorText('Nama lengkap dan alamat email yang benar wajib diisi.');
      return;
    }
    if (regPassphrase.length < 12) {
      setErrorText('Kata sandi minimal terdiri atas 12 karakter.');
      return;
    }
    if (regRole === 'KEPALA_TK' && (!/^\d{8}$/.test(regNpsn.trim()) || !regSchoolName.trim())) {
      setErrorText('Untuk Kepala Satuan / Sekolah, NPSN (8 angka) dan nama satuan pendidikan wajib diisi.');
      return;
    }
    if (regRole !== 'KEPALA_TK' && !/^\d{8,18}$/.test(regNip.trim())) {
      setErrorText('Nomor Induk Pegawai (NIP) wajib diisi dengan angka yang benar.');
      return;
    }

    setLoading(true);
    try {
      const ok = await onRegister({
        role: regRole,
        full_name: regName.trim(),
        email: regEmail.trim().toLowerCase(),
        passphrase: regPassphrase,
        jenjang: regRole === 'KEPALA_TK' ? regJenjang : undefined,
        npsn: regRole === 'KEPALA_TK' ? regNpsn.trim() : undefined,
        school_name: regRole === 'KEPALA_TK' ? regSchoolName.trim() : undefined,
        district_name: regDistrict.trim() || undefined,
        kelurahan: regRole === 'KEPALA_TK' ? regKelurahan.trim() || undefined : undefined,
        nip: regRole !== 'KEPALA_TK' ? regNip.trim() : undefined,
        jabatan: regRole === 'PIMPINAN' ? regJabatan.trim() || undefined : undefined,
        whatsapp: regWhatsapp.trim() || undefined,
      });
      if (ok) {
        setRegSuccess(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] px-4 py-5 sm:px-6 sm:py-8">
      <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-5xl flex-col justify-between">
        {/* Top Stitch Header */}
        <header className="flex flex-wrap items-center justify-between gap-3">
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
              <>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setErrorText(null);
                    setRegSuccess(false);
                    setView('register');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-bold text-[#111827] shadow-soft hover:bg-[#EDE9FE]"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Daftar</span>
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setErrorText(null);
                    setView('login');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-4 py-2 text-sm font-bold text-white shadow-soft hover:bg-[#1F2937]"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Masuk Akun</span>
                </motion.button>
              </>
            ) : (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  setErrorText(null);
                  setView('onboarding');
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-bold text-[#111827] shadow-soft hover:bg-[#EDE9FE]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Lihat Pengantar</span>
              </motion.button>
            )}
          </div>
        </header>

        {/* Main Content Switcher */}
        <main className="my-6 flex flex-1 items-center justify-center">
          <AnimatePresence mode="wait">
            {view === 'onboarding' && (
              <motion.section
                key="onboarding-view"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.32, ease: EASE_PREMIUM }}
                className="relative w-full overflow-hidden rounded-[32px] border border-[#DCE8F8] bg-[#F8FBFF] shadow-floating"
              >
                {/* Gambar menyatu langsung di dalam Bento Banner */}
                <img
                  src="/hero-vision-muslim.jpg"
                  alt="Pendampingan mutu pendidikan yang ramah, bermutu, dan berakhlak"
                  className="h-52 w-full object-cover object-right sm:h-64 lg:absolute lg:inset-0 lg:h-full lg:w-full"
                />
                <div className="pointer-events-none hidden lg:absolute lg:inset-0 lg:block lg:bg-gradient-to-r lg:from-[#F8FBFF] lg:via-[#F4F9FF]/95 lg:via-[46%] lg:to-transparent" />

                <div className="relative z-10 grid items-center gap-6 p-6 sm:p-10 lg:grid-cols-12">
                  <div className="space-y-5 lg:col-span-8">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={slideIndex}
                        initial={{ opacity: 0, x: 14 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -14 }}
                        transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                        className="space-y-4"
                      >
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-extrabold text-[#111827] shadow-soft">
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

                        <p className="max-w-2xl text-sm leading-relaxed text-[#1F2937] sm:text-base">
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
                            aria-label={`Halaman pengantar ${idx + 1}`}
                            className={`h-2.5 rounded-full transition-all ${
                              idx === slideIndex
                                ? 'w-9 bg-[#111827]'
                                : 'w-2.5 bg-white/80 hover:bg-white'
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
                            <span>Masuk Akun Sekarang</span>
                            <ArrowRight className="h-4 w-4" />
                          </motion.button>
                        )}

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => setView('login')}
                          className="rounded-full bg-white/95 px-5 py-3 text-sm font-bold text-[#111827] shadow-soft hover:bg-white"
                        >
                          Langsung Masuk
                        </motion.button>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => {
                            setRegSuccess(false);
                            setView('register');
                          }}
                          className="rounded-full border border-[#111827]/20 bg-white/75 px-5 py-3 text-sm font-bold text-[#111827] hover:bg-white"
                        >
                          Daftar Akun Baru
                        </motion.button>
                      </div>
                    </div>
                  </div>

                  {/* Floating Stitch Stickers inside the Bento Banner */}
                  <div className="hidden flex-col items-end justify-center gap-4 lg:col-span-4 lg:flex">
                    <motion.div
                      key={`top-${slideIndex}`}
                      initial={{ opacity: 0, y: -8, rotate: -3 }}
                      animate={{ opacity: 1, y: 0, rotate: -2 }}
                      transition={SPRING_SNAPPY}
                      className="stitch-sticker rounded-full bg-[#FDE68A] px-4 py-2 text-xs font-extrabold text-[#111827]"
                    >
                      {slide.stickerTop}
                    </motion.div>
                    <motion.div
                      key={`bot-${slideIndex}`}
                      initial={{ opacity: 0, y: 8, rotate: 3 }}
                      animate={{ opacity: 1, y: 0, rotate: 2 }}
                      transition={SPRING_SNAPPY}
                      className="stitch-sticker rounded-full bg-[#BBF7D0] px-4 py-2 text-xs font-extrabold text-[#111827]"
                    >
                      {slide.stickerBottom}
                    </motion.div>
                  </div>
                </div>
              </motion.section>
            )}

            {view === 'login' && (
              <motion.section
                key="login-view"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.32, ease: EASE_PREMIUM }}
                className="grid w-full items-stretch overflow-hidden rounded-[36px] border border-white/80 bg-white shadow-floating lg:grid-cols-12"
              >
                {/* Left Bento Banner with integrated background image */}
                <div className="relative hidden flex-col justify-between overflow-hidden p-8 lg:col-span-5 lg:flex">
                  <img
                    src="/hero-vision-muslim.jpg"
                    alt="Pendampingan mutu pendidikan yang ramah, bermutu, dan berakhlak"
                    className="absolute inset-0 h-full w-full object-cover object-right"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-[#F8FBFF]/88 via-[#E0EEFF]/45 to-[#0F2544]/82" />

                  <div className="relative z-10 space-y-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-extrabold text-[#111827] shadow-soft">
                      <ShieldCheck className="h-4 w-4 text-[#15803D]" />
                      Portal Resmi Pembinaan PAUD
                    </span>
                    <h2 className="text-2xl font-extrabold leading-snug text-[#111827]">
                      Satu akun untuk jenjang PAUD, KB, dan TK.
                    </h2>
                    <p className="text-sm leading-relaxed text-[#1F2937]">
                      Tampilan beranda dan menu otomatis menyesuaikan peran akun Anda agar pekerjaan
                      lebih fokus dan tertib.
                    </p>
                  </div>

                  <div className="relative z-10 rounded-2xl bg-white/92 p-4 text-xs font-semibold text-[#111827] shadow-soft backdrop-blur-sm">
                    Belum memiliki akun?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setErrorText(null);
                        setRegSuccess(false);
                        setView('register');
                      }}
                      className="font-extrabold text-[#6D28D9] underline"
                    >
                      Ajukan pendaftaran akun baru di sini.
                    </button>
                  </div>
                </div>

                {/* Right Login Form */}
                <div className="flex flex-col justify-center p-6 sm:p-9 lg:col-span-7">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDE9FE] px-3 py-1 text-xs font-extrabold text-[#111827]">
                      {ACTIVE_CYCLE_LABEL}
                    </span>
                    <h1 className="mt-3 text-2xl font-extrabold text-[#111827]">
                      Masuk ke MUTU PAUD 360+
                    </h1>
                    <p className="mt-1 text-sm text-[#4B5563]">
                      Masukkan alamat email dan kata sandi akun Anda.
                    </p>
                  </div>

                  <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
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
                          placeholder="nama@instansi.go.id"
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
                          {ALL_ROLES.map((role) => {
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
                                <span className="truncate">{ROLE_LABELS[role]}</span>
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

                    <p className="text-center text-sm text-[#4B5563]">
                      Belum punya akun?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setErrorText(null);
                          setRegSuccess(false);
                          setView('register');
                        }}
                        className="font-extrabold text-[#111827] underline hover:text-[#6D28D9]"
                      >
                        Daftar Akun Baru
                      </button>
                    </p>
                  </form>
                </div>
              </motion.section>
            )}

            {view === 'register' && (
              <motion.section
                key="register-view"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.32, ease: EASE_PREMIUM }}
                className="w-full overflow-hidden rounded-[36px] border border-white/80 bg-white p-6 shadow-floating sm:p-9"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E7EB] pb-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-extrabold text-[#14532D]">
                      <UserPlus className="h-3.5 w-3.5" />
                      Pendaftaran Akun Baru
                    </span>
                    <h1 className="mt-2 text-2xl font-extrabold text-[#111827]">
                      Ajukan Pendaftaran Sesuai Peran Anda
                    </h1>
                    <p className="mt-1 text-sm text-[#4B5563]">
                      Isian formulir otomatis menyesuaikan peran. Akun baru akan aktif setelah
                      disetujui Admin Dinas Pendidikan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorText(null);
                      setView('login');
                    }}
                    className="rounded-full border border-[#E5E7EB] bg-[#F7F8FC] px-4 py-2 text-sm font-bold text-[#111827] hover:bg-[#EDE9FE]"
                  >
                    Sudah Punya Akun? Masuk
                  </button>
                </div>

                {regSuccess ? (
                  <div className="mt-6 rounded-3xl border border-[#86EFAC] bg-[#DCFCE7]/70 p-6 text-center">
                    <CheckCircle2 className="mx-auto h-10 w-10 text-[#15803D]" />
                    <h2 className="mt-3 text-lg font-extrabold text-[#14532D]">
                      Pendaftaran Berhasil Dikirim
                    </h2>
                    <p className="mx-auto mt-1 max-w-lg text-sm text-[#14532D]">
                      Permohonan akun <strong>{ROLE_LABELS[regRole]}</strong> atas nama{' '}
                      <strong>{regName}</strong> sedang menunggu persetujuan Admin Dinas Pendidikan.
                      Anda dapat masuk setelah akun diaktifkan.
                    </p>
                    <button
                      type="button"
                      onClick={() => setView('login')}
                      className="mt-5 rounded-full bg-[#111827] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#1F2937]"
                    >
                      Kembali ke Halaman Masuk
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-5">
                    {/* Role Picker for Registration */}
                    <div>
                      <p className="mb-2 text-sm font-extrabold text-[#111827]">
                        1. Pilih Peran yang Ingin Didaftarkan
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                        {REGISTER_ROLES.map((role) => {
                          const active = regRole === role;
                          return (
                            <button
                              key={role}
                              type="button"
                              onClick={() => setRegRole(role)}
                              className={`rounded-2xl border p-3.5 text-left text-sm font-bold transition ${
                                active
                                  ? 'border-[#111827] bg-[#111827] text-white shadow-soft'
                                  : 'border-[#E5E7EB] bg-[#F7F8FC] text-[#111827] hover:bg-[#EDE9FE]'
                              }`}
                            >
                              {ROLE_LABELS[role]}
                            </button>
                          );
                        })}
                      </div>
                      <p className="mt-1.5 text-xs text-[#6B7280]">
                        Catatan: Akun Admin Dinas Pendidikan dibuat langsung oleh pengelola dinas.
                      </p>
                    </div>

                    {/* Common Identity Fields */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-sm font-bold text-[#374151]">
                          Nama Lengkap (beserta gelar bila ada)
                        </label>
                        <input
                          type="text"
                          required
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          placeholder="Contoh: Siti Aminah, S.Pd."
                          className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-4 py-2.5 text-sm text-[#111827]"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-bold text-[#374151]">
                          Alamat Email Aktif
                        </label>
                        <input
                          type="email"
                          required
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="nama@instansi.go.id"
                          className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-4 py-2.5 text-sm text-[#111827]"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-bold text-[#374151]">
                          Kata Sandi Baru (minimal 12 karakter)
                        </label>
                        <input
                          type="password"
                          required
                          minLength={12}
                          value={regPassphrase}
                          onChange={(e) => setRegPassphrase(e.target.value)}
                          placeholder="Buat kata sandi yang kuat"
                          className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-4 py-2.5 text-sm text-[#111827]"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-bold text-[#374151]">
                          Nomor WhatsApp Aktif
                        </label>
                        <div className="relative">
                          <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                          <input
                            type="tel"
                            value={regWhatsapp}
                            onChange={(e) => setRegWhatsapp(e.target.value)}
                            placeholder="08xxxxxxxxxx"
                            className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] py-2.5 pl-10 pr-4 text-sm text-[#111827]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Role-Specific Fields */}
                    {regRole === 'KEPALA_TK' ? (
                      <div className="rounded-3xl border border-[#D8D0FF] bg-[#EDE9FE]/40 p-4 space-y-4">
                        <p className="flex items-center gap-2 text-sm font-extrabold text-[#111827]">
                          <Building2 className="h-4 w-4" />
                          Data Khusus Kepala Satuan / Sekolah
                        </p>
                        <div className="grid gap-4 sm:grid-cols-3">
                          <div>
                            <label className="mb-1 block text-sm font-bold text-[#374151]">
                              Jenjang Satuan
                            </label>
                            <select
                              value={regJenjang}
                              onChange={(e) => setRegJenjang(e.target.value as 'PAUD' | 'KB' | 'TK')}
                              className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm font-bold text-[#111827]"
                            >
                              <option value="PAUD">PAUD / SPS / TPA</option>
                              <option value="KB">Kelompok Bermain (KB)</option>
                              <option value="TK">Taman Kanak-Kanak (TK)</option>
                            </select>
                          </div>
                          <div>
                            <label className="mb-1 block text-sm font-bold text-[#374151]">
                              NPSN (8 angka)
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={8}
                              required
                              value={regNpsn}
                              onChange={(e) => setRegNpsn(e.target.value.replace(/\D/g, ''))}
                              placeholder="205xxxxx"
                              className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 font-mono text-sm text-[#111827]"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-sm font-bold text-[#374151]">
                              Nama Satuan / Sekolah
                            </label>
                            <input
                              type="text"
                              required
                              value={regSchoolName}
                              onChange={(e) => setRegSchoolName(e.target.value)}
                              placeholder="Contoh: KB / TK Harapan Bunda"
                              className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827]"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-sm font-bold text-[#374151]">
                              Kecamatan
                            </label>
                            <input
                              type="text"
                              value={regDistrict}
                              onChange={(e) => setRegDistrict(e.target.value)}
                              placeholder="Nama kecamatan"
                              className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827]"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="mb-1 block text-sm font-bold text-[#374151]">
                              Kelurahan / Desa
                            </label>
                            <input
                              type="text"
                              value={regKelurahan}
                              onChange={(e) => setRegKelurahan(e.target.value)}
                              placeholder="Nama kelurahan atau desa"
                              className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827]"
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-3xl border border-[#FDE68A] bg-[#FEF3C7]/45 p-4 space-y-4">
                        <p className="text-sm font-extrabold text-[#111827]">
                          Data Khusus {ROLE_LABELS[regRole]}
                        </p>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-sm font-bold text-[#374151]">
                              Nomor Induk Pegawai (NIP)
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={18}
                              required
                              value={regNip}
                              onChange={(e) => setRegNip(e.target.value.replace(/\D/g, ''))}
                              placeholder="Masukkan angka NIP"
                              className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 font-mono text-sm text-[#111827]"
                            />
                          </div>
                          {regRole === 'PIMPINAN' ? (
                            <div>
                              <label className="mb-1 block text-sm font-bold text-[#374151]">
                                Jabatan / Unit Kerja
                              </label>
                              <input
                                type="text"
                                value={regJabatan}
                                onChange={(e) => setRegJabatan(e.target.value)}
                                placeholder="Contoh: Kepala Bidang PAUD dan PNF"
                                className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827]"
                              />
                            </div>
                          ) : (
                            <div>
                              <label className="mb-1 block text-sm font-bold text-[#374151]">
                                Wilayah Kecamatan Binaan / Koordinasi
                              </label>
                              <input
                                type="text"
                                value={regDistrict}
                                onChange={(e) => setRegDistrict(e.target.value)}
                                placeholder="Contoh: Wonokromo, Rungkut"
                                className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827]"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {errorText && (
                      <div className="rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm font-semibold text-[#B91C1C]">
                        {errorText}
                      </div>
                    )}

                    <div className="flex flex-wrap justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setView('login')}
                        className="rounded-full border border-[#E5E7EB] bg-white px-5 py-2.5 text-sm font-bold text-[#374151]"
                      >
                        Batal
                      </button>
                      <motion.button
                        type="submit"
                        whileTap={{ scale: 0.97 }}
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-full bg-[#111827] px-6 py-2.5 text-sm font-extrabold text-white shadow-soft hover:bg-[#1F2937] disabled:opacity-60"
                      >
                        <UserPlus className="h-4 w-4" />
                        <span>{loading ? 'Mengirim Pendaftaran...' : 'Kirim Pendaftaran'}</span>
                      </motion.button>
                    </div>
                  </form>
                )}
              </motion.section>
            )}
          </AnimatePresence>
        </main>

        {/* Subtle Footer */}
        <footer className="text-center text-xs text-[#6B7280]">
          MUTU PAUD 360+ • Sistem Pendampingan Mutu Satuan Pendidikan
        </footer>
      </div>
    </div>
  );
};
