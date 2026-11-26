// UNIMA Madagascar AMS
// Maturation Daily Register & Gonad Staging Matrix
// Fully executes UNIMA Field Excel Formulas:
// 1. %TN (Taux de Nourrissage) & Daily Fresh Squid Ration (kg) = Biomass * %TN
// 2. Gonad Staging Distribution (Stage 1..4)
// 3. TCBS Microbiology Yellow/Green Colonies Ratio
// 4. Photoperiod, Dissolved Oxygen & Water Renewal

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { MaturationDailyRecord, Tank } from '../../types/aquaculture';
import { formatCount } from '../../utils/formatters';
import { 
  Building2, 
  Fish, 
  Utensils, 
  Activity, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  Save, 
  RotateCcw,
  Clock,
  Layers,
  ChevronRight
} from 'lucide-react';

interface Props {
  onSelectForSpawning?: (femaleId?: string) => void;
}

export const MaturationDailyMatrix: React.FC<Props> = ({ onSelectForSpawning }) => {
  const { tanks, maturationDailyRecords, recordMaturationDaily, selectedDateStr, females } = useMockStore();
  const { language } = useLanguage();

  const maturationTanks = tanks.filter(t => t.areaId === 'MATURATION');
  const [selectedTankId, setSelectedTankId] = useState<string>(maturationTanks[0]?.id || 'BM_1.1');

  const selectedTank = maturationTanks.find(t => t.id === selectedTankId) || maturationTanks[0];
  const existingRecord = maturationDailyRecords.find(r => r.tankId === selectedTankId && r.date === selectedDateStr);

  // Form states initialized with existing record or calculated defaults
  const [maleCount, setMaleCount] = useState<number>(existingRecord?.maleCount || 35);
  const [maleAvgWeightGrams, setMaleAvgWeightGrams] = useState<number>(existingRecord?.maleAvgWeightGrams || 75);
  const [femaleCount, setFemaleCount] = useState<number>(existingRecord?.femaleCount || 35);
  const [femaleAvgWeightGrams, setFemaleAvgWeightGrams] = useState<number>(existingRecord?.femaleAvgWeightGrams || 95);
  const [tnPercent, setTnPercent] = useState<number>(existingRecord?.tnPercent || 8.5);
  const [photoperiod, setPhotoperiod] = useState<string>(existingRecord?.photoperiod || '14h Light / 10h Dark, 450nm');
  const [waterTemperatureC, setWaterTemperatureC] = useState<number>(existingRecord?.waterTemperatureC || 28.5);
  const [doPercentSat, setDoPercentSat] = useState<number>(existingRecord?.doPercentSat || 91.5);
  const [doMgL, setDoMgL] = useState<number>(existingRecord?.doMgL || 6.35);
  const [salinityPsu, setSalinityPsu] = useState<number>(existingRecord?.salinityPsu || 34.0);
  
  // Gonad Distribution
  const [stage1Count, setStage1Count] = useState<number>(existingRecord?.stage1Count || 4);
  const [stage2Count, setStage2Count] = useState<number>(existingRecord?.stage2Count || 5);
  const [stage3Count, setStage3Count] = useState<number>(existingRecord?.stage3Count || 3);
  const [stage4Count, setStage4Count] = useState<number>(existingRecord?.stage4Count || 7);

  // TCBS Microbiology
  const [nbYellowColonies, setNbYellowColonies] = useState<number>(existingRecord?.nbYellowColonies || 180);
  const [nbGreenColonies, setNbGreenColonies] = useState<number>(existingRecord?.nbGreenColonies || 15);

  const [notification, setNotification] = useState<string | null>(null);

  // Update form fields when selected tank changes
  const handleTankChange = (tankId: string) => {
    setSelectedTankId(tankId);
    const rec = maturationDailyRecords.find(r => r.tankId === tankId && r.date === selectedDateStr);
    if (rec) {
      setMaleCount(rec.maleCount);
      setMaleAvgWeightGrams(rec.maleAvgWeightGrams);
      setFemaleCount(rec.femaleCount);
      setFemaleAvgWeightGrams(rec.femaleAvgWeightGrams);
      setTnPercent(rec.tnPercent);
      setStage1Count(rec.stage1Count);
      setStage2Count(rec.stage2Count);
      setStage3Count(rec.stage3Count);
      setStage4Count(rec.stage4Count);
      setNbYellowColonies(rec.nbYellowColonies);
      setNbGreenColonies(rec.nbGreenColonies);
      setDoPercentSat(rec.doPercentSat);
    }
  };

  // Calculations derived from UNIMA Excel:
  const totalShrimp = maleCount + femaleCount;
  const totalWeightKg = Math.round(((maleCount * maleAvgWeightGrams + femaleCount * femaleAvgWeightGrams) / 1000) * 1000) / 1000;
  const chargeKgPerM3 = selectedTank ? Math.round((totalWeightKg / selectedTank.volumeM3) * 1000) / 1000 : 0.366;
  
  // Daily Fresh Squid (Calamar) Ration Formula: Biomass * %TN / 100
  const calculatedSquidRationKg = Math.round((totalWeightKg * (tnPercent / 100)) * 1000) / 1000;
  
  // Microbiology Yellow/Green Ratio:
  const ratioYG = nbGreenColonies > 0 ? Math.round((nbYellowColonies / nbGreenColonies) * 10) / 10 : nbYellowColonies;

  // Handle saving the record
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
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
      tnPercent,
      expectedNauplii: stage4Count * 120000,
      spawningFemalesCount: stage4Count,
      totalNaupliiProduced: 0,
      photoperiod,
      waterTemperatureC,
      incomeWaterTemperatureC: waterTemperatureC - 0.3,
      doPercentSat,
      doMgL,
      salinityPsu,
      waterSystem: selectedTank?.waterSystem || 'OPEN_FLOW',
      stage1Count,
      stage2Count,
      stage3Count,
      stage4Count,
      nbGreenColonies,
      nbYellowColonies,
      activities: ['Evening gonad inspection', 'Fresh squid distribution', 'DO calibration']
    });

    setNotification(language === 'en' ? `Maturation record saved! ${calculatedSquidRationKg} kg fresh squid deducted from storeroom.` : `Enregistré! ${calculatedSquidRationKg} kg calamar déduit.`);
    setTimeout(() => setNotification(null), 4000);
  };

  // Females currently in this tank ready for spawning (Stage 4)
  const tankStage4Females = females.filter(f => f.currentTankId === selectedTankId && (f.gonadStage === 4 || stage4Count > 0));

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-ocean-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-ocean-700">
              {language === 'en' ? "Maturation & Reproduction Conditioning" : "Maturation & Conditionnement des Géniteurs"}
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-1">
            {language === 'en' ? "Daily Maturation Register & Gonad Staging Matrix" : "Registre Quotidien de Maturation & Matrice Gonadique"}
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            {language === 'en' 
              ? "Calculates biomass charge, %TN feeding rate, squid rations (kg), and daily gonad vitellogenesis." 
              : "Calcul de charge biométrique, %TN ration calamar et stades de maturation ovocytaire."}
          </p>
        </div>

        {/* Tank Selector Tabs */}
        <div className="flex flex-wrap gap-2">
          {maturationTanks.map(t => (
            <button
              key={t.id}
              onClick={() => handleTankChange(t.id)}
              className={`px-3 py-2 rounded-xl text-xs font-extrabold transition-all ${
                selectedTankId === t.id
                  ? 'bg-ocean-600 text-white shadow-md shadow-ocean-600/25 ring-2 ring-ocean-200'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {t.shortCode}
            </button>
          ))}
        </div>
      </div>

      {notification && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between shadow-xs animate-fadeIn">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{notification}</span>
          </div>
        </div>
      )}

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
            {language === 'en' ? "Total Genitors & Ratio" : "Population & Ratio"}
          </span>
          <div className="text-2xl font-black text-slate-900 font-mono mt-1">
            {totalShrimp} <span className="text-xs text-slate-500 font-bold font-sans">({maleCount}♂ / {femaleCount}♀)</span>
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">
            1:1 Sex Ratio • {selectedTank?.volumeM3}m³ Volume
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
            {language === 'en' ? "Biomass & Charge Density" : "Biomasse & Densité"}
          </span>
          <div className="text-2xl font-black text-ocean-700 font-mono mt-1">
            {totalWeightKg} <span className="text-xs font-sans text-slate-500 font-bold">kg</span>
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">
            {chargeKgPerM3} kg/m³ (Target: &lt; 0.5 kg/m³)
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
            {language === 'en' ? "Fresh Squid Daily Ration" : "Ration Quotidienne Calamar"}
          </span>
          <div className="text-2xl font-black text-amber-600 font-mono mt-1">
            {calculatedSquidRationKg} <span className="text-xs font-sans text-slate-500 font-bold">kg/day</span>
          </div>
          <span className="text-[10px] text-amber-700 font-bold mt-1 block">
            %TN: {tnPercent}% • Biometric Formula
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
            {language === 'en' ? "Ovulation Ready (Stage 4)" : "Femelles Stade 4 Prêtes"}
          </span>
          <div className="text-2xl font-black text-emerald-600 font-mono mt-1">
            {stage4Count} <span className="text-xs font-sans text-slate-500 font-bold">females</span>
          </div>
          <span className="text-[10px] text-emerald-700 font-bold mt-1 block">
            Est. Nauplii: {formatCount(stage4Count * 120000)} Nii
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Interactive Registration Form */}
        <form onSubmit={handleSave} className="lg:col-span-2 space-y-6">
          {/* Section 1: Biometric Balances */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center space-x-2">
              <Fish className="w-4 h-4 text-ocean-600" />
              <span>{language === 'en' ? "1. Biometric Tank Census (Excel Spec)" : "1. Dénombrement Biométrique (Spéc. Excel)"}</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  ♂ {language === 'en' ? "Male Count" : "Nb Mâles"}
                </label>
                <input
                  type="number"
                  min={0}
                  value={maleCount}
                  onChange={e => setMaleCount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-200 rounded-xl focus:ring-2 focus:ring-ocean-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  ♂ {language === 'en' ? "Male Avg Wt (g)" : "Poids Moyen ♂ (g)"}
                </label>
                <input
                  type="number"
                  min={30}
                  max={200}
                  value={maleAvgWeightGrams}
                  onChange={e => setMaleAvgWeightGrams(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-200 rounded-xl focus:ring-2 focus:ring-ocean-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  ♀ {language === 'en' ? "Female Count" : "Nb Femelles"}
                </label>
                <input
                  type="number"
                  min={0}
                  value={femaleCount}
                  onChange={e => setFemaleCount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-200 rounded-xl focus:ring-2 focus:ring-ocean-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  ♀ {language === 'en' ? "Female Avg Wt (g)" : "Poids Moyen ♀ (g)"}
                </label>
                <input
                  type="number"
                  min={30}
                  max={250}
                  value={femaleAvgWeightGrams}
                  onChange={e => setFemaleAvgWeightGrams(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-200 rounded-xl focus:ring-2 focus:ring-ocean-500"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Nutrition %TN & Fresh Squid Rations */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center space-x-2">
                <Utensils className="w-4 h-4 text-amber-600" />
                <span>{language === 'en' ? "2. Fresh Nutrition & Feeding Rate (%TN)" : "2. Nutrition & Taux de Nourrissage (%TN)"}</span>
              </h3>
              <span className="text-xs font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                Formula: Biomass ({totalWeightKg}kg) × {tnPercent}% = {calculatedSquidRationKg} kg
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  {language === 'en' ? "Feeding Rate (%TN of Biomass)" : "Taux de Nourrissage (%TN)"}
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="range"
                    min={5.0}
                    max={15.0}
                    step={0.5}
                    value={tnPercent}
                    onChange={e => setTnPercent(Number(e.target.value))}
                    className="flex-1"
                  />
                  <span className="font-mono font-bold text-sm text-slate-900 w-12 text-right">
                    {tnPercent}%
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  {language === 'en' ? "Fresh Squid Daily Deduction" : "Ration Journalière Calamar"}
                </label>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <span className="text-xs text-slate-600 font-bold">Lot INV-CALAMAR</span>
                  <span className="font-mono font-black text-sm text-amber-800">
                    {calculatedSquidRationKg} kg
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Gonad Staging Distribution (Stages 1..4) */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>{language === 'en' ? "3. Evening Gonad Staging Matrix" : "3. Matrice Gonadique (Stades 1 à 4)"}</span>
              </h3>
              <span className="text-xs text-slate-400">
                Total Staged: {stage1Count + stage2Count + stage3Count + stage4Count} / {femaleCount}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase block">Stage 1</span>
                <span className="text-[11px] text-slate-500 block">{language === 'en' ? "Immature" : "Immature"}</span>
                <input
                  type="number"
                  min={0}
                  value={stage1Count}
                  onChange={e => setStage1Count(Number(e.target.value))}
                  className="w-full mt-2 px-2 py-1.5 text-center font-mono font-bold text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div className="p-3 rounded-2xl bg-blue-50/50 border border-blue-200 text-center">
                <span className="text-[10px] font-extrabold text-blue-700 uppercase block">Stage 2</span>
                <span className="text-[11px] text-blue-600 block">{language === 'en' ? "Developing" : "En Dév."}</span>
                <input
                  type="number"
                  min={0}
                  value={stage2Count}
                  onChange={e => setStage2Count(Number(e.target.value))}
                  className="w-full mt-2 px-2 py-1.5 text-center font-mono font-bold text-sm border border-blue-200 rounded-lg"
                />
              </div>

              <div className="p-3 rounded-2xl bg-purple-50/50 border border-purple-200 text-center">
                <span className="text-[10px] font-extrabold text-purple-700 uppercase block">Stage 3</span>
                <span className="text-[11px] text-purple-600 block">{language === 'en' ? "Pre-Ovulation" : "Pré-ovulation"}</span>
                <input
                  type="number"
                  min={0}
                  value={stage3Count}
                  onChange={e => setStage3Count(Number(e.target.value))}
                  className="w-full mt-2 px-2 py-1.5 text-center font-mono font-bold text-sm border border-purple-200 rounded-lg"
                />
              </div>

              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-300 text-center ring-2 ring-emerald-200">
                <span className="text-[10px] font-extrabold text-emerald-800 uppercase block">Stage 4 ★</span>
                <span className="text-[11px] text-emerald-700 font-bold block">{language === 'en' ? "Ready (Ponte)" : "Prête Ponte"}</span>
                <input
                  type="number"
                  min={0}
                  value={stage4Count}
                  onChange={e => setStage4Count(Number(e.target.value))}
                  className="w-full mt-2 px-2 py-1.5 text-center font-mono font-black text-sm border border-emerald-300 rounded-lg text-emerald-800 bg-white"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Water Quality & Microbiology */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center space-x-2">
              <Activity className="w-4 h-4 text-ocean-600" />
              <span>{language === 'en' ? "4. Water Telemetry & TCBS Microbiology" : "4. Qualité de l'Eau & Microbiologie TCBS"}</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  {language === 'en' ? "DO Saturation (%)" : "Oxygène (%)"}
                </label>
                <input
                  type="number"
                  value={doPercentSat}
                  onChange={e => setDoPercentSat(Number(e.target.value))}
                  className={`w-full px-3 py-2 text-xs font-mono font-bold border rounded-xl ${
                    doPercentSat < 80 ? 'border-rose-400 bg-rose-50 text-rose-800' : 'border-slate-200'
                  }`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  {language === 'en' ? "Temperature (°C)" : "Température (°C)"}
                </label>
                <input
                  type="number"
                  step={0.1}
                  value={waterTemperatureC}
                  onChange={e => setWaterTemperatureC(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  {language === 'en' ? "TCBS Yellow CFU" : "Colonies Jaunes"}
                </label>
                <input
                  type="number"
                  value={nbYellowColonies}
                  onChange={e => setNbYellowColonies(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  {language === 'en' ? "TCBS Green CFU" : "Colonies Vertes"}
                </label>
                <input
                  type="number"
                  value={nbGreenColonies}
                  onChange={e => setNbGreenColonies(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <span className="text-slate-600">
                {language === 'en' ? "Yellow/Green Vibrio Ratio:" : "Ratio Vibrio Jaune/Vert :"}
              </span>
              <span className={`font-mono font-bold ${ratioYG >= 10 ? 'text-emerald-700' : 'text-rose-600'}`}>
                {ratioYG} {ratioYG >= 10 ? '✓ (Safe Ratio > 10)' : '⚠ (Elevated Pathogen Risk)'}
              </span>
            </div>
          </div>

          {/* Submit Action */}
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-ocean-600 to-cyan-600 text-white font-bold text-xs shadow-md hover:from-ocean-700 hover:to-cyan-700 transition-all flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>{language === 'en' ? "Commit Maturation Log & Deduct Fresh Squid" : "Enregistrer & Déduire Ration Calamar"}</span>
            </button>
          </div>
        </form>

        {/* Right Col: Evening Spawner Triage Quick Panel */}
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-6 rounded-3xl shadow-md space-y-4">
            <div className="flex items-center space-x-2 text-indigo-300">
              <Clock className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">
                {language === 'en' ? "Evening Protocol (~19:00)" : "Protocole Soir (~19:00)"}
              </span>
            </div>
            
            <h3 className="text-base font-black">
              {language === 'en' ? "Stage 4 Spawning Induction" : "Induction de Ponte Stade 4"}
            </h3>
            
            <p className="text-xs text-white/80 leading-relaxed">
              {language === 'en' 
                ? "Stage 4 females exhibit dark diamond vitelline bands and must be transferred to individual spawning tanks (SP_01..18)."
                : "Les femelles stade 4 présentent une bande vitelline sombre et doivent être transférées en bacs de ponte individuels."}
            </p>

            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
              <div className="flex justify-between items-center text-xs">
                <span>{language === 'en' ? "Ready Females in" : "Femelles prêtes dans"} {selectedTankId}:</span>
                <span className="font-mono font-black text-amber-300 text-sm">{stage4Count}</span>
              </div>
            </div>

            {onSelectForSpawning && (
              <button
                type="button"
                onClick={() => onSelectForSpawning()}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-amber-950 font-black text-xs shadow-md hover:from-amber-300 hover:to-amber-400 transition-all flex items-center justify-center space-x-2"
              >
                <span>{language === 'en' ? "Launch Spawning Wizard" : "Ouvrir Assistant de Ponte"}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Tank History Mini Feed */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {language === 'en' ? "Active Females in Tank" : "Génitrices Présentes"}
            </h4>

            <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
              {tankStage4Females.slice(0, 6).map(f => (
                <div key={f.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-mono font-bold text-slate-900 block">{f.id}</span>
                    <span className="text-[10px] text-slate-400">
                      {f.averageWeightGrams}g • {f.certification}
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    f.gonadStage === 4 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                  }`}>
                    Stage {f.gonadStage || 1}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};