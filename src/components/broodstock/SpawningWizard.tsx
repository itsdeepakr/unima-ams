// UNIMA Madagascar AMS
// Nii Production & Tub Chain (ST_01..40 -> HT_01..40 -> NT_01..40 -> Containers T1..T4)
// Supports Complete Selected Population, 4 FRD Outcomes, Pickup vs Spawn Count, and YYYY_MM_DD/N/Tx Container Batch Refs (§9)

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { NiiProductionOutcome } from '../../types/aquaculture';
import { formatCount } from '../../utils/formatters';
import { Box, CheckCircle2, Moon, Plus, Sparkles } from 'lucide-react';

interface SpawningWizardProps {
  initialFemaleId?: string;
}

const OUTCOME_BADGE: Record<NiiProductionOutcome, { label: string; cls: string }> = {
  SPAWNED_NII: { label: '● Spawned · Nii', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  SPAWNED_NO_NII: { label: '● Spawned · no Nii', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  NOT_SPAWNED: { label: '● Not spawned', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
  ABSORBED: { label: '● Absorbed', cls: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  PENDING: { label: '● Pending harvest', cls: 'bg-sky-50 text-sky-800 border-sky-200' },
};

export const SpawningWizard: React.FC<SpawningWizardProps> = ({ initialFemaleId }) => {
  const {
    females,
    spawningRecords,
    naupliiContainers,
    currentPersona,
    recordSpawningSelection,
    completeSpawningOutcome,
  } = useMockStore();
  const { language } = useLanguage();

  const [subMode, setSubMode] = useState<'NII_PROD' | 'TUBS'>('NII_PROD');
  const stage4Candidates = females.filter((f) => f.sex === 'F' && f.status === 'ACTIVE' && (f.gonadStage === 4 || f.gonadStage === 3));
  const [selectedFemaleId, setSelectedFemaleId] = useState<string>(initialFemaleId || stage4Candidates[0]?.id || '');
  const [spawningTubId, setSpawningTubId] = useState<string>('ST_05');

  // Outcome Completion State
  const pendingRecords = spawningRecords.filter((r) => r.typeOfSpawn === 'PENDING' || r.niiOutcome === 'PENDING');
  const [activeRecId, setActiveRecId] = useState<string>(pendingRecords[0]?.id || '');
  const [outcome, setOutcome] = useState<NiiProductionOutcome>('SPAWNED_NII');
  const [postWeightG, setPostWeightG] = useState<number>(112);
  const [eggsEst, setEggsEst] = useState<number>(540000);
  const [niiCollected, setNiiCollected] = useState<number>(425000);
  const [niiTubId, setNiiTubId] = useState<string>('NT_05');
  const [containerId, setContainerId] = useState<'T1' | 'T2' | 'T3' | 'T4'>('T1');
  const [toast, setToast] = useState<string | null>(null);

  const stTubOptions = Array.from({ length: 40 }, (_, i) => `ST_${String(i + 1).padStart(2, '0')}`);

  const handleEveningPickup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFemaleId) return;
    const rec = recordSpawningSelection(selectedFemaleId, spawningTubId, currentPersona.name);
    if (rec) {
      setActiveRecId(rec.id);
      setToast(`Selected ${selectedFemaleId} into ${spawningTubId} → paired ${rec.hatchingTubId}`);
      setTimeout(() => setToast(null), 3500);
    }
  };

  const handleCompleteOutcome = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = activeRecId || pendingRecords[0]?.id;
    if (!targetId) return;
    const rec = spawningRecords.find((r) => r.id === targetId);
    completeSpawningOutcome(targetId, outcome, postWeightG, eggsEst, rec?.returnTankId || 'BM_1.4', {
      niiTubId,
      containerId,
      naupliiCollected: niiCollected,
    });
    setToast(`Recorded ${outcome} & routed through ST → HT → ${niiTubId} → Container ${containerId}`);
    setTimeout(() => setToast(null), 3500);
  };

  const totalNiiCollected = spawningRecords.reduce((a, b) => a + (b.naupliiCollectedCount || 0), 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
            MIFOKO Hatchery · Nii Production & Physical Tub Chain (§9.2–9.5)
          </span>
          <h2 className="text-lg font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <Moon className="w-5 h-5 text-indigo-600" />
            <span>
              {language === 'en' ? 'Spawning Selection, 4-Outcome Harvest & Containers T1–T4' : 'Ponte, Bilan 4 Issues & Conteneurs T1–T4'}
            </span>
          </h2>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
          <button onClick={() => setSubMode('NII_PROD')} className={`px-3 py-1.5 rounded-lg ${subMode === 'NII_PROD' ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600'}`}>
            Nii Production Ledger
          </button>
          <button onClick={() => setSubMode('TUBS')} className={`px-3 py-1.5 rounded-lg ${subMode === 'TUBS' ? 'bg-white text-ocean-700 shadow-2xs' : 'text-slate-600'}`}>
            Nii Tubs & Containers (T1–T4)
          </button>
        </div>
      </div>

      {toast && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {subMode === 'NII_PROD' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Forms: Evening Selection & Morning Outcome */}
          <div className="lg:col-span-4 space-y-4">
            <form onSubmit={handleEveningPickup} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5 text-indigo-600" /> Evening Pickup (~19:00)
              </h4>
              <select value={selectedFemaleId} onChange={(e) => setSelectedFemaleId(e.target.value)} className="w-full p-2 border border-slate-200 rounded-xl text-xs font-mono font-bold bg-slate-50">
                {stage4Candidates.map((f) => (
                  <option key={f.id} value={f.id}>{f.id} ({f.currentTankId} · S{f.gonadStage})</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Spawning Tub (ST)</label>
                  <select value={spawningTubId} onChange={(e) => setSpawningTubId(e.target.value)} className="w-full p-2 border rounded-lg font-mono font-bold">
                    {stTubOptions.map((st) => <option key={st} value={st}>{st}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Auto-Paired HT</label>
                  <div className="p-2 bg-slate-100 rounded-lg font-mono font-bold text-slate-700">{spawningTubId.replace('ST_', 'HT_')}</div>
                </div>
              </div>
              <button type="submit" disabled={!selectedFemaleId} className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white font-bold text-xs">
                Assign Spawning Tub
              </button>
            </form>

            <form onSubmit={handleCompleteOutcome} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-ocean-600" /> Complete Selected Population (~05:00)
              </h4>
              <select value={activeRecId || pendingRecords[0]?.id || ''} onChange={(e) => setActiveRecId(e.target.value)} className="w-full p-2 border border-slate-200 rounded-xl text-xs font-mono font-bold bg-slate-50">
                {pendingRecords.length === 0 ? (
                  <option value="">All selected females completed</option>
                ) : (
                  pendingRecords.map((r) => <option key={r.id} value={r.id}>{r.femaleId} ({r.spawningTankId})</option>)
                )}
              </select>

              <div className="grid grid-cols-2 gap-1.5 text-[11px] font-bold">
                {(['SPAWNED_NII', 'SPAWNED_NO_NII', 'NOT_SPAWNED', 'ABSORBED'] as NiiProductionOutcome[]).map((oc) => (
                  <button
                    key={oc}
                    type="button"
                    onClick={() => setOutcome(oc)}
                    className={`p-2 rounded-lg border text-left ${outcome === oc ? 'border-ocean-600 bg-ocean-50 text-ocean-900' : 'border-slate-200 text-slate-600'}`}
                  >
                    {OUTCOME_BADGE[oc].label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Post-Wt (g)</label>
                  <input type="number" value={postWeightG} onChange={(e) => setPostWeightG(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Eggs Est.</label>
                  <input type="number" disabled={outcome === 'NOT_SPAWNED' || outcome === 'ABSORBED'} value={eggsEst} onChange={(e) => setEggsEst(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold disabled:bg-slate-100" />
                </div>
              </div>

              {outcome === 'SPAWNED_NII' && (
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">Nii Coll.</label>
                    <input type="number" value={niiCollected} onChange={(e) => setNiiCollected(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">Nii Tub</label>
                    <input type="text" value={niiTubId} onChange={(e) => setNiiTubId(e.target.value)} className="w-full p-2 border rounded-lg font-mono font-bold" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">Container</label>
                    <select value={containerId} onChange={(e) => setContainerId(e.target.value as any)} className="w-full p-2 border rounded-lg font-mono font-bold">
                      <option value="T1">T1</option>
                      <option value="T2">T2</option>
                      <option value="T3">T3</option>
                      <option value="T4">T4</option>
                    </select>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={pendingRecords.length === 0}
                className="w-full py-2 rounded-xl bg-ocean-600 hover:bg-ocean-700 disabled:bg-slate-200 text-white font-bold text-xs"
              >
                Commit Morning Outcome & Return Female
              </button>
            </form>
          </div>

          {/* Right: Ledger Table */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Overnight Nii Harvest Ledger</h3>
                <p className="text-xs text-slate-500">Tracks pickup vs spawn counts, 4 FRD outcomes, and ST → HT → NT → Container chain</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-ocean-50 text-ocean-800 border border-ocean-200 font-mono font-bold text-xs">
                Total Collected: {formatCount(totalNiiCollected)} Nii
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 text-[10px] font-extrabold uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">Female ID</th>
                    <th className="p-2.5">Origin</th>
                    <th className="p-2.5">Picks / Spawns</th>
                    <th className="p-2.5">Outcome</th>
                    <th className="p-2.5">Tub Chain (ST → HT → NT)</th>
                    <th className="p-2.5">Nii Coll.</th>
                    <th className="p-2.5">Container</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {spawningRecords.map((r) => {
                    const ocKey: NiiProductionOutcome = r.niiOutcome || (r.typeOfSpawn === 'NP' ? 'NOT_SPAWNED' : r.typeOfSpawn === 'PENDING' ? 'PENDING' : 'SPAWNED_NII');
                    const ocMeta = OUTCOME_BADGE[ocKey];
                    return (
                      <tr key={r.id} className="hover:bg-slate-50/70">
                        <td className="p-2.5 font-mono font-bold text-slate-900">{r.femaleId}</td>
                        <td className="p-2.5 font-mono text-slate-600">{r.maturationTankId}</td>
                        <td className="p-2.5 font-mono">{r.pickupCount || r.selectionRecurrence} / {r.spawnCount ?? r.lifetimeSpawnsCount}</td>
                        <td className="p-2.5">
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${ocMeta.cls}`}>{ocMeta.label}</span>
                        </td>
                        <td className="p-2.5 font-mono text-[11px] text-slate-700">
                          {r.spawningTankId} → {r.hatchingTubId || '—'} → {r.niiTubId || '—'}
                        </td>
                        <td className="p-2.5 font-mono font-bold text-ocean-700">{r.naupliiCollectedCount > 0 ? formatCount(r.naupliiCollectedCount) : '—'}</td>
                        <td className="p-2.5 font-mono font-bold text-slate-800">{r.containerBatchRef || r.containerId || '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* NII TUBS & CONTAINERS T1..T4 VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {naupliiContainers.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-ocean-600 text-white font-black flex items-center justify-center">{c.id}</div>
                  <div>
                    <div className="font-mono font-bold text-xs text-slate-900">{c.batchRef}</div>
                    <span className="text-[10px] font-bold text-emerald-700">{c.quality}</span>
                  </div>
                </div>
                <Box className="w-4 h-4 text-ocean-600" />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Nii Ready:</span>
                  <strong className="font-mono text-ocean-700">{formatCount(c.remainingNauplii)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Source Tubs:</span>
                  <strong className="font-mono text-slate-800">{c.sourceNiiTubs.join(', ')}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Mothers:</span>
                  <strong className="text-slate-800">{c.motherFemaleIds.length} females</strong>
                </div>
              </div>

              <div className="text-[10px] font-mono text-slate-500">
                Families: {c.families.join(' + ')}
              </div>
              <div className="pt-1 flex items-center justify-between text-[11px]">
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">{c.status}</span>
                <span className="text-slate-400">{c.collectedDate}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
