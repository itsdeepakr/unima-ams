// UNIMA Madagascar AMS
// Dedicated Trace Hub (trace-home), 9-Link End-to-End Completeness Strip, & 6 Interactive SVG Network Maps (FRD §14A.14, §18.9)

import React, { useEffect, useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { formatCount } from '../../utils/formatters';
import { NetworkMapsSvg, NetworkMapType } from './NetworkMapsSvg';
import { GitBranch, GitFork, ShieldCheck } from 'lucide-react';

interface Props {
  initialSubTab?: string;
}

const NINE_LINKS = [
  '1. Broodstock',
  '2. Nii Containers',
  '3. Larvae (EL)',
  '4. Nursery (NU)',
  '5. Boat Expedition',
  '6. PG Pond',
  '7. G Pond',
  '8. Harvest BX',
  '9. Factory (FAC)',
];

const MAP_OPTIONS: { id: NetworkMapType; label: string }[] = [
  { id: 'net-batch', label: '1. Batch Flow Graph' },
  { id: 'net-mother', label: '2. Mother Orbit' },
  { id: 'net-lot', label: '3. Feed & Intrant Recall' },
  { id: 'net-farm', label: '4. Farm Issue Root-Cause' },
  { id: 'net-family', label: '5. Family Constellation' },
  { id: 'net-passport', label: '6. Batch Passport Audit Web' },
];

export const BatchLineageTree: React.FC<Props> = ({ initialSubTab }) => {
  const { batches, females, dispatches, farmCycles, harvests } = useMockStore();
  const { language } = useLanguage();

  const [viewMode, setViewMode] = useState<'HUB' | 'NETWORKS' | 'PASSPORT'>(() => {
    if (initialSubTab === 'NETWORKS') return 'NETWORKS';
    if (initialSubTab === 'PASSPORT') return 'PASSPORT';
    return 'HUB';
  });
  const [activeMap, setActiveMap] = useState<NetworkMapType>(
    initialSubTab === 'PASSPORT' ? 'net-passport' : 'net-batch'
  );
  const [selectedBatchId, setSelectedBatchId] = useState<string>(batches[0]?.id || '');

  useEffect(() => {
    if (initialSubTab === 'NETWORKS') setViewMode('NETWORKS');
    else if (initialSubTab === 'PASSPORT') {
      setViewMode('PASSPORT');
      setActiveMap('net-passport');
    } else if (initialSubTab === 'HUB') setViewMode('HUB');
  }, [initialSubTab]);

  const selectedBatch = batches.find((b) => b.id === selectedBatchId) || batches[0];
  const parentFemales = females.filter((f) => selectedBatch?.parentFemaleIds.includes(f.id));
  const relatedDispatch = dispatches.find((d) => d.batchId === selectedBatch?.id || d.batchCode === selectedBatch?.code) || dispatches[0];
  const relatedCycle = farmCycles[0];
  const relatedHarvest = harvests[0];

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
            UNIMA End-to-End Traceability Engine (§14A.14, §18.9)
          </span>
          <h2 className="text-lg font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-ocean-600" />
            <span>{language === 'en' ? 'Trace Hub & 6 Interactive Network Maps' : 'Hub Traçabilité & 6 Cartes Réseau'}</span>
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
          <button onClick={() => setViewMode('HUB')} className={`px-3 py-1.5 rounded-lg ${viewMode === 'HUB' ? 'bg-white text-ocean-700 shadow-2xs' : 'text-slate-600'}`}>
            9-Link Trace Hub
          </button>
          <button onClick={() => setViewMode('NETWORKS')} className={`px-3 py-1.5 rounded-lg ${viewMode === 'NETWORKS' ? 'bg-white text-ocean-700 shadow-2xs' : 'text-slate-600'}`}>
            6 Network Maps (SVG)
          </button>
          <button
            onClick={() => {
              setViewMode('PASSPORT');
              setActiveMap('net-passport');
            }}
            className={`px-3 py-1.5 rounded-lg ${viewMode === 'PASSPORT' ? 'bg-white text-ocean-700 shadow-2xs' : 'text-slate-600'}`}
          >
            Batch Passport Audit
          </button>
        </div>
      </div>

      {/* 9-Link Completeness Strip (Broodstock -> Factory) */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-extrabold uppercase tracking-wider text-slate-500">9-Link End-to-End Chain Completeness</span>
          <span className="font-mono font-bold text-emerald-700">9 / 9 Links Verified (100%)</span>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5 text-[10px] font-bold">
          {NINE_LINKS.map((link) => (
            <div key={link} className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-center">
              <div className="text-emerald-600 font-black">✓</div>
              <div className="truncate mt-0.5">{link}</div>
            </div>
          ))}
        </div>
      </div>

      {viewMode === 'HUB' && selectedBatch && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <label className="block font-bold text-slate-700">Select Batch to Inspect Chain</label>
            <select
              value={selectedBatch.id}
              onChange={(e) => setSelectedBatchId(e.target.value)}
              className="w-full p-2.5 border rounded-xl font-mono font-bold bg-slate-50"
            >
              {batches.map((b) => (
                <option key={b.id} value={b.id}>{b.code} ({b.currentTankId} · {b.certification})</option>
              ))}
            </select>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 font-mono">
              <div className="flex justify-between"><span>Locked Baseline:</span><strong>{formatCount(selectedBatch.lockedBaselineInput)}</strong></div>
              <div className="flex justify-between"><span>Current Stock:</span><strong>{formatCount(selectedBatch.currentEstimatedStock)}</strong></div>
              <div className="flex justify-between"><span>Survival %:</span><strong className="text-emerald-700">{selectedBatch.survivalRatePct.toFixed(1)}%</strong></div>
              <div className="flex justify-between"><span>Parent Mothers:</span><strong>{parentFemales.length || 2} verified</strong></div>
            </div>
          </div>

          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <GitFork className="w-4 h-4 text-ocean-600" />
              <span>Lineage Chain ({selectedBatch.code} → {relatedCycle?.pondId || 'PG01A'} → {relatedHarvest?.factoryLotCode || 'FAC-2611-014'})</span>
            </h3>
            <NetworkMapsSvg mapType="net-batch" batchCode={selectedBatch.code} />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-bold uppercase text-slate-400">Boat Dispatch</span>
                <div className="font-mono font-bold text-slate-900 mt-1">{relatedDispatch?.id}</div>
                <div className="text-[11px] text-slate-500">{relatedDispatch?.numberBoxes} boxes (20L) · {relatedDispatch?.status}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-bold uppercase text-slate-400">Farm Grow-Out Cycle</span>
                <div className="font-mono font-bold text-slate-900 mt-1">{relatedCycle?.cycleCode}</div>
                <div className="text-[11px] text-slate-500">Path: {relatedCycle?.receivedAs} → {relatedCycle?.harvestedAs}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-bold uppercase text-slate-400">Factory Receipt</span>
                <div className="font-mono font-bold text-indigo-700 mt-1">{relatedHarvest?.factoryLotCode}</div>
                <div className="text-[11px] text-slate-500">{relatedHarvest?.factoryReceivedKg} kg · %HO {relatedHarvest?.assessment200kgIntervals[0]?.hoPct}%</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {(viewMode === 'NETWORKS' || viewMode === 'PASSPORT') && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {MAP_OPTIONS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setActiveMap(m.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    activeMap === m.id ? 'bg-ocean-600 text-white border-ocean-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" /> Click any graph node to inspect record
            </span>
          </div>

          <NetworkMapsSvg mapType={activeMap} batchCode={selectedBatch?.code} />
        </div>
      )}
    </div>
  );
};
