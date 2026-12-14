import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { AppShell } from './components/AppShell';
import {
  GUIDED_FLOWS,
  GuidedFlowFooter,
  GuidedFlowHeader,
  type GuidedFlowId,
} from './components/GuidedFlowBar';
import { PageTransition } from './components/MotionPrimitives';
import { SonnerToast } from './components/SonnerToast';
import { StepUpPinModal } from './components/StepUpPinModal';
import { useTheme } from './hooks/useTheme';
import { MENU_TO_SLUG, SLUG_TO_MENU } from './lib/plainLanguage';
import { isMenuAllowedForRole } from './lib/roleAccess';
import {
  callGasApi,
  getStoredSession,
  IS_DEMO_MODE,
  uploadPrivateEvidence,
} from './lib/gasClient';
import {
  isGasSuccess,
  type ActionItemRecord,
  type AppConfigRecord,
  type AuditLogRecord,
  type AuditRecord,
  type DashboardSummary,
  type EvidenceFileRecord,
  type MenuId,
  type QueueRecord,
  type RecipeRecord,
  type RoleCode,
  type SchoolRecord,
  type ToastMessage,
  type UserSession,
} from './types/mutu';

import type { RegisterPayload } from './pages/LoginPage';
const LoginPage = React.lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const DashboardPage = React.lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const SchoolsPage = React.lazy(() =>
  import('./pages/SchoolsPage').then((m) => ({ default: m.SchoolsPage }))
);
const AuditQpiPage = React.lazy(() =>
  import('./pages/AuditQpiPage').then((m) => ({ default: m.AuditQpiPage }))
);
const AuditIklPage = React.lazy(() =>
  import('./pages/AuditIklPage').then((m) => ({ default: m.AuditIklPage }))
);
const ValidationPage = React.lazy(() =>
  import('./pages/ValidationPage').then((m) => ({ default: m.ValidationPage }))
);
const PriorityQueuePage = React.lazy(() =>
  import('./pages/PriorityQueuePage').then((m) => ({ default: m.PriorityQueuePage }))
);
const ActionsPage = React.lazy(() =>
  import('./pages/ActionsPage').then((m) => ({ default: m.ActionsPage }))
);
const VerificationPage = React.lazy(() =>
  import('./pages/VerificationPage').then((m) => ({ default: m.VerificationPage }))
);
const PassportPage = React.lazy(() =>
  import('./pages/PassportPage').then((m) => ({ default: m.PassportPage }))
);
const ReportsPage = React.lazy(() =>
  import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage }))
);
const SettingsPage = React.lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

interface PendingPinAction {
  label: string;
  targetAction: string;
  execute: (pinToken: string) => Promise<void>;
}

export const App: React.FC = () => {
  // Inisialisasi tema terang/gelap sejak root aplikasi
  useTheme();
  // Tampilan pertama yang dimuat selalu Halaman Login bila belum ada sesi aktif
  const [session, setSession] = useState<UserSession | null>(() => getStoredSession());

  const [activeMenu, setActiveMenu] = useState<MenuId>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const slug = params.get('halaman');
      if (slug && SLUG_TO_MENU[slug]) return SLUG_TO_MENU[slug];
      const legacy = params.get('menu');
      if (legacy && /^M(0[0-9]|1[0-3])$/.test(legacy)) return legacy as MenuId;
    }
    return 'M00';
  });
  const [selectedAuditId, setSelectedAuditId] = useState<string>('AUD-DUMMY-001');
  const [guidedFlow, setGuidedFlow] = useState<GuidedFlowId | null>(null);

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [schools, setSchools] = useState<SchoolRecord[]>([]);
  const [audits, setAudits] = useState<AuditRecord[]>([]);
  const [evidences, setEvidences] = useState<EvidenceFileRecord[]>([]);
  const [queues, setQueues] = useState<QueueRecord[]>([]);
  const [recipes, setRecipes] = useState<RecipeRecord[]>([]);
  const [actions, setActions] = useState<ActionItemRecord[]>([]);
  const [config, setConfig] = useState<AppConfigRecord | null>(null);
  const [users, setUsers] = useState<
    { user_id: string; username: string; full_name: string; role: string; active: boolean; status?: 'ACTIVE' | 'PENDING' | 'REJECTED'; meta_detail?: string }[]
  >([]);
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [pendingPin, setPendingPin] = useState<PendingPinAction | null>(null);

  const pushToast = useCallback(
    (variant: ToastMessage['variant'], title: string, description?: string) => {
      const id = `${Date.now()}-${toasts.length}`;
      setToasts((prev) => [...prev.slice(-3), { id, variant, title, description }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5000);
    },
    [toasts.length]
  );

  const refreshAll = useCallback(async () => {
    if (!session) return;
    try {
      const [sumRes, schRes, audRes, queRes, recRes, actRes, cfgRes, logRes] = await Promise.all([
        callGasApi<DashboardSummary>('dashboard.summary', {}, { useCache: true }),
        callGasApi<{ items: SchoolRecord[] }>('schools.list', {}, { useCache: true }),
        callGasApi<{ items: AuditRecord[]; evidences?: EvidenceFileRecord[] }>('audits.list', {}, { useCache: true }),
        callGasApi<{ items: QueueRecord[] }>('priority.list', {}, { useCache: true }),
        callGasApi<{ recipes: RecipeRecord[] }>('recipes.bankList', {}, { useCache: true }),
        callGasApi<{ items: ActionItemRecord[] }>('actions.list', {}, { useCache: true }),
        callGasApi<{
          config: AppConfigRecord;
          users: { user_id: string; username: string; full_name: string; role: string; active: boolean; status?: 'ACTIVE' | 'PENDING' | 'REJECTED'; meta_detail?: string }[];
        }>('config.get', {}, { useCache: true }),
        callGasApi<{ items: AuditLogRecord[] }>('auditLog.list', {}, { useCache: true }),
      ]);

      if (isGasSuccess(sumRes)) setSummary(sumRes.data);
      if (isGasSuccess(schRes)) setSchools(schRes.data.items);
      if (isGasSuccess(audRes)) {
        setAudits(audRes.data.items);
        if (Array.isArray(audRes.data.evidences)) setEvidences(audRes.data.evidences);
        if (audRes.data.items.length > 0 && !audRes.data.items.some((a) => a.audit_id === selectedAuditId)) {
          setSelectedAuditId(audRes.data.items[0].audit_id);
        }
      }
      if (isGasSuccess(queRes)) setQueues(queRes.data.items);
      if (isGasSuccess(recRes)) setRecipes(recRes.data.recipes);
      if (isGasSuccess(actRes)) setActions(actRes.data.items);
      if (isGasSuccess(cfgRes)) {
        setConfig(cfgRes.data.config);
        setUsers(cfgRes.data.users ?? []);
      }
      if (isGasSuccess(logRes)) {
        setLogs(logRes.data.items);
      } else {
        setLogs([]);
      }
    } catch {
      // silent
    }
  }, [session, selectedAuditId]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const handlePinConfirm = async (pin: string) => {
    if (!pendingPin) return;
    const res = await callGasApi<{ verified: boolean; pin_token: string }>('auth.verifyPin', { pin, targetAction: pendingPin.targetAction });
    if (!isGasSuccess(res)) {
      pushToast('error', 'PIN Ditolak', res.error?.message);
      return;
    }
    const task = pendingPin;
    setPendingPin(null);
    await task.execute(res.data.pin_token);
  };

  const handleLogin = async (payload: { email: string; passphrase: string; role?: RoleCode }) => {
    const res = await callGasApi<{ session: UserSession }>('auth.login', payload);
    if (isGasSuccess(res)) {
      setSession(res.data.session);
      setGuidedFlow(null);
      setActiveMenu('M00');
      syncUrlForMenu('M00', true);
      pushToast('success', 'Berhasil Masuk', `Sesi aktif sebagai ${res.data.session.full_name}`);
    } else {
      pushToast('error', 'Gagal Masuk', res.error?.message);
    }
  }

  const handleRegister = async (payload: RegisterPayload): Promise<boolean> => {
    const res = await callGasApi('auth.register', payload as unknown as Record<string, unknown>);
    if (isGasSuccess(res)) {
      pushToast(
        'success',
        'Pendaftaran Terkirim',
        'Permohonan akun Anda menunggu persetujuan Admin Dinas Pendidikan.'
      );
      return true;
    }
    pushToast('error', 'Pendaftaran Ditolak', res.error?.message);
    return false;
  };

  const handleLogout = async () => {
    await callGasApi('auth.logout');
    setSession(null);
    setGuidedFlow(null);
    setActiveMenu('M01');
    if (typeof window !== 'undefined') window.history.replaceState({}, '', window.location.pathname);
  };

  const syncUrlForMenu = useCallback((menu: MenuId, replace = false) => {
    if (typeof window === 'undefined') return;
    const slug = MENU_TO_SLUG[menu] || 'beranda';
    const nextUrl = `${window.location.pathname}?halaman=${slug}`;
    if (replace) {
      window.history.replaceState({ menu }, '', nextUrl);
    } else if (window.location.search !== `?halaman=${slug}`) {
      window.history.pushState({ menu }, '', nextUrl);
    }
  }, []);

  const safeNavigate = useCallback(
    (menu: MenuId, options?: { skipHistory?: boolean; replaceHistory?: boolean }) => {
      if (!session) return;
      const normalized: MenuId = menu === 'M02' ? 'M00' : menu === 'M08' ? 'M09' : menu;
      if (!isMenuAllowedForRole(session.role, normalized)) {
        pushToast('warning', 'Akses Dibatasi Peran', 'Halaman ini tidak termasuk tugas peran Anda.');
        return;
      }
      setActiveMenu(normalized);
      if (!options?.skipHistory) {
        syncUrlForMenu(normalized, Boolean(options?.replaceHistory));
      }
    },
    [session, pushToast, syncUrlForMenu]
  );

  const handleGoBack = useCallback(() => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
    } else {
      safeNavigate('M00', { replaceHistory: true });
    }
  }, [safeNavigate]);

  // Sinkronisasi tombol Back/Forward browser & gesture kembali di ponsel
  useEffect(() => {
    if (!session || typeof window === 'undefined') return;
    syncUrlForMenu(activeMenu, true);
    const onPopState = (ev: PopStateEvent) => {
      const stateMenu = ev.state?.menu as MenuId | undefined;
      const slug = new URLSearchParams(window.location.search).get('halaman');
      const target: MenuId = stateMenu || (slug && SLUG_TO_MENU[slug]) || 'M00';
      const normalized: MenuId = target === 'M02' ? 'M00' : target === 'M08' ? 'M09' : target;
      if (isMenuAllowedForRole(session.role, normalized)) {
        setActiveMenu(normalized);
      } else {
        setActiveMenu('M00');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [session, syncUrlForMenu]);

  // Pintasan keyboard aman (nonaktif otomatis saat sedang mengetik di kolom input)
  useEffect(() => {
    if (!session || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape' && pendingPin) {
        setPendingPin(null);
        return;
      }
      if (isTyping) return;

      if (e.altKey && (e.key === 'h' || e.key === 'H')) {
        e.preventDefault();
        safeNavigate('M00');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [session, pendingPin, safeNavigate]);

  const handleStartGuidedFlow = useCallback(
    (flowId: GuidedFlowId) => {
      const flow = GUIDED_FLOWS[flowId];
      if (!flow || flow.steps.length === 0) return;
      setGuidedFlow(flowId);
      safeNavigate(flow.steps[0].menu);
    },
    [safeNavigate]
  );

  useEffect(() => {
    if (session && !isMenuAllowedForRole(session.role, activeMenu)) {
      setActiveMenu('M00');
    }
  }, [session, activeMenu]);

  const pendingAlerts =
    audits.filter((a) => a.status === 'MENUNGGU_VALIDASI' || a.priority_level === 'P0').length;

  return (
    <MotionConfig reducedMotion="user">
      {!session || activeMenu === 'M01' ? (
        <>
          <Suspense fallback={<div className="p-8 text-center text-xs text-[#6B7280]">Memuat layar masuk...</div>}>
            <LoginPage onLogin={handleLogin} onRegister={handleRegister} />
          </Suspense>
          <SonnerToast
            toasts={toasts}
            onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
          />
        </>
      ) : (
        <>
          <AppShell
            session={session}
            activeMenu={activeMenu}
            pendingAlertCount={pendingAlerts}
            priorityPillText={
              queues.some((q) => q.priority_level === 'P0')
                ? 'Darurat'
                : queues.filter((q) => q.overdue_days > 0).length > 0
                  ? `${queues.filter((q) => q.overdue_days > 0).length} Terlambat`
                  : `${queues.length} Antrean`
            }
            alertSummary={
              queues.filter((q) => q.overdue_days > 0 || q.priority_level === 'P0').length > 0
                ? `${queues.filter((q) => q.priority_level === 'P0').length} darurat dan ${queues.filter((q) => q.overdue_days > 0).length} lembaga melewati batas waktu pembinaan.`
                : 'Semua antrean pembinaan berada dalam batas waktu.'
            }
            onSelectMenu={safeNavigate}
      onGoBack={handleGoBack}
            onLogout={handleLogout}
          >
            <Suspense fallback={<div className="rounded-[26px] bg-white p-8 text-center text-xs text-[#6B7280] shadow-soft">Memuat modul...</div>}>
              <AnimatePresence mode="wait">
                <PageTransition pageKey={activeMenu}>
                  {guidedFlow && activeMenu !== 'M00' && (
                    <GuidedFlowHeader
                      flowId={guidedFlow}
                      activeMenu={activeMenu}
                      activeSchoolName={audits.find((a) => a.audit_id === selectedAuditId)?.school_name}
                      onJumpStep={setActiveMenu}
                      onExitFlow={() => {
                        setGuidedFlow(null);
                        setActiveMenu('M00');
                      }}
                    />
                  )}

                  {(activeMenu === 'M00' || activeMenu === 'M02') && (
                    <DashboardPage
                      session={session}
                      summary={summary}
                      schools={schools}
                      audits={audits}
                      queues={queues}
                      actions={actions}
                      pendingUsersCount={users.filter((u) => u.status === 'PENDING').length}
                      selectedAuditId={selectedAuditId}
                      onSelectAudit={setSelectedAuditId}
                      onStartGuidedFlow={handleStartGuidedFlow}
                      onNavigate={safeNavigate}
                    />
                  )}

                  {activeMenu === 'M03' && (
                    <SchoolsPage
                      session={session}
                      schools={schools}
                      onCreateSchool={async (payload) => {
                        const res = await callGasApi('schools.create', payload as Record<string, unknown>);
                        if (isGasSuccess(res)) {
                          pushToast('success', 'Satuan Pendidikan Ditambahkan');
                          await refreshAll();
                        } else {
                          pushToast('error', 'Gagal Menambah Satuan Pendidikan', res.error?.message);
                        }
                      }}
                      onUpdateSchool={async (payload) => {
                        const res = await callGasApi('schools.update', payload as Record<string, unknown>);
                        if (isGasSuccess(res)) {
                          pushToast('success', 'Profil Satuan Pendidikan Diperbarui');
                          await refreshAll();
                        } else {
                          pushToast('error', 'Gagal Memperbarui Profil', res.error?.message);
                        }
                      }}
                      onTestForbiddenSchoolAccess={async () => {
                        const res = await callGasApi('schools.get', { school_id: 'DUMMY-TK-002' });
                        if (!isGasSuccess(res)) {
                          pushToast('error', 'Akses Dibatasi', res.error?.message);
                        }
                      }}
                    />
                  )}

                  {activeMenu === 'M04' && (
                    <AuditQpiPage
                      session={session}
                      audits={audits}
                      selectedAuditId={selectedAuditId}
                      onSelectAudit={setSelectedAuditId}
                      onSaveDraft={async (auditId, qScores, notes, eScores) => {
                        const res = await callGasApi('audits.saveDraft', { audit_id: auditId, q_scores: qScores, notes, e_scores: eScores });
                        if (isGasSuccess(res)) {
                          pushToast('success', 'Draft Tersimpan', 'Draft tidak menerbitkan prioritas sebelum divalidasi Pengawas.');
                          await refreshAll();
                        } else {
                          pushToast('error', 'Gagal Menyimpan Draft', res.error?.message);
                        }
                      }}
                      onSubmitValidation={async (auditId, qScores, notes, eScores) => {
                        const res = await callGasApi('audits.submitValidation', { audit_id: auditId, q_scores: qScores, notes, e_scores: eScores });
                        if (isGasSuccess(res)) {
                          pushToast('success', 'Dikirim untuk Pengesahan Pengawas');
                          await refreshAll();
                        } else {
                          pushToast('error', 'Gagal Mengajukan Validasi', res.error?.message);
                        }
                      }}
                      onEscalateP0={async (auditId, reason) => {
                        const res = await callGasApi('audits.escalateP0', { audit_id: auditId, reason });
                        if (isGasSuccess(res)) {
                          pushToast('warning', 'Status Darurat Aktif', 'Satuan masuk penanganan segera tanpa menunggu audit lengkap.');
                          await refreshAll();
                        } else {
                          pushToast('error', 'Gagal Menandai Darurat', res.error?.message);
                        }
                      }}
                    />
                  )}

                  {activeMenu === 'M05' && (
                    <AuditIklPage
                      session={session}
                      audits={audits}
                      selectedAuditId={selectedAuditId}
                      onSelectAudit={setSelectedAuditId}
                      onSaveDraft={async (auditId, hScores) => {
                        const res = await callGasApi('audits.saveDraft', { audit_id: auditId, h_scores: hScores });
                        if (isGasSuccess(res)) {
                          pushToast('success', 'Draf Cek Layanan Tersimpan');
                          await refreshAll();
                        } else {
                          pushToast('error', 'Gagal Menyimpan', res.error?.message);
                        }
                      }}
                      onSubmitValidation={async (auditId, hScores) => {
                        const res = await callGasApi('audits.submitValidation', { audit_id: auditId, h_scores: hScores });
                        if (isGasSuccess(res)) {
                          pushToast('success', 'Layanan Diajukan untuk Validasi');
                          await refreshAll();
                        } else {
                          pushToast('error', 'Gagal Mengajukan', res.error?.message);
                        }
                      }}
                      onUploadEvidence={async (payload) => {
                        const res = await uploadPrivateEvidence(payload);
                        if (isGasSuccess(res)) {
                          pushToast('success', 'Bukti Diunggah (PRIVATE)', `${payload.file_name} tersimpan aman.`);
                        } else {
                          pushToast('error', 'Gagal Unggah Bukti', res.error?.message);
                        }
                      }}
                    />
                  )}

                  {activeMenu === 'M06' && (
                    <ValidationPage
                      session={session}
                      audits={audits}
                      evidences={evidences}
                      selectedAuditId={selectedAuditId}
                      onValidate={async (auditId, decision, reason) => {
                        if (decision === 'APPROVE' && session.role === 'PENGAWAS') {
                          setPendingPin({
                            label: `Validasi Audit ${auditId}`,
                            targetAction: 'stepup.confirm',
                            execute: async (pinToken) => {
                              const res = await callGasApi(
                                'audits.validate',
                                { audit_id: auditId, decision, reason },
                                { pinToken }
                              );
                              if (isGasSuccess(res)) {
                                pushToast('success', 'Audit Tervalidasi');
                                await refreshAll();
                              } else {
                                pushToast('error', 'Validasi Ditolak', res.error?.message);
                              }
                            },
                          });
                        } else {
                          const res = await callGasApi('audits.validate', { audit_id: auditId, decision, reason });
                          if (isGasSuccess(res)) {
                            pushToast('info', 'Audit Dikembalikan untuk Revisi');
                            await refreshAll();
                          } else {
                            pushToast('error', 'Akses Dibatasi', res.error?.message);
                          }
                        }
                      }}
                    />
                  )}

                  {activeMenu === 'M07' && (
                    <PriorityQueuePage
                      session={session}
                      queues={queues}
                      onAssignCoaching={async (payload) => {
                        const res = await callGasApi('recipes.assignCoaching', payload as unknown as Record<string, unknown>);
                        if (isGasSuccess(res)) {
                          pushToast(
                            'success',
                            'Resep Pembinaan Diterapkan',
                            `${payload.steps.length} langkah pembinaan telah ditambahkan ke Rencana 30 Hari ${payload.school_name}.`
                          );
                          await refreshAll();
                        } else {
                          pushToast('error', 'Gagal Menerapkan Pembinaan', res.error?.message);
                        }
                      }}
                      onOverrideQueue={async (queueId, priority, reason) => {
                        if (session.role === 'KOORDINATOR') {
                          setPendingPin({
                            label: `Override Antrean ${queueId} ke ${priority}`,
                            targetAction: 'stepup.confirm',
                            execute: async (pinToken) => {
                              const res = await callGasApi(
                                'priority.overrideQueue',
                                { queue_id: queueId, priority_level: priority, reason },
                                { pinToken }
                              );
                              if (isGasSuccess(res)) {
                                pushToast('success', 'Override Prioritas Disimpan');
                                await refreshAll();
                              } else {
                                pushToast('error', 'Override Ditolak', res.error?.message);
                              }
                            },
                          });
                        } else {
                          const res = await callGasApi('priority.overrideQueue', {
                            queue_id: queueId,
                            priority_level: priority,
                            reason,
                          });
                          if (!isGasSuccess(res)) {
                            pushToast('error', 'Akses Dibatasi', res.error?.message);
                          }
                        }
                      }}
                    />
                  )}

                  {(activeMenu === 'M09' || activeMenu === 'M08') && (
                    <ActionsPage
                      session={session}
                      actions={actions}
                      audits={audits}
                      recipes={recipes}
                      focusSchoolId={audits.find((a) => a.audit_id === selectedAuditId)?.school_id}
                      onUpdateProgress={async (payload) => {
                        const res = await callGasApi('actions.updateProgress', payload);
                        if (isGasSuccess(res)) {
                          pushToast('success', 'Progres Aksi Diperbarui');
                          await refreshAll();
                        } else {
                          pushToast('error', 'Gagal Memperbarui Aksi', res.error?.message);
                        }
                      }}
                      onUploadEvidence={async (payload) => {
                        const res = await uploadPrivateEvidence(payload);
                        if (isGasSuccess(res)) {
                          pushToast('success', 'Berkas Bukti Tersimpan', payload.file_name);
                          await refreshAll();
                        } else {
                          pushToast('error', 'Unggah Bukti Ditolak', res.error?.message);
                        }
                      }}
                    />
                  )}

                  {activeMenu === 'M10' && (
                    <VerificationPage
                      session={session}
                      actions={actions}
                      focusSchoolId={audits.find((a) => a.audit_id === selectedAuditId)?.school_id}
                      onSubmitVerification={async (payload) => {
                        const execVerify = async (pinToken?: string) => {
                          const res = await callGasApi('verification.submit', payload, { pinToken });
                          if (isGasSuccess(res)) {
                            pushToast('success', 'Hasil Pemeriksaan Tersimpan');
                            await refreshAll();
                          } else {
                            pushToast('error', 'Verifikasi Ditolak', res.error?.message);
                          }
                        };
                        if (payload.verification_status === 'V4' && session.role === 'PENGAWAS') {
                          setPendingPin({
                            label: 'Sahkan Penutupan Tindak Lanjut',
                            targetAction: 'stepup.confirm',
                            execute: execVerify,
                          });
                        } else {
                          await execVerify();
                        }
                      }}
                    />
                  )}

                  {activeMenu === 'M11' && (
                    <PassportPage
                      schools={schools}
                      audits={audits}
                      actions={actions}
                      focusSchoolId={audits.find((a) => a.audit_id === selectedAuditId)?.school_id}
                      isDemoMode={IS_DEMO_MODE}
                    />
                  )}

                  {activeMenu === 'M12' && (
                    <ReportsPage
                      session={session}
                      audits={audits}
                      queues={queues}
                      isDemoMode={IS_DEMO_MODE}
                      onLogExport={async (format) => {
                        const res = await callGasApi('reports.export', { format });
                        if (isGasSuccess(res)) {
                          pushToast('success', `Ekspor ${format} Tercatat`, 'Dilengkapi metadata periode dan cap waktu resmi.');
                        } else {
                          pushToast('error', 'Ekspor Ditolak', res.error?.message);
                        }
                      }}
                    />
                  )}

                  {activeMenu === 'M13' && (
                    <SettingsPage
                      session={session}
                      config={config}
                      users={users}
                      onApproveUser={async (userId, decision) => {
                        const res = await callGasApi('users.approve', { user_id: userId, decision });
                        if (isGasSuccess(res)) {
                          pushToast(
                            'success',
                            decision === 'APPROVE' ? 'Akun Disetujui' : 'Pendaftaran Ditolak'
                          );
                          await refreshAll();
                        } else {
                          pushToast('error', 'Gagal Memproses Pendaftaran', res.error?.message);
                        }
                      }}
                      onManageUser={async (payload) => {
                        const res = await callGasApi('users.manage', payload as unknown as Record<string, unknown>);
                        if (isGasSuccess(res)) {
                          const titleMap = {
                            create: 'Akun Internal Dibuat',
                            toggle_active: 'Status Akun Diperbarui',
                            reset_password: 'Kata Sandi Direset',
                          };
                          pushToast('success', titleMap[payload.operation]);
                          await refreshAll();
                        } else {
                          pushToast('error', 'Gagal Mengelola Pengguna', res.error?.message);
                        }
                      }}
                      onSaveBankRecipe={async (payload) => {
                        const res = await callGasApi('recipes.saveBank', payload as unknown as Record<string, unknown>);
                        if (isGasSuccess(res)) {
                          pushToast('success', 'Templat Bank Resep Disimpan', payload.title);
                          await refreshAll();
                        } else {
                          pushToast('error', 'Gagal Menyimpan Bank Resep', res.error?.message);
                        }
                      }}
                      logs={logs}
                      onApproveConfig={async (updates) => {
                        setPendingPin({
                          label: 'Sahkan Versi Konfigurasi Baru',
                          targetAction: 'stepup.confirm',
                          execute: async (pinToken) => {
                            const res = await callGasApi(
                              'config.approveVersion',
                              {
                                config_version: 'v1.1',
                                weights: updates?.weights,
                                sla_days: updates?.sla_days,
                              },
                              { pinToken }
                            );
                            if (isGasSuccess(res)) {
                              pushToast('success', 'Konfigurasi Disahkan');
                              await refreshAll();
                            } else {
                              pushToast('error', 'Ditolak', res.error?.message);
                            }
                          },
                        });
                      }}
                      onPurgeSeed={async () => {
                        setPendingPin({
                            label: 'Bersihkan Data Uji Awal (Purge Seed)',
                            targetAction: 'stepup.confirm',
                          execute: async (pinToken) => {
                            const res = await callGasApi('admin.purgeSeed', {}, { pinToken });
                            if (isGasSuccess(res)) {
                              pushToast('warning', 'Data Uji Awal Dibersihkan');
                              await refreshAll();
                            } else {
                              pushToast('error', 'Ditolak', res.error?.message);
                            }
                          },
                        });
                      }}
                    />
                  )}
                  {guidedFlow && activeMenu !== 'M00' && (
                    <GuidedFlowFooter
                      flowId={guidedFlow}
                      activeMenu={activeMenu}
                      onJumpStep={setActiveMenu}
                      onFinishFlow={() => {
                        setGuidedFlow(null);
                        setActiveMenu('M02');
                        pushToast('success', 'Alur Aktivitas Selesai', 'Ringkasan Mutu kini terbuka.');
                      }}
                    />
                  )}
                </PageTransition>
              </AnimatePresence>
            </Suspense>
          </AppShell>

          <StepUpPinModal
            open={pendingPin !== null}
            actionLabel={pendingPin?.label ?? ''}
            onClose={() => setPendingPin(null)}
            onConfirm={handlePinConfirm}
          />

          <SonnerToast
            toasts={toasts}
            onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
          />
        </>
      )}
    </MotionConfig>
  );
};

export default App;
