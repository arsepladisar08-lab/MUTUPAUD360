import type {
  ActionItemRecord,
  AuditRecord,
  PriorityLevel,
  QueueRecord,
  RoleCode,
  RuleConfigVersion,
  ScoreValue,
  VerificationStatus,
} from '../types/mutu';

export const QPI_DIMENSION_GROUPS = [
  { key: 'pendidik', label: 'Pendidik & Pembelajaran', weight: 30, codes: ['Q01', 'Q02', 'Q03', 'Q04'] },
  { key: 'tata_kelola', label: 'Tata Kelola & Kepemimpinan', weight: 20, codes: ['Q05', 'Q06', 'Q07', 'Q08'] },
  { key: 'sarana', label: 'Sarana, Lingkungan & Keselamatan', weight: 25, codes: ['Q09', 'Q10', 'Q11', 'Q12'] },
  { key: 'perkembangan', label: 'Perkembangan, Inklusi & Kemitraan', weight: 25, codes: ['Q13', 'Q14', 'Q15', 'Q16'] },
] as const;

export const IKL_CODES = ['H01', 'H02', 'H03', 'H04', 'H05', 'H06', 'H07', 'H08'] as const;

export const SLA_BY_PRIORITY: Record<'P1' | 'P2' | 'P3' | 'P4', number> = {
  P1: 30,
  P2: 60,
  P3: 90,
  P4: 180,
};

export const DEFAULT_RULE_CONFIG_V1: RuleConfigVersion = {
  version_id: 'DISPENDIK-02-v1.0',
  effective_date: '2026-07-01',
  weights: {
    pendidik: 30,
    tata_kelola: 20,
    sarana: 25,
    perkembangan: 25,
  },
  thresholds: {
    p4_max: 25,
    p3_max: 50,
    p2_max: 75,
  },
  sla_days: {
    P1: 30,
    P2: 60,
    P3: 90,
    P4: 180,
    BV_WORKDAYS: 7,
  },
  holidays: ['2026-12-25', '2027-01-01'],
  require_ikl_for_final_priority: false,
};

/**
 * Add business days in Asia/Jakarta (skipping Saturday, Sunday, and configured holidays).
 * Used for BV = 7 hari kerja SLA per PRD Bab 8 & 12.
 */
export function addBusinessDaysJakarta(
  startIso: string,
  workdays: number,
  holidays: string[] = DEFAULT_RULE_CONFIG_V1.holidays
): string {
  const [y, m, d] = startIso.split('-').map(Number);
  const cursor = new Date(Date.UTC(y, m - 1, d));
  const holidaySet = new Set(holidays);
  let added = 0;
  while (added < workdays) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    const dow = cursor.getUTCDay();
    const iso = cursor.toISOString().slice(0, 10);
    if (dow !== 0 && dow !== 6 && !holidaySet.has(iso)) {
      added += 1;
    }
  }
  return cursor.toISOString().slice(0, 10);
}

export interface IkmResult {
  ikm_raw: number | null;
  ikm_display: string;
  missing_codes: string[];
  dimension_averages: Record<string, number | null>;
}

/**
 * SRS Formula (zero intermediate rounding, display 2 decimals):
 * IKM = Sum(avg of 4 indicators per dimension * weight 30/20/25/25) / 3
 */
export function calculateIKM(
  qScores: Record<string, ScoreValue>,
  ruleConfig: RuleConfigVersion = DEFAULT_RULE_CONFIG_V1
): IkmResult {
  const missing: string[] = [];
  const dimensionAverages: Record<string, number | null> = {};
  let weightedSum = 0;

  for (const dim of QPI_DIMENSION_GROUPS) {
    let dimSum = 0;
    let dimHasMissing = false;
    for (const code of dim.codes) {
      const val = qScores[code];
      if (val === null || val === undefined) {
        missing.push(code);
        dimHasMissing = true;
      } else {
        dimSum += val;
      }
    }
    if (dimHasMissing) {
      dimensionAverages[dim.key] = null;
    } else {
      const avg = dimSum / 4;
      dimensionAverages[dim.key] = avg;
      const dimWeight = ruleConfig.weights[dim.key] ?? dim.weight;
      weightedSum += avg * dimWeight;
    }
  }

  if (missing.length > 0) {
    return {
      ikm_raw: null,
      ikm_display: 'BV',
      missing_codes: missing,
      dimension_averages: dimensionAverages,
    };
  }

  const raw = weightedSum / 3;
  return {
    ikm_raw: raw,
    ikm_display: raw.toFixed(2),
    missing_codes: [],
    dimension_averages: dimensionAverages,
  };
}

export interface IklResult {
  ikl_raw: number | null;
  ikl_display: string;
  low_count: number;
  missing_codes: string[];
}

/**
 * SRS Formula (zero intermediate rounding, display 2 decimals):
 * IKL = Sum(8 indicator scores) / 24 * 100
 * Low indicators = count of indicators with score 0 or 1.
 */
export function calculateIKL(hScores: Record<string, ScoreValue>): IklResult {
  const missing: string[] = [];
  let sum = 0;
  let lowCount = 0;

  for (const code of IKL_CODES) {
    const val = hScores[code];
    if (val === null || val === undefined) {
      missing.push(code);
    } else {
      sum += val;
      if (val <= 1) {
        lowCount += 1;
      }
    }
  }

  if (missing.length > 0) {
    return {
      ikl_raw: null,
      ikl_display: 'BV',
      low_count: lowCount,
      missing_codes: missing,
    };
  }

  const raw = (sum / 24) * 100;
  return {
    ikl_raw: raw,
    ikl_display: `${raw.toFixed(2)}%`,
    low_count: lowCount,
    missing_codes: [],
  };
}

/**
 * SRS Priority Classification (strictly on raw IKM, P0 bypasses incomplete audit):
 * - P0 if E01=3 or E02=3 (or explicit p0Flag)
 * - BV if not validated or ikm_raw is null
 * - P4: 0 <= IKM < 25
 * - P3: 25 <= IKM < 50
 * - P2: 50 <= IKM < 75
 * - P1: 75 <= IKM <= 100
 */
export function classifyPriority(params: {
  ikmRaw: number | null;
  e01?: ScoreValue;
  e02?: ScoreValue;
  p0Flag?: boolean;
  isValidated: boolean;
  iklRaw?: number | null;
  ruleConfig?: RuleConfigVersion;
}): PriorityLevel {
  const cfg = params.ruleConfig ?? DEFAULT_RULE_CONFIG_V1;
  if (params.p0Flag || params.e01 === 3 || params.e02 === 3) {
    return 'P0';
  }
  if (!params.isValidated || params.ikmRaw === null || Number.isNaN(params.ikmRaw)) {
    return 'BV';
  }
  if (cfg.require_ikl_for_final_priority && (params.iklRaw === null || params.iklRaw === undefined)) {
    return 'BV';
  }
  if (params.ikmRaw < cfg.thresholds.p4_max) return 'P4';
  if (params.ikmRaw < cfg.thresholds.p3_max) return 'P3';
  if (params.ikmRaw < cfg.thresholds.p2_max) return 'P2';
  return 'P1';
}

export interface QueueMathInput {
  priority: PriorityLevel;
  queueEntryDate: string; // YYYY-MM-DD
  firstCoachingDate: string | null; // YYYY-MM-DD | null
  evalDate: string; // YYYY-MM-DD
}

export interface QueueMathResult {
  valid: boolean;
  error?: string;
  sla_days: number | null;
  due_date: string | null;
  wt_days: number | null;
  overdue_days: number;
  sla_ratio_percent: number | null;
  e05_score: 0 | 1 | 2 | 3 | null;
}

function parseIsoDateUtc(dateStr: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return null;
  }
  return dt;
}

function formatIsoDateUtc(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function diffCalendarDays(startIso: string, endIso: string): number | null {
  const start = parseIsoDateUtc(startIso);
  const end = parseIsoDateUtc(endIso);
  if (!start || !end) return null;
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((end.getTime() - start.getTime()) / msPerDay);
}

export function addCalendarDays(startIso: string, days: number): string | null {
  const start = parseIsoDateUtc(startIso);
  if (!start) return null;
  const next = new Date(start.getTime() + days * 24 * 60 * 60 * 1000);
  return formatIsoDateUtc(next);
}

/**
 * SRS Queue & SLA Calculation:
 * - Reject reversed dates (eval < entry, coaching < entry) or coaching after eval.
 * - P0 has immediate handling with no numeric SLA.
 * - Never auto-upgrade P2 -> P1 due to overdue.
 */
export function calculateQueueSla(input: QueueMathInput): QueueMathResult {
  const entryToEval = diffCalendarDays(input.queueEntryDate, input.evalDate);
  if (entryToEval === null) {
    return {
      valid: false,
      error: 'Format tanggal antrean/evaluasi harus YYYY-MM-DD.',
      sla_days: null,
      due_date: null,
      wt_days: null,
      overdue_days: 0,
      sla_ratio_percent: null,
      e05_score: null,
    };
  }
  if (entryToEval < 0) {
    return {
      valid: false,
      error: 'Tanggal evaluasi tidak boleh lebih awal dari tanggal masuk antrean.',
      sla_days: null,
      due_date: null,
      wt_days: null,
      overdue_days: 0,
      sla_ratio_percent: null,
      e05_score: null,
    };
  }

  let endRefDate = input.evalDate;
  if (input.firstCoachingDate) {
    const entryToCoach = diffCalendarDays(input.queueEntryDate, input.firstCoachingDate);
    const coachToEval = diffCalendarDays(input.firstCoachingDate, input.evalDate);
    if (entryToCoach === null || coachToEval === null) {
      return {
        valid: false,
        error: 'Format tanggal pembinaan pertama tidak valid.',
        sla_days: null,
        due_date: null,
        wt_days: null,
        overdue_days: 0,
        sla_ratio_percent: null,
        e05_score: null,
      };
    }
    if (entryToCoach < 0) {
      return {
        valid: false,
        error: 'Tanggal pembinaan pertama tidak boleh sebelum tanggal masuk antrean.',
        sla_days: null,
        due_date: null,
        wt_days: null,
        overdue_days: 0,
        sla_ratio_percent: null,
        e05_score: null,
      };
    }
    if (coachToEval < 0) {
      return {
        valid: false,
        error: 'Tanggal pembinaan pertama tidak boleh melampaui tanggal evaluasi.',
        sla_days: null,
        due_date: null,
        wt_days: null,
        overdue_days: 0,
        sla_ratio_percent: null,
        e05_score: null,
      };
    }
    endRefDate = input.firstCoachingDate;
  }

  const wtDays = diffCalendarDays(input.queueEntryDate, endRefDate) ?? 0;

  if (input.priority === 'P0' || input.priority === 'BV') {
    return {
      valid: true,
      sla_days: null,
      due_date: null,
      wt_days: wtDays,
      overdue_days: 0,
      sla_ratio_percent: null,
      e05_score: null,
    };
  }

  const slaDays = SLA_BY_PRIORITY[input.priority];
  const dueDate = addCalendarDays(input.queueEntryDate, slaDays);
  const overdueDays = Math.max(0, wtDays - slaDays);
  const ratio = (wtDays / slaDays) * 100;

  let e05: 0 | 1 | 2 | 3 = 0;
  if (ratio <= 100) e05 = 0;
  else if (ratio <= 120) e05 = 1;
  else if (ratio <= 150) e05 = 2;
  else e05 = 3;

  return {
    valid: true,
    sla_days: slaDays,
    due_date: dueDate,
    wt_days: wtDays,
    overdue_days: overdueDays,
    sla_ratio_percent: ratio,
    e05_score: e05,
  };
}

/**
 * SRS E09 Regional Equity:
 * - Cakupan P1 tepat waktu = timely P1 episodes in due cohort / total P1 episodes in cohort * 100 (0 denom -> null / NA)
 * - Equity gap = max - min valid district coverage
 */
export function calculateRegionalEquity(queues: QueueRecord[]): {
  byDistrict: Record<string, number | null>;
  overallP1TimelyPercent: number | null;
  equityGapPp: number | null;
} {
  const districtBuckets: Record<string, { timely: number; total: number }> = {};
  let overallTimely = 0;
  let overallTotal = 0;

  for (const q of queues) {
    if (!districtBuckets[q.district_name]) {
      districtBuckets[q.district_name] = { timely: 0, total: 0 };
    }
    if (q.priority_level === 'P1') {
      districtBuckets[q.district_name].total += 1;
      overallTotal += 1;
      if (q.overdue_days === 0 && q.first_coaching_date !== null) {
        districtBuckets[q.district_name].timely += 1;
        overallTimely += 1;
      }
    }
  }

  const byDistrict: Record<string, number | null> = {};
  const validCoverages: number[] = [];

  for (const [dist, bucket] of Object.entries(districtBuckets)) {
    if (bucket.total === 0) {
      byDistrict[dist] = null;
    } else {
      const pct = (bucket.timely / bucket.total) * 100;
      byDistrict[dist] = pct;
      validCoverages.push(pct);
    }
  }

  const overallP1TimelyPercent =
    overallTotal === 0 ? null : (overallTimely / overallTotal) * 100;

  const equityGapPp =
    validCoverages.length >= 2
      ? Math.max(...validCoverages) - Math.min(...validCoverages)
      : validCoverages.length === 1
      ? 0
      : null;

  return { byDistrict, overallP1TimelyPercent, equityGapPp };
}

/**
 * SRS CRT Formula:
 * CRT = sum(achievement scores 0..3) / (3 * evaluated actions) * 100
 * All evaluated actions in cohort must have been verified (V4 or V5 or V1..V3 with score).
 * Score 3 is NOT automatically V4.
 */
export function calculateCRT(actions: ActionItemRecord[]): {
  crt_percent: number | null;
  evaluated_count: number;
  v4_closed_count: number;
  v5_reopened_count: number;
} {
  const evaluated = actions.filter(
    (a) => a.achievement_score !== null && a.verification_status !== 'V0'
  );
  const v4Closed = actions.filter((a) => a.verification_status === 'V4').length;
  const v5Reopened = actions.filter((a) => a.verification_status === 'V5').length;

  if (evaluated.length === 0) {
    return {
      crt_percent: null,
      evaluated_count: 0,
      v4_closed_count: v4Closed,
      v5_reopened_count: v5Reopened,
    };
  }

  const sumScores = evaluated.reduce((acc, a) => acc + (a.achievement_score ?? 0), 0);
  const crt = (sumScores / (3 * evaluated.length)) * 100;

  return {
    crt_percent: crt,
    evaluated_count: evaluated.length,
    v4_closed_count: v4Closed,
    v5_reopened_count: v5Reopened,
  };
}

/**
 * RBAC & Governance Enforcement Helpers (mirroring backend code.gs)
 */
export function canRoleValidateAudit(role: RoleCode): { allowed: boolean; reason?: string } {
  if (role === 'PENGAWAS') {
    return { allowed: true };
  }
  return {
    allowed: false,
    reason:
      role === 'KEPALA_TK'
        ? 'FORBIDDEN: Kepala TK tidak diperbolehkan memvalidasi audit satuan sendiri (SRS RBAC).'
        : `FORBIDDEN: Peran ${role} tidak memiliki kewenangan validasi audit. Hanya PENGAWAS yang berwenang.`,
  };
}

export function canRoleAccessSchool(params: {
  role: RoleCode;
  assignedSchools: string[];
  targetSchoolId: string;
}): { allowed: boolean; reason?: string } {
  if (params.role === 'KEPALA_TK') {
    if (!params.assignedSchools.includes(params.targetSchoolId)) {
      return {
        allowed: false,
        reason: 'FORBIDDEN: Kepala TK hanya dapat mengakses data sekolah sendiri.',
      };
    }
  }
  return { allowed: true };
}

/**
 * SRS TC15: PENGAWAS cannot close (V4) an action that they executed themselves.
 */
export function canVerifyAction(params: {
  verifierRole: RoleCode;
  verifierUserId: string;
  action: ActionItemRecord;
  targetVerification: VerificationStatus;
}): { allowed: boolean; reason?: string } {
  if (params.verifierRole !== 'PENGAWAS') {
    return {
      allowed: false,
      reason: 'FORBIDDEN: Hanya PENGAWAS yang berwenang melakukan verifikasi hasil (V0–V5).',
    };
  }
  if (
    params.targetVerification === 'V4' &&
    params.action.executor_user_id === params.verifierUserId
  ) {
    return {
      allowed: false,
      reason:
        'FORBIDDEN (TC15): Pengawas tidak diperbolehkan menutup (V4) aksi yang dieksekusi oleh dirinya sendiri.',
    };
  }
  return { allowed: true };
}

export function evaluateAuditSnapshot(audit: AuditRecord): AuditRecord {
  const ikmRes = calculateIKM(audit.q_scores);
  const iklRes = calculateIKL(audit.h_scores);
  const isP0 = audit.p0_flag || audit.e_scores.E01 === 3 || audit.e_scores.E02 === 3;
  const isValidated = audit.status === 'VALID';
  const priority = classifyPriority({
    ikmRaw: ikmRes.ikm_raw,
    e01: audit.e_scores.E01,
    e02: audit.e_scores.E02,
    p0Flag: isP0,
    isValidated,
  });

  return {
    ...audit,
    p0_flag: isP0,
    status: isP0 ? 'ESKALASI_P0' : audit.status,
    ikm_raw: isP0 && ikmRes.missing_codes.length > 0 ? null : ikmRes.ikm_raw,
    ikm_display:
      isP0 && ikmRes.missing_codes.length > 0
        ? 'BV (Eskalasi P0)'
        : ikmRes.ikm_display,
    ikl_raw: iklRes.ikl_raw,
    ikl_display: iklRes.ikl_display,
    low_ikl_count: iklRes.low_count,
    priority_level: priority,
    missing_q_codes: ikmRes.missing_codes,
    missing_h_codes: iklRes.missing_codes,
  };
}
