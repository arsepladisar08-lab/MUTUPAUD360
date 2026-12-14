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
 * Satu nama baku per halaman sesuai EYD & KBBI, umum untuk seluruh jenjang PAUD, KB, dan TK.
 */
export const PAGE_LABELS: Record<MenuId, string> = {
  M00: 'Beranda',
  M01: 'Masuk',
  M02: 'Beranda',
  M03: 'Data Satuan PAUD',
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
 * Nama peran baku mencakup semua jenjang (PAUD, KB, TK).
 */
export const ROLE_LABELS: Record<RoleCode, string> = {
  ADMIN_DISPENDIK: 'Admin Dinas Pendidikan',
  KOORDINATOR: 'Koordinator Pengawas',
  PENGAWAS: 'Pengawas PAUD',
  KEPALA_TK: 'Kepala Satuan PAUD',
  PIMPINAN: 'Pimpinan Dinas',
};

/**
 * Sapaan & arahan kerja khusus per peran di Beranda (tidak diseragamkan untuk semua peran).
 */
export const ROLE_GREETINGS: Record<
  RoleCode,
  { headline: string; subtitle: string; emptyHint: string }
> = {
  KEPALA_TK: {
    headline: 'Mari lengkapi data dan perbaikan lembaga Anda.',
    subtitle: 'Pantau kondisi satuan PAUD Anda, isi penilaian, dan catat kemajuan rencana 30 hari.',
    emptyHint: 'Belum ada aktivitas pada siklus ini. Mulai dengan melengkapi profil atau mengisi Cek Mutu lembaga Anda.',
  },
  PENGAWAS: {
    headline: 'Periksa kondisi satuan PAUD binaan Anda hari ini.',
    subtitle: 'Tinjau penilaian yang masuk, sahkan hasil pemeriksaan, dan pantau perbaikan 30 hari.',
    emptyHint: 'Belum ada pemeriksaan pada siklus ini. Pilih satuan PAUD binaan untuk memulai penilaian atau pengesahan.',
  },
  KOORDINATOR: {
    headline: 'Pantau antrean pembinaan dan pemerataan wilayah.',
    subtitle: 'Pastikan satuan PAUD yang paling mendesak dibina tepat waktu di seluruh kecamatan.',
    emptyHint: 'Belum ada data antrean pembinaan. Buka Antrean Pembinaan untuk meninjau daftar satuan PAUD.',
  },
  ADMIN_DISPENDIK: {
    headline: 'Kelola data satuan PAUD, pendaftaran akun, dan siklus aktif.',
    subtitle: 'Pastikan daftar lembaga PAUD/KB/TK terbarui dan tinjau permintaan akun pengguna baru.',
    emptyHint: 'Belum ada aktivitas pengelolaan. Mulai dengan memeriksa Data Satuan PAUD atau Pengaturan.',
  },
  PIMPINAN: {
    headline: 'Ringkasan kondisi mutu PAUD tingkat wilayah.',
    subtitle: 'Tinjau capaian mutu antarwilayah serta unduh laporan resmi untuk pengambilan keputusan.',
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
 * Status pekerjaan perbaikan 30 hari (urusan satuan PAUD).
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
