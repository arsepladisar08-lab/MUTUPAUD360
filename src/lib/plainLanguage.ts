import type {
  AuditStatus,
  ExecutionStatus,
  MenuId,
  PriorityLevel,
  RoleCode,
  VerificationStatus,
} from '../types/mutu';

/**
 * Periode aktif baku yang dipakai seragam di seluruh layar dan cetakan.
 */
export const ACTIVE_CYCLE_LABEL = 'Siklus Triwulan IV 2026';

/**
 * Satu nama baku per halaman sesuai EYD & KBBI, universal untuk seluruh satuan pendidikan.
 */
export const PAGE_LABELS: Record<MenuId, string> = {
  M00: 'Beranda',
  M01: 'Masuk',
  M02: 'Beranda',
  M03: 'Data Satuan Pendidikan',
  M04: 'Cek Mutu',
  M05: 'Cek Layanan',
  M06: 'Pengesahan',
  M07: 'Antrean Pembinaan',
  M08: 'Rencana 30 Hari',
  M09: 'Rencana 30 Hari',
  M10: 'Cek Hasil',
  M11: 'Rapor Mutu',
  M12: 'Laporan & Unduhan',
  M13: 'Pengaturan',
};

/**
 * Pemetaan URL ramah pengguna agar tidak ada kode internal (M00-M13) tampil di bilah alamat.
 */
export const MENU_TO_SLUG: Record<MenuId, string> = {
  M00: 'beranda',
  M01: 'masuk',
  M02: 'beranda',
  M03: 'data-satuan',
  M04: 'cek-mutu',
  M05: 'cek-layanan',
  M06: 'pengesahan',
  M07: 'antrean-pembinaan',
  M08: 'rencana-30-hari',
  M09: 'rencana-30-hari',
  M10: 'cek-hasil',
  M11: 'rapor-mutu',
  M12: 'laporan',
  M13: 'pengaturan',
};

export const SLUG_TO_MENU: Record<string, MenuId> = {
  beranda: 'M00',
  masuk: 'M01',
  'data-satuan': 'M03',
  'cek-mutu': 'M04',
  'cek-layanan': 'M05',
  pengesahan: 'M06',
  'antrean-pembinaan': 'M07',
  'rencana-30-hari': 'M09',
  'cek-hasil': 'M10',
  'rapor-mutu': 'M11',
  laporan: 'M12',
  pengaturan: 'M13',
};

/**
 * Nama peran baku universal (tidak terikat satu jenjang tertentu).
 */
export const ROLE_LABELS: Record<RoleCode, string> = {
  ADMIN_DISPENDIK: 'Admin Dinas',
  KOORDINATOR: 'Koordinator Pengawas',
  PENGAWAS: 'Pengawas',
  KEPALA_TK: 'Kepala Satuan / Sekolah',
  PIMPINAN: 'Pimpinan Dinas',
};

/**
 * Sapaan & arahan kerja khusus per peran di Beranda.
 */
export const ROLE_GREETINGS: Record<
  RoleCode,
  { headline: string; subtitle: string; emptyHint: string }
> = {
  KEPALA_TK: {
    headline: 'Wujudkan pendidikan ramah, bermutu, dan berakhlak.',
    subtitle: 'Lengkapi profil satuan pendidikan, isi penilaian mutu, dan pantau rencana perbaikan 30 hari.',
    emptyHint: 'Belum ada aktivitas pada siklus ini. Mulai dengan melengkapi profil atau mengisi Cek Mutu satuan Anda.',
  },
  PENGAWAS: {
    headline: 'Dampingi satuan pendidikan binaan secara tepat sasaran.',
    subtitle: 'Tinjau penilaian yang masuk, sahkan hasil pemeriksaan, dan pantau perbaikan 30 hari.',
    emptyHint: 'Belum ada pemeriksaan pada siklus ini. Pilih satuan pendidikan binaan untuk memulai penilaian atau pengesahan.',
  },
  KOORDINATOR: {
    headline: 'Jaga pemerataan pembinaan mutu di seluruh wilayah.',
    subtitle: 'Pastikan satuan pendidikan yang paling mendesak mendapat pendampingan tepat waktu.',
    emptyHint: 'Belum ada data antrean pembinaan. Buka Antrean Pembinaan untuk meninjau daftar satuan pendidikan.',
  },
  ADMIN_DISPENDIK: {
    headline: 'Kelola data satuan pendidikan, akun, dan siklus aktif.',
    subtitle: 'Pastikan daftar sekolah/satuan terbarui dan tinjau permintaan pendaftaran pengguna baru.',
    emptyHint: 'Belum ada aktivitas pengelolaan. Mulai dengan memeriksa Data Satuan Pendidikan atau Pengaturan.',
  },
  PIMPINAN: {
    headline: 'Pantau ringkasan capaian mutu pendidikan tingkat wilayah.',
    subtitle: 'Tinjau pemerataan mutu antarwilayah serta unduh laporan resmi untuk pengambilan keputusan.',
    emptyHint: 'Ringkasan mutu wilayah siap dilihat melalui Rapor Mutu atau Laporan & Unduhan.',
  },
};

/**
 * Format angka desimal baku EYD menggunakan koma (contoh: 67,50).
 */
export function formatDecimalId(
  value: number | null | undefined,
  decimals = 2,
  fallback = 'Belum tersedia'
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return fallback;
  }
  return value.toLocaleString('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Format persentase baku EYD (contoh: 58,33%).
 */
export function formatPercentId(
  value: number | null | undefined,
  decimals = 2,
  fallback = 'Belum tersedia'
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return fallback;
  }
  return `${formatDecimalId(value, decimals)}%`;
}

/**
 * Bahasa awam untuk Tingkat Masalah Mutu (makin kecil, makin baik).
 */
export function describeIkmGap(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'Belum diperiksa';
  if (value >= 60) return 'Perlu perhatian khusus';
  if (value >= 40) return 'Masalah cukup tinggi';
  if (value >= 20) return 'Cukup baik, perlu perbaikan';
  return 'Kondisi baik';
}

/**
 * Bahasa awam untuk Kelengkapan Layanan Anak (makin besar, makin baik).
 */
export function describeIklService(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'Belum diperiksa';
  if (value >= 80) return 'Layanan lengkap';
  if (value >= 50) return 'Layanan cukup';
  return 'Layanan perlu dilengkapi';
}

/**
 * Status penilaian dalam kalimat EYD sehari-hari.
 */
export function formatAuditStatus(status: AuditStatus): string {
  switch (status) {
    case 'DRAFT':
      return 'Disimpan sementara';
    case 'MENUNGGU_VALIDASI':
      return 'Menunggu pengesahan pengawas';
    case 'REVISI':
      return 'Perlu perbaikan data';
    case 'VALID':
      return 'Sudah disahkan';
    case 'ESKALASI_P0':
      return 'Darurat — perlu tindakan segera';
    default:
      return status;
  }
}

/**
 * Status pekerjaan perbaikan 30 hari.
 */
export function formatExecutionStatus(status: ExecutionStatus): string {
  switch (status) {
    case 'draft':
      return 'Baru direncanakan';
    case 'disetujui':
      return 'Disetujui untuk dijalankan';
    case 'berjalan':
      return 'Sedang dikerjakan';
    case 'bukti_diajukan':
      return 'Bukti sudah dikirim';
    case 'selesai':
      return 'Selesai dikerjakan';
    default:
      return status;
  }
}

/**
 * Hasil pemeriksaan pengawas dalam bahasa sederhana tanpa kode teknis menonjol.
 */
export function formatVerificationStatus(status: VerificationStatus): string {
  switch (status) {
    case 'V0':
      return 'Belum diperiksa';
    case 'V1':
      return 'Bukti belum memadai';
    case 'V2':
      return 'Terlaksana sebagian';
    case 'V3':
      return 'Terlaksana, belum berdampak';
    case 'V4':
      return 'Terbukti berhasil & selesai';
    case 'V5':
      return 'Dibuka kembali untuk diperbaiki';
    default:
      return status;
  }
}

/**
 * Tingkat urgensi pembinaan dalam bahasa sehari-hari.
 */
export function formatPriorityLabel(priority: PriorityLevel): {
  title: string;
  code: PriorityLevel;
  slaHint: string;
} {
  switch (priority) {
    case 'P0':
      return {
        title: 'Darurat',
        code: 'P0',
        slaHint: 'Ditangani segera (paling lambat 7 hari kerja)',
      };
    case 'P1':
      return {
        title: 'Sangat Mendesak',
        code: 'P1',
        slaHint: 'Dibina paling lambat 30 hari',
      };
    case 'P2':
      return {
        title: 'Mendesak',
        code: 'P2',
        slaHint: 'Dibina paling lambat 60 hari',
      };
    case 'P3':
      return {
        title: 'Sedang',
        code: 'P3',
        slaHint: 'Dibina paling lambat 90 hari',
      };
    case 'P4':
      return {
        title: 'Terpantau Baik',
        code: 'P4',
        slaHint: 'Dibina berkala dalam 180 hari',
      };
    case 'BV':
    default:
      return {
        title: 'Belum Diperiksa',
        code: 'BV',
        slaHint: 'Menunggu pemeriksaan bukti oleh pengawas',
      };
  }
}

/**
 * Format keterlambatan waktu dalam kata "hari" penuh.
 */
export function formatOverdueLabel(overdueDays: number, waitDays: number, slaDays: number): string {
  if (overdueDays > 0) {
    return `Melewati batas ${overdueDays} hari`;
  }
  const remaining = Math.max(0, slaDays - waitDays);
  return `Tepat waktu (sisa ${remaining} hari)`;
}
