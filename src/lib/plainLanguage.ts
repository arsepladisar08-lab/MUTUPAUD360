import type {
  AuditStatus,
  ExecutionStatus,
  MenuId,
  PriorityLevel,
  RoleCode,
  VerificationStatus,
} from '../types/mutu';

/**
 * Periode aktif baku yang dipakai seragam di seluruh layar dan ekspor.
 */
export const ACTIVE_CYCLE_LABEL = 'Siklus Q4 2026';

/**
 * Satu nama baku per halaman (tanpa kode M00-M13 di antarmuka pengguna).
 */
export const PAGE_LABELS: Record<MenuId, string> = {
  M00: 'Beranda',
  M01: 'Masuk',
  M02: 'Ringkasan Mutu',
  M03: 'Data Lembaga TK',
  M04: 'Cek Mutu',
  M05: 'Cek Layanan',
  M06: 'Validasi Pengawas',
  M07: 'Prioritas Bina',
  M08: 'Resep Mutu',
  M09: 'Rencana 30 Hari',
  M10: 'Cek Hasil',
  M11: 'Paspor Mutu',
  M12: 'Laporan & Ekspor',
  M13: 'Pengaturan',
};

/**
 * Nama peran dalam bahasa sehari-hari.
 */
export const ROLE_LABELS: Record<RoleCode, string> = {
  ADMIN_DISPENDIK: 'Admin Dinas Pendidikan',
  KOORDINATOR: 'Koordinator Pengawas',
  PENGAWAS: 'Pengawas PAUD',
  KEPALA_TK: 'Kepala TK',
  PIMPINAN: 'Pimpinan Dinas',
};

/**
 * Format angka desimal baku Indonesia menggunakan koma (mis. 67,50).
 */
export function formatDecimalId(
  value: number | null | undefined,
  decimals = 2,
  fallback = 'Belum dicek'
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
 * Format persentase baku Indonesia (mis. 58,33%).
 */
export function formatPercentId(
  value: number | null | undefined,
  decimals = 2,
  fallback = 'Belum dicek'
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return fallback;
  }
  return `${formatDecimalId(value, decimals)}%`;
}

/**
 * Kategori bahasa sederhana untuk Nilai Kesenjangan Mutu (IKM: makin kecil makin baik).
 */
export function describeIkmGap(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'Belum dicek';
  if (value >= 60) return 'Kesenjangan sangat tinggi';
  if (value >= 40) return 'Kesenjangan tinggi';
  if (value >= 20) return 'Kesenjangan sedang';
  return 'Kesenjangan rendah (Baik)';
}

/**
 * Kategori bahasa sederhana untuk Nilai Layanan Esensial (IKL: makin besar makin baik).
 */
export function describeIklService(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'Belum dicek';
  if (value >= 80) return 'Layanan baik';
  if (value >= 50) return 'Layanan sedang';
  return 'Layanan perlu penguatan';
}

/**
 * Status audit dalam kalimat biasa (tanpa huruf kapital semua atau garis bawah).
 */
export function formatAuditStatus(status: AuditStatus): string {
  switch (status) {
    case 'DRAFT':
      return 'Draf (belum dikirim)';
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
 * Status pekerjaan tindak lanjut 30 hari (urusan satuan TK).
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
 * Hasil pemeriksaan pengawas (V0-V5) dengan bahasa sederhana di depan, kode di belakang.
 */
export function formatVerificationStatus(status: VerificationStatus): string {
  switch (status) {
    case 'V0':
      return 'Belum diperiksa (V0)';
    case 'V1':
      return 'Bukti tidak memadai (V1)';
    case 'V2':
      return 'Tindak lanjut parsial (V2)';
    case 'V3':
      return 'Terlaksana belum berdampak (V3)';
    case 'V4':
      return 'Terbukti efektif & ditutup (V4)';
    case 'V5':
      return 'Dibuka kembali (V5)';
    default:
      return status;
  }
}

/**
 * Label prioritas pembinaan dengan bahasa biasa + tenggat waktu.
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
        slaHint: 'Ditangani segera (maks. 7 hari kerja)',
      };
    case 'P1':
      return {
        title: 'Sangat Tinggi',
        code: 'P1',
        slaHint: 'Dibina paling lambat 30 hari',
      };
    case 'P2':
      return {
        title: 'Tinggi',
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
        title: 'Rendah',
        code: 'P4',
        slaHint: 'Dibina paling lambat 180 hari',
      };
    case 'BV':
    default:
      return {
        title: 'Belum Dicek',
        code: 'BV',
        slaHint: 'Menunggu pemeriksaan bukti (maks. 7 hari kerja)',
      };
  }
}

/**
 * Format keterlambatan dalam kata "hari" penuh (bukan "+15h" agar tidak terbaca "jam").
 */
export function formatOverdueLabel(overdueDays: number, waitDays: number, slaDays: number): string {
  if (overdueDays > 0) {
    return `Terlambat ${overdueDays} hari`;
  }
  const remaining = Math.max(0, slaDays - waitDays);
  return `Tepat waktu (sisa ${remaining} hari)`;
}

/**
 * Kamus penjelasan 1 kalimat untuk tooltip istilah teknis SRS.
 */
export const GLOSSARY: Record<string, string> = {
  IKM: 'Nilai Kesenjangan Mutu (0–100). Makin kecil nilainya, makin baik mutu lembaga.',
  IKL: 'Nilai Layanan Esensial kesehatan, gizi, dan pengasuhan (0–100). Makin besar nilainya, makin baik.',
  BV: 'Belum dicek — bukti belum diperiksa oleh pengawas.',
  NA: 'Tidak berlaku — tidak ada data pembanding untuk indikator ini.',
  P0: 'Darurat — ada risiko keselamatan atau perlindungan anak, ditangani segera tanpa menunggu audit lengkap.',
  SLA: 'Batas waktu pembinaan sejak lembaga masuk antrean prioritas.',
  WT: 'Lama lembaga menunggu pembinaan pertama dalam satuan hari.',
  CRT: 'Capaian tindak lanjut yang dihitung dari hasil pemeriksaan semua rencana 30 hari.',
  EQUITY: 'Selisih capaian pembinaan tepat waktu antara kecamatan tertinggi dan terendah (dalam poin).',
};
