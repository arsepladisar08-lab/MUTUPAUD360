export type RoleCode =
  | 'ADMIN_DISPENDIK'
  | 'KOORDINATOR'
  | 'PENGAWAS'
  | 'KEPALA_TK'
  | 'PIMPINAN';

export type MenuId =
  | 'M00'
  | 'M01'
  | 'M02'
  | 'M03'
  | 'M04'
  | 'M05'
  | 'M06'
  | 'M07'
  | 'M08'
  | 'M09'
  | 'M10'
  | 'M11'
  | 'M12'
  | 'M13';

export type PriorityLevel = 'P0' | 'P1' | 'P2' | 'P3' | 'P4' | 'BV';

export type AuditStatus =
  | 'DRAFT'
  | 'MENUNGGU_VALIDASI'
  | 'VALID'
  | 'REVISI'
  | 'ESKALASI_P0';

export type VerificationStatus = 'V0' | 'V1' | 'V2' | 'V3' | 'V4' | 'V5';

export type ExecutionStatus =
  | 'draft'
  | 'disetujui'
  | 'berjalan'
  | 'bukti_diajukan'
  | 'pemeriksaan'
  | 'selesai'
  | 'revisi';

export type ScoreValue = 0 | 1 | 2 | 3 | null;

export type AuditOrigin = 'SELF_ASSESSMENT' | 'SUPERVISOR_AUDIT';

export interface RuleConfigVersion {
  version_id: string;
  effective_date: string;
  weights: {
    pendidik: number;
    tata_kelola: number;
    sarana: number;
    perkembangan: number;
  };
  thresholds: {
    p4_max: number;
    p3_max: number;
    p2_max: number;
  };
  sla_days: {
    P1: number;
    P2: number;
    P3: number;
    P4: number;
    BV_WORKDAYS: number;
  };
  holidays: string[];
  require_ikl_for_final_priority: boolean;
}

export interface GasErrorPayload {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface GasResponseEnvelope<T = unknown> {
  status: 'success' | 'error';
  data?: T;
  error?: GasErrorPayload;
  meta?: {
    request_id?: string;
    timestamp?: string;
    demo_mode?: boolean;
    source?: 'GAS' | 'SIMULATION';
  };
}

export function isGasSuccess<T>(
  res: GasResponseEnvelope<T>
): res is GasResponseEnvelope<T> & { status: 'success'; data: T } {
  return res.status === 'success' && res.data !== undefined;
}

export interface UserSession {
  token: string;
  user_id: string;
  username: string;
  full_name: string;
  role: RoleCode;
  assigned_districts: string[];
  assigned_schools: string[];
  is_demo_session: boolean;
  expires_at: string;
}

export interface SchoolRecord {
  school_id: string;
  npsn: string;
  school_name: string;
  district_id: string;
  district_name: string;
  kelurahan: string;
  status_lembaga: 'Negeri' | 'Swasta';
  address: string;
  principal_name: string;
  phone: string;
  teacher_count: number;
  student_count: number;
  rombel_count: number;
  is_dummy: boolean;
  is_archived: boolean;
  updated_at: string;
}

export interface IndicatorMaster {
  code: string;
  alias_code?: string;
  domain: 'QPI' | 'IKL' | 'EKUITAS';
  dimension: string;
  weight_percent?: number;
  title: string;
  description: string;
  rubric_0: string;
  rubric_1: string;
  rubric_2: string;
  rubric_3: string;
}

export interface AuditRecord {
  audit_id: string;
  school_id: string;
  school_name: string;
  npsn: string;
  district_name: string;
  period_label: string;
  status: AuditStatus;
  created_by: string;
  created_by_role: RoleCode;
  audit_origin?: AuditOrigin;
  config_version_id?: string;
  validated_by?: string;
  validated_at?: string;
  revision_reason?: string;
  q_scores: Record<string, ScoreValue>;
  h_scores: Record<string, ScoreValue>;
  e_scores: Record<string, ScoreValue>;
  p0_flag: boolean;
  p0_reason?: string;
  ikm_raw: number | null;
  ikm_display: string;
  ikl_raw: number | null;
  ikl_display: string;
  low_ikl_count: number;
  priority_level: PriorityLevel;
  missing_q_codes: string[];
  missing_h_codes: string[];
  notes: string;
  evidence_ids: string[];
  is_dummy: boolean;
  updated_at: string;
}

export interface QueueRecord {
  queue_id: string;
  audit_id: string;
  school_id: string;
  school_name: string;
  npsn: string;
  district_name: string;
  priority_level: PriorityLevel;
  queue_entry_date: string; // YYYY-MM-DD (Asia/Jakarta)
  first_coaching_date: string | null;
  eval_date: string; // YYYY-MM-DD
  sla_days: number | null;
  due_date: string | null;
  wt_days: number | null;
  overdue_days: number;
  sla_ratio_percent: number | null;
  e05_score: 0 | 1 | 2 | 3 | null;
  assigned_pengawas: string;
  override_priority?: PriorityLevel;
  override_reason?: string;
  override_by?: string;
  is_dummy: boolean;
}

export interface RecipeItem {
  code: string;
  domain: 'QPI' | 'IKL' | 'EKUITAS';
  trigger_indicator: string;
  title: string;
  action_summary: string;
  target_days: number;
  actor_code: string;
}

export interface RecipeRecord {
  recipe_id: string;
  audit_id: string;
  school_id: string;
  school_name: string;
  priority_level: PriorityLevel;
  status: 'DRAFT_SISTEM' | 'DISETUJUI_PENGAWAS' | 'REVISI';
  system_items: RecipeItem[];
  approved_items: RecipeItem[];
  top3_focus: string[];
  actors: string[];
  approved_by?: string;
  approved_at?: string;
  revision_reason?: string;
  is_dummy: boolean;
}

export interface ActionItemRecord {
  action_id: string;
  recipe_id: string;
  audit_id: string;
  school_id: string;
  school_name: string;
  recipe_code: string;
  title: string;
  actor_code: string;
  due_date: string;
  execution_status: ExecutionStatus;
  verification_status: VerificationStatus;
  achievement_score: 0 | 1 | 2 | 3 | null;
  executor_user_id: string;
  executor_name: string;
  verifier_user_id?: string;
  verifier_name?: string;
  evidence_note: string;
  evidence_file_name?: string;
  evidence_privacy: 'PRIVATE';
  reopen_reason?: string;
  is_dummy: boolean;
  updated_at: string;
}

export interface EvidenceFileRecord {
  file_id: string;
  school_id: string;
  audit_id?: string;
  action_id?: string;
  file_name: string;
  mime_type: string;
  size_kb: number;
  privacy_mode: 'PRIVATE';
  uploaded_by: string;
  uploaded_at: string;
  pii_checked: boolean;
}

export interface AuditLogRecord {
  log_id: string;
  timestamp: string;
  actor_user_id: string;
  actor_name: string;
  actor_role: RoleCode;
  action: string;
  target_entity: string;
  target_id: string;
  result: 'SUCCESS' | 'DENIED' | 'ERROR';
  detail: string;
  is_dummy: boolean;
}

export interface AppConfigRecord {
  config_version: string;
  formula_version: string;
  status: 'AKTIF' | 'DRAFT';
  approved_by: string;
  approved_at: string;
  weights: {
    pendidik: number;
    tata_kelola: number;
    sarana: number;
    perkembangan: number;
  };
  sla_days: {
    P1: number;
    P2: number;
    P3: number;
    P4: number;
    BV_WORKDAYS: number;
  };
  equity_targets: {
    p1_timely_min_percent: number;
    equity_gap_max_pp: number;
  };
}

export interface DashboardSummary {
  total_schools: number;
  validated_audits: number;
  avg_ikm: number | null;
  avg_ikl: number | null;
  crt_percent: number | null;
  p0_count: number;
  p1_count: number;
  p2_count: number;
  p3_count: number;
  p4_count: number;
  bv_count: number;
  district_equity: {
    district_name: string;
    total_schools: number;
    avg_ikm: number | null;
    avg_ikl: number | null;
    p1_timely_percent: number | null;
    p0_count: number;
    p1_count: number;
  }[];
  equity_gap_pp: number | null;
  p1_timely_overall_percent: number | null;
}

export interface ToastMessage {
  id: string;
  variant: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
}
