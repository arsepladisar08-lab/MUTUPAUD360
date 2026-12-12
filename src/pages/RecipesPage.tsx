import React from 'react';
import { CheckCircle2, Sparkles, Users } from 'lucide-react';
import { PriorityBadge } from '../components/PriorityBadge';
import { ACTORS_MASTER, RECIPE_BANK } from '../data/srsMasterData';
import type { RecipeRecord, UserSession } from '../types/mutu';

interface RecipesPageProps {
  session: UserSession;
  recipes: RecipeRecord[];
  onApproveRecipe: (recipeId: string) => Promise<void>;
}

export const RecipesPage: React.FC<RecipesPageProps> = ({
  session,
  recipes,
  onApproveRecipe,
}) => {
  const active = recipes[0];

  return (
    <div className="space-y-5">
      {active && (
        <section className="rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-soft">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E7EB] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 font-mono text-xs font-bold text-[#111827]">
                  {active.recipe_id}
                </span>
                <PriorityBadge level={active.priority_level} compact />
              </div>
              <h2 className="mt-2 text-base font-extrabold text-[#111827]">{active.school_name}</h2>
              <p className="text-xs text-[#6B7280]">
                Status: <strong>{active.status.replace(/_/g, ' ')}</strong>
                {active.approved_by ? ` • Disetujui oleh ${active.approved_by}` : ''}
              </p>
            </div>

            {session.role === 'PENGAWAS' && (
              <button
                type="button"
                onClick={() => onApproveRecipe(active.recipe_id)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#15803D] px-4 py-2 text-xs font-bold text-white hover:bg-[#166534]"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Setujui Resep Mutu
              </button>
            )}
          </div>

          {/* Top 3 Focus + Actors AM01-AM08 */}
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-[#EDE9FE]/60 p-4">
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#111827]">
                <Sparkles className="h-4 w-4 text-[#D97706]" />
                Fokus Top-3 Intervensi 30 Hari
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-[#374151]">
                {active.top3_focus.map((item) => (
                  <li key={item} className="rounded-xl bg-white/90 px-3 py-2 font-medium">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#DCFCE7]/60 p-4">
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#111827]">
                <Users className="h-4 w-4 text-[#15803D]" />
                Aktor Pelaksana (AM01–AM08)
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {active.actors.map((code) => (
                  <span
                    key={code}
                    className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#111827] ring-1 ring-[#15803D]/20"
                  >
                    <strong className="font-mono">{code}</strong> — {ACTORS_MASTER[code] ?? code}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Split System Recommendation vs Approved Plan */}
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
                Rekomendasi Sistem ({active.system_items.length} Paket)
              </h3>
              <div className="mt-3 space-y-2">
                {active.system_items.map((r) => (
                  <div key={r.code} className="rounded-2xl bg-white p-3 ring-1 ring-[#E5E7EB]">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#111827]">{r.code} ({r.trigger_indicator})</span>
                      <span className="font-mono text-[10px] font-bold text-[#6B7280]">{r.actor_code} • {r.target_days}h</span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-[#111827]">{r.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#374151]">{r.action_summary}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#BBF7D0] bg-[#DCFCE7]/40 p-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
                Resep Disetujui Pengawas ({active.approved_items.length} Paket Aktif)
              </h3>
              <div className="mt-3 space-y-2">
                {active.approved_items.map((r) => (
                  <div key={r.code} className="rounded-2xl bg-white p-3 ring-1 ring-[#BBF7D0]">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#15803D]">{r.code} ({r.trigger_indicator})</span>
                      <span className="font-mono text-[10px] font-bold text-[#374151]">{r.actor_code}</span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-[#111827]">{r.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#374151]">{r.action_summary}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Bank Resep Referensi (RQ01-RQ16, RH01-RH08, RE01-RE08) */}
      <section className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-soft">
        <h3 className="text-sm font-extrabold text-[#111827]">
          Bank Resep Mutu SRS ({RECIPE_BANK.length} Paket: RQ01–RQ16, RH01–RH08, RE01–RE08)
        </h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {RECIPE_BANK.slice(0, 9).map((item) => (
            <div key={item.code} className="rounded-2xl border border-[#E5E7EB] bg-[#F7F8FC] p-3">
              <div className="flex items-center justify-between font-mono text-[11px] font-bold">
                <span>{item.code}</span>
                <span className="text-[#6B7280]">{item.trigger_indicator}</span>
              </div>
              <p className="mt-1 text-xs font-bold text-[#111827]">{item.title}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
