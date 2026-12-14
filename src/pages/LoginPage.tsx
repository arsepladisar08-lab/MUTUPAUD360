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
  Search,
  ShieldCheck,
  Terminal,
  UserPlus,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EASE_PREMIUM } from '../components/MotionPrimitives';
import { SurabayaAddressSelector } from '../components/SurabayaAddressSelector';
import { ThemeToggle } from '../components/ThemeToggle';
import { findPostalCodeSurabaya } from '../data/surabayaWilayah';
import { usePwaInstall } from '../hooks/usePwaInstall';
import {
  callGasApi,
  IS_DEMO_MODE,
  IS_LIVE_BACKEND,
  isLocalSimOverride,
  setLocalSimOverride,
} from '../lib/gasClient';
import { ACTIVE_CYCLE_LABEL, ROLE_LABELS } from '../lib/plainLanguage';
import { isGasSuccess, type RoleCode } from '../types/mutu';

export interface RegisterPayload {
  role: 'KEPALA_TK';
  full_name: string;
  email: string;
  passphrase: string;
  jenjang: 'PAUD' | 'KB' | 'TK';
  npsn: string;
  school_name: string;
  district_name: string;
  kelurahan: string;
  postal_code: string;
  whatsapp?: string;
}

interface LoginPageProps {
  onLogin: (payload: { email: string; passphrase: string; role?: RoleCode }) => Promise<void>;
  onRegister: (payload: RegisterPayload) => Promise<boolean>;
}

interface VerifiedSchoolInfo {
  school_id: string;
  npsn: string;
  school_name: string;
  district_name: string;
  kelurahan: string;
  principal_name: string;
}

const ONBOARDING_SLIDES = [
  {
    badge: 'Langkah 1 • Penilaian Menyeluruh',
    titlePrefix: 'Pantau mutu',
    titleHighlight: 'Satuan Pendidikan',
    titleSuffix: 'berbasis bukti nyata',
    description:
      'Catat kondisi mutu pembelajaran serta kelengkapan layanan kesehatan, gizi, dan pengasuhan secara menyeluruh dalam satu tempat.',
    image: '/slide-1.jpg',
    imageAlt: 'Pendidik membimbing anak belajar dengan media edukatif di kelas yang terang',
  },
  {
    badge: 'Langkah 2 • Pembinaan Tepat Sasaran',
    titlePrefix: 'Tentukan',
    titleHighlight: 'urutan pembinaan',
    titleSuffix: 'secara adil',
    description:
      'Susun prioritas pendampingan pengawas bersama kepala satuan beserta batas waktu pembinaan dan rencana perbaikan 30 hari.',
    image: '/slide-2.jpg',
    imageAlt: 'Pengawas dan kepala satuan berdiskusi meninjau laporan mutu pendidikan',
  },
  {
    badge: 'Langkah 3 • Hasil Terukur',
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

  // Kepala Sekolah-only Registration state (validated against central Dinas DB)
  const [regNpsn, setRegNpsn] = useState('');
  const [verifyingNpsn, setVerifyingNpsn] = useState(false);
  const [verifiedSchool, setVerifiedSchool] = useState<VerifiedSchoolInfo | null>(null);
  const [npsnError, setNpsnError] = useState<string | null>(null);
  const [regJenjang, setRegJenjang] = useState<'PAUD' | 'KB' | 'TK'>('TK');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regDistrict, setRegDistrict] = useState('');
  const [regKelurahan, setRegKelurahan] = useState('');
  const [regPostalCode, setRegPostalCode] = useState('');
  const [regWhatsapp, setRegWhatsapp] = useState('');
  const [regSuccess, setRegSuccess] = useState(false);
  const [confirmRegOpen, setConfirmRegOpen] = useState(false);

  // Auto-advance carousel on Onboarding & Login
  useEffect(() => {
    if (carouselPaused || view === 'register') return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % ONBOARDING_SLIDES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [carouselPaused, view]);

  // Secret keyboard shortcut: Alt + Shift + U toggles local test panel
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

  const handleVerifyNpsn = async () => {
    const clean = regNpsn.replace(/\D/g, '').trim();
    setNpsnError(null);
    setVerifiedSchool(null);
    if (clean.length !== 8) {
      setNpsnError('Masukkan 8 angka NPSN satuan pendidikan Anda.');
      return;
    }
    setVerifyingNpsn(true);
    try {
      const res = await callGasApi<{
        found: boolean;
        already_registered?: boolean;
        school: VerifiedSchoolInfo;
      }>('schools.lookupByNpsn', { npsn: clean });
      if (isGasSuccess(res) && res.data.found) {
        if (res.data.already_registered) {
          setNpsnError('Satuan pendidikan dengan NPSN ini sudah memiliki akun terdaftar.');
          return;
        }
        const s = res.data.school;
        setVerifiedSchool(s);
        setRegDistrict(s.district_name || '');
        setRegKelurahan(s.kelurahan || '');
        setRegPostalCode(findPostalCodeSurabaya(s.district_name || '', s.kelurahan || ''));
        if (!regName.trim() && s.principal_name) {
          setRegName(s.principal_name);
        }
      } else {
        setNpsnError(
          res.error?.message ||
            'NPSN tidak ditemukan di database pusat Dinas. Hubungi Admin Dinas terlebih dahulu.'
        );
      }
    } finally {
      setVerifyingNpsn(false);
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

  const handleRegisterPreCheck = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);
    if (!verifiedSchool) {
      setErrorText('Verifikasi NPSN terhadap database pusat Dinas wajib berhasil terlebih dahulu.');
      return;
    }
    if (!regName.trim() || !regEmail.trim() || regPass.trim().length < 8) {
      setErrorText('Nama lengkap, email aktif, dan kata sandi minimal 8 karakter wajib diisi.');
      return;
    }
    if (!regDistrict.trim() || !regKelurahan.trim() || !regPostalCode.trim()) {
      setErrorText('Lengkapi alamat wilayah Surabaya (Kecamatan, Kelurahan, dan Kode Pos).');
      return;
    }
    setConfirmRegOpen(true);
  };

  const executeRegister = async () => {
    if (!verifiedSchool) return;
    setConfirmRegOpen(false);
    setLoading(true);
    try {
      const ok = await onRegister({
        role: 'KEPALA_TK',
        full_name: regName.trim(),
        email: regEmail.trim(),
        passphrase: regPass.trim(),
        jenjang: regJenjang,
        npsn: verifiedSchool.npsn,
        school_name: verifiedSchool.school_name,
        district_name: regDistrict.trim(),
        kelurahan: regKelurahan.trim(),
        postal_code: regPostalCode.trim(),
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
    <div className="auth-bento-backdrop relative flex min-h-screen w-full flex-col">
      {/* Floating Minimal Header */}
      <header className="sticky top-0 z-30 mx-auto flex w-full max-w-[1260px] items-center justify-between gap-3 px-5 py-4 lg:px-8">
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

        <div className="flex items-center gap-2.5">
          {canInstall && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => void promptInstall()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#BBF7D0] px-3.5 py-2 text-xs font-extrabold text-[#111827] shadow-soft"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Pasang</span>
            </motion.button>
          )}

          <ThemeToggle compact />

          {view !== 'onboarding' && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setErrorText(null);
                setView('onboarding');
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-bold text-[#111827] shadow-soft hover:bg-[#EDE9FE]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Pengantar</span>
            </motion.button>
          )}
        </div>
      </header>

      {/* Centered Larger Premium Bento Workspace */}
      <main className="mx-auto flex w-full max-w-[1260px] flex-1 items-center justify-center px-4 pb-10 pt-2 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          {view === 'onboarding' && (
            <motion.section
              key="onboarding-bento"
              initial={{ opacity: 0, y: 16, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.99 }}
              transition={{ duration: 0.34, ease: EASE_PREMIUM }}
              onMouseEnter={() => setCarouselPaused(true)}
              onMouseLeave={() => setCarouselPaused(false)}
              className="grid w-full min-h-[620px] overflow-hidden rounded-[38px] border border-[#E5E7EB] bg-white shadow-[0_24px_64px_-24px_rgba(17,24,39,0.16)] lg:min-h-[680px] lg:grid-cols-12"
            >
              {/* Left 6 Cols: Generous Narrative */}
              <div className="flex flex-col justify-center px-7 py-10 sm:px-12 lg:col-span-6 lg:px-14 lg:py-14">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={slideIndex}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                    className="space-y-4"
                  >
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#1D6FE2]">
                      {slide.badge}
                    </p>
                    <h1 className="text-3xl font-extrabold leading-[1.15] tracking-tight text-[#0F2544] sm:text-4xl lg:text-[42px]">
                      {slide.titlePrefix}{' '}
                      <span className="text-[#1D6FE2]">{slide.titleHighlight}</span>{' '}
                      {slide.titleSuffix}
                    </h1>
                    <p className="max-w-lg text-sm leading-relaxed text-[#334155] sm:text-base">
                      {slide.description}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-8 space-y-6">
                  <div className="flex items-center gap-2">
                    {ONBOARDING_SLIDES.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSlideIndex(idx)}
                        aria-label={`Slide ${idx + 1}`}
                        className={`h-2 rounded-full transition-all ${
                          idx === slideIndex
                            ? 'w-9 bg-[#1D6FE2]'
                            : 'w-2.5 bg-[#CBD5E1] hover:bg-[#94A3B8]'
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
                      className="inline-flex items-center gap-2 rounded-full bg-[#FFD426] px-7 py-3.5 text-sm font-extrabold text-[#0F2544] shadow-[0_8px_22px_-6px_rgba(250,204,21,0.6)] transition-colors hover:bg-[#FACC15]"
                    >
                      <ArrowRight className="h-4 w-4" />
                      <span>Masuk Sekarang</span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        setRegSuccess(false);
                        setErrorText(null);
                        setView('register');
                      }}
                      className="rounded-full border border-[#CBD5E1] bg-white px-6 py-3.5 text-sm font-bold text-[#0F2544] transition-colors hover:bg-[#F1F5F9]"
                    >
                      Daftar Kepala Satuan / Sekolah
                    </motion.button>
                  </div>
                </div>
              </div>

              {/* Right 6 Cols: Inset Rounded Bento Carousel (Cursor Drag + Touch Swipe + Triggers) */}
              <div className="p-3 sm:p-4 lg:col-span-6 lg:p-5">
                <div className="relative h-full min-h-[340px] overflow-hidden rounded-[30px] bg-[#191627] shadow-inner lg:min-h-[640px]">
                  <motion.div
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.24}
                    onDragStart={() => setCarouselPaused(true)}
                    onDragEnd={(e, info) => {
                      handleCarouselDragEnd(e, info);
                      setCarouselPaused(false);
                    }}
                    className="h-full w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
                  >
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={slide.image}
                        src={slide.image}
                        alt={slide.imageAlt}
                        draggable={false}
                        initial={{ opacity: 0.3, x: 32, scale: 1.02 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0.3, x: -32 }}
                        transition={{ duration: 0.4, ease: EASE_PREMIUM }}
                        className="h-full w-full object-cover"
                      />
                    </AnimatePresence>
                  </motion.div>

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#13111C]/35 via-transparent to-transparent" />

                  <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 backdrop-blur-md">
                      {ONBOARDING_SLIDES.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSlideIndex(idx)}
                          aria-label={`Slide ${idx + 1}`}
                          className={`h-2 rounded-full transition-all ${
                            idx === slideIndex
                              ? 'w-7 bg-[#111827]'
                              : 'w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        aria-label="Gambar sebelumnya"
                        onClick={() =>
                          setSlideIndex(
                            (prev) => (prev - 1 + ONBOARDING_SLIDES.length) % ONBOARDING_SLIDES.length
                          )
                        }
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#111827] shadow-soft backdrop-blur-md hover:bg-white"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        aria-label="Gambar berikutnya"
                        onClick={() => setSlideIndex((prev) => (prev + 1) % ONBOARDING_SLIDES.length)}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#111827] shadow-soft backdrop-blur-md hover:bg-white"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </motion.button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {view === 'login' && (
            <motion.section
              key="login-bento"
              initial={{ opacity: 0, y: 16, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.99 }}
              transition={{ duration: 0.34, ease: EASE_PREMIUM }}
              className="grid w-full min-h-[620px] overflow-hidden rounded-[38px] border border-[#E5E7EB] bg-white shadow-[0_24px_64px_-24px_rgba(17,24,39,0.16)] lg:min-h-[680px] lg:grid-cols-12"
            >
              {/* Left 6 Cols: Inset Rounded Bento Photo Carousel (Cursor Drag + Touch Swipe + Triggers) */}
              <div
                className="p-3 sm:p-4 lg:col-span-6 lg:p-5"
                onMouseEnter={() => setCarouselPaused(true)}
                onMouseLeave={() => setCarouselPaused(false)}
              >
                <div className="relative h-full min-h-[260px] overflow-hidden rounded-[30px] bg-[#191627] shadow-inner lg:min-h-[640px]">
                  <motion.div
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.24}
                    onDragStart={() => setCarouselPaused(true)}
                    onDragEnd={(e, info) => {
                      handleCarouselDragEnd(e, info);
                      setCarouselPaused(false);
                    }}
                    className="h-full w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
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
                        transition={{ duration: 0.42, ease: EASE_PREMIUM }}
                        className="h-full w-full object-cover"
                      />
                    </AnimatePresence>
                  </motion.div>

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#13111C]/35 via-transparent to-transparent" />

                  <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 backdrop-blur-md">
                      {ONBOARDING_SLIDES.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSlideIndex(idx)}
                          aria-label={`Slide gambar ${idx + 1}`}
                          className={`h-2 rounded-full transition-all ${
                            idx === slideIndex
                              ? 'w-7 bg-[#111827]'
                              : 'w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        aria-label="Foto sebelumnya"
                        onClick={() =>
                          setSlideIndex(
                            (prev) => (prev - 1 + ONBOARDING_SLIDES.length) % ONBOARDING_SLIDES.length
                          )
                        }
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#111827] shadow-soft backdrop-blur-md hover:bg-white"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        aria-label="Foto berikutnya"
                        onClick={() => setSlideIndex((prev) => (prev + 1) % ONBOARDING_SLIDES.length)}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#111827] shadow-soft backdrop-blur-md hover:bg-white"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </motion.button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right 6 Cols: Spacious Login Form inside Bento Card */}
              <div className="flex flex-col justify-center px-7 py-10 sm:px-12 lg:col-span-6 lg:px-14 lg:py-14">
                <div className="mx-auto w-full max-w-md">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#1D6FE2]">
                    {ACTIVE_CYCLE_LABEL}
                  </p>
                  <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#111827]">
                    Masuk ke MUTU PAUD 360+
                  </h1>
                  <p className="mt-1.5 text-sm text-[#4B5563]">
                    Gunakan akun resmi yang telah terdaftar dan disetujui Admin Dinas.
                  </p>

                  <form onSubmit={handleLoginSubmit} className="mt-7 space-y-4">
                    <div>
                      <label
                        htmlFor="login-email"
                        className="mb-1.5 block text-sm font-bold text-[#374151]"
                      >
                        Alamat Email
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                        <input
                          id="login-email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="nama@instansi.go.id"
                          className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] py-3.5 pl-11 pr-4 text-sm text-[#111827] outline-none transition focus:border-[#1D6FE2] focus:bg-white"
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
                        <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                        <input
                          id="login-passphrase"
                          type="password"
                          autoComplete="current-password"
                          value={passphrase}
                          onChange={(e) => setPassphrase(e.target.value)}
                          placeholder="Minimal 8 karakter"
                          className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] py-3.5 pl-11 pr-4 text-sm text-[#111827] outline-none transition focus:border-[#1D6FE2] focus:bg-white"
                        />
                      </div>
                    </div>

                    {errorText && (
                      <p className="rounded-2xl bg-[#FEF2F2] px-4 py-2.5 text-sm font-semibold text-[#991B1B]">
                        {errorText}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-2">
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
                        <span>Daftar</span>
                      </button>
                    </div>
                  </form>

                  {/* Secret Local Test Mode */}
                  {showLocalTestPanel && (
                    <div className="mt-7 border-t border-[#E5E7EB] pt-5">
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
              </div>
            </motion.section>
          )}

          {view === 'register' && (
            <motion.section
              key="register-bento"
              initial={{ opacity: 0, y: 16, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.99 }}
              transition={{ duration: 0.34, ease: EASE_PREMIUM }}
              className="w-full max-w-[960px] rounded-[38px] border border-[#E5E7EB] bg-white px-6 py-9 shadow-[0_24px_64px_-24px_rgba(17,24,39,0.16)] sm:px-10 lg:px-14 lg:py-12"
            >
              <div className="mx-auto w-full max-w-3xl">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E7EB] pb-5">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#15803D]">
                      Khusus Kepala Satuan / Sekolah
                    </p>
                    <h1 className="mt-1.5 text-2xl font-extrabold text-[#111827] sm:text-3xl">
                      Pendaftaran Akun Kepala Satuan / Sekolah
                    </h1>
                    <p className="mt-1 text-sm text-[#4B5563]">
                      NPSN divalidasi langsung terhadap database pusat Dinas. Akun internal
                      (Pengawas, Koordinator, Pimpinan) diterbitkan oleh Admin Dinas.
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
                  <div className="mt-8 rounded-3xl border border-[#BBF7D0] bg-[#F0FDF4] p-8 text-center">
                    <CheckCircle2 className="mx-auto h-11 w-11 text-[#15803D]" />
                    <h2 className="mt-3 text-xl font-extrabold text-[#14532D]">
                      Permohonan Pendaftaran Terkirim
                    </h2>
                    <p className="mx-auto mt-2 max-w-md text-sm text-[#166534]">
                      Pendaftaran akun Kepala Satuan / Sekolah untuk{' '}
                      <strong>{verifiedSchool?.school_name}</strong> menunggu persetujuan akhir
                      Admin Dinas.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setRegSuccess(false);
                        setView('login');
                      }}
                      className="mt-6 rounded-full bg-[#111827] px-6 py-2.5 text-sm font-bold text-white"
                    >
                      Kembali ke Halaman Masuk
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleRegisterPreCheck} className="mt-7 space-y-6">
                    {/* Step 1: NPSN Central Database Verification */}
                    <div className="rounded-3xl border border-[#DCE8F8] bg-[#F8FBFF] p-5 space-y-3">
                      <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1D6FE2]">
                        <Building2 className="h-4 w-4" />
                        1. Validasi NPSN dengan Database Pusat Dinas
                      </p>
                      <div className="flex flex-col gap-3 sm:flex-row">
                        <input
                          type="text"
                          maxLength={8}
                          value={regNpsn}
                          onChange={(e) => {
                            setRegNpsn(e.target.value.replace(/\D/g, ''));
                            setVerifiedSchool(null);
                            setNpsnError(null);
                          }}
                          placeholder="Masukkan 8 angka NPSN (contoh: 20560001)"
                          className="flex-1 rounded-2xl border border-[#E5E7EB] bg-white px-4 py-3 font-mono text-sm text-[#111827]"
                        />
                        <button
                          type="button"
                          disabled={verifyingNpsn}
                          onClick={() => void handleVerifyNpsn()}
                          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#111827] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#1F2937] disabled:opacity-60"
                        >
                          <Search className="h-4 w-4" />
                          <span>{verifyingNpsn ? 'Memeriksa...' : 'Cek NPSN di Data Dinas'}</span>
                        </button>
                      </div>

                      {npsnError && (
                        <p className="rounded-xl bg-[#FEF2F2] px-3.5 py-2 text-xs font-semibold text-[#991B1B]">
                          {npsnError}
                        </p>
                      )}

                      {verifiedSchool && (
                        <div className="flex items-start gap-2.5 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-3.5 text-xs text-[#14532D]">
                          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                          <div>
                            <p className="font-extrabold">
                              Terverifikasi di Data Pusat: {verifiedSchool.school_name}
                            </p>
                            <p className="mt-0.5 text-[#166534]">
                              NPSN {verifiedSchool.npsn} • Wilayah tercatat:{' '}
                              {verifiedSchool.district_name}, {verifiedSchool.kelurahan}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Step 2: Searchable Surabaya Address */}
                    <div className="space-y-3">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[#374151]">
                        2. Detail Alamat Wilayah Surabaya (Pencarian Otomatis)
                      </p>
                      <SurabayaAddressSelector
                        district={regDistrict}
                        kelurahan={regKelurahan}
                        postalCode={regPostalCode}
                        onChange={({ district, kelurahan, postalCode }) => {
                          setRegDistrict(district);
                          setRegKelurahan(kelurahan);
                          setRegPostalCode(postalCode);
                        }}
                      />
                    </div>

                    {/* Step 3: Account Identity */}
                    <div className="space-y-3">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[#374151]">
                        3. Data Akun Kepala Satuan / Sekolah
                      </p>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-bold text-[#374151]">
                            Jenjang Satuan Pendidikan
                          </label>
                          <select
                            value={regJenjang}
                            onChange={(e) =>
                              setRegJenjang(e.target.value as 'PAUD' | 'KB' | 'TK')
                            }
                            className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-4 py-2.5 text-sm font-semibold text-[#111827]"
                          >
                            <option value="PAUD">PAUD Terpadu / SPS / TPA</option>
                            <option value="KB">Kelompok Bermain (KB)</option>
                            <option value="TK">Taman Kanak-Kanak (TK)</option>
                          </select>
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-bold text-[#374151]">
                            Nama Lengkap Kepala Satuan / Sekolah
                          </label>
                          <input
                            type="text"
                            value={regName}
                            onChange={(e) => setRegName(e.target.value)}
                            placeholder="Contoh: Siti Aminah, S.Pd."
                            className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-4 py-2.5 text-sm text-[#111827]"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-bold text-[#374151]">
                            Alamat Email Aktif
                          </label>
                          <input
                            type="email"
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            placeholder="kepala@lembaga.sch.id"
                            className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-4 py-2.5 text-sm text-[#111827]"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-bold text-[#374151]">
                            Kata Sandi (minimal 8 karakter)
                          </label>
                          <input
                            type="password"
                            value={regPass}
                            onChange={(e) => setRegPass(e.target.value)}
                            placeholder="Minimal 8 karakter"
                            className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-4 py-2.5 text-sm text-[#111827]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="mb-1.5 block text-xs font-bold text-[#374151]">
                            Nomor WhatsApp Aktif (opsional)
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
                    </div>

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
                        disabled={loading || !verifiedSchool}
                        className="inline-flex items-center gap-2 rounded-full bg-[#111827] px-6 py-2.5 text-sm font-extrabold text-white shadow-soft hover:bg-[#1F2937] disabled:opacity-50"
                      >
                        <UserPlus className="h-4 w-4" />
                        <span>{loading ? 'Mengirim...' : 'Ajukan Pendaftaran'}</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <ConfirmDialog
        open={confirmRegOpen}
        title="Kirim Pendaftaran Kepala Satuan / Sekolah?"
        description={`Pastikan data untuk ${verifiedSchool?.school_name ?? ''} (NPSN ${verifiedSchool?.npsn ?? ''}) di Kec. ${regDistrict}, Kel. ${regKelurahan} (${regPostalCode}) sudah benar sebelum dikirim ke Admin Dinas.`}
        confirmLabel="Ya, Kirim Pendaftaran"
        onCancel={() => setConfirmRegOpen(false)}
        onConfirm={() => void executeRegister()}
      />
    </div>
  );
};
