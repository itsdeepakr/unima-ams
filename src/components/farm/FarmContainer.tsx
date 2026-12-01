// UNIMA Madagascar AMS
// Mahajamba Grow-Out Farm Master Container (Ferme Nord 1/2/3 & Ferme Sud 5, Biosecurity Zones Red / BV / Green) — FRD §14A

import React, { useEffect, useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { formatCount, formatNumber } from '../../utils/formatters';
import { PondPrepWorkflow } from './PondPrepWorkflow';
import { FarmReceptionAndTransfer } from './FarmReceptionAndTransfer';
import { FarmDailyAndHarvest } from './FarmDailyAndHarvest';
import { MapPin, ShieldCheck, Layers, Ship, Activity, Scale, Map } from 'lucide-react';

interface Props {
  initialSubTab?: string;
}

export const FarmContainer: React.FC<Props> = ({ initialSubTab }) => {
  const { farmPonds, farmCycles, harvests, aiAdjustments } = useMockStore();
  const { language } = useLanguage();

  const resolveSub = (v?: string): 'OVERVIEW' | 'PREP' | 'RECEPTION' | 'DAILY' | 'HARVEST' | 'MAP' => {
    const up = (v || '').toUpperCase();
    if (up === 'PREP' || up === 'RECEPTION' || up === 'DAILY' || up === 'HARVEST' || up === 'MAP') return up;
    return 'OVERVIEW';
  };

  const [subTab, setSubTab] = useState<'OVERVIEW' | 'PREP' | 'RECEPTION' | 'DAILY' | 'HARVEST' | 'MAP'>(() =>
    resolveSub(initialSubTab)
  );

  useEffect(() => {
    if (initialSubTab) setSubTab(resolveSub(initialSubTab));
  }, [initialSubTab]);

  const totalBiomassKg = farmCycles.reduce((a, b) => a + b.biomassKg, 0);
  const totalHarvestedKg = harvests.reduce((a, b) => a + b.totalHarvestedKg, 0);
  const pendingAdj = aiAdjustments.filter((a) => a.status === 'PENDING').length;

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto">
      {/* Header + Sub-nav */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-ocean-700">
            Mahajamba Grow-Out · Ferme Nord (Farms 1, 2, 3) & Ferme Sud (Farm 5) · Farm 4 Decommissioned
          </span>
          <h2 className="text-lg font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-ocean-600" />
            <span>{language === 'en' ? 'Mahajamba Farm Operations & Cycles' : 'Opérations Ferme Mahajamba & Cycles'}</span>
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
          {[
            { id: 'OVERVIEW', label: 'Overview & Ponds', icon: Layers },
            { id: 'PREP', label: 'Pond Prep (4 Steps)', icon: ShieldCheck },
            { id: 'RECEPTION', label: 'Receipts & PG→G', icon: Ship },
            { id: 'DAILY', label: 'Daily, Weekly & AI', icon: Activity },
            { id: 'HARVEST', label: 'Harvest & Factory', icon: Scale },
            { id: 'MAP', label: 'Pond Map Editor', icon: Map },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setSubTab(t.id as any)}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 ${
                  subTab === t.id ? 'bg-white text-ocean-700 shadow-2xs' : 'text-slate-600'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {subTab === 'OVERVIEW' && (
        <div className="space-y-5">
          {/* KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <div className="text-[10px] font-bold uppercase text-slate-400">Active Ponds (PG + G)</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{farmPonds.length} Ponds</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{farmCycles.length} active grow-out cycles</div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <div className="text-[10px] font-bold uppercase text-slate-400">Standing Farm Biomass</div>
              <div className="text-2xl font-black text-ocean-700 mt-1">{formatCount(totalBiomassKg)} kg</div>
              <div className="text-[11px] text-emerald-700 font-bold mt-0.5">BIO + Label Rouge + ALPHA</div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <div className="text-[10px] font-bold uppercase text-slate-400">Harvested to Factory (FAC)</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{formatNumber(totalHarvestedKg, 1)} kg</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{harvests.length} tracked tractor lot(s)</div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <div className="text-[10px] font-bold uppercase text-slate-400">AI Count Adjustments</div>
              <div className="text-2xl font-black text-indigo-700 mt-1">{pendingAdj} Pending</div>
              <div className="text-[11px] text-slate-500 mt-0.5">±15% variance gate</div>
            </div>
          </div>

          {/* Ponds & Cycles Grid by Biosecurity Zone */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {farmPonds.map((pond) => {
              const cycle = farmCycles.find((c) => c.id === pond.activeCycleId);
              const zoneCls =
                pond.bioZone === 'RED'
                  ? 'bg-rose-100 text-rose-800 border-rose-300'
                  : pond.bioZone === 'BUFFER_BV'
                  ? 'bg-amber-100 text-amber-800 border-amber-300'
                  : 'bg-emerald-100 text-emerald-800 border-emerald-300';
              return (
                <div key={pond.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono font-black text-base text-slate-900">{pond.code}</span>
                      <span className="ml-2 text-[11px] text-slate-500 font-bold">{pond.sectorId.replace(/_/g, ' ')}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${zoneCls}`}>
                      {pond.bioZone === 'BUFFER_BV' ? 'BUFFER (BV)' : `${pond.bioZone} ZONE`}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Lifecycle State:</span>
                      <strong className="font-mono text-ocean-700">{pond.lifecycleStage}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Area ({pond.pondType}):</span>
                      <strong className="font-mono">{formatNumber(pond.areaM2 / 10000, 2)} ha ({formatCount(pond.areaM2)} m²)</strong>
                    </div>
                    {cycle ? (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Cycle / Origin:</span>
                          <strong className="font-mono text-[11px]">{cycle.cycleCode} ({cycle.batchCode})</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">DOC · ABW · Biomass:</span>
                          <strong className="font-mono text-emerald-700">
                            J{cycle.docDays} · {cycle.avgBodyWeightG}g · {formatCount(cycle.biomassKg)} kg
                          </strong>
                        </div>
                      </>
                    ) : (
                      <div className="text-slate-400 italic">No active cycle (Click Pond Prep or Map to manage)</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'PREP' && <PondPrepWorkflow />}
      {subTab === 'RECEPTION' && <FarmReceptionAndTransfer />}
      {subTab === 'DAILY' && <FarmDailyAndHarvest mode="DAILY" />}
      {subTab === 'HARVEST' && <FarmDailyAndHarvest mode="HARVEST" />}
      {subTab === 'MAP' && <FarmDailyAndHarvest mode="MAP" />}
    </div>
  );
};
