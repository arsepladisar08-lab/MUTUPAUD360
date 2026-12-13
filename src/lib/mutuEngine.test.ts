import assert from 'node:assert/strict';
import {
  addBusinessDaysJakarta,
  calculateCRT,
  DEFAULT_RULE_CONFIG_V1,
  calculateIKL,
  calculateIKM,
  calculateQueueSla,
  calculateRegionalEquity,
  canRoleAccessSchool,
  canRoleValidateAudit,
  canVerifyAction,
  classifyPriority,
} from './mutuEngine.ts';
import type { ActionItemRecord, QueueRecord, ScoreValue } from '../types/mutu.ts';

interface TestCaseResult {
  id: string;
  name: string;
  passed: boolean;
  error?: string;
}

const results: TestCaseResult[] = [];

function runTest(id: string, name: string, fn: () => void) {
  try {
    fn();
    results.push({ id, name, passed: true });
  } catch (err) {
    results.push({
      id,
      name,
      passed: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

// 1. SRS UAT Mandatory Case #1: Q dummy -> IKM = 67.50, P2 if valid
runTest('UAT-01', 'Q dummy -> IKM = 67.50 dan Prioritas P2 saat valid', () => {
  const qScores: Record<string, ScoreValue> = {
    Q01: 2, Q02: 3, Q03: 3, Q04: 2,
    Q05: 2, Q06: 2, Q07: 2, Q08: 2,
    Q09: 2, Q10: 2, Q11: 2, Q12: 2,
    Q13: 2, Q14: 2, Q15: 1, Q16: 1,
  };
  const res = calculateIKM(qScores);
  assert.equal(res.ikm_display, '67.50');
  assert.equal(res.ikm_raw, 67.5);
  const prio = classifyPriority({ ikmRaw: res.ikm_raw, isValidated: true });
  assert.equal(prio, 'P2');
});

// 2. SRS UAT Mandatory Case #2: H dummy -> IKL = 58.33%, 3 low indicators
runTest('UAT-02', 'H dummy -> IKL = 58.33% dan 3 indikator rendah (0-1)', () => {
  const hScores: Record<string, ScoreValue> = {
    H01: 2, H02: 1, H03: 1, H04: 0,
    H05: 3, H06: 2, H07: 3, H08: 2,
  };
  const res = calculateIKL(hScores);
  assert.equal(res.ikl_display, '58.33%');
  assert.equal(res.low_count, 3);
});

// 3. SRS UAT Mandatory Case #3: Queue date math (25-09-2026 to 09-12-2026, P2)
runTest('UAT-03', 'Antrean P2 25-09-2026 s.d. 09-12-2026 -> WT 75, SLA 60, Tenggat 24-11-2026, Overdue 15, E05=2', () => {
  const res = calculateQueueSla({
    priority: 'P2',
    queueEntryDate: '2026-09-25',
    firstCoachingDate: null,
    evalDate: '2026-12-09',
  });
  assert.equal(res.valid, true);
  assert.equal(res.wt_days, 75);
  assert.equal(res.sla_days, 60);
  assert.equal(res.due_date, '2026-11-24');
  assert.equal(res.overdue_days, 15);
  assert.equal(res.e05_score, 2);
});

// 4. SRS UAT Mandatory Case #4: P0 with incomplete scores -> immediate P0, final index remains null
runTest('UAT-04', 'P0 dengan skor tidak lengkap -> eskalasi P0 segera, IKM final tetap null', () => {
  const qScores: Record<string, ScoreValue> = {
    Q01: 2, Q02: null, Q03: 3, Q04: 2,
    Q05: null, Q06: 2, Q07: 2, Q08: 2,
    Q09: 3, Q10: 3, Q11: 3, Q12: 3,
    Q13: null, Q14: null, Q15: null, Q16: null,
  };
  const ikm = calculateIKM(qScores);
  assert.equal(ikm.ikm_raw, null);
  const prio = classifyPriority({ ikmRaw: ikm.ikm_raw, e01: 3, isValidated: false });
  assert.equal(prio, 'P0');
  const sla = calculateQueueSla({
    priority: 'P0',
    queueEntryDate: '2026-12-08',
    firstCoachingDate: null,
    evalDate: '2026-12-09',
  });
  assert.equal(sla.sla_days, null);
});

// 5. SRS UAT Mandatory Case #5: Exact boundary thresholds 25, 50, 75 -> P3, P2, P1
runTest('UAT-05', 'Ambang batas tepat IKM 25, 50, 75 -> P3, P2, P1', () => {
  assert.equal(classifyPriority({ ikmRaw: 24.9999, isValidated: true }), 'P4');
  assert.equal(classifyPriority({ ikmRaw: 25, isValidated: true }), 'P3');
  assert.equal(classifyPriority({ ikmRaw: 50, isValidated: true }), 'P2');
  assert.equal(classifyPriority({ ikmRaw: 75, isValidated: true }), 'P1');
  assert.equal(classifyPriority({ ikmRaw: 100, isValidated: true }), 'P1');
});

// 6. SRS UAT Mandatory Case #6 / TC15: RBAC KEPALA_TK self-validate & other school + PENGAWAS self-close
runTest('UAT-06', 'RBAC: KEPALA_TK dilarang validasi sendiri & akses sekolah lain; PENGAWAS dilarang tutup aksi sendiri (TC15)', () => {
  assert.equal(canRoleValidateAudit('KEPALA_TK').allowed, false);
  assert.equal(canRoleValidateAudit('PENGAWAS').allowed, true);
  assert.equal(
    canRoleAccessSchool({
      role: 'KEPALA_TK',
      assignedSchools: ['DUMMY-TK-001'],
      targetSchoolId: 'DUMMY-TK-002',
    }).allowed,
    false
  );
  const ownAction: ActionItemRecord = {
    action_id: 'ACT-TEST',
    recipe_id: 'RCP-1',
    audit_id: 'AUD-1',
    school_id: 'DUMMY-TK-001',
    school_name: 'TK Dummy',
    recipe_code: 'RQ03',
    title: 'Aksi Pengawas',
    actor_code: 'AM03',
    due_date: '2026-11-10',
    execution_status: 'bukti_diajukan',
    verification_status: 'V1',
    achievement_score: 3,
    executor_user_id: 'USR-PENGAWAS',
    executor_name: 'Dra. Siti',
    evidence_note: 'Ok',
    evidence_privacy: 'PRIVATE',
    is_dummy: true,
    updated_at: '2026-11-10T00:00:00+07:00',
  };
  assert.equal(
    canVerifyAction({
      verifierRole: 'PENGAWAS',
      verifierUserId: 'USR-PENGAWAS',
      action: ownAction,
      targetVerification: 'V4',
    }).allowed,
    false
  );
});

// TC01 - TC15 Additional SRS Coverage (total 21 cases)
runTest('TC01', 'Draft audit belum valid menghasilkan status BV (bukan P1-P4)', () => {
  assert.equal(classifyPriority({ ikmRaw: 80, isValidated: false }), 'BV');
});

runTest('TC02', 'IKM dengan salah satu indikator BV (null) menghasilkan null & missing_codes', () => {
  const q: Record<string, ScoreValue> = {
    Q01: 2, Q02: 2, Q03: 2, Q04: null,
    Q05: 2, Q06: 2, Q07: 2, Q08: 2,
    Q09: 2, Q10: 2, Q11: 2, Q12: 2,
    Q13: 2, Q14: 2, Q15: 2, Q16: 2,
  };
  const r = calculateIKM(q);
  assert.equal(r.ikm_raw, null);
  assert.deepEqual(r.missing_codes, ['Q04']);
});

runTest('TC03', 'IKL dengan seluruh indikator 0 -> 0.00% dan 8 indikator rendah', () => {
  const h: Record<string, ScoreValue> = {
    H01: 0, H02: 0, H03: 0, H04: 0, H05: 0, H06: 0, H07: 0, H08: 0,
  };
  const r = calculateIKL(h);
  assert.equal(r.ikl_display, '0.00%');
  assert.equal(r.low_count, 8);
});

runTest('TC04', 'IKL dengan seluruh indikator 3 -> 100.00% dan 0 indikator rendah', () => {
  const h: Record<string, ScoreValue> = {
    H01: 3, H02: 3, H03: 3, H04: 3, H05: 3, H06: 3, H07: 3, H08: 3,
  };
  const r = calculateIKL(h);
  assert.equal(r.ikl_display, '100.00%');
  assert.equal(r.low_count, 0);
});

runTest('TC05', 'E02=3 (perlindungan anak kritis) memicu P0 segera', () => {
  assert.equal(classifyPriority({ ikmRaw: 10, e02: 3, isValidated: true }), 'P0');
});

runTest('TC06', 'Menolak tanggal evaluasi sebelum tanggal masuk antrean', () => {
  const res = calculateQueueSla({
    priority: 'P1',
    queueEntryDate: '2026-10-10',
    firstCoachingDate: null,
    evalDate: '2026-10-05',
  });
  assert.equal(res.valid, false);
});

runTest('TC07', 'Menolak tanggal pembinaan pertama setelah tanggal evaluasi', () => {
  const res = calculateQueueSla({
    priority: 'P1',
    queueEntryDate: '2026-10-01',
    firstCoachingDate: '2026-10-20',
    evalDate: '2026-10-15',
  });
  assert.equal(res.valid, false);
});

runTest('TC08', 'Overdue P2 tidak pernah auto-upgrade menjadi P1', () => {
  const res = calculateQueueSla({
    priority: 'P2',
    queueEntryDate: '2026-08-01',
    firstCoachingDate: null,
    evalDate: '2026-12-09',
  });
  assert.equal(res.valid, true);
  assert.equal(res.sla_days, 60);
  assert.equal(res.e05_score, 3);
});

runTest('TC09', 'E05 tepat waktu (rasio <= 100%) menghasilkan skor 0', () => {
  const res = calculateQueueSla({
    priority: 'P1',
    queueEntryDate: '2026-11-01',
    firstCoachingDate: '2026-11-25',
    evalDate: '2026-12-09',
  });
  assert.equal(res.wt_days, 24);
  assert.equal(res.overdue_days, 0);
  assert.equal(res.e05_score, 0);
});

runTest('TC10', 'E05 terlambat ringan (>100% s.d. 120%) menghasilkan skor 1', () => {
  const res = calculateQueueSla({
    priority: 'P1',
    queueEntryDate: '2026-11-01',
    firstCoachingDate: null,
    evalDate: '2026-12-05', // 34 days / 30 = 113.33%
  });
  assert.equal(res.e05_score, 1);
});

runTest('TC11', 'E09 Cakupan P1 tepat waktu dan Equity Gap (0 denominator -> null/NA)', () => {
  const queues: QueueRecord[] = [
    {
      queue_id: 'Q1', audit_id: 'A1', school_id: 'S1', school_name: 'TK1', npsn: '1',
      district_name: 'Wonokromo', priority_level: 'P1', queue_entry_date: '2026-11-01',
      first_coaching_date: '2026-11-10', eval_date: '2026-12-09', sla_days: 30,
      due_date: '2026-12-01', wt_days: 9, overdue_days: 0, sla_ratio_percent: 30,
      e05_score: 0, assigned_pengawas: 'P1', is_dummy: true,
    },
    {
      queue_id: 'Q2', audit_id: 'A2', school_id: 'S2', school_name: 'TK2', npsn: '2',
      district_name: 'Gubeng', priority_level: 'P1', queue_entry_date: '2026-10-01',
      first_coaching_date: null, eval_date: '2026-12-09', sla_days: 30,
      due_date: '2026-10-31', wt_days: 69, overdue_days: 39, sla_ratio_percent: 230,
      e05_score: 3, assigned_pengawas: 'P1', is_dummy: true,
    },
    {
      queue_id: 'Q3', audit_id: 'A3', school_id: 'S3', school_name: 'TK3', npsn: '3',
      district_name: 'Rungkut', priority_level: 'P4', queue_entry_date: '2026-10-01',
      first_coaching_date: '2026-10-20', eval_date: '2026-12-09', sla_days: 180,
      due_date: '2027-03-30', wt_days: 19, overdue_days: 0, sla_ratio_percent: 10.55,
      e05_score: 0, assigned_pengawas: 'P1', is_dummy: true,
    },
  ];
  const eq = calculateRegionalEquity(queues);
  assert.equal(eq.byDistrict['Wonokromo'], 100);
  assert.equal(eq.byDistrict['Gubeng'], 0);
  assert.equal(eq.byDistrict['Rungkut'], null);
  assert.equal(eq.equityGapPp, 100);
});

runTest('TC12', 'CRT = sum(skor 0..3) / (3 * jumlah aksi terverifikasi) * 100', () => {
  const actions: ActionItemRecord[] = [
    {
      action_id: 'A1', recipe_id: 'R1', audit_id: 'AU1', school_id: 'S1', school_name: 'TK',
      recipe_code: 'RQ01', title: 'T1', actor_code: 'AM01', due_date: '2026-11-01',
      execution_status: 'selesai', verification_status: 'V4', achievement_score: 3,
      executor_user_id: 'U1', executor_name: 'K1', evidence_note: 'Ok', evidence_privacy: 'PRIVATE',
      is_dummy: true, updated_at: '2026-11-01',
    },
    {
      action_id: 'A2', recipe_id: 'R1', audit_id: 'AU1', school_id: 'S1', school_name: 'TK',
      recipe_code: 'RQ02', title: 'T2', actor_code: 'AM01', due_date: '2026-11-01',
      execution_status: 'bukti_diajukan', verification_status: 'V1', achievement_score: 2,
      executor_user_id: 'U1', executor_name: 'K1', evidence_note: 'Ok', evidence_privacy: 'PRIVATE',
      is_dummy: true, updated_at: '2026-11-01',
    },
  ];
  const crt = calculateCRT(actions);
  assert.equal(crt.evaluated_count, 2);
  assert.equal(crt.crt_percent?.toFixed(2), '83.33');
  assert.equal(crt.v4_closed_count, 1);
});

runTest('TC13', 'Skor capaian 3 tidak otomatis menjadi V4 tanpa verifikasi sah', () => {
  const actions: ActionItemRecord[] = [
    {
      action_id: 'A1', recipe_id: 'R1', audit_id: 'AU1', school_id: 'S1', school_name: 'TK',
      recipe_code: 'RQ01', title: 'T1', actor_code: 'AM01', due_date: '2026-11-01',
      execution_status: 'bukti_diajukan', verification_status: 'V1', achievement_score: 3,
      executor_user_id: 'U1', executor_name: 'K1', evidence_note: 'Ok', evidence_privacy: 'PRIVATE',
      is_dummy: true, updated_at: '2026-11-01',
    },
  ];
  const crt = calculateCRT(actions);
  assert.equal(crt.v4_closed_count, 0);
});

runTest('TC14', 'ADMIN_DISPENDIK tidak otomatis menjadi auditor/validator', () => {
  assert.equal(canRoleValidateAudit('ADMIN_DISPENDIK').allowed, false);
  assert.equal(canRoleValidateAudit('PIMPINAN').allowed, false);
  assert.equal(canRoleValidateAudit('KOORDINATOR').allowed, false);
});

runTest('TC15', 'PENGAWAS boleh menutup V4 aksi yang dieksekusi oleh KEPALA_TK', () => {
  const kepalaAction: ActionItemRecord = {
    action_id: 'ACT-K',
    recipe_id: 'RCP-1',
    audit_id: 'AUD-1',
    school_id: 'DUMMY-TK-001',
    school_name: 'TK Dummy',
    recipe_code: 'RH04',
    title: 'SOP Perlindungan',
    actor_code: 'AM01',
    due_date: '2026-11-15',
    execution_status: 'bukti_diajukan',
    verification_status: 'V1',
    achievement_score: 3,
    executor_user_id: 'USR-KEPALA_TK',
    executor_name: 'Hj. Nurul',
    evidence_note: 'Ok',
    evidence_privacy: 'PRIVATE',
    is_dummy: true,
    updated_at: '2026-11-15T00:00:00+07:00',
  };
  assert.equal(
    canVerifyAction({
      verifierRole: 'PENGAWAS',
      verifierUserId: 'USR-PENGAWAS',
      action: kepalaAction,
      targetVerification: 'V4',
    }).allowed,
    true
  );
});

const passedCount = results.filter((r) => r.passed).length;

// 22. TC16: Versioned RuleConfig isolation
runTest('TC16', 'Mesin aturan berversi: perubahan ambang v2 tidak mengubah klasifikasi audit v1', () => {
  const v1Priority = classifyPriority({
    ikmRaw: 67.5,
    isValidated: true,
    ruleConfig: DEFAULT_RULE_CONFIG_V1,
  });
  const v2Config = {
    ...DEFAULT_RULE_CONFIG_V1,
    version_id: 'DISPENDIK-02-v2.0',
    thresholds: { p4_max: 25, p3_max: 50, p2_max: 65 },
  };
  const v2Priority = classifyPriority({
    ikmRaw: 67.5,
    isValidated: true,
    ruleConfig: v2Config,
  });
  assert(v1Priority === 'P2', 'v1 priority remains P2');
  assert(v2Priority === 'P1', 'v2 priority uses v2 threshold');
});

// 23. TC17: BV = 7 hari kerja skipping weekends & holiday
runTest('TC17', 'SLA BV 7 hari kerja melewati akhir pekan dan hari libur nasional 2026-12-25', () => {
  const due = addBusinessDaysJakarta('2026-12-21', 7, ['2026-12-25', '2027-01-01']);
  assert(due === '2026-12-31', '7 business days from Mon 2026-12-21 skipping Dec 25 -> Thu 2026-12-31');
});

// 24. TC18: Conservative option require_ikl_for_final_priority
runTest('TC18', 'Opsi konservatif require_ikl_for_final_priority menahan prioritas ke BV bila IKL kosong', () => {
  const strictCfg = { ...DEFAULT_RULE_CONFIG_V1, require_ikl_for_final_priority: true };
  const p = classifyPriority({
    ikmRaw: 67.5,
    iklRaw: null,
    isValidated: true,
    ruleConfig: strictCfg,
  });
  assert(p === 'BV', 'Must remain BV when IKL is missing under strict config');
});

console.log(`SRS UAT Suite: ${passedCount}/${results.length} PASSED`);
for (const r of results) {
  console.log(`[${r.passed ? 'PASS' : 'FAIL'}] ${r.id}: ${r.name}${r.error ? ` -> ${r.error}` : ''}`);
}
if (passedCount !== results.length) {
  process.exit(1);
}
