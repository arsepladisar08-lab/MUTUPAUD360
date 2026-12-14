import React, { useMemo, useState } from 'react';
import { ChevronDown, MapPin, Search } from 'lucide-react';
import { SURABAYA_WILAYAH } from '../data/surabayaWilayah';

interface SurabayaAddressSelectorProps {
  district: string;
  kelurahan: string;
  postalCode: string;
  onChange: (next: { district: string; kelurahan: string; postalCode: string }) => void;
  disabled?: boolean;
}

/**
 * Pencarian & dropdown otomatis bertingkat khusus wilayah Kota Surabaya:
 * Kecamatan (31) -> Kelurahan (154) -> Kode Pos (otomatis terisi).
 */
export const SurabayaAddressSelector: React.FC<SurabayaAddressSelectorProps> = ({
  district,
  kelurahan,
  postalCode,
  onChange,
  disabled = false,
}) => {
  const [kecQuery, setKecQuery] = useState('');
  const [kecOpen, setKecOpen] = useState(false);
  const [kelQuery, setKelQuery] = useState('');
  const [kelOpen, setKelOpen] = useState(false);

  const filteredKecamatan = useMemo(() => {
    const q = kecQuery.trim().toLowerCase();
    if (!q) return SURABAYA_WILAYAH;
    return SURABAYA_WILAYAH.filter((k) => k.name.toLowerCase().includes(q));
  }, [kecQuery]);

  const activeKec = useMemo(
    () =>
      SURABAYA_WILAYAH.find((k) => k.name.toLowerCase() === district.trim().toLowerCase()) ??
      null,
    [district]
  );

  const filteredKelurahan = useMemo(() => {
    if (!activeKec) return [];
    const q = kelQuery.trim().toLowerCase();
    if (!q) return activeKec.kelurahan;
    return activeKec.kelurahan.filter(
      (item) =>
        item.name.toLowerCase().includes(q) || item.postalCode.includes(q)
    );
  }, [activeKec, kelQuery]);

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {/* Kecamatan Searchable Dropdown */}
      <div className="relative">
        <label className="mb-1.5 block text-xs font-bold text-[#374151]">
          Kecamatan (Surabaya)
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="text"
            disabled={disabled}
            value={kecOpen ? kecQuery : district}
            onFocus={() => {
              setKecQuery(district);
              setKecOpen(true);
              setKelOpen(false);
            }}
            onChange={(e) => {
              setKecQuery(e.target.value);
              setKecOpen(true);
            }}
            onBlur={() => setTimeout(() => setKecOpen(false), 160)}
            placeholder="Cari kecamatan..."
            className="w-full rounded-2xl border border-[#E5E7EB] bg-white py-2.5 pl-9 pr-8 text-sm text-[#111827] outline-none focus:border-[#1D6FE2]"
          />
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
        </div>

        {kecOpen && !disabled && (
          <div className="absolute z-30 mt-1.5 max-h-52 w-full overflow-y-auto rounded-2xl border border-[#E5E7EB] bg-white p-1.5 shadow-floating">
            {filteredKecamatan.length === 0 ? (
              <p className="px-3 py-2 text-xs text-[#6B7280]">Kecamatan tidak ditemukan.</p>
            ) : (
              filteredKecamatan.map((k) => (
                <button
                  key={k.name}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onChange({ district: k.name, kelurahan: '', postalCode: '' });
                    setKecQuery(k.name);
                    setKelQuery('');
                    setKecOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                    k.name === district
                      ? 'bg-[#EDE9FE] font-extrabold text-[#111827]'
                      : 'text-[#374151] hover:bg-[#F3F4F6]'
                  }`}
                >
                  <span>{k.name}</span>
                  <span className="text-[10px] text-[#6B7280]">{k.kelurahan.length} kel.</span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Kelurahan Searchable Dropdown */}
      <div className="relative">
        <label className="mb-1.5 block text-xs font-bold text-[#374151]">
          Kelurahan
        </label>
        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="text"
            disabled={disabled || !activeKec}
            value={kelOpen ? kelQuery : kelurahan}
            onFocus={() => {
              setKelQuery(kelurahan);
              setKelOpen(true);
              setKecOpen(false);
            }}
            onChange={(e) => {
              setKelQuery(e.target.value);
              setKelOpen(true);
            }}
            onBlur={() => setTimeout(() => setKelOpen(false), 160)}
            placeholder={activeKec ? 'Cari kelurahan...' : 'Pilih kecamatan dulu'}
            className="w-full rounded-2xl border border-[#E5E7EB] bg-white py-2.5 pl-9 pr-8 text-sm text-[#111827] outline-none focus:border-[#1D6FE2] disabled:cursor-not-allowed disabled:opacity-60"
          />
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
        </div>

        {kelOpen && activeKec && !disabled && (
          <div className="absolute z-30 mt-1.5 max-h-52 w-full overflow-y-auto rounded-2xl border border-[#E5E7EB] bg-white p-1.5 shadow-floating">
            {filteredKelurahan.length === 0 ? (
              <p className="px-3 py-2 text-xs text-[#6B7280]">Kelurahan tidak ditemukan.</p>
            ) : (
              filteredKelurahan.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onChange({
                      district: activeKec.name,
                      kelurahan: item.name,
                      postalCode: item.postalCode,
                    });
                    setKelQuery(item.name);
                    setKelOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                    item.name === kelurahan
                      ? 'bg-[#EDE9FE] font-extrabold text-[#111827]'
                      : 'text-[#374151] hover:bg-[#F3F4F6]'
                  }`}
                >
                  <span>{item.name}</span>
                  <span className="font-mono text-[10px] text-[#6B7280]">{item.postalCode}</span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Kode Pos (Otomatis Terisi) */}
      <div>
        <label className="mb-1.5 block text-xs font-bold text-[#374151]">
          Kode Pos (Otomatis)
        </label>
        <input
          type="text"
          readOnly
          value={postalCode}
          placeholder="Terisi otomatis"
          className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] px-4 py-2.5 font-mono text-sm font-bold text-[#111827]"
        />
      </div>
    </div>
  );
};
