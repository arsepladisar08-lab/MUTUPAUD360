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
import { createDemoSessionForRole } from './data/srsMasterData';
import { isMenuAllowedForRole, ROLE_PRIMARY_GOAL_LABEL } from './lib/roleAccess';
import {
  callGasApi,
  getStoredSession,
  IS_DEMO_MODE,
  setStoredSession,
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

const WelcomeHubPage = React.lazy(() =>
  import('./pages/WelcomeHubPage').then((m) => ({ default: m.WelcomeHubPage }))
);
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
const RecipesPage = React.lazy(() =>
  import('./pages/RecipesPage').then((m) => ({ default: m.RecipesPage }))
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
  const [session, setSession] = useState<UserSession | null>(() => {
    const existing = getStoredSession();
    if (existing) return existing;
    if (IS_DEMO_MODE) {
      const initial = createDemoSessionForRole('PENGAWAS');
      setStoredSession(initial);
      return initial;
    }
    return null;
  });

  const [activeMenu, setActiveMenu] = useState<MenuId>(() => {
    if (typeof window !== 'undefined') {
      const m = new URLSearchParams(window.location.search).get('menu');
      if (m && /^M(0[0-9]|1[0-3])$/.test(m)) return m as MenuId;
    }
    return 'M00';
  });
  const [selectedAuditId, setSelectedAuditId] = useState<string>('AUD-DUMMY-001');
  const [guidedFlow, setGuidedFlow] = useState<GuidedFlowId | null>(null);
  const [unlockedRoles, setUnlockedRoles] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('mutu360_unlocked_roles_v1');
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [schools, setSchools] = useState<SchoolRecord[]>([]);
  const [audits, setAudits] = useState<AuditRecord[]>([]);
  const [evidences, setEvidences] = useState<EvidenceFileRecord[]>([]);
  const [queues, setQueues] = useState<QueueRecord[]>([]);
  const [recipes, setRecipes] = useState<RecipeRecord[]>([]);
  const [actions, setActions] = useState<ActionItemRecord[]>([]);
  const [config, setConfig] = useState<AppConfigRecord | null>(null);
  const [users, setUsers] = useState<
    { user_id: string; username: string; full_name: string; role: string; active: boolean }[]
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
          users: { user_id: string; username: string; full_name: string; role: string; active: boolean }[];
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
      pushToast('success', 'Berhasil Masuk', `Sesi aktif sebagai ${res.data.session.full_name}`);
    } else {
      pushToast('error', 'Gagal Masuk', res.error?.message);
    }
  };

  const handleLogout = async () => {
    await callGasApi('auth.logout');
    setSession(null);
    setGuidedFlow(null);
    setActiveMenu('M01');
  };

  const dashboardUnlocked = session ? Boolean(unlockedRoles[session.role]) : false;

  const markPrimaryActivityComplete = useCallback(
    (role: RoleCode, notify = true) => {
      setUnlockedRoles((prev) => {
        if (prev[role]) return prev;
        const next = { ...prev, [role]: true };
        try {
          localStorage.setItem('mutu360_unlocked_roles_v1', JSON.stringify(next));
        } catch {
          // ignore
        }
        if (notify) {
          pushToast('success', 'Ringkasan Mutu Terbuka', 'Aktivitas utama peran Anda telah selesai.');
        }
        return next;
      });
    },
    [pushToast]
  );

  const safeNavigate = useCallback(
    (menu: MenuId) => {
      if (!session) return;
      if (!isMenuAllowedForRole(session.role, menu, dashboardUnlocked)) {
        if (menu === 'M02' && !dashboardUnlocked) {
          pushToast('info', 'Dashboard Belum Terbuka', ROLE_PRIMARY_GOAL_LABEL[session.role]);
        } else {
          pushToast('error', 'Akses Dibatasi Peran', `Halaman ${menu} tidak tersedia untuk peran ${session.role}.`);
        }
        setActiveMenu('M00');
        return;
      }
      if (menu === 'M00') setGuidedFlow(null);
      if (session.role === 'PIMPINAN' && (menu === 'M11' || menu === 'M12')) {
        markPrimaryActivityComplete('PIMPINAN', true);
      }
      setActiveMenu(menu);
    },
    [session, dashboardUnlocked, pushToast, markPrimaryActivityComplete]
  );

  // Ensure current menu stays allowed if role changes or URL shortcut points to locked page
  useEffect(() => {
    if (session && activeMenu !== 'M01' && !isMenuAllowedForRole(session.role, activeMenu, dashboardUnlocked)) {
      setActiveMenu('M00');
    }
  }, [session, activeMenu, dashboardUnlocked]);

  const pendingAlerts =
    audits.filter((a) => a.status === 'MENUNGGU_VALIDASI' || a.priority_level === 'P0').length;

  return (
    <MotionConfig reducedMotion="user">
      {!session || activeMenu === 'M01' ? (
        <>
          <Suspense fallback={<div className="p-8 text-center text-xs text-[#6B7280]">Memuat layar masuk...</div>}>
            <LoginPage onLogin={handleLogin} />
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
            dashboardUnlocked={dashboardUnlocked}
            pendingAlertCount={pendingAlerts}
            onSelectMenu={safeNavigate}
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

                  {activeMenu === 'M00' && (
                    <WelcomeHubPage
                      session={session}
                      summary={summary}
                      audits={audits}
                      actions={actions}
                      selectedAuditId={selectedAuditId}
                      dashboardUnlocked={dashboardUnlocked}
                      onSelectAudit={setSelectedAuditId}
                      onStartGuidedFlow={(flowId) => {
                        setGuidedFlow(flowId);
                        setActiveMenu(GUIDED_FLOWS[flowId].steps[0].menu);
                      }}
                      onNavigate={(menu) => {
                        setGuidedFlow(null);
                        safeNavigate(menu);
                      }}
                    />
                  )}

                  {activeMenu === 'M02' && (
                    <DashboardPage
                      session={session}
                      summary={summary}
                      audits={audits}
                      actions={actions}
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
                          pushToast('success', 'Satuan TK Ditambahkan');
                          markPrimaryActivityComplete(session.role);
                          await refreshAll();
                        } else {
                          pushToast('error', 'Gagal Menambah TK', res.error?.message);
                        }
                      }}
                      onUpdateSchool={async (payload) => {
                        const res = await callGasApi('schools.update', payload as Record<string, unknown>);
                        if (isGasSuccess(res)) {
                          pushToast('success', 'Profil TK Diperbarui');
                          markPrimaryActivityComplete(session.role);
                          await refreshAll();
                        } else {
                          pushToast('error', 'Gagal Memperbarui Profil', res.error?.message);
                        }
                      }}
                      onTestForbiddenSchoolAccess={async () => {
                        const res = await callGasApi('schools.get', { school_id: 'DUMMY-TK-002' });
                        if (!isGasSuccess(res)) {
                          pushToast('error', 'RBAC Menolak Akses', res.error?.message);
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
                          markPrimaryActivityComplete(session.role);
                          await refreshAll();
                        } else {
                          pushToast('error', 'Gagal Menyimpan Draft', res.error?.message);
                        }
                      }}
                      onSubmitValidation={async (auditId, qScores, notes, eScores) => {
                        const res = await callGasApi('audits.submitValidation', { audit_id: auditId, q_scores: qScores, notes, e_scores: eScores });
                        if (isGasSuccess(res)) {
                          pushToast('success', 'Dikirim untuk Pengesahan Pengawas');
                          markPrimaryActivityComplete(session.role);
                          await refreshAll();
                        } else {
                          pushToast('error', 'Gagal Mengajukan Validasi', res.error?.message);
                        }
                      }}
                      onEscalateP0={async (auditId, reason) => {
                        const res = await callGasApi('audits.escalateP0', { audit_id: auditId, reason });
                        if (isGasSuccess(res)) {
                          pushToast('warning', 'Eskalasi P0 Aktif', 'Satuan masuk penanganan segera tanpa menunggu audit lengkap.');
                          await refreshAll();
                        } else {
                          pushToast('error', 'Gagal Eskalasi P0', res.error?.message);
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
                          pushToast('success', 'Draft Layanan (IKL) Tersimpan');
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
                            pushToast('error', 'Ditolak Server/RBAC', res.error?.message);
                          }
                        }
                      }}
                    />
                  )}

                  {activeMenu === 'M07' && (
                    <PriorityQueuePage
                      session={session}
                      queues={queues}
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
                            pushToast('error', 'Ditolak Server/RBAC', res.error?.message);
                          }
                        }
                      }}
                    />
                  )}

                  {activeMenu === 'M08' && (
                    <RecipesPage
                      session={session}
                      recipes={recipes}
                      focusSchoolId={audits.find((a) => a.audit_id === selectedAuditId)?.school_id}
                      onApproveRecipe={async (recipeId) => {
                        const res = await callGasApi('recipes.approve', { recipe_id: recipeId });
                        if (isGasSuccess(res)) {
                          pushToast('success', 'Resep Mutu Disetujui Pengawas');
                          await refreshAll();
                        } else {
                          pushToast('error', 'Gagal Menyetujui Resep', res.error?.message);
                        }
                      }}
                    />
                  )}

                  {activeMenu === 'M09' && (
                    <ActionsPage
                      session={session}
                      actions={actions}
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
                            pushToast('success', `Verifikasi ${payload.verification_status} Tersimpan`);
                            await refreshAll();
                          } else {
                            pushToast('error', 'Verifikasi Ditolak', res.error?.message);
                          }
                        };
                        if (payload.verification_status === 'V4' && session.role === 'PENGAWAS') {
                          setPendingPin({
                            label: `Tutup Sah V4 untuk ${payload.action_id}`,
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
                          pushToast('success', `Ekspor ${format} Tercatat`, 'Dilengkapi metadata periode & versi rumus SRS DISPENDIK-02-v1.0.');
                          markPrimaryActivityComplete(session.role);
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
                      logs={logs}
                      onApproveConfig={async () => {
                        setPendingPin({
                            label: 'Sahkan Versi Konfigurasi Baru',
                            targetAction: 'stepup.confirm',
                          execute: async (pinToken) => {
                            const res = await callGasApi(
                              'config.approveVersion',
                              { config_version: 'SRS-1.0.1' },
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
                        markPrimaryActivityComplete(session.role, false);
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
