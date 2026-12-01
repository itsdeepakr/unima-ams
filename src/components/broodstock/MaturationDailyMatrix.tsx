// UNIMA Madagascar AMS
// Maturation Daily Registration, Phase 1 FEFO Feeding/Treatment, Gonad Staging (S1-S4 <= live), Tag Sampling & Ablation Checklist
// Aligned with Nov 28 FRD §6.3, §7, §8: NO planned feeding schedule, NO leftover score (0-3), NO automatic %TN ration adjustment in Phase 1

import React, { useMemo, useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { formatCount, formatNumber } from '../../utils/formatters';
import { getFefoAvailableLots } from '../../utils/fieldRules';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Fish,
  Plus,
  Save,
  Scale,
  Scissors,
  Utensils,
  FlaskConical,
} from 'lucide-react';

interface Props {
  onSelectForSpawning?: (femaleId?: string) => void;
}

export const MaturationDailyMatrix: React.FC<Props> = ({ onSelectForSpawning }) => {
  const {
    tanks,
    maturationDailyRecords,
    recordMaturationDaily,
    selectedDateStr,
    females,
    inventory,
    feedingEvents,
    addFeedingEvent,
    sampleIndividualWeight,
    ablateIndividuals,
    currentPersona,
  } = useMockStore();
  const { language } = useLanguage();

  const maturationTanks = useMemo(() => tanks.filter((t) => t.areaId === 'MATURATION'), [tanks]);
  const [selectedTankId, setSelectedTankId] = useState<string>(maturationTanks[0]?.id || 'BM_1.1');
  const [activeSubPanel, setActiveSubPanel] = useState<'DAILY' | 'GONADS_SAMPLING' | 'ABLATION'>('DAILY');

  const selectedTank = maturationTanks.find((t) => t.id === selectedTankId) || maturationTanks[0];
  const existingRecord = maturationDailyRecords.find((r) => r.tankId === selectedTankId && r.date === selectedDateStr);

  // Tank population & water state
  const [maleCount, setMaleCount] = useState<number>(existingRecord?.maleCount || 35);
  const [maleAvgWeightGrams, setMaleAvgWeightGrams] = useState<number>(existingRecord?.maleAvgWeightGrams || 75);
  const [femaleCount, setFemaleCount] = useState<number>(existingRecord?.femaleCount || 35);
  const [femaleAvgWeightGrams, setFemaleAvgWeightGrams] = useState<number>(existingRecord?.femaleAvgWeightGrams || 95);
  const [photoperiod, setPhotoperiod] = useState<string>(existingRecord?.photoperiod || '14h Light / 10h Dark, 450nm');
  const [waterTemperatureC, setWaterTemperatureC] = useState<number>(existingRecord?.waterTemperatureC || 27.1);
  const [doPercentSat, setDoPercentSat] = useState<number>(existingRecord?.doPercentSat || 94.5);
  const [salinityPsu, setSalinityPsu] = useState<number>(existingRecord?.salinityPsu || 34.5);

  // Gonad staging
  const [stage1Count, setStage1Count] = useState<number>(existingRecord?.stage1Count || 4);
  const [stage2Count, setStage2Count] = useState<number>(existingRecord?.stage2Count || 5);
  const [stage3Count, setStage3Count] = useState<number>(existingRecord?.stage3Count || 3);
  const [stage4Count, setStage4Count] = useState<number>(existingRecord?.stage4Count || 7);

  // Phase 1 Ad-Hoc FEFO Feeding / Treatment form
  const [activityKind, setActivityKind] = useState<'FEED' | 'TREATMENT'>('FEED');
  const feedItems = inventory.filter((i) => (activityKind === 'FEED' ? i.category === 'FEED' : i.category === 'CHEMICAL' || i.category === 'PROBIOTIC'));
  const [selectedItemId, setSelectedItemId] = useState<string>(feedItems[0]?.id || 'INV-CALAMAR');
  const [feedQtyKg, setFeedQtyKg] = useState<number>(0.45);
  const [feedNotes, setFeedNotes] = useState<string>('');

  // Tag Sampling state
  const tankFemales = females.filter((f) => f.currentTankId === selectedTankId && f.sex === 'F' && f.status === 'ACTIVE');
  const [sampleFemaleId, setSampleFemaleId] = useState<string>(tankFemales[0]?.id || '');
  const [sampleWeightG, setSampleWeightG] = useState<number>(98);
  const [sampleGonad, setSampleGonad] = useState<1 | 2 | 3 | 4>(4);

  // Ablation / Ligature bulk state
  const unablatedInTank = females.filter((f) => f.currentTankId === selectedTankId && f.sex === 'F' && f.status === 'ACTIVE' && !f.isAblated);
  const [ablationSelectedIds, setAblationSelectedIds] = useState<string[]>([]);

  const [notification, setNotification] = useState<string | null>(null);

  const handleTankChange = (tankId: string) => {
    setSelectedTankId(tankId);
    const rec = maturationDailyRecords.find((r) => r.tankId === tankId && r.date === selectedDateStr);
    if (rec) {
      setMaleCount(rec.maleCount);
      setMaleAvgWeightGrams(rec.maleAvgWeightGrams);
      setFemaleCount(rec.femaleCount);
      setFemaleAvgWeightGrams(rec.femaleAvgWeightGrams);
      setStage1Count(rec.stage1Count);
      setStage2Count(rec.stage2Count);
      setStage3Count(rec.stage3Count);
      setStage4Count(rec.stage4Count);
      setDoPercentSat(rec.doPercentSat);
      setWaterTemperatureC(rec.waterTemperatureC);
    }
  };

  const totalShrimp = maleCount + femaleCount;
  const totalWeightKg = Math.round(((maleCount * maleAvgWeightGrams + femaleCount * femaleAvgWeightGrams) / 1000) * 1000) / 1000;
  const chargeKgPerM3 = selectedTank ? Math.round((totalWeightKg / selectedTank.volumeM3) * 1000) / 1000 : 0.37;

  // Gonad guard: S1+S2+S3+S4 <= live females
  const totalStaged = stage1Count + stage2Count + stage3Count + stage4Count;
  const gonadOverLimit = totalStaged > femaleCount;

  // Actual FEFO Feedings history for selected tank
  const tankFeedings = feedingEvents.filter((e) => e.tankId === selectedTankId);
  const actualFedTodayKg = tankFeedings
    .filter((e) => e.timestamp.startsWith(selectedDateStr) && e.feedType !== 'TREATMENT')
    .reduce((a, b) => a + (b.unit === 'kg' ? b.quantity : b.quantity / 1000), 0);
  const actualTnObservedPct = totalWeightKg > 0 ? Math.round((actualFedTodayKg / totalWeightKg) * 1000) / 10 : 0;

  const chosenItem = feedItems.find((i) => i.id === selectedItemId) || feedItems[0];
  const fefoLots = chosenItem ? getFefoAvailableLots(chosenItem, selectedDateStr) : [];
  const nextFefoLot = fefoLots[0];

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleLogFeedOrTreatment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chosenItem) return;
    addFeedingEvent({
      tankId: selectedTankId,
      timestamp: `${selectedDateStr} ${new Date().toTimeString().substring(0, 5)}`,
      feedType: activityKind === 'TREATMENT' ? 'TREATMENT' : 'SQUID',
      itemName: chosenItem.name,
      inventoryLotCode: nextFefoLot?.lotCode || 'FEFO-AUTO',
      quantity: feedQtyKg,
      unit: (chosenItem.unit as any) || 'kg',
      operator: currentPersona.name,
      notes: feedNotes || `Phase 1 ${activityKind === 'TREATMENT' ? 'Treatment' : 'Feeding'} (FEFO ${nextFefoLot?.lotCode || 'lot'})`,
    });
    notify(`${activityKind === 'TREATMENT' ? 'Treatment' : 'Feeding'} logged & deducted FEFO from lot ${nextFefoLot?.lotCode || 'store'}`);
    setFeedNotes('');
  };

  const handleSaveDaily = (e: React.FormEvent) => {
    e.preventDefault();
    if (gonadOverLimit) return;
    const solubility = (14.6 - 0.38 * waterTemperatureC + 0.005 * waterTemperatureC * waterTemperatureC) * (1 - 0.005 * salinityPsu);
    const calcDoMgL = Math.round(((doPercentSat / 100) * Math.max(5, solubility)) * 100) / 100;

    recordMaturationDaily({
      tankId: selectedTankId,
      date: selectedDateStr,
      batchCode: '2026_02',
      broodstockOrigin: 'RW',
      maleCount,
      maleAvgWeightGrams,
      femaleCount,
      femaleAvgWeightGrams,
      survivalMalePct: 95.0,
      survivalFemalePct: 93.5,
      tnPercent: actualTnObservedPct,
      expectedNauplii: stage4Count * 120000,
      spawningFemalesCount: stage4Count,
      totalNaupliiProduced: 0,
      photoperiod,
      waterTemperatureC,
      incomeWaterTemperatureC: waterTemperatureC - 0.2,
      doPercentSat,
      doMgL: calcDoMgL,
      salinityPsu,
      waterSystem: selectedTank?.waterSystem || 'OPEN_FLOW',
      stage1Count,
      stage2Count,
      stage3Count,
      stage4Count,
      nbGreenColonies: existingRecord?.nbGreenColonies || 12,
      nbYellowColonies: existingRecord?.nbYellowColonies || 180,
      activities: ['Daily water & gonad staging', 'Phase 1 FEFO feeding'],
    });
    notify(`Maturation daily snapshot committed for ${selectedTankId}`);
  };

  const handleSampleByTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sampleFemaleId) return;
    sampleIndividualWeight(sampleFemaleId, sampleWeightG, sampleGonad);
    notify(`Updated ${sampleFemaleId} weight (${sampleWeightG}g, S${sampleGonad}); facility family average recalculated.`);
  };

  const handleAblateBatch = () => {
    if (ablationSelectedIds.length === 0) return;
    ablateIndividuals(ablationSelectedIds, selectedDateStr);
    notify(`Recorded eyestalk ablation/ligature on ${ablationSelectedIds.length} female(s).`);
    setAblationSelectedIds([]);
  };

  return (
    <div className="space-y-5">
      {/* Header + Sub-panel Switcher */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-ocean-700">
            MIFOKO Broodstock · Phase 1 Workflows (§6.3, §8)
          </span>
          <h2 className="text-lg font-black text-slate-900 mt-0.5">
            {language === 'en' ? 'Daily Registration, FEFO Feeding & Gonad Staging' : 'Saisie Journalière, Alimentation FEFO & Gonades'}
          </h2>
          <p className="text-xs text-slate-500">
            {language === 'en'
              ? 'Ad-hoc FEFO feeding & treatment records (no planned ration or leftover score in Phase 1).'
              : 'Alimentation & traitements réels FEFO (aucun plan ou score restes en Phase 1).'}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
          <button
            onClick={() => setActiveSubPanel('DAILY')}
            className={`px-3 py-1.5 rounded-lg ${activeSubPanel === 'DAILY' ? 'bg-white text-ocean-700 shadow-2xs' : 'text-slate-600'}`}
          >
            {language === 'en' ? 'Daily Reg & FEFO Log' : 'Saisie Jour & FEFO'}
          </button>
          <button
            onClick={() => setActiveSubPanel('GONADS_SAMPLING')}
            className={`px-3 py-1.5 rounded-lg ${activeSubPanel === 'GONADS_SAMPLING' ? 'bg-white text-ocean-700 shadow-2xs' : 'text-slate-600'}`}
          >
            {language === 'en' ? 'Gonads & Sampling by Tag' : 'Gonades & Échantillonnage'}
          </button>
          <button
            onClick={() => setActiveSubPanel('ABLATION')}
            className={`px-3 py-1.5 rounded-lg ${activeSubPanel === 'ABLATION' ? 'bg-white text-ocean-700 shadow-2xs' : 'text-slate-600'}`}
          >
            {language === 'en' ? 'Ablation & Ligature' : 'Épédonculation / Ligature'}
          </button>
        </div>
      </div>

      {/* Tank Selector Pills (All 16 BM tanks) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {maturationTanks.map((t) => (
          <button
            key={t.id}
            onClick={() => handleTankChange(t.id)}
            className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold border whitespace-nowrap transition-all ${
              selectedTankId === t.id
                ? 'bg-ocean-600 text-white border-ocean-600 shadow-xs'
                : t.hasAlert
                ? 'bg-rose-50 text-rose-700 border-rose-300'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.shortCode} · {t.waterSystem === 'RAS' ? 'RAS' : 'OFR'}
          </button>
        ))}
      </div>

      {notification && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{notification}</span>
        </div>
      )}

      {activeSubPanel === 'DAILY' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Daily Population, Water & Gonad Staging (Validated) */}
          <form onSubmit={handleSaveDaily} className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Activity className="w-4 h-4 text-ocean-600" />
                <span>{selectedTankId} · Stock, Environment & Gonads</span>
              </h3>
              <span className="text-xs font-mono font-bold text-ocean-700 bg-ocean-50 px-2.5 py-0.5 rounded-full">
                {formatCount(totalShrimp)} ind · {totalWeightKg.toFixed(2)} kg · {chargeKgPerM3.toFixed(2)} kg/m³
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-500 mb-1">♀ Females</label>
                <input type="number" value={femaleCount} onChange={(e) => setFemaleCount(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">♀ Avg Wt (g)</label>
                <input type="number" value={femaleAvgWeightGrams} onChange={(e) => setFemaleAvgWeightGrams(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">♂ Males</label>
                <input type="number" value={maleCount} onChange={(e) => setMaleCount(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">♂ Avg Wt (g)</label>
                <input type="number" value={maleAvgWeightGrams} onChange={(e) => setMaleAvgWeightGrams(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-500 mb-1">Temp (°C)</label>
                <input type="number" step="0.1" value={waterTemperatureC} onChange={(e) => setWaterTemperatureC(Number(e.target.value))} className={`w-full p-2 border rounded-lg font-bold ${waterTemperatureC > 27.5 ? 'border-rose-400 bg-rose-50 text-rose-800' : ''}`} />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">DO (% Sat)</label>
                <input type="number" step="0.5" value={doPercentSat} onChange={(e) => setDoPercentSat(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Salinity (PSU)</label>
                <input type="number" step="0.5" value={salinityPsu} onChange={(e) => setSalinityPsu(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Photoperiod</label>
                <input type="text" value={photoperiod} onChange={(e) => setPhotoperiod(e.target.value)} className="w-full p-2 border rounded-lg text-[11px] font-medium" />
              </div>
            </div>

            {/* Validated Gonad Staging */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-slate-700">Gonad Staging Grid (S1–S4 ≤ {femaleCount} live ♀)</span>
                <span className={`font-mono font-bold ${gonadOverLimit ? 'text-rose-600' : 'text-emerald-700'}`}>
                  Staged: {totalStaged} / {femaleCount}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-xs">
                {[
                  { label: 'Stage 1', val: stage1Count, set: setStage1Count },
                  { label: 'Stage 2', val: stage2Count, set: setStage2Count },
                  { label: 'Stage 3', val: stage3Count, set: setStage3Count },
                  { label: 'Stage 4 (Ready)', val: stage4Count, set: setStage4Count },
                ].map((s) => (
                  <div key={s.label}>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">{s.label}</label>
                    <input type="number" min={0} value={s.val} onChange={(e) => s.set(Number(e.target.value))} className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold text-center" />
                  </div>
                ))}
              </div>
              {gonadOverLimit && (
                <div className="text-[11px] text-rose-700 font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Total staged females ({totalStaged}) cannot exceed live females ({femaleCount}).</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-xs text-slate-500">
                Actual Phase 1 %TN fed today: <strong className="font-mono text-ocean-700">{actualTnObservedPct}%</strong> ({actualFedTodayKg.toFixed(2)} kg)
              </div>
              <button
                type="submit"
                disabled={gonadOverLimit}
                className="px-5 py-2.5 rounded-xl bg-ocean-600 hover:bg-ocean-700 disabled:bg-slate-300 text-white font-bold text-xs shadow-sm flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Daily Register</span>
              </button>
            </div>
          </form>

          {/* Right: Separate FEFO Feeding & Treatment Activity Logger + History (§6.2–6.4) */}
          <div className="lg:col-span-5 space-y-4">
            <form onSubmit={handleLogFeedOrTreatment} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  {activityKind === 'FEED' ? <Utensils className="w-4 h-4 text-amber-600" /> : <FlaskConical className="w-4 h-4 text-indigo-600" />}
                  <span>Log Phase 1 Activity (FEFO)</span>
                </h4>
                <div className="flex bg-slate-100 p-0.5 rounded-lg text-[11px] font-bold">
                  <button type="button" onClick={() => setActivityKind('FEED')} className={`px-2.5 py-1 rounded-md ${activityKind === 'FEED' ? 'bg-white text-amber-700 shadow-2xs' : 'text-slate-500'}`}>Feeding</button>
                  <button type="button" onClick={() => setActivityKind('TREATMENT')} className={`px-2.5 py-1 rounded-md ${activityKind === 'TREATMENT' ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-500'}`}>Treatment</button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Storeroom Item (Auto FEFO Lot)</label>
                <select value={selectedItemId} onChange={(e) => setSelectedItemId(e.target.value)} className="w-full p-2 border border-slate-200 rounded-xl text-xs font-bold bg-slate-50">
                  {feedItems.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.availableQuantity} {i.unit})</option>)}
                </select>
                {nextFefoLot && (
                  <p className="text-[11px] text-emerald-700 font-mono mt-1">
                    FEFO Pick: Lot <strong>{nextFefoLot.lotCode}</strong> (Exp {nextFefoLot.expiryDate} · {nextFefoLot.remainingQuantity} {nextFefoLot.unit})
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Actual Qty ({chosenItem?.unit || 'kg'})</label>
                  <input type="number" step="0.01" value={feedQtyKg} onChange={(e) => setFeedQtyKg(Number(e.target.value))} className="w-full p-2 border border-slate-200 rounded-lg font-bold" />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Note</label>
                  <input type="text" value={feedNotes} onChange={(e) => setFeedNotes(e.target.value)} placeholder="Evening ration..." className="w-full p-2 border border-slate-200 rounded-lg" />
                </div>
              </div>

              <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center justify-center gap-1.5">
                <Plus className="w-4 h-4" />
                <span>Record & Deduct FEFO</span>
              </button>
            </form>

            {/* Actual Feeding History */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Actual Feeding & Treatment History ({selectedTankId})
                </h5>
                {onSelectForSpawning && stage4Count > 0 && (
                  <button onClick={() => onSelectForSpawning()} className="text-[11px] font-bold text-ocean-700 flex items-center gap-0.5 hover:underline">
                    <span>{stage4Count} Stage-4 Ready</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto text-xs">
                {tankFeedings.length === 0 ? (
                  <p className="py-6 text-center text-slate-400">No Phase 1 feedings recorded for {selectedTankId} yet.</p>
                ) : (
                  tankFeedings.map((ev) => (
                    <div key={ev.id} className="py-2 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-slate-800 block">{ev.itemName}</span>
                        <span className="text-[10px] font-mono text-slate-400">Lot {ev.inventoryLotCode} · {ev.timestamp}</span>
                      </div>
                      <span className="font-mono font-bold text-amber-700">
                        {formatNumber(ev.quantity, 2)} {ev.unit}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-PANEL: SAMPLING BY TAG (§8.3) */}
      {activeSubPanel === 'GONADS_SAMPLING' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <form onSubmit={handleSampleByTag} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Scale className="w-4 h-4 text-ocean-600" />
              <span>Individual Sampling by Eyetag ({selectedTankId})</span>
            </h3>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Female Eyetag ID</label>
              <select value={sampleFemaleId} onChange={(e) => setSampleFemaleId(e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-mono font-bold bg-slate-50">
                {tankFemales.map((f) => <option key={f.id} value={f.id}>{f.id} (curr {f.averageWeightGrams}g · S{f.gonadStage || 1})</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Sampled Weight (g)</label>
                <input type="number" value={sampleWeightG} onChange={(e) => setSampleWeightG(Number(e.target.value))} className="w-full p-2 border border-slate-200 rounded-lg font-bold" />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Gonad Stage</label>
                <select value={sampleGonad} onChange={(e) => setSampleGonad(Number(e.target.value) as 1 | 2 | 3 | 4)} className="w-full p-2 border border-slate-200 rounded-lg font-bold">
                  <option value={1}>Stage 1</option>
                  <option value={2}>Stage 2</option>
                  <option value={3}>Stage 3</option>
                  <option value={4}>Stage 4 (Ready)</option>
                </select>
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-ocean-600 hover:bg-ocean-700 text-white font-bold text-xs">
              Update Female Weight & Recalculate Family Avg
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h4 className="font-bold text-slate-900 text-sm">Tagged Females in {selectedTankId}</h4>
            <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto text-xs">
              {tankFemales.map((f) => (
                <div key={f.id} className="py-2 flex items-center justify-between">
                  <span className="font-mono font-bold text-slate-900">{f.id}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-700">{f.averageWeightGrams}g</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Stage {f.gonadStage || 1}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-PANEL: ABLATION & LIGATURE BULK CHECKLIST (§8.4) */}
      {activeSubPanel === 'ABLATION' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Scissors className="w-4 h-4 text-indigo-600" />
                <span>Eyestalk Ablation & Ligature Bulk Checklist ({selectedTankId})</span>
              </h3>
              <p className="text-xs text-slate-500">Select unablated females from tank roster to mark ligature date & operator.</p>
            </div>
            <button
              disabled={ablationSelectedIds.length === 0}
              onClick={handleAblateBatch}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white font-bold text-xs"
            >
              Mark {ablationSelectedIds.length} Ablated Today
            </button>
          </div>
          {unablatedInTank.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <Fish className="w-4 h-4" /> All active tagged females in {selectedTankId} are already ablated.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {unablatedInTank.map((f) => {
                const checked = ablationSelectedIds.includes(f.id);
                return (
                  <label
                    key={f.id}
                    className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between text-xs ${
                      checked ? 'bg-indigo-50 border-indigo-400 font-bold' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setAblationSelectedIds((p) => (checked ? p.filter((x) => x !== f.id) : [...p, f.id]))
                        }
                      />
                      <span className="font-mono text-slate-900">{f.id}</span>
                    </div>
                    <span className="text-slate-500">{f.averageWeightGrams}g</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
