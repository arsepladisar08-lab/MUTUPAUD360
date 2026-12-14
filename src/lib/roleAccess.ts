import type { MenuId, RoleCode } from '../types/mutu';

/**
 * Daftar menu inti yang diizinkan untuk setiap peran (hierarki tertib).
 * - Beranda (M00) kini menyatu dengan Ringkasan Mutu (M02).
 * - Resep Mutu (M08) disatukan ke dalam Rencana 30 Hari (M09).
 */
export const ROLE_ALLOWED_MENUS: Record<RoleCode, MenuId[]> = {
  KEPALA_TK: ['M00', 'M03', 'M04', 'M05', 'M09', 'M11'],
  PENGAWAS: ['M00', 'M03', 'M04', 'M05', 'M06', 'M07', 'M09', 'M10', 'M11'],
  KOORDINATOR: ['M00', 'M03', 'M07', 'M11', 'M12'],
  ADMIN_DISPENDIK: ['M00', 'M03', 'M12', 'M13'],
  PIMPINAN: ['M00', 'M11', 'M12'],
};

export function isMenuAllowedForRole(role: RoleCode, menu: MenuId): boolean {
  if (menu === 'M01') return true;
  if (menu === 'M02') return true; // Dialihkan ke Beranda terpadu (M00)
  if (menu === 'M08') return ROLE_ALLOWED_MENUS[role].includes('M09');
  return ROLE_ALLOWED_MENUS[role].includes(menu);
}
