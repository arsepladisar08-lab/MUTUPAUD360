import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Lock,
  LogIn,
  Mail,
  Phone,
  Terminal,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { EASE_PREMIUM } from '../components/MotionPrimitives';
import { usePwaInstall } from '../hooks/usePwaInstall';
import {
  IS_DEMO_MODE,
  IS_LIVE_BACKEND,
  isLocalSimOverride,
  setLocalSimOverride,
} from '../lib/gasClient';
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
    badge: 'Penilaian Menyeluruh',
    titlePrefix: 'Pantau mutu',
    titleHighlight: 'Satuan Pendidikan',
    titleSuffix: 'berbasis bukti nyata',
    description:
      'Catat kondisi mutu pembelajaran serta kelengkapan layanan kesehatan, gizi, dan pengasuhan secara menyeluruh dalam satu tempat.',
    image: '/slide-1.jpg',
    imageAlt: 'Pendidik membimbing anak belajar dengan media edukatif di kelas yang terang',
  },
  {
    badge: 'Pembinaan Tepat Sasaran',
    titlePrefix: 'Tentukan',
    titleHighlight: 'urutan pembinaan',
    titleSuffix: 'secara adil',
    description:
      'Susun prioritas pendampingan pengawas bersama kepala satuan beserta batas waktu pembinaan dan rencana perbaikan 30 hari.',
    image: '/slide-2.jpg',
    imageAlt: 'Pengawas dan kepala satuan berdiskusi meninjau laporan mutu pendidikan',
  },
  {
    badge: 'Hasil Terukur',
    titlePrefix: 'Pastikan',
    titleHighlight: 'perbaikan nyata',
    titleSuffix: 'di setiap lembaga',
    description:
      'Unggah bukti perbaikan secara aman tanpa data pribadi anak, periksa hasilnya bersama pengawas, dan cetak Rapor Mutu resmi.',
    image: '/slide-3.jpg',
    imageAlt: 'Suasana belajar aktif bersama pendidik dan anak-anak di ruang kelas yang rapi',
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
  const { canInstall, promptInstall } = usePwaInstall();

  const [view, setView] = useState<'onboarding' | 'login' | 'register'>('onboarding');
  const [slideIndex, setSlideIndex] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);

  // Secret Local Test Shortcut (?uji=lokal, Alt+Shift+U, or 5x logo tap)
  const [secretLocalMode, setSecretLocalMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('uji') === 'lokal' || params.get('mode') === 'uji') {
      setLocalSimOverride(true);
      return true;
    }
    return isLocalSimOverride();
  });
  const [logoTapCount, setLogoTapCount] = useState(0);

  const showLocalTestPanel = secretLocalMode || (IS_DEMO_MODE && !IS_LIVE_BACKEND);

  // Login form state
  const [email, setEmail] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Registration form state
  const [regRole, setRegRole] = useState<Exclude<RoleCode, 'ADMIN_DISPENDIK'>>('KEPALA_TK');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regJenjang, setRegJenjang] = useState<'PAUD' | 'KB' | 'TK'>('TK');
  const [regNpsn, setRegNpsn] = useState('');
  const [regSchoolName, setRegSchoolName] = useState('');
  const [regDistrict, setRegDistrict] = useState('');
  const [regKelurahan, setRegKelurahan] = useState('');
  const [regNip, setRegNip] = useState('');
  const [regJabatan, setRegJabatan] = useState('');
  const [regWhatsapp, setRegWhatsapp] = useState('');
  const [regSuccess, setRegSuccess] = useState(false);

  // Auto-advance carousel on both Onboarding (right image) and Login Split (left image)
  useEffect(() => {
    if (carouselPaused || view === 'register') return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % ONBOARDING_SLIDES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [carouselPaused, view]);

  // Secret keyboard shortcut: Alt + Shift + U toggles local test panel & jumps to login
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && (e.key === 'u' || e.key === 'U')) {
        e.preventDefault();
        setSecretLocalMode((prev) => {
          const next = !prev;
          setLocalSimOverride(next);
          return next;
        });
        setView('login');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSecretLogoTap = () => {
    const next = logoTapCount + 1;
    if (next >= 5) {
      setLogoTapCount(0);
      setLocalSimOverride(true);
      setSecretLocalMode(true);
      setView('login');
    } else {
      setLogoTapCount(next);
    }
  };

  const handleCarouselDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.x < -45 || info.velocity.x < -300) {
      setSlideIndex((prev) => (prev + 1) % ONBOARDING_SLIDES.length);
    } else if (info.offset.x > 45 || info.velocity.x > 300) {
      setSlideIndex((prev) => (prev - 1 + ONBOARDING_SLIDES.length) % ONBOARDING_SLIDES.length);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);
    if (!email.trim()) {
      setErrorText('Masukkan alamat email terlebih dahulu.');
      return;
    }
    if (!showLocalTestPanel && passphrase.trim().length < 8) {
      setErrorText('Kata sandi minimal 8 karakter.');
      return;
    }
    setLoading(true);
    try {
      await onLogin({
        email: email.trim(),
        passphrase: passphrase.trim() || 'DemoLokal360!',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (role: RoleCode) => {
    setErrorText(null);
    setLocalSimOverride(true);
    setLoading(true);
    try {
      await onLogin({
        email: DEMO_EMAIL_BY_ROLE[role],
        passphrase: 'DemoPassphraseLogin123!',
        role,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);

    if (!regName.trim() || !regEmail.trim() || regPass.trim().length < 8) {
      setErrorText('Nama lengkap, email, dan kata sandi minimal 8 karakter wajib diisi.');
      return;
    }
    if (regRole === 'KEPALA_TK' && (!regNpsn.trim() || !regSchoolName.trim())) {
      setErrorText('Untuk Kepala Satuan / Sekolah, NPSN (8 angka) dan nama satuan pendidikan wajib diisi.');
      return;
    }
    if ((regRole === 'PENGAWAS' || regRole === 'KOORDINATOR') && !regDistrict.trim()) {
      setErrorText('Wilayah kecamatan binaan wajib diisi.');
      return;
    }
    if (regRole === 'PIMPINAN' && !regJabatan.trim()) {
      setErrorText('Nama jabatan pimpinan wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const ok = await onRegister({
        role: regRole,
        full_name: regName.trim(),
        email: regEmail.trim(),
        passphrase: regPass.trim(),
        jenjang: regRole === 'KEPALA_TK' ? regJenjang : undefined,
        npsn: regRole === 'KEPALA_TK' ? regNpsn.trim() : undefined,
        school_name: regRole === 'KEPALA_TK' ? regSchoolName.trim() : undefined,
        district_name: regDistrict.trim() || undefined,
        kelurahan: regKelurahan.trim() || undefined,
        nip: regNip.trim() || undefined,
        jabatan: regJabatan.trim() || undefined,
        whatsapp: regWhatsapp.trim() || undefined,
      });
      if (ok) {
        setRegSuccess(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const slide = ONBOARDING_SLIDES[slideIndex];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F7F9FC] via-[#EFF4FF] to-[#F4FBF7] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl flex-col justify-between">
        {/* Clean Minimal Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSecretLogoTap}
              title="MUTU PAUD 360+"
              className="text-left focus:outline-none"
            >
              <BrandLogo />
            </button>
            {secretLocalMode && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-bold text-[#92400E]">
                <Terminal className="h-3 w-3" />
                Mode Uji Lokal
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canInstall && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => void promptInstall()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#BBF7D0] px-4 py-2 text-xs font-extrabold text-[#111827] shadow-soft"
              >
                <Download className="h-3.5 w-3.5" />
                Pasang Aplikasi
              </motion.button>
            )}

            {view !== 'onboarding' && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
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
                onMouseEnter={() => setCarouselPaused(true)}
                onMouseLeave={() => setCarouselPaused(false)}
                className="grid w-full items-center gap-8 rounded-[32px] border border-[#DCE8F8] bg-white/90 p-6 shadow-[0_18px_46px_-16px_rgba(15,37,68,0.14)] backdrop-blur-sm sm:p-10 lg:grid-cols-12"
              >
                {/* Left Column: Narrative & Primary Actions */}
                <div className="space-y-5 lg:col-span-6">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={slideIndex}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -14 }}
                      transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                      className="space-y-3.5"
                    >
                      <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#1D6FE2]">
                        {slide.badge}
                      </p>

                      <h1 className="text-2xl font-extrabold leading-[1.16] tracking-tight text-[#0F2544] sm:text-4xl">
                        {slide.titlePrefix}{' '}
                        <span className="text-[#1D6FE2]">{slide.titleHighlight}</span>{' '}
                        {slide.titleSuffix}
                      </h1>

                      <p className="max-w-lg text-sm leading-relaxed text-[#334155] sm:text-base">
                        {slide.description}
                      </p>
                    </motion.div>
                  </AnimatePresence>

                  {/* Slide Dots + Actions */}
                  <div className="space-y-5 pt-1">
                    <div className="flex items-center gap-2">
                      {ONBOARDING_SLIDES.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSlideIndex(idx)}
                          aria-label={`Halaman pengantar ${idx + 1}`}
                          className={`h-2 rounded-full transition-all ${
                            idx === slideIndex
                              ? 'w-8 bg-[#1D6FE2]'
                              : 'w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setView('login')}
                        className="inline-flex items-center gap-2 rounded-full bg-[#FFD426] px-6 py-3 text-sm font-extrabold text-[#0F2544] shadow-[0_6px_18px_-4px_rgba(250,204,21,0.55)] transition-colors hover:bg-[#FACC15]"
                      >
                        <ArrowRight className="h-4 w-4" />
                        <span>Masuk Sekarang</span>
                      </motion.button>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                          setRegSuccess(false);
                          setView('register');
                        }}
                        className="rounded-full border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-bold text-[#0F2544] shadow-sm transition-colors hover:bg-[#F1F5F9]"
                      >
                        Daftar Akun Baru
                      </motion.button>
                    </div>
                  </div>
                </div>

                {/* Right Column: Interactive Auto-Sliding & Swipeable Image Carousel */}
                <div className="lg:col-span-6">
                  <div className="relative overflow-hidden rounded-[26px] border border-[#E2E8F0] bg-[#F8FAFC] shadow-[0_14px_34px_-12px_rgba(15,37,68,0.16)]">
                    <motion.div
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.22}
                      onDragStart={() => setCarouselPaused(true)}
                      onDragEnd={(e, info) => {
                        handleCarouselDragEnd(e, info);
                        setCarouselPaused(false);
                      }}
                      className="cursor-grab touch-pan-y select-none active:cursor-grabbing"
                    >
                      <AnimatePresence mode="wait">
                        <motion.img
                          key={slide.image}
                          src={slide.image}
                          alt={slide.imageAlt}
                          draggable={false}
                          initial={{ opacity: 0.25, x: 24 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0.25, x: -24 }}
                          transition={{ duration: 0.35, ease: EASE_PREMIUM }}
                          className="aspect-[4/3] w-full object-cover"
                        />
                      </AnimatePresence>
                    </motion.div>

                    {/* Subtle Prev/Next Controls on bottom-right */}
                    <div className="absolute bottom-3.5 right-3.5 flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Gambar sebelumnya"
                        onClick={() =>
                          setSlideIndex(
                            (prev) => (prev - 1 + ONBOARDING_SLIDES.length) % ONBOARDING_SLIDES.length
                          )
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#0F2544] shadow-sm backdrop-blur-sm transition hover:bg-white"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Gambar berikutnya"
                        onClick={() =>
                          setSlideIndex((prev) => (prev + 1) % ONBOARDING_SLIDES.length)
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#0F2544] shadow-sm backdrop-blur-sm transition hover:bg-white"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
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
                className="grid w-full items-stretch overflow-hidden rounded-[32px] border border-[#DCE8F8] bg-white shadow-floating lg:grid-cols-12"
              >
                {/* Left Split Carousel Panel — Auto-sliding clean photography without text overlays */}
                <div
                  className="relative hidden overflow-hidden bg-[#F1F5F9] lg:col-span-5 lg:block"
                  onMouseEnter={() => setCarouselPaused(true)}
                  onMouseLeave={() => setCarouselPaused(false)}
                >
                  <motion.div
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.2}
                    onDragEnd={handleCarouselDragEnd}
                    className="h-full w-full cursor-grab select-none active:cursor-grabbing"
                  >
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={slide.image}
                        src={slide.image}
                        alt={slide.imageAlt}
                        draggable={false}
                        initial={{ opacity: 0.3, scale: 1.03 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0.3 }}
                        transition={{ duration: 0.45, ease: EASE_PREMIUM }}
                        className="h-full w-full object-cover"
                      />
                    </AnimatePresence>
                  </motion.div>

                  {/* Subtle startup poster sheen + minimal dots only */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F2544]/25 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/85 px-3 py-1.5 backdrop-blur-sm">
                    {ONBOARDING_SLIDES.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSlideIndex(idx)}
                        aria-label={`Slide gambar ${idx + 1}`}
                        className={`h-2 rounded-full transition-all ${
                          idx === slideIndex ? 'w-6 bg-[#1D6FE2]' : 'w-2 bg-[#CBD5E1]'
                        }`}
                      />
                    ))}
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
                          placeholder="Minimal 8 karakter"
                          className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] py-3 pl-11 pr-4 text-sm text-[#111827] outline-none transition focus:border-[#111827] focus:bg-white"
                        />
                      </div>
                    </div>

                    {errorText && (
                      <p className="rounded-2xl bg-[#FEF2F2] px-4 py-2.5 text-sm font-semibold text-[#991B1B]">
                        {errorText}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <motion.button
                        type="submit"
                        disabled={loading}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#111827] px-6 py-3.5 text-sm font-extrabold text-white shadow-soft transition-colors hover:bg-[#1F2937] disabled:opacity-60"
                      >
                        <LogIn className="h-4 w-4" />
                        <span>{loading ? 'Memeriksa Akun...' : 'Masuk'}</span>
                      </motion.button>

                      <button
                        type="button"
                        onClick={() => {
                          setErrorText(null);
                          setRegSuccess(false);
                          setView('register');
                        }}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F7F8FC] px-5 py-3.5 text-sm font-bold text-[#111827] transition-colors hover:bg-[#EDE9FE]"
                      >
                        <UserPlus className="h-4 w-4" />
                        <span>Daftar Akun</span>
                      </button>
                    </div>
                  </form>

                  {/* Secret Local Test Mode (activated via ?uji=lokal, Alt+Shift+U, 5x logo tap, or VITE_DEMO_MODE without live backend) */}
                  {showLocalTestPanel && (
                    <div className="mt-6 border-t border-[#E5E7EB] pt-5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                          Pintasan Uji Lokal (Simulasi Peran)
                        </p>
                        {secretLocalMode && (
                          <button
                            type="button"
                            onClick={() => {
                              setLocalSimOverride(false);
                              setSecretLocalMode(false);
                            }}
                            className="text-[11px] font-bold text-[#6B7280] underline hover:text-[#111827]"
                          >
                            Tutup Mode Uji
                          </button>
                        )}
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {ALL_ROLES.map((r) => (
                          <button
                            key={r}
                            type="button"
                            disabled={loading}
                            onClick={() => void handleQuickDemo(r)}
                            className="rounded-full border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-1.5 text-xs font-bold text-[#111827] transition-colors hover:border-[#111827] hover:bg-[#EDE9FE]"
                          >
                            {ROLE_LABELS[r]}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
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
                className="w-full max-w-3xl rounded-[36px] border border-[#E5E7EB] bg-white p-6 shadow-floating sm:p-9"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E7EB] pb-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-extrabold text-[#15803D]">
                      Pendaftaran Akun Baru
                    </span>
                    <h1 className="mt-2 text-2xl font-extrabold text-[#111827]">
                      Daftar Sesuai Peran Anda
                    </h1>
                    <p className="mt-1 text-sm text-[#4B5563]">
                      Kolom isian menyesuaikan peran yang Anda pilih. Akun aktif setelah disetujui
                      Admin Dinas.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setErrorText(null);
                      setView('login');
                    }}
                    className="rounded-full bg-[#F7F8FC] px-4 py-2 text-xs font-bold text-[#111827] hover:bg-[#EDE9FE]"
                  >
                    Sudah Punya Akun? Masuk
                  </button>
                </div>

                {regSuccess ? (
                  <div className="mt-6 rounded-3xl border border-[#BBF7D0] bg-[#F0FDF4] p-6 text-center">
                    <CheckCircle2 className="mx-auto h-10 w-10 text-[#15803D]" />
                    <h2 className="mt-3 text-lg font-extrabold text-[#14532D]">
                      Permohonan Pendaftaran Terkirim
                    </h2>
                    <p className="mx-auto mt-1.5 max-w-md text-sm text-[#166534]">
                      Data Anda telah dicatat untuk peran{' '}
                      <strong>{ROLE_LABELS[regRole]}</strong>. Silakan tunggu persetujuan dari
                      Admin Dinas sebelum masuk.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setRegSuccess(false);
                        setView('login');
                      }}
                      className="mt-5 rounded-full bg-[#111827] px-6 py-2.5 text-sm font-bold text-white"
                    >
                      Kembali ke Halaman Masuk
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-5">
                    {/* Role Selection */}
                    <div>
                      <label className="mb-2 block text-sm font-bold text-[#111827]">
                        1. Pilih Peran Pendaftaran
                      </label>
                      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                        {REGISTER_ROLES.map((r) => {
                          const active = regRole === r;
                          return (
                            <button
                              key={r}
                              type="button"
                              onClick={() => {
                                setRegRole(r);
                                setErrorText(null);
                              }}
                              className={`rounded-2xl border p-3 text-left transition-all ${
                                active
                                  ? 'border-[#111827] bg-[#111827] text-white shadow-soft'
                                  : 'border-[#E5E7EB] bg-[#F7F8FC] text-[#111827] hover:bg-[#EDE9FE]/50'
                              }`}
                            >
                              <UserCheck className="h-4 w-4" />
                              <p className="mt-1.5 text-xs font-extrabold">{ROLE_LABELS[r]}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Basic Account Fields */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="reg-name"
                          className="mb-1.5 block text-sm font-bold text-[#374151]"
                        >
                          Nama Lengkap (beserta gelar bila ada)
                        </label>
                        <input
                          id="reg-name"
                          type="text"
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          placeholder="Contoh: Siti Aminah, S.Pd."
                          className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-4 py-2.5 text-sm text-[#111827]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="reg-email"
                          className="mb-1.5 block text-sm font-bold text-[#374151]"
                        >
                          Alamat Email Aktif
                        </label>
                        <input
                          id="reg-email"
                          type="email"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="nama@lembaga.sch.id"
                          className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-4 py-2.5 text-sm text-[#111827]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="reg-pass"
                          className="mb-1.5 block text-sm font-bold text-[#374151]"
                        >
                          Buat Kata Sandi (minimal 8 karakter)
                        </label>
                        <input
                          id="reg-pass"
                          type="password"
                          value={regPass}
                          onChange={(e) => setRegPass(e.target.value)}
                          placeholder="Minimal 8 karakter"
                          className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-4 py-2.5 text-sm text-[#111827]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="reg-wa"
                          className="mb-1.5 block text-sm font-bold text-[#374151]"
                        >
                          Nomor WhatsApp (opsional)
                        </label>
                        <div className="relative">
                          <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                          <input
                            id="reg-wa"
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
                    {regRole === 'KEPALA_TK' && (
                      <div className="rounded-3xl border border-[#D8D0FF] bg-[#F7F5FF] p-4 space-y-4">
                        <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#4C1D95]">
                          <Building2 className="h-4 w-4" />
                          Data Khusus Kepala Satuan / Sekolah
                        </p>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="reg-jenjang"
                              className="mb-1.5 block text-xs font-bold text-[#374151]"
                            >
                              Jenjang Satuan Pendidikan
                            </label>
                            <select
                              id="reg-jenjang"
                              value={regJenjang}
                              onChange={(e) =>
                                setRegJenjang(e.target.value as 'PAUD' | 'KB' | 'TK')
                              }
                              className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm font-semibold text-[#111827]"
                            >
                              <option value="PAUD">PAUD Terpadu / SPS / TPA</option>
                              <option value="KB">Kelompok Bermain (KB)</option>
                              <option value="TK">Taman Kanak-Kanak (TK)</option>
                            </select>
                          </div>

                          <div>
                            <label
                              htmlFor="reg-npsn"
                              className="mb-1.5 block text-xs font-bold text-[#374151]"
                            >
                              NPSN (8 angka)
                            </label>
                            <input
                              id="reg-npsn"
                              type="text"
                              maxLength={8}
                              value={regNpsn}
                              onChange={(e) => setRegNpsn(e.target.value.replace(/\D/g, ''))}
                              placeholder="Contoh: 20560001"
                              className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm text-[#111827]"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="reg-school"
                              className="mb-1.5 block text-xs font-bold text-[#374151]"
                            >
                              Nama Satuan / Sekolah
                            </label>
                            <input
                              id="reg-school"
                              type="text"
                              value={regSchoolName}
                              onChange={(e) => setRegSchoolName(e.target.value)}
                              placeholder="Contoh: TK Harapan Bunda"
                              className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm text-[#111827]"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="reg-dist"
                              className="mb-1.5 block text-xs font-bold text-[#374151]"
                            >
                              Kecamatan &amp; Kelurahan
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                id="reg-dist"
                                type="text"
                                value={regDistrict}
                                onChange={(e) => setRegDistrict(e.target.value)}
                                placeholder="Kecamatan"
                                className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-3 py-2.5 text-sm text-[#111827]"
                              />
                              <input
                                type="text"
                                value={regKelurahan}
                                onChange={(e) => setRegKelurahan(e.target.value)}
                                placeholder="Kelurahan"
                                className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-3 py-2.5 text-sm text-[#111827]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {(regRole === 'PENGAWAS' || regRole === 'KOORDINATOR') && (
                      <div className="rounded-3xl border border-[#FDE68A] bg-[#FFFBEB] p-4 space-y-4">
                        <p className="text-xs font-extrabold uppercase tracking-wider text-[#92400E]">
                          Data Khusus {ROLE_LABELS[regRole]}
                        </p>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="reg-nip"
                              className="mb-1.5 block text-xs font-bold text-[#374151]"
                            >
                              NIP / Nomor Pegawai
                            </label>
                            <input
                              id="reg-nip"
                              type="text"
                              value={regNip}
                              onChange={(e) => setRegNip(e.target.value)}
                              placeholder="Masukkan NIP"
                              className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm text-[#111827]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="reg-wilayah"
                              className="mb-1.5 block text-xs font-bold text-[#374151]"
                            >
                              Wilayah Kecamatan Binaan
                            </label>
                            <input
                              id="reg-wilayah"
                              type="text"
                              value={regDistrict}
                              onChange={(e) => setRegDistrict(e.target.value)}
                              placeholder="Contoh: Gubeng, Tegalsari"
                              className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm text-[#111827]"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {regRole === 'PIMPINAN' && (
                      <div className="rounded-3xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 space-y-4">
                        <p className="text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
                          Data Khusus Pimpinan Dinas
                        </p>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="reg-jabatan"
                              className="mb-1.5 block text-xs font-bold text-[#374151]"
                            >
                              Nama Jabatan
                            </label>
                            <input
                              id="reg-jabatan"
                              type="text"
                              value={regJabatan}
                              onChange={(e) => setRegJabatan(e.target.value)}
                              placeholder="Contoh: Kepala Bidang Pembinaan"
                              className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm text-[#111827]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="reg-nip-pimpinan"
                              className="mb-1.5 block text-xs font-bold text-[#374151]"
                            >
                              NIP (opsional)
                            </label>
                            <input
                              id="reg-nip-pimpinan"
                              type="text"
                              value={regNip}
                              onChange={(e) => setRegNip(e.target.value)}
                              placeholder="Masukkan NIP"
                              className="w-full rounded-2xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm text-[#111827]"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {errorText && (
                      <p className="rounded-2xl bg-[#FEF2F2] px-4 py-2.5 text-sm font-semibold text-[#991B1B]">
                        {errorText}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setView('login')}
                        className="rounded-full border border-[#E5E7EB] bg-white px-5 py-2.5 text-sm font-bold text-[#374151]"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-full bg-[#111827] px-6 py-2.5 text-sm font-extrabold text-white shadow-soft hover:bg-[#1F2937] disabled:opacity-60"
                      >
                        <UserPlus className="h-4 w-4" />
                        <span>{loading ? 'Mengirim Permohonan...' : 'Kirim Pendaftaran'}</span>
                      </button>
                    </div>
                  </form>
                )}
              </motion.section>
            )}
          </AnimatePresence>
        </main>

        {/* Clean Footer */}
        <footer className="text-center text-xs font-medium text-[#6B7280]">
          MUTU PAUD 360+ • Sistem Pendampingan Mutu Satuan Pendidikan
        </footer>
      </div>
    </div>
  );
};
