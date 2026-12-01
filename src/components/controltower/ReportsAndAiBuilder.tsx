// UNIMA Madagascar AMS
// Reports, Dynamic Report Builder & Deferred Phase 2 AI Previews (FRD §19.5)

import React, { useEffect, useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { formatCount, formatNumber } from '../../utils/formatters';
import { GovernedAIAssistant } from '../controltower/GovernedAIAssistant';
import { BarChart3, Download, Sparkles } from 'lucide-react';

interface Props {
  initialSubTab?: string;
}

export const ReportsAndAiBuilder: React.FC<Props> = ({ initialSubTab }) => {
  const { females, batches, farmCycles, harvests, inventory } = useMockStore();
  const [view, setView] = useState<'BUILDER' | 'AI'>(initialSubTab === 'AI' ? 'AI' : 'BUILDER');

  useEffect(() => {
    if (initialSubTab) {
      setView(initialSubTab.toUpperCase() === 'AI' ? 'AI' : 'BUILDER');
    }
  }, [initialSubTab]);
  const [dataset, setDataset] = useState<'BATCHES' | 'FEMALES' | 'FARM_CYCLES' | 'HARVESTS' | 'INVENTORY'>('FARM_CYCLES');
  const [certFilter, setCertFilter] = useState<'ALL' | 'BIO' | 'LABEL_ROUGE'>('ALL');

  const rows =
    dataset === 'FARM_CYCLES'
      ? farmCycles.filter((c) => certFilter === 'ALL' || c.certification === certFilter).map((c) => ({ col1: c.cycleCode, col2: c.pondId, col3: c.certification, col4: `J${c.docDays} · ${c.avgBodyWeightG}g`, col5: `${formatCount(c.biomassKg)} kg` }))
      : dataset === 'BATCHES'
      ? batches.map((b) => ({ col1: b.code, col2: b.currentTankId, col3: b.certification, col4: b.currentStadeMajoritaire, col5: `${formatNumber(b.survivalRatePct, 1)}%` }))
      : dataset === 'FEMALES'
      ? females.slice(0, 12).map((f) => ({ col1: f.id, col2: f.currentTankId, col3: f.certification, col4: `${f.averageWeightGrams}g`, col5: `${f.spawningCount} spawns` }))
      : dataset === 'HARVESTS'
      ? harvests.map((h) => ({ col1: h.factoryLotCode, col2: h.pondId, col3: h.bxTankCode, col4: `${h.assessment200kgIntervals[0]?.hoPct || 96}% HO`, col5: `${h.totalHarvestedKg} kg` }))
      : inventory.map((i) => ({ col1: i.code, col2: i.name, col3: i.storeroomId || 'STORE', col4: `${i.lots.length} lots`, col5: `${formatNumber(i.availableQuantity, 1)} ${i.unit}` }));

  const exportCsv = () => {
    const csv = ['Key,Unit,Stream,Metric,Total', ...rows.map((r) => [r.col1, r.col2, r.col3, r.col4, r.col5].join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `UNIMA_Report_${dataset}.csv`;
    a.click();
  };

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto text-xs">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-ocean-700">
            Analytics, Regulatory Exports & Governed AI (§19.4–19.5)
          </span>
          <h2 className="text-lg font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-ocean-600" />
            <span>Dynamic Report Builder & Deferred AI Forecasting</span>
          </h2>
        </div>

        <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 font-bold">
          <button onClick={() => setView('BUILDER')} className={`px-3 py-1.5 rounded-lg ${view === 'BUILDER' ? 'bg-white text-ocean-700 shadow-2xs' : 'text-slate-600'}`}>
            Report Builder
          </button>
          <button onClick={() => setView('AI')} className={`px-3 py-1.5 rounded-lg ${view === 'AI' ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600'}`}>
            Governed AI & Phase 2 Previews
          </button>
        </div>
      </div>

      {view === 'BUILDER' ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <select value={dataset} onChange={(e) => setDataset(e.target.value as any)} className="p-2 border rounded-xl font-bold bg-slate-50">
                <option value="FARM_CYCLES">Dataset: Mahajamba Farm Cycles</option>
                <option value="BATCHES">Dataset: Larval Production Batches</option>
                <option value="FEMALES">Dataset: Broodstock Registry</option>
                <option value="HARVESTS">Dataset: Harvest & Factory Lots</option>
                <option value="INVENTORY">Dataset: Storeroom Inventory</option>
              </select>
              <select value={certFilter} onChange={(e) => setCertFilter(e.target.value as any)} className="p-2 border rounded-xl font-bold bg-slate-50">
                <option value="ALL">All Certifications</option>
                <option value="BIO">Organic (BIO)</option>
                <option value="LABEL_ROUGE">Label Rouge</option>
              </select>
            </div>

            <button onClick={exportCsv} className="px-4 py-2 rounded-xl bg-ocean-600 text-white font-bold flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Export Report CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-[10px] uppercase text-slate-500 border-b">
                <tr>
                  <th className="p-2.5">Primary Key</th>
                  <th className="p-2.5">Unit / Location</th>
                  <th className="p-2.5">Stream / Store</th>
                  <th className="p-2.5">KPI Metric</th>
                  <th className="p-2.5">Total / Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {rows.map((r, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold text-slate-900">{r.col1}</td>
                    <td className="p-2.5">{r.col2}</td>
                    <td className="p-2.5">{r.col3}</td>
                    <td className="p-2.5">{r.col4}</td>
                    <td className="p-2.5 font-bold text-ocean-700">{r.col5}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Deferred AI Notice per FRD §19.5 p.74 */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-amber-900 font-bold">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>AI Predictive Forecasting Cards below are marked Phase 2 Preview (Deferred per FRD §19.5) — advisory only.</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-950 font-black text-[10px]">PHASE 2 PREVIEW</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { title: 'Projected Weekly Biomass Harvest (14d)', val: '18 400 kg', conf: 'Phase 2 Forecast Preview' },
              { title: 'Nii Nightly Hatch Rate Stability Index', val: '94.8%', conf: 'Phase 2 Forecast Preview' },
              { title: 'DO Dip Early Risk Window (G15A Dawn)', val: '04:00–05:15', conf: 'Phase 2 Forecast Preview' },
            ].map((card) => (
              <div key={card.title} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1.5">
                <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold">{card.conf}</span>
                <div className="font-bold text-slate-800 pt-1">{card.title}</div>
                <div className="font-mono font-black text-xl text-ocean-700">{card.val}</div>
              </div>
            ))}
          </div>

          <GovernedAIAssistant />
        </div>
      )}
    </div>
  );
};
