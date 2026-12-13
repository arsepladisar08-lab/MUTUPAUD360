import type { MenuId, RoleCode } from '../types/mutu';

/**
 * Strict role-based menu whitelist aligned with SRS & PRD Bab 4.
 * Pages outside this list are hidden from navigation AND blocked at route level.
 */
export const ROLE_ALLOWED_MENUS: Record<RoleCode, MenuId[]> = {
  PENGAWAS: ['M00', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08', 'M09', 'M10', 'M11', 'M12'],
  KEPALA_TK: ['M00', 'M02', 'M03', 'M04', 'M05', 'M08', 'M09', 'M11'],
  KOORDINATOR: ['M00', 'M02', 'M03', 'M07', 'M11', 'M12'],
  ADMIN_DISPENDIK: ['M00', 'M02', 'M03', 'M12', 'M13'],
  PIMPINAN: ['M00', 'M02', 'M11', 'M12'],
};

export const ROLE_PRIMARY_GOAL_LABEL: Record<RoleCode, string> = {
  PENGAWAS: 'Selesaikan 1 alur audit/validasi/verifikasi untuk membuka Peta Mutu (Dashboard).',
  KEPALA_TK: 'Selesaikan swa-penilaian atau perbarui progres Aksi 30 Hari untuk membuka Peta Mutu.',
  KOORDINATOR: 'Tinjau antrean Prioritas Bina (M07) atau ekspor laporan untuk membuka Peta Mutu.',
  ADMIN_DISPENDIK: 'Kelola Data Satuan TK (M03) atau Pengaturan (M13) untuk membuka Peta Mutu.',
  PIMPINAN: 'Pilih laporan atau paspor eksekutif untuk membuka Peta Mutu Wilayah.',
};

export function isMenuAllowedForRole(
  role: RoleCode,
  menu: MenuId,
  dashboardUnlocked: boolean
): boolean {
  if (menu === 'M01') return true;
  if (!ROLE_ALLOWED_MENUS[role].includes(menu)) return false;
  if (menu === 'M02' && !dashboardUnlocked) return false;
  return true;
}
