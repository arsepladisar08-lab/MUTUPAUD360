import {
  createDemoSessionForRole,
  createInitialAuditLogs,
  createInitialDummyActions,
  createInitialDummyAudits,
  createInitialDummyQueues,
  createInitialDummyRecipes,
  createInitialDummySchools,
  DEFAULT_CONFIG,
  EQUITY_INDICATORS,
  IKL_INDICATORS,
  QPI_INDICATORS,
  RECIPE_BANK,
} from '../data/srsMasterData';
import type {
  ActionItemRecord,
  AppConfigRecord,
  AuditLogRecord,
  AuditRecord,
  DashboardSummary,
  EvidenceFileRecord,
  GasResponseEnvelope,
  PriorityLevel,
  QueueRecord,
  RecipeRecord,
  RoleCode,
  SchoolRecord,
  UserSession,
  VerificationStatus,
} from '../types/mutu';
import {
  calculateCRT,
  calculateQueueSla,
  calculateRegionalEquity,
  canRoleAccessSchool,
  canRoleValidateAudit,
  canVerifyAction,
  evaluateAuditSnapshot,
} from './mutuEngine';

export const CONTRACT_ACTIONS = [
  'auth.login',
  'auth.register',
  'auth.logout',
  'auth.verifyPin',
  'demo.switchRole',
  'demo.resetSeed',
  'dashboard.summary',
  'schools.lookupByNpsn',
  'schools.list',
  'schools.get',
  'schools.create',
  'schools.update',
  'schools.archive',
  'indicators.list',
  'audits.list',
  'audits.get',
  'audits.saveDraft',
  'audits.computePreview',
  'audits.submitValidation',
  'audits.validate',
  'audits.escalateP0',
  'priority.list',
  'priority.overrideQueue',
  'recipes.bankList',
  'recipes.generateDraft',
  'recipes.approve',
  'recipes.assignCoaching',
  'recipes.saveBank',
  'actions.list',
  'actions.updateProgress',
  'verification.submit',
  'passport.getBySchool',
  'reports.export',
  'file.ticket',
  'file.upload',
  'file.delete',
  'config.get',
  'config.approveVersion',
  'users.manage',
  'users.approve',
  'assignments.manage',
  'regions.import',
  'auditLog.list',
  'admin.purgeSeed',
] as const;

export type ContractAction = (typeof CONTRACT_ACTIONS)[number];

const GAS_URL = (import.meta.env.VITE_GAS_URL || '').trim();
export const IS_DEMO_MODE =
  (import.meta.env.VITE_DEMO_MODE ?? 'true').toLowerCase() !== 'false';
export const IS_LIVE_BACKEND = Boolean(GAS_URL);

const LOCAL_SIM_OVERRIDE_KEY = 'mutu_paud_local_sim_override_v1';

export function isLocalSimOverride(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(LOCAL_SIM_OVERRIDE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setLocalSimOverride(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (enabled) {
      window.sessionStorage.setItem(LOCAL_SIM_OVERRIDE_KEY, '1');
    } else {
      window.sessionStorage.removeItem(LOCAL_SIM_OVERRIDE_KEY);
    }
    clearReadCache();
  } catch {
    // ignore storage errors
  }
}


const SESSION_STORAGE_KEY = 'mutu_paud_360_session_v1';
const CACHE_TTL_MS = 45_000;

interface CacheEntry {
  expiresAt: number;
  response: GasResponseEnvelope<unknown>;
}

const readCache = new Map<string, CacheEntry>();

function generateIdemKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    const now = Date.now();
    for (let i = 0; i < 16; i += 1) {
      bytes[i] = (now + i * 31) & 0xff;
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function getStoredSession(): UserSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserSession;
  } catch {
    return null;
  }
}

export function setStoredSession(session: UserSession | null): void {
  try {
    if (!session) {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage quota errors in restricted preview frames
  }
}

export function clearReadCache(): void {
  readCache.clear();
}

// --- Local Simulation Store (Active when VITE_GAS_URL is empty / Innovathon Demo) ---
interface SimStore {
  session: UserSession | null;
  schools: SchoolRecord[];
  audits: AuditRecord[];
  queues: QueueRecord[];
  recipes: RecipeRecord[];
  actions: ActionItemRecord[];
  evidences: EvidenceFileRecord[];
  logs: AuditLogRecord[];
  config: AppConfigRecord;
  users: { user_id: string; username: string; full_name: string; role: RoleCode; active: boolean; status?: 'ACTIVE' | 'PENDING' | 'REJECTED'; meta_detail?: string }[];
  assignments: { assignment_id: string; user_name: string; role: RoleCode; scope: string }[];
}

function buildFreshSimStore(initialRole: RoleCode = 'PENGAWAS'): SimStore {
  return {
    session: createDemoSessionForRole(initialRole),
    schools: createInitialDummySchools(),
    audits: createInitialDummyAudits(),
    queues: createInitialDummyQueues(),
    recipes: createInitialDummyRecipes(),
    actions: createInitialDummyActions(),
    evidences: [
      {
        file_id: 'EVD-DUMMY-001',
        school_id: 'DUMMY-TK-001',
        audit_id: 'AUD-DUMMY-001',
        file_name: 'rekap_observasi_kelas_agregat_dummy.pdf',
        mime_type: 'application/pdf',
        size_kb: 248,
        privacy_mode: 'PRIVATE',
        uploaded_by: 'Hj. Nurul Hidayah, S.Pd.AUD',
        uploaded_at: '2026-09-24T15:30:00+07:00',
        pii_checked: true,
      },
    ],
    logs: createInitialAuditLogs(),
    config: { ...DEFAULT_CONFIG },
    users: [
      { user_id: 'USR-ADMIN_DISPENDIK', username: 'demo_admin', full_name: 'Rina Kusuma, S.Pd.', role: 'ADMIN_DISPENDIK', active: true },
      { user_id: 'USR-KOORDINATOR', username: 'demo_koordinator', full_name: 'Drs. Hendra Wijaya, M.Pd.', role: 'KOORDINATOR', active: true },
      { user_id: 'USR-PENGAWAS', username: 'demo_pengawas', full_name: 'Dra. Siti Aminah, M.Pd.', role: 'PENGAWAS', active: true },
      { user_id: 'USR-KEPALA_TK', username: 'demo_kepala_tk', full_name: 'Hj. Nurul Hidayah, S.Pd.AUD', role: 'KEPALA_TK', active: true },
      { user_id: 'USR-PIMPINAN', username: 'demo_pimpinan', full_name: 'Ir. Bambang Prasetyo, M.M.', role: 'PIMPINAN', active: true },
    ],
    assignments: [
      { assignment_id: 'ASG-001', user_name: 'Dra. Siti Aminah, M.Pd.', role: 'PENGAWAS', scope: 'Wonokromo, Gubeng (DUMMY-TK-001..003)' },
      { assignment_id: 'ASG-002', user_name: 'Drs. Hendra Wijaya, M.Pd.', role: 'KOORDINATOR', scope: 'Wonokromo, Gubeng, Sukolilo, Rungkut' },
    ],
  };
}

let simStore: SimStore = buildFreshSimStore('PENGAWAS');

function appendSimLog(
  action: string,
  targetEntity: string,
  targetId: string,
  result: 'SUCCESS' | 'DENIED' | 'ERROR',
  detail: string
): void {
  const actor = simStore.session;
  simStore.logs.unshift({
    log_id: `LOG-${String(simStore.logs.length + 1).padStart(3, '0')}`,
    timestamp: new Date().toISOString(),
    actor_user_id: actor?.user_id ?? 'ANON',
    actor_name: actor?.full_name ?? 'Anonim',
    actor_role: actor?.role ?? 'KEPALA_TK',
    action,
    target_entity: targetEntity,
    target_id: targetId,
    result,
    detail,
    is_dummy: true,
  });
}

function simOk<T>(data: T): GasResponseEnvelope<T> {
  return {
    status: 'success',
    data,
    meta: {
      request_id: generateIdemKey(),
      timestamp: new Date().toISOString(),
      demo_mode: IS_DEMO_MODE,
      source: 'SIMULATION',
    },
  };
}

function simErr<T = never>(code: string, message: string): GasResponseEnvelope<T> {
  return {
    status: 'error',
    error: { code, message },
    meta: {
      request_id: generateIdemKey(),
      timestamp: new Date().toISOString(),
      demo_mode: IS_DEMO_MODE,
      source: 'SIMULATION',
    },
  };
}

function computeDashboardSummary(session: UserSession): DashboardSummary {
  const visibleSchools =
    session.role === 'KEPALA_TK'
      ? simStore.schools.filter((s) => session.assigned_schools.includes(s.school_id))
      : simStore.schools.filter((s) => !s.is_archived);
  const schoolIds = new Set(visibleSchools.map((s) => s.school_id));
  const visibleAudits = simStore.audits.filter((a) => schoolIds.has(a.school_id));
  const visibleQueues = simStore.queues.filter((q) => schoolIds.has(q.school_id));
  const visibleActions = simStore.actions.filter((a) => schoolIds.has(a.school_id));

  const validIkm = visibleAudits.filter((a) => a.ikm_raw !== null && a.status === 'VALID');
  const validIkl = visibleAudits.filter((a) => a.ikl_raw !== null);

  const avgIkm =
    validIkm.length > 0
      ? validIkm.reduce((acc, a) => acc + (a.ikm_raw ?? 0), 0) / validIkm.length
      : null;
  const avgIkl =
    validIkl.length > 0
      ? validIkl.reduce((acc, a) => acc + (a.ikl_raw ?? 0), 0) / validIkl.length
      : null;

  const crtRes = calculateCRT(visibleActions);
  const equity = calculateRegionalEquity(visibleQueues);

  const districts = Array.from(new Set(visibleSchools.map((s) => s.district_name)));
  const districtEquity = districts.map((d) => {
    const dSchools = visibleSchools.filter((s) => s.district_name === d);
    const dAudits = visibleAudits.filter((a) => a.district_name === d);
    const dIkm = dAudits.filter((a) => a.ikm_raw !== null && a.status === 'VALID');
    const dIkl = dAudits.filter((a) => a.ikl_raw !== null);
    return {
      district_name: d,
      total_schools: dSchools.length,
      avg_ikm: dIkm.length > 0 ? dIkm.reduce((s, x) => s + (x.ikm_raw ?? 0), 0) / dIkm.length : null,
      avg_ikl: dIkl.length > 0 ? dIkl.reduce((s, x) => s + (x.ikl_raw ?? 0), 0) / dIkl.length : null,
      p1_timely_percent: equity.byDistrict[d] ?? null,
      p0_count: dAudits.filter((a) => a.priority_level === 'P0').length,
      p1_count: dAudits.filter((a) => a.priority_level === 'P1').length,
    };
  });

  return {
    total_schools: visibleSchools.length,
    validated_audits: visibleAudits.filter((a) => a.status === 'VALID').length,
    avg_ikm: avgIkm,
    avg_ikl: avgIkl,
    crt_percent: crtRes.crt_percent,
    p0_count: visibleAudits.filter((a) => a.priority_level === 'P0').length,
    p1_count: visibleAudits.filter((a) => a.priority_level === 'P1').length,
    p2_count: visibleAudits.filter((a) => a.priority_level === 'P2').length,
    p3_count: visibleAudits.filter((a) => a.priority_level === 'P3').length,
    p4_count: visibleAudits.filter((a) => a.priority_level === 'P4').length,
    bv_count: visibleAudits.filter((a) => a.priority_level === 'BV').length,
    district_equity: districtEquity,
    equity_gap_pp: equity.equityGapPp,
    p1_timely_overall_percent: equity.overallP1TimelyPercent,
  };
}

function handleSimulatedAction<T>(
  action: ContractAction,
  payload: Record<string, unknown>
): GasResponseEnvelope<T> {
  const activeSession = getStoredSession() ?? simStore.session;
  simStore.session = activeSession;

  switch (action) {
    case 'schools.lookupByNpsn': {
      const npsn = String(payload.npsn || '').replace(/\D/g, '').trim();
      if (npsn.length !== 8) {
        return simErr('VALIDATION_ERROR', 'NPSN harus terdiri dari 8 angka.');
      }
      const match = simStore.schools.find((s) => s.npsn === npsn);
      if (!match) {
        return simErr(
          'NOT_FOUND',
          'NPSN tidak ditemukan di database pusat Dinas. Hubungi Admin Dinas untuk mendaftarkan satuan pendidikan Anda terlebih dahulu.'
        );
      }
      const alreadyRegistered = simStore.users.some(
        (u) => u.role === 'KEPALA_TK' && (u.meta_detail?.includes(npsn) || u.username.toLowerCase().includes(npsn)) && u.status !== 'REJECTED'
      );
      return simOk({
        found: true,
        already_registered: alreadyRegistered,
        school: {
          school_id: match.school_id,
          npsn: match.npsn,
          school_name: match.school_name,
          district_name: match.district_name,
          kelurahan: match.kelurahan,
          principal_name: match.principal_name,
        },
      } as unknown as T);
    }
    case 'auth.register': {
      const role = (payload.role as RoleCode) || 'KEPALA_TK';
      if (role !== 'KEPALA_TK') {
        return simErr('FORBIDDEN', 'Pendaftaran mandiri hanya dibuka untuk Kepala Satuan / Sekolah. Akun internal Dinas dibuat oleh Admin Dinas.');
      }
      const email = String(payload.email || '').trim().toLowerCase();
      const fullName = String(payload.full_name || '').trim();
      const passphrase = String(payload.passphrase || '');
      const npsn = String(payload.npsn || '').replace(/\D/g, '').trim();
      if (!email || !email.includes('@') || !fullName || passphrase.length < 8) {
        return simErr('VALIDATION_ERROR', 'Nama lengkap, email valid, dan kata sandi minimal 8 karakter wajib diisi.');
      }
      if (npsn.length !== 8) {
        return simErr('VALIDATION_ERROR', 'NPSN (8 angka) wajib diisi dan harus terdaftar di database pusat Dinas.');
      }
      const centralSchool = simStore.schools.find((s) => s.npsn === npsn);
      if (!centralSchool) {
        return simErr('NOT_FOUND', 'NPSN tidak terdaftar di database pusat Dinas. Pastikan NPSN benar atau hubungi Admin Dinas.');
      }
      if (simStore.users.some((u) => u.username.toLowerCase() === email)) {
        return simErr('CONFLICT', 'Alamat email ini sudah terdaftar.');
      }
      const userId = `USR-REG-${String(simStore.users.length + 1).padStart(3, '0')}`;
      simStore.users.unshift({
        user_id: userId,
        username: email,
        full_name: fullName,
        role: 'KEPALA_TK',
        active: false,
        status: 'PENDING',
        meta_detail: `NPSN ${npsn} • ${centralSchool.school_name} • ${String(payload.district_name || centralSchool.district_name)}, ${String(payload.kelurahan || centralSchool.kelurahan)} (${String(payload.postal_code || '')})`,
      });
      appendSimLog('auth.register', 'master_pengguna', userId, 'SUCCESS', `Pendaftaran Kepala Satuan ${fullName} (${centralSchool.school_name})`);
      return simOk({ user_id: userId, status: 'PENDING', school_name: centralSchool.school_name } as unknown as T);
    }
    case 'auth.login': {
      const email = String(payload.email || payload.username || '').trim().toLowerCase();
      const emailToRole: Record<string, RoleCode> = {
        'admin@dispendik.surabaya.go.id': 'ADMIN_DISPENDIK',
        'koordinator@dispendik.surabaya.go.id': 'KOORDINATOR',
        'pengawas@dispendik.surabaya.go.id': 'PENGAWAS',
        'kepala.tk@harapanbunda.sch.id': 'KEPALA_TK',
        'pimpinan@dispendik.surabaya.go.id': 'PIMPINAN',
      };
      const role = (payload.role as RoleCode) || emailToRole[email] || 'PENGAWAS';
      const session = createDemoSessionForRole(role);
      if (email) {
        session.username = email;
      }
      simStore.session = session;
      setStoredSession(session);
      appendSimLog('auth.login', 'sessions', session.user_id, 'SUCCESS', `Masuk sebagai ${role}`);
      return simOk({ session } as unknown as T);
    }
    case 'auth.logout': {
      appendSimLog('auth.logout', 'sessions', activeSession?.user_id ?? 'NONE', 'SUCCESS', 'Keluar sesi');
      simStore.session = null;
      setStoredSession(null);
      clearReadCache();
      return simOk({ logged_out: true } as unknown as T);
    }
    case 'auth.verifyPin': {
      const pin = String(payload.pin || '');
      if (pin === '3602026' || pin === '123456') {
        const token = `PIN-${generateIdemKey()}`;
        return simOk({ verified: true, pin_token: token, stepUpToken: token } as unknown as T);
      }
      return simErr('INVALID_PIN', 'Kode pengesahan tidak valid. Periksa kembali 6 angka kode Anda.');
    }
    case 'demo.switchRole': {
      if (!IS_DEMO_MODE && !isLocalSimOverride()) {
        return simErr('FORBIDDEN', 'Mode Simulasi Peran dinonaktifkan di lingkungan produksi.');
      }
      const targetRole = (payload.role as RoleCode) || 'PENGAWAS';
      const session = createDemoSessionForRole(targetRole);
      simStore.session = session;
      setStoredSession(session);
      clearReadCache();
      appendSimLog('demo.switchRole', 'demo', targetRole, 'SUCCESS', `Simulasi beralih ke peran ${targetRole}`);
      return simOk({ session } as unknown as T);
    }
    case 'demo.resetSeed': {
      if (!IS_DEMO_MODE && !isLocalSimOverride()) {
        return simErr('FORBIDDEN', 'Reset seed hanya diizinkan pada Mode Simulasi.');
      }
      const role = activeSession?.role ?? 'PENGAWAS';
      simStore = buildFreshSimStore(role);
      setStoredSession(simStore.session);
      clearReadCache();
      appendSimLog('demo.resetSeed', 'demo', 'SEED', 'SUCCESS', 'Dataset simulasi DUMMY-TK-* direset ke kondisi awal SRS.');
      return simOk({ reset: true, session: simStore.session } as unknown as T);
    }
    case 'dashboard.summary': {
      if (!activeSession) return simErr('UNAUTHORIZED', 'Sesi belum aktif.');
      return simOk(computeDashboardSummary(activeSession) as unknown as T);
    }
    case 'schools.list': {
      if (!activeSession) return simErr('UNAUTHORIZED', 'Sesi belum aktif.');
      const list =
        activeSession.role === 'KEPALA_TK'
          ? simStore.schools.filter((s) => activeSession.assigned_schools.includes(s.school_id))
          : simStore.schools.filter((s) => !s.is_archived);
      return simOk({ items: list } as unknown as T);
    }
    case 'schools.get': {
      if (!activeSession) return simErr('UNAUTHORIZED', 'Sesi belum aktif.');
      const schoolId = String(payload.school_id || '');
      const check = canRoleAccessSchool({
        role: activeSession.role,
        assignedSchools: activeSession.assigned_schools,
        targetSchoolId: schoolId,
      });
      if (!check.allowed) {
        appendSimLog('schools.get', 'schools', schoolId, 'DENIED', check.reason ?? 'Forbidden');
        return simErr('FORBIDDEN', check.reason ?? 'Akses sekolah ditolak.');
      }
      const found = simStore.schools.find((s) => s.school_id === schoolId);
      if (!found) return simErr('NOT_FOUND', 'Satuan TK tidak ditemukan.');
      return simOk({ school: found } as unknown as T);
    }
    case 'schools.create': {
      if (!activeSession || activeSession.role !== 'ADMIN_DISPENDIK') {
        return simErr('FORBIDDEN', 'Hanya ADMIN_DISPENDIK yang dapat menambah data satuan TK.');
      }
      const nextNum = simStore.schools.length + 1;
      const newSchool: SchoolRecord = {
        school_id: `DUMMY-TK-${String(nextNum).padStart(3, '0')}`,
        npsn: String(payload.npsn || `DUMMY-205600${nextNum}`),
        school_name: String(payload.school_name || 'TK Baru (Dummy)'),
        district_id: 'KEC-WNK',
        district_name: String(payload.district_name || 'Wonokromo'),
        kelurahan: String(payload.kelurahan || 'Darmo'),
        status_lembaga: (payload.status_lembaga as 'Negeri' | 'Swasta') || 'Swasta',
        address: String(payload.address || 'Surabaya'),
        principal_name: String(payload.principal_name || '-'),
        phone: String(payload.phone || '-'),
        teacher_count: Number(payload.teacher_count || 0),
        student_count: Number(payload.student_count || 0),
        rombel_count: Number(payload.rombel_count || 0),
        is_dummy: true,
        is_archived: false,
        updated_at: new Date().toISOString(),
      };
      simStore.schools.unshift(newSchool);
      appendSimLog('schools.create', 'schools', newSchool.school_id, 'SUCCESS', `Tambah satuan ${newSchool.school_name}`);
      return simOk({ school: newSchool } as unknown as T);
    }
    case 'schools.update': {
      if (!activeSession || !['ADMIN_DISPENDIK', 'KEPALA_TK'].includes(activeSession.role)) {
        return simErr('FORBIDDEN', 'Peran Anda tidak diizinkan mengubah profil TK.');
      }
      const schoolId = String(payload.school_id || '');
      const check = canRoleAccessSchool({
        role: activeSession.role,
        assignedSchools: activeSession.assigned_schools,
        targetSchoolId: schoolId,
      });
      if (!check.allowed) return simErr('FORBIDDEN', check.reason ?? 'Akses ditolak.');
      const idx = simStore.schools.findIndex((s) => s.school_id === schoolId);
      if (idx === -1) return simErr('NOT_FOUND', 'Sekolah tidak ditemukan.');
      simStore.schools[idx] = {
        ...simStore.schools[idx],
        principal_name: String(payload.principal_name ?? simStore.schools[idx].principal_name),
        phone: String(payload.phone ?? simStore.schools[idx].phone),
        teacher_count: Number(payload.teacher_count ?? simStore.schools[idx].teacher_count),
        student_count: Number(payload.student_count ?? simStore.schools[idx].student_count),
        rombel_count: Number(payload.rombel_count ?? simStore.schools[idx].rombel_count),
        address: String(payload.address ?? simStore.schools[idx].address),
        updated_at: new Date().toISOString(),
      };
      appendSimLog('schools.update', 'schools', schoolId, 'SUCCESS', 'Pembaruan profil satuan TK.');
      return simOk({ school: simStore.schools[idx] } as unknown as T);
    }
    case 'schools.archive': {
      if (!activeSession || activeSession.role !== 'ADMIN_DISPENDIK') {
        return simErr('FORBIDDEN', 'Hanya ADMIN_DISPENDIK yang dapat mengarsipkan satuan TK.');
      }
      const schoolId = String(payload.school_id || '');
      const found = simStore.schools.find((s) => s.school_id === schoolId);
      if (!found) return simErr('NOT_FOUND', 'Sekolah tidak ditemukan.');
      found.is_archived = true;
      appendSimLog('schools.archive', 'schools', schoolId, 'SUCCESS', 'Arsipkan satuan TK.');
      return simOk({ archived: true } as unknown as T);
    }
    case 'indicators.list': {
      return simOk({
        qpi: QPI_INDICATORS,
        ikl: IKL_INDICATORS,
        equity: EQUITY_INDICATORS,
      } as unknown as T);
    }
    case 'audits.list': {
      if (!activeSession) return simErr('UNAUTHORIZED', 'Sesi belum aktif.');
      const items =
        activeSession.role === 'KEPALA_TK'
          ? simStore.audits.filter((a) => activeSession.assigned_schools.includes(a.school_id))
          : simStore.audits;
      return simOk({ items } as unknown as T);
    }
    case 'audits.get': {
      if (!activeSession) return simErr('UNAUTHORIZED', 'Sesi belum aktif.');
      const auditId = String(payload.audit_id || '');
      const audit = simStore.audits.find((a) => a.audit_id === auditId);
      if (!audit) return simErr('NOT_FOUND', 'Audit tidak ditemukan.');
      const check = canRoleAccessSchool({
        role: activeSession.role,
        assignedSchools: activeSession.assigned_schools,
        targetSchoolId: audit.school_id,
      });
      if (!check.allowed) return simErr('FORBIDDEN', check.reason ?? 'Akses ditolak.');
      return simOk({ audit } as unknown as T);
    }
    case 'audits.saveDraft':
    case 'audits.computePreview':
    case 'audits.submitValidation': {
      if (!activeSession || !['PENGAWAS', 'KEPALA_TK'].includes(activeSession.role)) {
        return simErr('FORBIDDEN', 'Hanya PENGAWAS atau KEPALA_TK yang dapat mengisi/menghitung audit.');
      }
      const auditId = String(payload.audit_id || '');
      const idx = simStore.audits.findIndex((a) => a.audit_id === auditId);
      if (idx === -1) return simErr('NOT_FOUND', 'Audit tidak ditemukan.');
      const target = simStore.audits[idx];
      const check = canRoleAccessSchool({
        role: activeSession.role,
        assignedSchools: activeSession.assigned_schools,
        targetSchoolId: target.school_id,
      });
      if (!check.allowed) return simErr('FORBIDDEN', check.reason ?? 'Akses ditolak.');

      const wasValid = target.status === 'VALID' && action !== 'audits.computePreview';
      const merged: AuditRecord = evaluateAuditSnapshot({
        ...target,
        audit_origin: activeSession.role === 'KEPALA_TK' ? 'SELF_ASSESSMENT' : 'SUPERVISOR_AUDIT',
        config_version_id: target.config_version_id ?? 'DISPENDIK-02-v1.0',
        validated_by: wasValid ? undefined : target.validated_by,
        validated_at: wasValid ? undefined : target.validated_at,
        q_scores: (payload.q_scores as Record<string, 0 | 1 | 2 | 3 | null>) ?? target.q_scores,
        h_scores: (payload.h_scores as Record<string, 0 | 1 | 2 | 3 | null>) ?? target.h_scores,
        e_scores: payload.e_scores
          ? { ...target.e_scores, ...(payload.e_scores as Record<string, 0 | 1 | 2 | 3 | null>) }
          : target.e_scores,
        notes: String(payload.notes ?? target.notes),
        status:
          action === 'audits.submitValidation'
            ? 'MENUNGGU_VALIDASI'
            : action === 'audits.saveDraft'
            ? 'DRAFT'
            : target.status,
        updated_at: new Date().toISOString(),
      });

      if (action !== 'audits.computePreview') {
        simStore.audits[idx] = merged;
        if (wasValid) {
          appendSimLog('audits.invalidate', 'audit_headers', auditId, 'SUCCESS', 'Perubahan skor membatalkan validasi sebelumnya (wajib validasi ulang).');
        }
        appendSimLog(action, 'audit_headers', auditId, 'SUCCESS', `Status audit: ${merged.status} (${merged.audit_origin})`);
      }
      return simOk({ audit: merged } as unknown as T);
    }
    case 'audits.validate': {
      if (!activeSession) return simErr('UNAUTHORIZED', 'Sesi belum aktif.');
      const roleCheck = canRoleValidateAudit(activeSession.role);
      if (!roleCheck.allowed) {
        appendSimLog('audits.validate', 'audit_headers', String(payload.audit_id || ''), 'DENIED', roleCheck.reason ?? 'Forbidden');
        return simErr('FORBIDDEN', roleCheck.reason ?? 'Validasi ditolak.');
      }
      const auditId = String(payload.audit_id || '');
      const decision = String(payload.decision || 'APPROVE');
      const reason = String(payload.reason || '').trim();
      const idx = simStore.audits.findIndex((a) => a.audit_id === auditId);
      if (idx === -1) return simErr('NOT_FOUND', 'Audit tidak ditemukan.');
      if (decision === 'REVISE' && !reason) {
        return simErr('VALIDATION_ERROR', 'Alasan revisi wajib diisi saat mengembalikan audit.');
      }
      const nextStatus = decision === 'APPROVE' ? 'VALID' : 'REVISI';
      const updated = evaluateAuditSnapshot({
        ...simStore.audits[idx],
        status: nextStatus,
        validated_by: decision === 'APPROVE' ? activeSession.full_name : undefined,
        validated_at: decision === 'APPROVE' ? new Date().toISOString() : undefined,
        revision_reason: decision === 'REVISE' ? reason : undefined,
        updated_at: new Date().toISOString(),
      });
      simStore.audits[idx] = updated;
      appendSimLog('audits.validate', 'audit_headers', auditId, 'SUCCESS', `Keputusan validasi: ${nextStatus}`);
      return simOk({ audit: updated } as unknown as T);
    }
    case 'audits.escalateP0': {
      if (!activeSession || !['PENGAWAS', 'KOORDINATOR', 'KEPALA_TK'].includes(activeSession.role)) {
        return simErr('FORBIDDEN', 'Peran ini tidak dapat memicu eskalasi P0.');
      }
      const auditId = String(payload.audit_id || '');
      const reason = String(payload.reason || '').trim();
      if (!reason) return simErr('VALIDATION_ERROR', 'Alasan keselamatan/perlindungan P0 wajib diisi.');
      const idx = simStore.audits.findIndex((a) => a.audit_id === auditId);
      if (idx === -1) return simErr('NOT_FOUND', 'Audit tidak ditemukan.');
      const updated = evaluateAuditSnapshot({
        ...simStore.audits[idx],
        p0_flag: true,
        p0_reason: reason,
        e_scores: { ...simStore.audits[idx].e_scores, E01: 3 },
        status: 'ESKALASI_P0',
        updated_at: new Date().toISOString(),
      });
      simStore.audits[idx] = updated;
      appendSimLog('audits.escalateP0', 'audit_headers', auditId, 'SUCCESS', `Eskalasi P0: ${reason}`);
      return simOk({ audit: updated } as unknown as T);
    }
    case 'priority.list': {
      if (!activeSession) return simErr('UNAUTHORIZED', 'Sesi belum aktif.');
      const items =
        activeSession.role === 'KEPALA_TK'
          ? simStore.queues.filter((q) => activeSession.assigned_schools.includes(q.school_id))
          : simStore.queues;
      return simOk({ items } as unknown as T);
    }
    case 'priority.overrideQueue': {
      if (!activeSession || activeSession.role !== 'KOORDINATOR') {
        appendSimLog('priority.overrideQueue', 'priority_queue', String(payload.queue_id || ''), 'DENIED', 'Hanya KOORDINATOR yang boleh melakukan override.');
        return simErr('FORBIDDEN', 'FORBIDDEN: Hanya KOORDINATOR yang berwenang melakukan override antrean.');
      }
      const queueId = String(payload.queue_id || '');
      const reason = String(payload.reason || '').trim();
      const newPrio = payload.priority_level as PriorityLevel;
      if (!reason) return simErr('VALIDATION_ERROR', 'Alasan override wajib diisi.');
      const idx = simStore.queues.findIndex((q) => q.queue_id === queueId);
      if (idx === -1) return simErr('NOT_FOUND', 'Antrean tidak ditemukan.');
      const q = simStore.queues[idx];
      const math = calculateQueueSla({
        priority: newPrio,
        queueEntryDate: q.queue_entry_date,
        firstCoachingDate: q.first_coaching_date,
        evalDate: q.eval_date,
      });
      simStore.queues[idx] = {
        ...q,
        priority_level: newPrio,
        override_priority: newPrio,
        override_reason: reason,
        override_by: activeSession.full_name,
        sla_days: math.sla_days,
        due_date: math.due_date,
        overdue_days: math.overdue_days,
        sla_ratio_percent: math.sla_ratio_percent,
        e05_score: math.e05_score,
      };
      appendSimLog('priority.overrideQueue', 'priority_queue', queueId, 'SUCCESS', `Override ke ${newPrio}: ${reason}`);
      return simOk({ queue: simStore.queues[idx] } as unknown as T);
    }
    case 'recipes.bankList': {
      return simOk({ bank: RECIPE_BANK, recipes: simStore.recipes } as unknown as T);
    }
    case 'recipes.generateDraft': {
      if (!activeSession || activeSession.role !== 'PENGAWAS') {
        return simErr('FORBIDDEN', 'Hanya PENGAWAS yang dapat membangkitkan draf resep mutu.');
      }
      return simOk({ recipes: simStore.recipes } as unknown as T);
    }
    case 'recipes.approve': {
      if (!activeSession || activeSession.role !== 'PENGAWAS') {
        return simErr('FORBIDDEN', 'Hanya PENGAWAS yang dapat menyetujui resep mutu.');
      }
      const recipeId = String(payload.recipe_id || '');
      const idx = simStore.recipes.findIndex((r) => r.recipe_id === recipeId);
      if (idx === -1) return simErr('NOT_FOUND', 'Resep tidak ditemukan.');
      simStore.recipes[idx] = {
        ...simStore.recipes[idx],
        status: 'DISETUJUI_PENGAWAS',
        approved_by: activeSession.full_name,
        approved_at: new Date().toISOString(),
      };
      appendSimLog('recipes.approve', 'recipe_plans', recipeId, 'SUCCESS', 'Resep mutu disetujui Pengawas.');
      return simOk({ recipe: simStore.recipes[idx] } as unknown as T);
    }
    case 'recipes.assignCoaching': {
      if (!activeSession || !['KOORDINATOR', 'ADMIN_DISPENDIK'].includes(activeSession.role)) {
        return simErr('FORBIDDEN', 'Hanya Koordinator atau Admin Dinas yang dapat merangkai dan menerapkan resep pembinaan.');
      }
      const schoolId = String(payload.school_id || '');
      const auditId = String(payload.audit_id || '');
      const school = simStore.schools.find((s) => s.school_id === schoolId);
      const schoolName = String(payload.school_name || school?.school_name || 'Satuan Pendidikan');
      const title = String(payload.title || 'Paket Pembinaan 30 Hari').trim();
      const steps = Array.isArray(payload.steps) ? (payload.steps as string[]).filter((s) => String(s).trim()) : [];
      if (!schoolId || steps.length === 0) {
        return simErr('VALIDATION_ERROR', 'Pilih satuan pendidikan dan minimal satu langkah pembinaan.');
      }
      const targetDays = Number(payload.target_days || 30);
      const dueDate = new Date(Date.now() + targetDays * 86400000).toISOString().slice(0, 10);
      const mentorName = String(payload.owner_name || activeSession.full_name);
      const created: ActionItemRecord[] = steps.map((stepTitle, idx) => ({
        action_id: `ACT-COACH-${Date.now()}-${idx + 1}`,
        recipe_id: `REC-COACH-${Date.now()}`,
        audit_id: auditId,
        school_id: schoolId,
        school_name: schoolName,
        recipe_code: `COACH-${idx + 1}`,
        title: String(stepTitle).trim(),
        actor_code: mentorName,
        due_date: dueDate,
        execution_status: 'disetujui',
        verification_status: 'V0',
        achievement_score: null,
        executor_user_id: activeSession.user_id,
        executor_name: school?.principal_name || 'Kepala Satuan',
        evidence_note: `Paket Pembinaan: ${title} • Pendamping: ${mentorName}`,
        evidence_privacy: 'PRIVATE',
        is_dummy: false,
        updated_at: new Date().toISOString(),
      }));
      simStore.actions = [...created, ...simStore.actions];
      appendSimLog('recipes.assignCoaching', 'actions', schoolId, 'SUCCESS', `Menerapkan ${created.length} langkah pembinaan (${title}) ke ${schoolName}.`);
      return simOk({ created_count: created.length, items: created } as unknown as T);
    }
    case 'recipes.saveBank': {
      if (!activeSession || activeSession.role !== 'ADMIN_DISPENDIK') {
        return simErr('FORBIDDEN', 'Hanya Admin Dinas yang dapat menambah templat Bank Resep.');
      }
      const title = String(payload.title || '').trim();
      const actionSummary = String(payload.action_steps || payload.action_summary || '').trim();
      if (!title || !actionSummary) {
        return simErr('VALIDATION_ERROR', 'Judul resep dan langkah aksi wajib diisi.');
      }
      const newItem = {
        code: `REC-ADM-${RECIPE_BANK.length + 1}`,
        domain: (String(payload.domain || 'QPI') as 'QPI' | 'IKL' | 'EKUITAS'),
        trigger_indicator: String(payload.target_indicator || 'Q01'),
        title,
        action_summary: actionSummary,
        target_days: Number(payload.estimated_days || 30),
        actor_code: String(payload.actor_code || 'Kepala Satuan & Pengawas'),
      };
      RECIPE_BANK.unshift(newItem);
      appendSimLog('recipes.saveBank', 'bank_resep', newItem.code, 'SUCCESS', `Menambahkan templat Bank Resep: ${title}`);
      return simOk({ item: newItem, bank: RECIPE_BANK } as unknown as T);
    }
    case 'actions.list': {
      if (!activeSession) return simErr('UNAUTHORIZED', 'Sesi belum aktif.');
      const items =
        activeSession.role === 'KEPALA_TK'
          ? simStore.actions.filter((a) => activeSession.assigned_schools.includes(a.school_id))
          : simStore.actions;
      return simOk({ items } as unknown as T);
    }
    case 'actions.updateProgress': {
      if (!activeSession || !['KEPALA_TK', 'PENGAWAS'].includes(activeSession.role)) {
        return simErr('FORBIDDEN', 'Hanya KEPALA_TK atau PENGAWAS yang dapat memperbarui progres aksi.');
      }
      const actionId = String(payload.action_id || '');
      const idx = simStore.actions.findIndex((a) => a.action_id === actionId);
      if (idx === -1) return simErr('NOT_FOUND', 'Aksi tidak ditemukan.');
      simStore.actions[idx] = {
        ...simStore.actions[idx],
        execution_status: (payload.execution_status as ActionItemRecord['execution_status']) ?? simStore.actions[idx].execution_status,
        evidence_note: String(payload.evidence_note ?? simStore.actions[idx].evidence_note),
        evidence_file_name: String(payload.evidence_file_name ?? simStore.actions[idx].evidence_file_name ?? ''),
        updated_at: new Date().toISOString(),
      };
      appendSimLog('actions.updateProgress', 'action_items', actionId, 'SUCCESS', `Progres diperbarui: ${simStore.actions[idx].execution_status}`);
      return simOk({ action: simStore.actions[idx] } as unknown as T);
    }
    case 'verification.submit': {
      if (!activeSession) return simErr('UNAUTHORIZED', 'Sesi belum aktif.');
      const actionId = String(payload.action_id || '');
      const targetV = payload.verification_status as VerificationStatus;
      const score = Number(payload.achievement_score) as 0 | 1 | 2 | 3;
      const idx = simStore.actions.findIndex((a) => a.action_id === actionId);
      if (idx === -1) return simErr('NOT_FOUND', 'Aksi tidak ditemukan.');

      const guard = canVerifyAction({
        verifierRole: activeSession.role,
        verifierUserId: activeSession.user_id,
        action: simStore.actions[idx],
        targetVerification: targetV,
      });
      if (!guard.allowed) {
        appendSimLog('verification.submit', 'verifications', actionId, 'DENIED', guard.reason ?? 'Forbidden');
        return simErr('FORBIDDEN', guard.reason ?? 'Verifikasi ditolak.');
      }

      simStore.actions[idx] = {
        ...simStore.actions[idx],
        verification_status: targetV,
        achievement_score: score,
        execution_status:
          targetV === 'V4' ? 'selesai' : targetV === 'V5' ? 'revisi' : 'pemeriksaan',
        verifier_user_id: activeSession.user_id,
        verifier_name: activeSession.full_name,
        reopen_reason: targetV === 'V5' ? String(payload.reason || 'Dibuka ulang oleh Pengawas') : undefined,
        updated_at: new Date().toISOString(),
      };
      appendSimLog('verification.submit', 'verifications', actionId, 'SUCCESS', `Verifikasi ${targetV}, skor capaian ${score}`);
      return simOk({ action: simStore.actions[idx] } as unknown as T);
    }
    case 'passport.getBySchool': {
      if (!activeSession) return simErr('UNAUTHORIZED', 'Sesi belum aktif.');
      const schoolId = String(payload.school_id || activeSession.assigned_schools[0] || 'DUMMY-TK-001');
      const check = canRoleAccessSchool({
        role: activeSession.role,
        assignedSchools: activeSession.assigned_schools,
        targetSchoolId: schoolId,
      });
      if (!check.allowed) return simErr('FORBIDDEN', check.reason ?? 'Akses paspor ditolak.');
      const school = simStore.schools.find((s) => s.school_id === schoolId) ?? simStore.schools[0];
      const audits = simStore.audits.filter((a) => a.school_id === school.school_id);
      const actions = simStore.actions.filter((a) => a.school_id === school.school_id);
      const crt = calculateCRT(actions);
      return simOk({ school, audits, actions, crt } as unknown as T);
    }
    case 'reports.export': {
      if (!activeSession || activeSession.role === 'KEPALA_TK') {
        return simErr('FORBIDDEN', 'Ekspor laporan agregat hanya untuk Admin, Koordinator, Pengawas, atau Pimpinan.');
      }
      appendSimLog('reports.export', 'reports', String(payload.format || 'CSV'), 'SUCCESS', 'Ekspor laporan agregat (DATA DUMMY).');
      return simOk({
        generated_at: new Date().toISOString(),
        data_label: 'DATA DUMMY — MODE SIMULASI',
        formula_version: simStore.config.formula_version,
        row_count: simStore.audits.length,
      } as unknown as T);
    }
    case 'file.ticket': {
      return simOk({ ticket_id: `TKT-${generateIdemKey()}`, privacy_mode: 'PRIVATE' } as unknown as T);
    }
    case 'file.upload': {
      if (!activeSession || !['PENGAWAS', 'KEPALA_TK'].includes(activeSession.role)) {
        return simErr('FORBIDDEN', 'Hanya Pengawas atau Kepala TK yang dapat mengunggah bukti.');
      }
      if (!payload.ticket) {
        return simErr('VALIDATION_ERROR', 'Tiket unggah belum diterbitkan. Ulangi proses unggah.');
      }
      if (!payload.is_anonymized_confirmed && !payload.pii_checked) {
        return simErr('VALIDATION_ERROR', 'Wajib memastikan berkas tidak memuat data pribadi anak.');
      }
      if (!payload.base64_data) {
        return simErr('VALIDATION_ERROR', 'Isi berkas kosong. Pilih ulang berkas bukti.');
      }
      const evd: EvidenceFileRecord = {
        file_id: `EVD-${generateIdemKey().slice(0, 8)}`,
        school_id: String(payload.school_id || 'DUMMY-TK-001'),
        audit_id: payload.audit_id ? String(payload.audit_id) : undefined,
        action_id: payload.action_id ? String(payload.action_id) : undefined,
        file_name: String(payload.file_name || 'bukti_agregat.pdf'),
        mime_type: String(payload.mime_type || 'application/pdf'),
        size_kb: Number(payload.size_kb || 120),
        privacy_mode: 'PRIVATE',
        uploaded_by: activeSession.full_name,
        uploaded_at: new Date().toISOString(),
        pii_checked: Boolean(payload.pii_checked),
      };
      simStore.evidences.unshift(evd);
      appendSimLog('file.upload', 'evidence_files', evd.file_id, 'SUCCESS', `Unggah bukti PRIVATE: ${evd.file_name}`);
      return simOk({ file: evd } as unknown as T);
    }
    case 'file.delete': {
      if (!activeSession || !['ADMIN_DISPENDIK', 'PENGAWAS'].includes(activeSession.role)) {
        return simErr('FORBIDDEN', 'Hanya ADMIN_DISPENDIK atau PENGAWAS yang dapat menghapus bukti.');
      }
      const fileId = String(payload.file_id || '');
      simStore.evidences = simStore.evidences.filter((e) => e.file_id !== fileId);
      appendSimLog('file.delete', 'evidence_files', fileId, 'SUCCESS', 'Hapus berkas bukti.');
      return simOk({ deleted: true } as unknown as T);
    }
    case 'config.get': {
      return simOk({
        config: simStore.config,
        users: simStore.users,
        assignments: simStore.assignments,
      } as unknown as T);
    }
    case 'config.approveVersion': {
      if (!activeSession || activeSession.role !== 'ADMIN_DISPENDIK') {
        return simErr('FORBIDDEN', 'Hanya ADMIN_DISPENDIK yang dapat mengesahkan versi konfigurasi.');
      }
      const nextWeights = (payload.weights as AppConfigRecord['weights'] | undefined) ?? simStore.config.weights;
      const nextSla = (payload.sla_days as AppConfigRecord['sla_days'] | undefined) ?? simStore.config.sla_days;
      simStore.config = {
        ...simStore.config,
        config_version: String(payload.config_version || 'SRS-1.0.1'),
        weights: nextWeights,
        sla_days: nextSla,
        approved_by: activeSession.full_name,
        approved_at: new Date().toISOString(),
      };
      appendSimLog('config.approveVersion', 'config_versions', simStore.config.config_version, 'SUCCESS', 'Bobot, batas waktu, dan versi konfigurasi disahkan.');
      return simOk({ config: simStore.config } as unknown as T);
    }
    case 'users.manage': {
      if (!activeSession || activeSession.role !== 'ADMIN_DISPENDIK') {
        return simErr('FORBIDDEN', 'Hanya ADMIN_DISPENDIK yang dapat mengelola pengguna.');
      }
      const op = String(payload.operation || 'list').toLowerCase();
      if (op === 'create') {
        const email = String(payload.email || '').trim().toLowerCase();
        const fullName = String(payload.full_name || '').trim();
        const role = String(payload.role || 'PENGAWAS').trim().toUpperCase() as RoleCode;
        if (!email || !fullName) {
          return simErr('VALIDATION_ERROR', 'Nama lengkap dan alamat email wajib diisi.');
        }
        if (simStore.users.some((u) => u.username.toLowerCase() === email)) {
          return simErr('CONFLICT', 'Alamat email sudah terdaftar.');
        }
        const newUser = {
          user_id: `USR-${Date.now().toString().slice(-6)}`,
          username: email,
          full_name: fullName,
          role,
          active: true,
          status: 'ACTIVE' as const,
          meta_detail: String(payload.meta_detail || 'Dibuat oleh Admin Master'),
        };
        simStore.users = [newUser, ...simStore.users];
        appendSimLog('users.manage', 'users', newUser.user_id, 'SUCCESS', `Admin menambahkan akun ${fullName} (${role}).`);
        return simOk({ user: newUser, users: simStore.users } as unknown as T);
      }
      if (op === 'toggle_active') {
        const userId = String(payload.user_id || '');
        const idx = simStore.users.findIndex((u) => u.user_id === userId);
        if (idx === -1) return simErr('NOT_FOUND', 'Pengguna tidak ditemukan.');
        const nextActive = !simStore.users[idx].active;
        simStore.users[idx] = {
          ...simStore.users[idx],
          active: nextActive,
          status: nextActive ? 'ACTIVE' : 'REJECTED',
        };
        appendSimLog('users.manage', 'users', userId, 'SUCCESS', `Status akun diubah menjadi ${nextActive ? 'Aktif' : 'Nonaktif'}.`);
        return simOk({ user: simStore.users[idx], users: simStore.users } as unknown as T);
      }
      if (op === 'reset_password') {
        const userId = String(payload.user_id || '');
        const idx = simStore.users.findIndex((u) => u.user_id === userId);
        if (idx === -1) return simErr('NOT_FOUND', 'Pengguna tidak ditemukan.');
        appendSimLog('users.manage', 'users', userId, 'SUCCESS', `Kata sandi akun ${simStore.users[idx].full_name} direset oleh Admin.`);
        return simOk({ reset: true, user_id: userId } as unknown as T);
      }
      return simOk({ users: simStore.users } as unknown as T);
    }
    case 'assignments.manage': {
      if (!activeSession || !['ADMIN_DISPENDIK', 'KOORDINATOR'].includes(activeSession.role)) {
        return simErr('FORBIDDEN', 'Hanya ADMIN_DISPENDIK atau KOORDINATOR yang dapat mengelola penugasan.');
      }
      return simOk({ assignments: simStore.assignments } as unknown as T);
    }
    case 'regions.import': {
      if (!activeSession || activeSession.role !== 'ADMIN_DISPENDIK') {
        return simErr('FORBIDDEN', 'Hanya ADMIN_DISPENDIK yang dapat mengimpor wilayah.');
      }
      return simOk({ imported: true } as unknown as T);
    }
    case 'auditLog.list': {
      if (!activeSession || !['ADMIN_DISPENDIK', 'PIMPINAN'].includes(activeSession.role)) {
        return simErr('FORBIDDEN', 'Log audit hanya dapat dilihat oleh ADMIN_DISPENDIK atau PIMPINAN.');
      }
      return simOk({ items: simStore.logs , evidences: simStore.evidences } as unknown as T);
    }
    case 'admin.purgeSeed': {
      if (!activeSession || activeSession.role !== 'ADMIN_DISPENDIK') {
        return simErr('FORBIDDEN', 'Hanya ADMIN_DISPENDIK yang dapat membersihkan data dummy.');
      }
      simStore.schools = simStore.schools.filter((s) => !s.is_dummy);
      appendSimLog('admin.purgeSeed', 'schools', 'DUMMY-ALL', 'SUCCESS', 'Data dummy dibersihkan.');
      return simOk({ purged: true } as unknown as T);
    }
    default: {
      return simErr('UNKNOWN_ACTION', `Aksi tidak dikenali: ${String(action)}`);
    }
  }
}

export async function callGasApi<T = unknown>(
  action: ContractAction,
  payload: Record<string, unknown> = {},
  options?: { useCache?: boolean; pinToken?: string }
): Promise<GasResponseEnvelope<T>> {
  const isReadAction =
    options?.useCache === true &&
    (action.endsWith('.list') || action.endsWith('.summary') || action === 'config.get');

  const cacheKey = `${action}:${JSON.stringify(payload)}`;
  if (isReadAction) {
    const cached = readCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.response as GasResponseEnvelope<T>;
    }
  }

  // Fallback to local simulation adapter when VITE_GAS_URL is not configured
  if (!IS_LIVE_BACKEND || isLocalSimOverride()) {
    const simulated = handleSimulatedAction<T>(action, payload);
    if (isReadAction && simulated.status === 'success') {
      readCache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, response: simulated });
    }
    return simulated;
  }

  const session = getStoredSession();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20_000);

  try {
    const response = await fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action,
        token: session?.token ?? null,
        pin_token: options?.pinToken ?? null,
        idem: generateIdemKey(),
        payload,
      }),
      signal: controller.signal,
    });

    const text = await response.text();
    let parsed: GasResponseEnvelope<T>;
    try {
      parsed = JSON.parse(text) as GasResponseEnvelope<T>;
    } catch {
      return {
        status: 'error',
        error: {
          code: 'INVALID_RESPONSE',
          message: 'Respons server Apps Script bukan JSON valid. Periksa deployment Web App .../exec.',
        },
      };
    }

    if (isReadAction && parsed.status === 'success') {
      readCache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, response: parsed });
    }
    if (!isReadAction && parsed.status === 'success') {
      clearReadCache();
    }
    if (action === 'auth.login' && parsed.status === 'success' && parsed.data) {
      const raw = parsed.data as Record<string, unknown>;
      if (!raw.session && raw.token) {
        const normalizedSession: UserSession = {
          user_id: String(raw.user_id || raw.sub || 'USR-LIVE'),
          username: String(raw.email || payload.email || ''),
          full_name: String(raw.full_name || raw.name || raw.email || 'Pengguna'),
          role: (raw.role as RoleCode) || 'PENGAWAS',
          assigned_districts: Array.isArray(raw.assigned_districts)
            ? (raw.assigned_districts as string[])
            : raw.district_id
              ? [String(raw.district_id)]
              : [],
          assigned_schools: Array.isArray(raw.assigned_schools)
            ? (raw.assigned_schools as string[])
            : raw.school_id
              ? [String(raw.school_id)]
              : [],
          token: String(raw.token),
          expires_at: String(raw.expires_at || new Date(Date.now() + 7200_000).toISOString()),
          is_demo_session: false,
        };
        setStoredSession(normalizedSession);
        return { ...parsed, data: { session: normalizedSession } as unknown as T };
      }
    }
    if (action === 'auth.verifyPin' && parsed.status === 'success' && parsed.data) {
      const raw = parsed.data as Record<string, unknown>;
      const tok = String(raw.stepUpToken || raw.pin_token || '');
      if (tok) {
        return { ...parsed, data: { verified: true, pin_token: tok, stepUpToken: tok } as unknown as T };
      }
    }
    return parsed;
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      status: 'error',
      error: {
        code: isAbort ? 'TIMEOUT' : 'NETWORK_ERROR',
        message: isAbort
          ? 'Permintaan ke Google Apps Script melebihi batas waktu 20 detik.'
          : 'Gagal terhubung ke server Google Apps Script. Periksa koneksi atau URL Web App.',
      },
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function uploadPrivateEvidence(params: {
  school_id: string;
  audit_id?: string;
  action_id?: string;
  file_name: string;
  mime_type: string;
  size_kb: number;
  base64_data: string;
  pii_checked: boolean;
}): Promise<GasResponseEnvelope<{ file?: EvidenceFileRecord; file_id?: string; file_url?: string }>> {
  const ticketRes = await callGasApi<{ ticket: string }>('file.ticket', {
    entity: params.action_id ? 'aksi_tindak_lanjut' : 'audit_bukti',
    entityId: params.action_id || params.audit_id || params.school_id,
  });
  if (ticketRes.status !== 'success' || !ticketRes.data?.ticket) {
    return {
      status: 'error',
      error: ticketRes.error ?? { code: 'TICKET_ERROR', message: 'Gagal menerbitkan tiket unggah.' },
    };
  }
  return callGasApi<{ file?: EvidenceFileRecord; file_id?: string; file_url?: string }>('file.upload', {
    ticket: ticketRes.data.ticket,
    school_id: params.school_id,
    audit_id: params.audit_id,
    action_id: params.action_id,
    file_name: params.file_name,
    mime_type: params.mime_type,
    size_kb: params.size_kb,
    base64_data: params.base64_data,
    is_anonymized_confirmed: params.pii_checked,
    pii_checked: params.pii_checked,
  });
}
