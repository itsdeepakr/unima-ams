// UNIMA Madagascar AMS
// Larval Rearing (GH1-GH4 EL_01..24) & Nursery (NU_01..08) Daily Matrix (FRD §11.2, Nov 28-29)
// Enforces: Latest-First Follow-Up Table, 3 Latest Temp Columns (18:30, 13:30, 06:30) w/ older temp toggle,
// Observed Stage Mix % summing 100% (Nii..PL25), and ZERO Algae Dosing Calc or Chlorination Action on Larvae Tank Page.

import React, { useEffect, useMemo, useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { LarvalStageMixEntry } from '../../types/aquaculture';
import { formatCount, formatPercent } from '../../utils/formatters';
import { LarvalInceptionModal } from './LarvalInceptionModal';
import { LarvalTransferModal } from './LarvalTransferModal';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Droplets,
  GitFork,
  Lock,
  Plus,
  Save,
  Thermometer,
} from 'lucide-react';

interface Props {
  initialSubTab?: string;
}

const STAGE_COLOR: Record<string, string> = {
  Nii: '#64748b',
  Z1: '#0369a1',
  Z2: '#0284c7',
  Z3: '#0ea5e9',
  M1: '#0d9488',
  M2: '#14b8a6',
  M3: '#2dd4bf',
};

const getStageHex = (stage: string) => STAGE_COLOR[stage] || '#0284c7';

export const LarvalDailyMatrix: React.FC<Props> = ({ initialSubTab }) => {
  const {
    tanks,
    batches,
    larvalDailyRecords,
    masterData,
    addLarvalDailyRecord,
    selectedDateStr,
    currentPersona,
  } = useMockStore();
  const { language } = useLanguage();

  const [selectedGhFilter, setSelectedGhFilter] = useState<'ALL' | 'GH1' | 'GH2' | 'GH3' | 'GH4' | 'NURSERY'>('ALL');
  const elAndNuTanks = useMemo(
    () =>
      tanks.filter(
        (t) =>
          (t.areaId === 'LARVAL' || t.areaId === 'NURSERY') &&
          (selectedGhFilter === 'ALL' || t.greenhouse === selectedGhFilter)
      ),
    [tanks, selectedGhFilter]
  );

  const [selectedTankId, setSelectedTankId] = useState<string>('EL_12');
  const [showOlderTemps, setShowOlderTemps] = useState<boolean>(false);
  const [showInceptionModal, setShowInceptionModal] = useState<boolean>(initialSubTab === 'RECEPTION');
  const [showTransferModal, setShowTransferModal] = useState<boolean>(initialSubTab === 'TRANSFERS');

  useEffect(() => {
    if (initialSubTab === 'RECEPTION') setShowInceptionModal(true);
    if (initialSubTab === 'TRANSFERS') setShowTransferModal(true);
  }, [initialSubTab]);

  const orderedStages = useMemo(
    () => masterData.filter((m) => m.category === 'LARVAL_STAGE' && m.active).map((m) => m.code),
    [masterData]
  );

  const selectedTank = tanks.find((t) => t.id === selectedTankId) || elAndNuTanks[0];
  const tankBatch = batches.find((b) => b.currentTankId === selectedTank?.id) || batches[0];

  // Form states
  const [nbEstimated, setNbEstimated] = useState<number>(selectedTank?.stockCount || 2100000);
  const [amCount, setAmCount] = useState<number>(94);
  const [mCount, setMCount] = useState<number>(4);
  const [fCount, setFCount] = useState<number>(2);
  const [gutFullness, setGutFullness] = useState<0 | 1 | 2 | 3 | 4>(4);
  const [temp0630, setTemp0630] = useState<number>(29.8);
  const [temp1330, setTemp1330] = useState<number>(30.6);
  const [temp1830, setTemp1830] = useState<number>(30.4);
  const [salinityPsu, setSalinityPsu] = useState<number>(33.0);
  const [ph, setPh] = useState<number>(8.1);
  const [doPercentSat, setDoPercentSat] = useState<number>(96.0);
  const [waterRenewalPct, setWaterRenewalPct] = useState<number>(60);
  const [dryFeedLotCode, setDryFeedLotCode] = useState<string>('LOT-FPK-09');
  const [dryFeedGrams, setDryFeedGrams] = useState<number>(180);

  // Stage mix observed % summing to 100
  const [stageA, setStageA] = useState<string>('Z3');
  const [pctA, setPctA] = useState<number>(65);
  const [stageB, setStageB] = useState<string>('M1');
  const [pctB, setPctB] = useState<number>(35);
  const [toast, setToast] = useState<string | null>(null);

  const stageMixSum = pctA + pctB;
  const stageMixInvalid = stageMixSum !== 100;
  const stageMixList: LarvalStageMixEntry[] = [
    { stage: stageA, pct: pctA, estimatedCount: Math.round((nbEstimated * pctA) / 100) },
    ...(pctB > 0 ? [{ stage: stageB, pct: pctB, estimatedCount: Math.round((nbEstimated * pctB) / 100) }] : []),
  ];

  const tankHistoryDesc = useMemo(() => {
    const filtered = larvalDailyRecords.filter((r) => r.tankId === selectedTank?.id);
    return [...filtered].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  }, [larvalDailyRecords, selectedTank]);

  const handleSaveDaily = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTank || stageMixInvalid) return;
    const lockedBase = tankBatch?.lockedBaselineInput || selectedTank.stockCount || nbEstimated;
    addLarvalDailyRecord({
      tankId: selectedTank.id,
      batchCode: tankBatch?.code || '2026_11/BIO/0005',
      date: selectedDateStr,
      time: '18:30',
      quality: tankBatch?.certification || 'BIO',
      productionStage: selectedTank.areaId === 'NURSERY' ? 'Nurserie' : 'Larvaire',
      daysInTank: selectedTank.daysInTank || 5,
      stadeMajoritaire: pctA >= pctB ? stageA : stageB,
      stageMix: stageMixList,
      lockedNbInput: lockedBase,
      nbEstimated,
      sampleVolumeMl: 50,
      sampleActiveMotileCount: amCount,
      sampleMoribundWeakCount: mCount,
      sampleDeadCount: fCount,
      gutFullnessGrade: gutFullness,
      temperatureC: temp1830,
      temp0630,
      temp1330,
      temp1830,
      salinityPsu,
      ph,
      doPercentSat,
      waterRenewalPct,
      algaeTargetCellsPerMl: 0,
      algaeLarvalTankCellsPerMl: 0,
      algaeBioreactorCellsPerMl: 0,
      artemiaBrand: 'Sep-Art',
      artemiaConeId: 'Art_02',
      artemiaIncubationHours: 20,
      artemiaLitersAdded: 12,
      dryFeedLotCode,
      dryFeedGrams,
      technician: currentPersona.name,
    });
    setToast(`Saved latest-first entry for ${selectedTank.id} (${stageA} ${pctA}% / ${stageB} ${pctB}%)`);
    setTimeout(() => setToast(null), 3500);
  };

  const lockedBaseline = tankBatch?.lockedBaselineInput || 2890000;
  const liveSurvivalPct = lockedBaseline > 0 ? Math.round((nbEstimated / lockedBaseline) * 1000) / 10 : 100;

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-ocean-700">
            MIFOKO · Larvae (GH1–GH4 · 24 EL) & Nursery (8 NU) — FRD §10–12
          </span>
          <h2 className="text-lg font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <Droplets className="w-5 h-5 text-ocean-600" />
            <span>{language === 'en' ? 'Larvae Tanks Daily Matrix & Stage Mix' : 'Suivi Larvaire, Paliers Temp & Stades %'}</span>
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowInceptionModal(true)}
            className="px-3.5 py-2 rounded-xl bg-ocean-600 hover:bg-ocean-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'Receive from Container T1–T4' : 'Réception Conteneurs T1–T4'}</span>
          </button>
          <button
            onClick={() => setShowTransferModal(true)}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5"
          >
            <GitFork className="w-3.5 h-3.5 text-ocean-600" />
            <span>{language === 'en' ? 'Whole / Split / Regroup Transfer' : 'Transferts & Regroupement'}</span>
          </button>
        </div>
      </div>

      {/* Greenhouse Filter + 24 EL / 8 NU Selector */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'GH1', 'GH2', 'GH3', 'GH4', 'NURSERY'] as const).map((gh) => (
            <button
              key={gh}
              onClick={() => setSelectedGhFilter(gh)}
              className={`px-3 py-1 rounded-lg text-xs font-bold ${
                selectedGhFilter === gh ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {gh === 'ALL' ? 'All 32 Tanks (24 EL + 8 NU)' : gh === 'NURSERY' ? 'Nursery (NU_01..08)' : gh}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {elAndNuTanks.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setSelectedTankId(t.id);
                setNbEstimated(t.stockCount || 900000);
              }}
              className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold border whitespace-nowrap ${
                selectedTank?.id === t.id
                  ? 'bg-ocean-600 text-white border-ocean-600'
                  : t.status === 'DRY_OUT' || t.stockCount === 0
                  ? 'bg-slate-50 text-slate-400 border-slate-200'
                  : t.hasAlert
                  ? 'bg-rose-50 text-rose-700 border-rose-300'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {t.shortCode} {t.stockCount === 0 ? '· Free' : ''}
            </button>
          ))}
        </div>
      </div>

      {toast && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {/* Tank Summary KPI Strip + Immutable Baseline */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <div className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
            <Lock className="w-3 h-3 text-ocean-600" /> Locked Baseline Input
          </div>
          <div className="text-xl font-black font-mono text-slate-900 mt-1">{formatCount(lockedBaseline)}</div>
          <div className="text-[11px] font-mono text-ocean-700 mt-0.5">{tankBatch?.code || selectedTank?.currentBatchId}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <div className="text-[10px] font-bold uppercase text-slate-400">Current Est. Population</div>
          <div className="text-xl font-black font-mono text-slate-900 mt-1">{formatCount(nbEstimated)}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">{selectedTank?.greenhouse} · Day {selectedTank?.daysInTank || 5}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <div className="text-[10px] font-bold uppercase text-slate-400">Survival vs Baseline</div>
          <div className={`text-xl font-black font-mono mt-1 ${liveSurvivalPct < 55 ? 'text-rose-600' : 'text-emerald-600'}`}>
            {formatPercent(liveSurvivalPct, 1)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">TD={gutFullness}/4 · AM {amCount}%</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <div className="text-[10px] font-bold uppercase text-slate-400">Observed Stage Mix</div>
          <div className="mt-2 h-3 w-full rounded-full overflow-hidden flex bg-slate-100">
            {stageMixList.map((s) => (
              <div key={s.stage} style={{ width: `${s.pct}%`, backgroundColor: getStageHex(s.stage) }} title={`${s.stage} ${s.pct}%`} />
            ))}
          </div>
          <div className="text-[11px] font-mono font-bold text-slate-700 mt-1.5">
            {stageMixList.map((s) => `${s.stage} ${s.pct}% (${formatCount(s.estimatedCount)})`).join(' · ')}
          </div>
        </div>
      </div>

      {/* Main Entry Form + Latest-First History Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Daily Registration Entry (No Algae Calc / No Chlorination Action) */}
        <form onSubmit={handleSaveDaily} className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 text-xs">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <Activity className="w-4 h-4 text-ocean-600" />
            <span>Daily Sampling & Stage Mix ({selectedTank?.shortCode})</span>
          </h3>

          {/* Observed Stage Mix % */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-slate-700">Stage Mix (Observed % must sum 100%)</span>
              <span className={`font-mono font-bold ${stageMixInvalid ? 'text-rose-600' : 'text-emerald-700'}`}>
                Sum: {stageMixSum}%
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              <select value={stageA} onChange={(e) => setStageA(e.target.value)} className="p-1.5 border rounded-lg font-bold bg-white">
                {orderedStages.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <input type="number" min={0} max={100} value={pctA} onChange={(e) => setPctA(Number(e.target.value))} className="p-1.5 border rounded-lg font-mono font-bold text-center" />
              <select value={stageB} onChange={(e) => setStageB(e.target.value)} className="p-1.5 border rounded-lg font-bold bg-white">
                {orderedStages.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <input type="number" min={0} max={100} value={pctB} onChange={(e) => setPctB(Number(e.target.value))} className="p-1.5 border rounded-lg font-mono font-bold text-center" />
            </div>
            {stageMixInvalid && (
              <div className="text-rose-600 font-bold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> Observed percentages must total exactly 100%.
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">Est. Stock</label>
              <input type="number" value={nbEstimated} onChange={(e) => setNbEstimated(Number(e.target.value))} className="w-full p-2 border rounded-lg font-mono font-bold" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">AM (Motile)</label>
              <input type="number" value={amCount} onChange={(e) => setAmCount(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">M (Weak)</label>
              <input type="number" value={mCount} onChange={(e) => setMCount(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">TD Gut (0–4)</label>
              <input type="number" min={0} max={4} value={gutFullness} onChange={(e) => setGutFullness(Number(e.target.value) as any)} className="w-full p-2 border rounded-lg font-bold" />
            </div>
          </div>

          {/* 3 Latest Temperature Timepoints */}
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">T° 06:30</label>
              <input type="number" step="0.1" value={temp0630} onChange={(e) => setTemp0630(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">T° 13:30</label>
              <input type="number" step="0.1" value={temp1330} onChange={(e) => setTemp1330(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">T° 18:30 (Latest)</label>
              <input type="number" step="0.1" value={temp1830} onChange={(e) => setTemp1830(Number(e.target.value))} className="w-full p-2 border border-ocean-300 bg-ocean-50/40 rounded-lg font-bold" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">DO (%)</label>
              <input type="number" value={doPercentSat} onChange={(e) => setDoPercentSat(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">pH</label>
              <input type="number" step="0.05" value={ph} onChange={(e) => setPh(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">Renewal ({waterRenewalPct}%)</label>
              <input type="range" min={1} max={100} value={waterRenewalPct} onChange={(e) => setWaterRenewalPct(Number(e.target.value))} className="w-full mt-2 accent-ocean-600" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">Dry Feed Lot (FEFO)</label>
              <input type="text" value={dryFeedLotCode} onChange={(e) => setDryFeedLotCode(e.target.value)} className="w-full p-2 border rounded-lg font-mono font-bold" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">Dry Feed (g)</label>
              <input type="number" value={dryFeedGrams} onChange={(e) => setDryFeedGrams(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
            </div>
          </div>

          <button
            type="submit"
            disabled={stageMixInvalid}
            className="w-full py-2.5 rounded-xl bg-ocean-600 hover:bg-ocean-700 disabled:bg-slate-300 text-white font-bold flex items-center justify-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>Save Larval Daily Entry</span>
          </button>
        </form>

        {/* Right: Chronological Follow-up Table (LATEST FIRST) + 3-slot draggable temp reveal */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">
                Daily Follow-Up Log · Latest First ({selectedTank?.shortCode})
              </h3>
              <p className="text-xs text-slate-500">Shows 3 latest temperatures (18:30, 13:30, 06:30) and per-stage mix breakdown.</p>
            </div>
            <button
              onClick={() => setShowOlderTemps(!showOlderTemps)}
              className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 flex items-center gap-1"
            >
              <Thermometer className="w-3.5 h-3.5 text-ocean-600" />
              <span>{showOlderTemps ? 'Hide Earlier Sal/DO' : 'Expand Edge: Sal / DO / TD'}</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 text-[10px] font-extrabold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="p-2.5">Date ↓</th>
                  <th className="p-2.5">T° 18:30</th>
                  <th className="p-2.5">T° 13:30</th>
                  <th className="p-2.5">T° 06:30</th>
                  {showOlderTemps && <th className="p-2.5">pH · DO · Sal</th>}
                  <th className="p-2.5">Stage Mix (Observed %)</th>
                  <th className="p-2.5">Est. / Surv %</th>
                  <th className="p-2.5">Ren.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tankHistoryDesc.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">No historical entries yet for {selectedTank?.shortCode}. Submit left form to log today.</td>
                  </tr>
                ) : (
                  tankHistoryDesc.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/70">
                      <td className="p-2.5 font-mono font-bold text-slate-900">{r.date}</td>
                      <td className="p-2.5 font-mono font-bold text-ocean-700">{r.temp1830 ?? r.temperatureC}°</td>
                      <td className="p-2.5 font-mono text-slate-700">{r.temp1330 ?? (r.temperatureC + 0.2).toFixed(1)}°</td>
                      <td className="p-2.5 font-mono text-slate-600">{r.temp0630 ?? (r.temperatureC - 0.3).toFixed(1)}°</td>
                      {showOlderTemps && (
                        <td className="p-2.5 font-mono text-[11px] text-slate-600">
                          {r.ph} · {r.doPercentSat}% · {r.salinityPsu}‰
                        </td>
                      )}
                      <td className="p-2.5">
                        {r.stageMix ? (
                          <span className="font-mono text-[11px] font-bold text-slate-800">
                            {r.stageMix.map((m) => `${m.stage} ${m.pct}%`).join(' · ')}
                          </span>
                        ) : (
                          <span className="font-mono font-bold">{r.stadeMajoritaire} (100%)</span>
                        )}
                      </td>
                      <td className="p-2.5 font-mono font-bold text-emerald-700">
                        {formatCount(r.nbEstimated)} ({formatPercent(r.survivalPct, 1)})
                      </td>
                      <td className="p-2.5 font-mono text-slate-600">{r.waterRenewalPct}%</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <LarvalInceptionModal isOpen={showInceptionModal} onClose={() => setShowInceptionModal(false)} />
      <LarvalTransferModal isOpen={showTransferModal} onClose={() => setShowTransferModal(false)} />
    </div>
  );
};
