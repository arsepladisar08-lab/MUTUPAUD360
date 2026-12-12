import React, { useState } from 'react';
import { FileCheck2, Save } from 'lucide-react';
import { VerificationBadge } from '../components/PriorityBadge';
import { PrivateEvidenceUploader } from '../components/PrivateEvidenceUploader';
import { ACTORS_MASTER } from '../data/srsMasterData';
import type { ActionItemRecord, ExecutionStatus, UserSession } from '../types/mutu';

interface ActionsPageProps {
  session: UserSession;
  actions: ActionItemRecord[];
  onUpdateProgress: (payload: {
    action_id: string;
    execution_status: ExecutionStatus;
    evidence_note: string;
    evidence_file_name?: string;
  }) => Promise<void>;
}

const EXEC_STATUS_OPTIONS: ExecutionStatus[] = [
  'draft',
  'disetujui',
  'berjalan',
  'bukti_diajukan',
  'pemeriksaan',
  'selesai',
  'revisi',
];

export const ActionsPage: React.FC<ActionsPageProps> = ({
  session,
  actions,
  onUpdateProgress,
}) => {
  const [selectedId, setSelectedId] = useState(actions[0]?.action_id ?? '');
  const selected = actions.find((a) => a.action_id === selectedId) ?? actions[0];
  const [execStatus, setExecStatus] = useState<ExecutionStatus>(
    selected?.execution_status ?? 'berjalan'
  );
  const [note, setNote] = useState(selected?.evidence_note ?? '');
  const [fileName, setFileName] = useState(selected?.evidence_file_name ?? '');

  React.useEffect(() => {
    if (selected) {
      setExecStatus(selected.execution_status);
      setNote(selected.evidence_note);
      setFileName(selected.evidence_file_name ?? '');
    }
  }, [selected?.action_id]);

  const canUpdate = session.role === 'KEPALA_TK' || session.role === 'PENGAWAS';

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <section className="space-y-2.5 lg:col-span-5">
        <div className="rounded-3xl border border-[#E5E7EB] bg-white p-4 shadow-soft">
          <h2 className="text-sm font-extrabold text-[#111827]">Daftar Aksi 30 Hari</h2>
          <p className="text-xs text-[#6B7280]">
            Status pelaksanaan (<code className="font-mono">execution_status</code>) dipisah secara tegas dari status verifikasi (<code className="font-mono">V0–V5</code>).
          </p>
        </div>

        {actions.map((a) => {
          const active = selected?.action_id === a.action_id;
          return (
            <button
              key={a.action_id}
              type="button"
              onClick={() => setSelectedId(a.action_id)}
              className={`w-full rounded-3xl border p-4 text-left transition-all ${
                active
                  ? 'border-[#111827] bg-[#111827] text-white'
                  : 'border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#DCFCE7]/50'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-[11px] font-bold">{a.recipe_code} • {a.action_id}</span>
                <VerificationBadge status={a.verification_status} />
              </div>
              <p className="mt-1 text-xs font-extrabold">{a.title}</p>
              <p className={`mt-1 text-[11px] ${active ? 'text-[#BBF7D0]' : 'text-[#6B7280]'}`}>
                Pelaksana: {a.executor_name} ({ACTORS_MASTER[a.actor_code] ?? a.actor_code})
              </p>
              <p className={`mt-1 font-mono text-[10px] ${active ? 'text-[#FDE68A]' : 'text-[#374151]'}`}>
                Pelaksanaan: {a.execution_status} • Tenggat: {a.due_date}
              </p>
            </button>
          );
        })}
      </section>

      <section className="rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-soft lg:col-span-7">
        {selected ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E7EB] pb-4">
              <div>
                <h3 className="text-base font-extrabold text-[#111827]">{selected.title}</h3>
                <p className="text-xs text-[#6B7280]">
                  {selected.school_name} • Pelaksana: {selected.executor_name}
                </p>
              </div>
              <VerificationBadge status={selected.verification_status} />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-[#374151]">
                  Status Pelaksanaan (Execution Status)
                </label>
                <select
                  disabled={!canUpdate}
                  value={execStatus}
                  onChange={(e) => setExecStatus(e.target.value as ExecutionStatus)}
                  className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-2 text-xs font-bold"
                >
                  {EXEC_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div className="rounded-2xl bg-[#F7F8FC] p-3">
                <p className="text-[10px] font-bold uppercase text-[#6B7280]">Berkas Bukti Aktif (PRIVATE)</p>
                <p className="mt-1 flex items-center gap-1.5 font-mono text-xs font-bold text-[#111827]">
                  <FileCheck2 className="h-4 w-4 text-[#15803D]" />
                  {fileName || 'Belum ada berkas'}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#374151]">Catatan Progres Aksi</label>
              <textarea
                rows={3}
                disabled={!canUpdate}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-3 text-xs"
              />
            </div>

            <PrivateEvidenceUploader
              disabled={!canUpdate}
              onUpload={async (meta) => {
                setFileName(meta.fileName);
                setExecStatus('bukti_diajukan');
                await onUpdateProgress({
                  action_id: selected.action_id,
                  execution_status: 'bukti_diajukan',
                  evidence_note: note,
                  evidence_file_name: meta.fileName,
                });
              }}
            />

            <div className="flex justify-end">
              <button
                type="button"
                disabled={!canUpdate}
                onClick={() =>
                  onUpdateProgress({
                    action_id: selected.action_id,
                    execution_status: execStatus,
                    evidence_note: note,
                    evidence_file_name: fileName,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-5 py-2 text-xs font-bold text-white hover:bg-[#1F2937] disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                Simpan Progres Aksi
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-[#6B7280]">Belum ada aksi 30 hari.</p>
        )}
      </section>
    </div>
  );
};
