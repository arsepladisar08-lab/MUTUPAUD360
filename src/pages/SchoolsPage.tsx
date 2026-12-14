import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Building2, Minus, Plus, Search, X } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  EASE_PREMIUM,
  PageHeroHeading,
  SPRING_SNAPPY,
  StaggerContainer,
  StaggerItem,
} from '../components/MotionPrimitives';
import { SurabayaAddressSelector } from '../components/SurabayaAddressSelector';
import { findPostalCodeSurabaya } from '../data/surabayaWilayah';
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
  onTestForbiddenSchoolAccess: _onTestForbiddenSchoolAccess,
}) => {
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<SchoolRecord | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);

  const [formState, setFormState] = useState({
    school_name: '',
    npsn: '',
    district_name: 'Rungkut',
    kelurahan: 'Rungkut Kidul',
    postal_code: '60293',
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
      postal_code: findPostalCodeSurabaya(s.district_name, s.kelurahan),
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
      postal_code: '60293',
      status_lembaga: 'Swasta',
      principal_name: '',
      phone: '',
      address: '',
      teacher_count: 4,
      student_count: 45,
      rombel_count: 3,
    });
  };

  const executeSave = async () => {
    setConfirmSaveOpen(false);
    const { postal_code, ...schoolPayload } = formState;
    const enrichedAddress = postal_code && !schoolPayload.address.includes(postal_code)
      ? `${schoolPayload.address.trim()}${schoolPayload.address.trim() ? ', ' : ''}Kode Pos ${postal_code}`
      : schoolPayload.address;
    if (creating) {
      await onCreateSchool({ ...schoolPayload, address: enrichedAddress });
      setCreating(false);
    } else if (editing) {
      await onUpdateSchool({ school_id: editing.school_id, ...schoolPayload, address: enrichedAddress });
      setEditing(null);
    }
  };

  const canEdit = session.role === 'ADMIN_DISPENDIK' || session.role === 'KEPALA_TK';
  const canCreate = session.role === 'ADMIN_DISPENDIK';

  return (
    <div className="space-y-6">
      <ConfirmDialog
        open={confirmSaveOpen}
        title={creating ? 'Konfirmasi Tambah Satuan Pendidikan' : 'Konfirmasi Pembaruan Profil'}
        description={
          creating
            ? `Simpan data satuan pendidikan "${formState.school_name}" (NPSN ${formState.npsn}) di Kec. ${formState.district_name}, Kel. ${formState.kelurahan} ke database pusat?`
            : `Simpan perubahan profil untuk ${editing?.school_name ?? ''}?`
        }
        confirmLabel="Ya, Simpan Data"
        cancelLabel="Periksa Lagi"
        onConfirm={executeSave}
        onCancel={() => setConfirmSaveOpen(false)}
      />

      <PageHeroHeading
        prefix="Direktori"
        highlight="satuan pendidikan"
        highlightClass="bg-[#F3BCEB]"
        subtitle="Kelola profil satuan pendidikan binaan beserta alamat wilayah Surabaya secara terstruktur."
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[26px] border border-[#E5E7EB] bg-white p-4 shadow-soft">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama sekolah/satuan, NPSN, atau kecamatan..."
            className="w-full rounded-full border border-[#E5E7EB] bg-[#F7F8FC] py-2.5 pl-10 pr-4 text-xs font-medium text-[#111827] transition-all focus:border-[#111827] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canCreate && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={openCreateDrawer}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-4 py-2 text-xs font-bold text-white hover:bg-[#1F2937]"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Satuan Pendidikan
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
                    <p className="font-mono text-xs text-[#6B7280]">NPSN {s.npsn}</p>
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
                  <p className="text-sm font-extrabold text-[#111827] tabular-nums">
                    {s.teacher_count}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-[#6B7280]">ANAK</p>
                  <p className="text-sm font-extrabold text-[#111827] tabular-nums">
                    {s.student_count}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-[#6B7280]">ROMBEL</p>
                  <p className="text-sm font-extrabold text-[#111827] tabular-nums">
                    {s.rombel_count}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs text-[#6B7280]">
                Kepala Satuan / Sekolah:{' '}
                <strong className="text-[#111827]">{s.principal_name}</strong> • {s.phone}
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
              initial={{ x: 460 }}
              animate={{ x: 0 }}
              exit={{ x: 460 }}
              transition={{ duration: 0.28, ease: EASE_PREMIUM }}
              className="flex h-full w-full max-w-lg flex-col bg-white p-6 shadow-floating"
            >
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
                <div>
                  <h2 className="text-base font-extrabold text-[#111827]">
                    {creating
                      ? 'Tambah Satuan Pendidikan Baru'
                      : `Ubah Profil — ${editing?.school_name}`}
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    {session.role === 'KEPALA_TK'
                      ? 'Kepala Satuan / Sekolah hanya dapat memperbarui profil terbatas sekolah sendiri.'
                      : 'Pengelolaan master profil satuan pendidikan di database pusat.'}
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

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setConfirmSaveOpen(true);
                }}
                className="mt-4 flex-1 space-y-3.5 overflow-y-auto pr-1"
              >
                {creating && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#374151]">
                        Nama Satuan / Sekolah
                      </label>
                      <input
                        type="text"
                        required
                        value={formState.school_name}
                        onChange={(e) =>
                          setFormState({ ...formState, school_name: e.target.value })
                        }
                        className="mt-1 w-full rounded-2xl border border-[#E5E7EB] px-3.5 py-2 text-xs"
                      />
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
                        <label className="block text-xs font-semibold text-[#374151]">
                          Status Satuan
                        </label>
                        <select
                          value={formState.status_lembaga}
                          onChange={(e) =>
                            setFormState({
                              ...formState,
                              status_lembaga: e.target.value as 'Negeri' | 'Swasta',
                            })
                          }
                          className="mt-1 w-full rounded-2xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold"
                        >
                          <option value="Swasta">Swasta</option>
                          <option value="Negeri">Negeri</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-3">
                  <SurabayaAddressSelector
                    district={formState.district_name}
                    kelurahan={formState.kelurahan}
                    postalCode={formState.postal_code}
                    onChange={({ district, kelurahan, postalCode }) =>
                      setFormState((prev) => ({
                        ...prev,
                        district_name: district,
                        kelurahan,
                        postal_code: postalCode,
                      }))
                    }
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    Nama Kepala Satuan / Sekolah
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.principal_name}
                    onChange={(e) =>
                      setFormState({ ...formState, principal_name: e.target.value })
                    }
                    className="mt-1 w-full rounded-2xl border border-[#E5E7EB] px-3.5 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    Kontak Satuan
                  </label>
                  <input
                    type="text"
                    value={formState.phone}
                    onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                    className="mt-1 w-full rounded-2xl border border-[#E5E7EB] px-3.5 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    Alamat Jalan / Nomor Bangunan
                  </label>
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
                    <div
                      key={item.key}
                      className="rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-2.5 text-center"
                    >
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
