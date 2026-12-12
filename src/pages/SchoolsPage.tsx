import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Building2, Minus, Plus, Search, ShieldAlert, X } from 'lucide-react';
import {
  EASE_PREMIUM,
  PageHeroHeading,
  SPRING_SNAPPY,
  StaggerContainer,
  StaggerItem,
} from '../components/MotionPrimitives';
import type { SchoolRecord, UserSession } from '../types/mutu';

interface SchoolsPageProps {
  session: UserSession;
  schools: SchoolRecord[];
  onCreateSchool: (payload: Partial<SchoolRecord>) => Promise<void>;
  onUpdateSchool: (payload: Partial<SchoolRecord> & { school_id: string }) => Promise<void>;
  onTestForbiddenSchoolAccess: () => Promise<void>;
}

export const SchoolsPage: React.FC<SchoolsPageProps> = ({
  session,
  schools,
  onCreateSchool,
  onUpdateSchool,
  onTestForbiddenSchoolAccess,
}) => {
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<SchoolRecord | null>(null);
  const [creating, setCreating] = useState(false);

  const [formState, setFormState] = useState({
    school_name: '',
    npsn: '',
    district_name: 'Rungkut',
    kelurahan: '',
    status_lembaga: 'Swasta' as 'Negeri' | 'Swasta',
    principal_name: '',
    phone: '',
    address: '',
    teacher_count: 4,
    student_count: 40,
    rombel_count: 3,
  });

  const filtered = schools.filter(
    (s) =>
      s.school_name.toLowerCase().includes(query.toLowerCase()) ||
      s.npsn.toLowerCase().includes(query.toLowerCase()) ||
      s.district_name.toLowerCase().includes(query.toLowerCase())
  );

  const openEditDrawer = (s: SchoolRecord) => {
    setCreating(false);
    setEditing(s);
    setFormState({
      school_name: s.school_name,
      npsn: s.npsn,
      district_name: s.district_name,
      kelurahan: s.kelurahan,
      status_lembaga: s.status_lembaga,
      principal_name: s.principal_name,
      phone: s.phone,
      address: s.address,
      teacher_count: s.teacher_count,
      student_count: s.student_count,
      rombel_count: s.rombel_count,
    });
  };

  const openCreateDrawer = () => {
    setEditing(null);
    setCreating(true);
    setFormState({
      school_name: '',
      npsn: `205600${schools.length + 1}`,
      district_name: 'Rungkut',
      kelurahan: 'Rungkut Kidul',
      status_lembaga: 'Swasta',
      principal_name: '',
      phone: '',
      address: '',
      teacher_count: 4,
      student_count: 45,
      rombel_count: 3,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating) {
      await onCreateSchool(formState);
      setCreating(false);
    } else if (editing) {
      await onUpdateSchool({ school_id: editing.school_id, ...formState });
      setEditing(null);
    }
  };

  const canEdit = session.role === 'ADMIN_DISPENDIK' || session.role === 'KEPALA_TK';
  const canCreate = session.role === 'ADMIN_DISPENDIK';

  return (
    <div className="space-y-6">
      <PageHeroHeading
        prefix="Direktori"
        highlight="data TK"
        highlightClass="bg-[#F3BCEB]"
        subtitle="Kelola profil satuan TK binaan dengan cakupan RBAC sesuai peran aktif."
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[26px] border border-[#E5E7EB] bg-white p-4 shadow-soft">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama TK, NPSN, atau kecamatan..."
            className="w-full rounded-full border border-[#E5E7EB] bg-[#F7F8FC] py-2.5 pl-10 pr-4 text-xs font-medium text-[#111827] transition-all focus:border-[#111827] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {session.role === 'KEPALA_TK' && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={onTestForbiddenSchoolAccess}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2 text-xs font-bold text-[#991B1B] hover:bg-[#FEE2E2]"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Uji Akses Sekolah Lain (Harus Ditolak)
            </motion.button>
          )}
          {canCreate && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={openCreateDrawer}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-4 py-2 text-xs font-bold text-white hover:bg-[#1F2937]"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Satuan TK
            </motion.button>
          )}
        </div>
      </div>

      <StaggerContainer className="grid gap-4 md:grid-cols-2">
        {filtered.map((s) => (
          <StaggerItem key={s.school_id}>
            <motion.div
              whileHover={{ y: -3 }}
              transition={SPRING_SNAPPY}
              className="rounded-[26px] border border-[#E5E7EB] bg-white p-5 shadow-soft"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FCE7F3] text-[#111827]">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#111827]">{s.school_name}</h3>
                    <p className="font-mono text-xs text-[#6B7280]">
                      {s.school_id} • NPSN {s.npsn}
                    </p>
                    <p className="mt-1 text-xs text-[#374151]">
                      Kec. {s.district_name}, Kel. {s.kelurahan} • {s.status_lembaga}
                    </p>
                  </div>
                </div>
                {canEdit && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => openEditDrawer(s)}
                    className="rounded-full border border-[#E5E7EB] bg-[#F7F8FC] px-3.5 py-1.5 text-xs font-bold text-[#111827] hover:bg-[#EDE9FE]"
                  >
                    Ubah Profil
                  </motion.button>
                )}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-[#F7F8FC] p-3 text-center font-mono">
                <div>
                  <p className="text-[10px] font-semibold text-[#6B7280]">GURU</p>
                  <p className="text-sm font-extrabold text-[#111827] tabular-nums">{s.teacher_count}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-[#6B7280]">ANAK</p>
                  <p className="text-sm font-extrabold text-[#111827] tabular-nums">{s.student_count}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-[#6B7280]">ROMBEL</p>
                  <p className="text-sm font-extrabold text-[#111827] tabular-nums">{s.rombel_count}</p>
                </div>
              </div>

              <p className="mt-3 text-xs text-[#6B7280]">
                Kepala TK: <strong className="text-[#111827]">{s.principal_name}</strong> • {s.phone}
              </p>
            </motion.div>
          </StaggerItem>
        ))}
      </StaggerContainer>

      <AnimatePresence>
        {(editing || creating) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-end bg-[#111827]/40 backdrop-blur-sm"
          >
            <motion.div
              initial={{ x: 420 }}
              animate={{ x: 0 }}
              exit={{ x: 420 }}
              transition={{ duration: 0.28, ease: EASE_PREMIUM }}
              className="flex h-full w-full max-w-md flex-col bg-white p-6 shadow-floating"
            >
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
                <div>
                  <h2 className="text-base font-extrabold text-[#111827]">
                    {creating ? 'Tambah Satuan TK Baru' : `Ubah Profil — ${editing?.school_id}`}
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    {session.role === 'KEPALA_TK'
                      ? 'Kepala TK hanya dapat memperbarui profil terbatas sekolah sendiri.'
                      : 'Pengelolaan master profil satuan TK.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(null);
                    setCreating(false);
                  }}
                  className="rounded-full p-2 text-[#6B7280] hover:bg-[#F3F4F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSave} className="mt-4 flex-1 space-y-3.5 overflow-y-auto pr-1">
                {creating && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#374151]">Nama Satuan TK</label>
                      <input
                        type="text"
                        required
                        value={formState.school_name}
                        onChange={(e) => setFormState({ ...formState, school_name: e.target.value })}
                        className="mt-1 w-full rounded-2xl border border-[#E5E7EB] px-3.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#374151]">Jenis Satuan TK</label>
                      <select
                        value={formState.status_lembaga}
                        onChange={(e) => setFormState({ ...formState, status_lembaga: e.target.value as 'Negeri' | 'Swasta' })}
                        className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold"
                      >
                        <option value="Swasta">TK Swasta</option>
                        <option value="Negeri">TK Negeri</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-semibold text-[#374151]">NPSN</label>
                        <input
                          type="text"
                          required
                          value={formState.npsn}
                          onChange={(e) => setFormState({ ...formState, npsn: e.target.value })}
                          className="mt-1 w-full rounded-2xl border border-[#E5E7EB] px-3.5 py-2 font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#374151]">Kecamatan</label>
                        <input
                          type="text"
                          required
                          value={formState.district_name}
                          onChange={(e) => setFormState({ ...formState, district_name: e.target.value })}
                          className="mt-1 w-full rounded-2xl border border-[#E5E7EB] px-3.5 py-2 text-xs"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#374151]">Nama Kepala TK</label>
                  <input
                    type="text"
                    required
                    value={formState.principal_name}
                    onChange={(e) => setFormState({ ...formState, principal_name: e.target.value })}
                    className="mt-1 w-full rounded-2xl border border-[#E5E7EB] px-3.5 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151]">Kontak Satuan</label>
                  <input
                    type="text"
                    value={formState.phone}
                    onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                    className="mt-1 w-full rounded-2xl border border-[#E5E7EB] px-3.5 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151]">Alamat</label>
                  <textarea
                    rows={2}
                    value={formState.address}
                    onChange={(e) => setFormState({ ...formState, address: e.target.value })}
                    className="mt-1 w-full rounded-2xl border border-[#E5E7EB] px-3.5 py-2 text-xs"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2">
                  {(
                    [
                      { key: 'teacher_count', label: 'Guru' },
                      { key: 'student_count', label: 'Anak' },
                      { key: 'rombel_count', label: 'Rombel' },
                    ] as const
                  ).map((item) => (
                    <div key={item.key} className="rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-2.5 text-center">
                      <p className="text-[11px] font-bold text-[#374151]">{item.label}</p>
                      <div className="mt-2 flex items-center justify-center gap-2">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.88 }}
                          onClick={() =>
                            setFormState((prev) => ({
                              ...prev,
                              [item.key]: Math.max(0, prev[item.key] - 1),
                            }))
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#111827] ring-1 ring-[#E5E7EB]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </motion.button>
                        <span className="w-7 font-mono text-sm font-extrabold tabular-nums">
                          {formState[item.key]}
                        </span>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.88 }}
                          onClick={() =>
                            setFormState((prev) => ({
                              ...prev,
                              [item.key]: prev[item.key] + 1,
                            }))
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111827] text-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </motion.button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(null);
                      setCreating(false);
                    }}
                    className="rounded-full border border-[#E5E7EB] px-4 py-2 text-xs font-semibold text-[#374151]"
                  >
                    Batal
                  </button>
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.96 }}
                    className="rounded-full bg-[#111827] px-5 py-2 text-xs font-bold text-white hover:bg-[#1F2937]"
                  >
                    Simpan Profil
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
