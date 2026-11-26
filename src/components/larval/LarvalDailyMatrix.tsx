// UNIMA Madagascar AMS
// Larval Rearing Daily Register & Emergency Chlorination Console
// Aligned with UNIMA Field Excel & Production Protocols:
// 1. Daily AM/M/F Volumetric Sampling (Active Motile, Moribund, Dead)
// 2. Digestive Tract Fullness (TD Index 0..4)
// 3. Invariable Survival Rate % from Locked Baseline
// 4. Live Microalgae Photobioreactor Dosage Formula
// 5. Emergency Chlorination Biosafety Lockout

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { LarvalDailyRecord, Tank, CertificationStream } from '../../types/aquaculture';
import { formatCount, formatNumber, formatPercent } from '../../utils/formatters';
import { 
  Building2, 
  Layers, 
  Activity, 
  FlaskConical, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Save, 
  Droplets,
  Plus,
  GitFork,
  X,
  Lock
} from 'lucide-react';
import { LarvalInceptionModal } from './LarvalInceptionModal';
import { LarvalTransferModal } from './LarvalTransferModal';

interface Props {
  onOpenTransfer?: () => void;
}

const STAGES = ['Z1', 'Z2', 'Z3', '(M1)', 'M1', 'M2', 'M3', 'PL1', 'PL2', 'PL3', 'PL4', 'PL5', 'PL6'];

export const LarvalDailyMatrix: React.FC<Props> = ({ onOpenTransfer }) => {
  const { 
    tanks, 
    larvalDailyRecords, 
    addLarvalDailyRecord, 
    triggerTankChlorination, 
    selectedDateStr,
    batches
  } = useMockStore();

  const { language } = useLanguage();

  const larvalTanks = tanks.filter(t => t.areaId === 'LARVAL');
  const [selectedTankId, setSelectedTankId] = useState<string>(larvalTanks[0]?.id || 'EL_12');

  const selectedTank = larvalTanks.find(t => t.id === selectedTankId) || larvalTanks[0];
  const activeBatch = selectedTank?.currentBatchId ? batches.find(b => b.id === selectedTank.currentBatchId) : null;
  const existingRecord = larvalDailyRecords.find(r => r.tankId === selectedTankId && r.date === selectedDateStr);

  // Form states
  const [stadeMajoritaire, setStadeMajoritaire] = useState<string>(existingRecord?.stadeMajoritaire || 'Z1');
  const [lockedNbInput, setLockedNbInput] = useState<number>(existingRecord?.lockedNbInput || activeBatch?.lockedBaselineInput || 2890000);
  const [nbEstimated, setNbEstimated] = useState<number>(existingRecord?.nbEstimated || activeBatch?.currentEstimatedStock || 2890000);
  
  // Volumetric Sampling Triplet (AM, M, F)
  const [sampleVolumeMl, setSampleVolumeMl] = useState<number>(existingRecord?.sampleVolumeMl || 50);
  const [sampleActiveMotileCount, setSampleActiveMotileCount] = useState<number>(existingRecord?.sampleActiveMotileCount || 94);
  const [sampleMoribundWeakCount, setSampleMoribundWeakCount] = useState<number>(existingRecord?.sampleMoribundWeakCount || 4);
  const [sampleDeadCount, setSampleDeadCount] = useState<number>(existingRecord?.sampleDeadCount || 2);

  // Gut Fullness Index (TD 0..4)
  const [gutFullnessGrade, setGutFullnessGrade] = useState<0 | 1 | 2 | 3 | 4>(existingRecord?.gutFullnessGrade || 4);

  // Water & Environment
  const [waterRenewalPct, setWaterRenewalPct] = useState<number>(existingRecord?.waterRenewalPct || 30);
  const [temperatureC, setTemperatureC] = useState<number>(existingRecord?.temperatureC || 29.2);
  const [salinityPsu, setSalinityPsu] = useState<number>(existingRecord?.salinityPsu || 33.0);
  const [ph, setPh] = useState<number>(existingRecord?.ph || 8.15);
  const [doPercentSat, setDoPercentSat] = useState<number>(existingRecord?.doPercentSat || 96.0);

  // Live Algae & Artemia
  const [algaeTargetCellsPerMl, setAlgaeTargetCellsPerMl] = useState<number>(existingRecord?.algaeTargetCellsPerMl || 25);
  const [algaeLarvalTankCellsPerMl, setAlgaeLarvalTankCellsPerMl] = useState<number>(existingRecord?.algaeLarvalTankCellsPerMl || 0);
  const [algaeBioreactorCellsPerMl, setAlgaeBioreactorCellsPerMl] = useState<number>(existingRecord?.algaeBioreactorCellsPerMl || 1000000);
  const [artemiaLitersAdded, setArtemiaLitersAdded] = useState<number>(existingRecord?.artemiaLitersAdded || 15);
  const [technician, setTechnician] = useState<string>(existingRecord?.technician || 'Aina Shift Technician');
  const [observations, setObservations] = useState<string>(existingRecord?.observations || 'Transition carnivore amorcée. Nage vigoureuse.');

  // Modals state
  const [showInceptionModal, setShowInceptionModal] = useState<boolean>(false);
  const [showTransferModal, setShowTransferModal] = useState<boolean>(false);
  const [showChlorinationModal, setShowChlorinationModal] = useState<boolean>(false);
  const [chlorinationReason, setChlorinationReason] = useState<string>('');
  const [notification, setNotification] = useState<string | null>(null);

  // Switch tank
  const handleTankChange = (tankId: string) => {
    setSelectedTankId(tankId);
    const rec = larvalDailyRecords.find(r => r.tankId === tankId && r.date === selectedDateStr);
    const targetTank = larvalTanks.find(t => t.id === tankId);
    const batch = targetTank?.currentBatchId ? batches.find(b => b.id === targetTank.currentBatchId) : null;

    if (rec) {
      setStadeMajoritaire(rec.stadeMajoritaire);
      setLockedNbInput(rec.lockedNbInput);
      setNbEstimated(rec.nbEstimated);
      setSampleActiveMotileCount(rec.sampleActiveMotileCount);
      setSampleMoribundWeakCount(rec.sampleMoribundWeakCount);
      setSampleDeadCount(rec.sampleDeadCount);
      setGutFullnessGrade(rec.gutFullnessGrade);
      setWaterRenewalPct(rec.waterRenewalPct);
      setDoPercentSat(rec.doPercentSat);
    } else if (batch) {
      setLockedNbInput(batch.lockedBaselineInput);
      setNbEstimated(batch.currentEstimatedStock);
      setStadeMajoritaire(batch.currentStadeMajoritaire || 'Z1');
    }
  };

  // Calculations
  const tankVolumeLiters = (selectedTank?.volumeM3 || 15) * 1000;
  const survivalPct = lockedNbInput > 0 ? Math.round((nbEstimated / lockedNbInput) * 10000) / 100 : 100;
  const sampleTotal = sampleActiveMotileCount + sampleMoribundWeakCount + sampleDeadCount;
  const sampleHealthPct = sampleTotal > 0 ? Math.round((sampleActiveMotileCount / sampleTotal) * 100) : 100;

  // Live Algae Formula from UNIMA Excel: Deficit * Volume / BioreactorDensity
  const concentrationDeficit = Math.max(0, algaeTargetCellsPerMl - algaeLarvalTankCellsPerMl);
  const calculatedAlgaeLiters = algaeBioreactorCellsPerMl > 0
    ? Math.round(((concentrationDeficit * tankVolumeLiters) / algaeBioreactorCellsPerMl) * 10) / 10
    : 0;

  // Handle Save
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    addLarvalDailyRecord({
      tankId: selectedTankId,
      batchCode: activeBatch?.code || '2026_02/BIO/0002',
      date: selectedDateStr,
      time: '08:00',
      quality: activeBatch?.certification || 'BIO',
      productionStage: 'Larvaire',
      daysInTank: selectedTank?.daysInTank || 2,
      stadeMajoritaire,
      lockedNbInput,
      nbEstimated,
      sampleVolumeMl,
      sampleActiveMotileCount,
      sampleMoribundWeakCount,
      sampleDeadCount,
      gutFullnessGrade,
      temperatureC,
      salinityPsu,
      ph,
      doPercentSat,
      waterRenewalPct,
      algaeTargetCellsPerMl,
      algaeLarvalTankCellsPerMl,
      algaeBioreactorCellsPerMl,
      artemiaBrand: 'INVE Sep-Art',
      artemiaConeId: 'ART_02',
      artemiaIncubationHours: 16,
      artemiaLitersAdded,
      microbioYellowColonies: 110,
      microbioGreenColonies: 12,
      observations,
      technician
    });

    setNotification(language === 'en' ? `Larval daily log saved! Survival: ${survivalPct}%, Algae: ${calculatedAlgaeLiters}L.` : `Enregistré! Survie: ${survivalPct}%.`);
    setTimeout(() => setNotification(null), 4000);
  };

  // Handle Chlorination Emergency Trigger
  const handleChlorinationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chlorinationReason.trim()) return;

    triggerTankChlorination(selectedTankId, chlorinationReason, technician);
    setShowChlorinationModal(false);
    setChlorinationReason('');
    setNotification(language === 'en' ? `EMERGENCY CHLORINATION EXECUTED: Tank ${selectedTankId} terminated & locked.` : `CHLORATION EXÉCUTÉE: Bac ${selectedTankId} fermé.`);
    setTimeout(() => setNotification(null), 6000);
  };

  const isTankChlorinated = selectedTank?.isChlorinated || selectedTank?.status === 'CLOSED';

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-ocean-700">
              {language === 'en' ? "Larval Rearing (Zoea ➔ Mysis ➔ Post-Larvae)" : "Élevage Larvaire (Zoea ➔ Mysis ➔ Post-Larves)"}
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-1">
            {language === 'en' ? "Larval Daily Register & Quality Control Console" : "Registre Quotidien Larvaire & Contrôle Qualité"}
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            {language === 'en' 
              ? "Tracks AM/M/F volumetric counts, gut fullness (TD), live algae bioreactor dosage, and locked survival baseline."
              : "Suivi AM/M/F, réplétion digestive (TD), microalgues bioréacteur et dénominateur invariable."}
          </p>
        </div>

        {/* Tank Selector Tabs & Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {larvalTanks.map(t => (
            <button
              key={t.id}
              onClick={() => handleTankChange(t.id)}
              className={`px-3 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center space-x-1.5 ${
                selectedTankId === t.id
                  ? 'bg-ocean-600 text-white shadow-md shadow-ocean-600/25 ring-2 ring-ocean-200'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <span>{t.shortCode}</span>
              {t.isChlorinated && <span className="w-2 h-2 rounded-full bg-rose-400" />}
            </button>
          ))}

          <button
            onClick={() => setShowInceptionModal(true)}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm hover:from-emerald-700 hover:to-teal-700 flex items-center space-x-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{language === 'en' ? "Incept Batch" : "Ensemencer"}</span>
          </button>

          <button
            onClick={() => setShowTransferModal(true)}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-white text-ocean-700 border border-ocean-300 hover:bg-ocean-50 shadow-xs flex items-center space-x-1"
          >
            <GitFork className="w-3.5 h-3.5" />
            <span>{language === 'en' ? "Transfer / Group" : "Transfert / Regroupement"}</span>
          </button>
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

      {/* Tank Chlorinated Quarantine Alert Banner */}
      {isTankChlorinated && (
        <div className="p-5 rounded-3xl bg-rose-50 border-2 border-rose-400 text-rose-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pulse">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-rose-600 text-white rounded-2xl">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-black text-sm uppercase tracking-wide text-rose-900">
                {language === 'en' ? "TANK QUARANTINED UNDER EMERGENCY CHLORINATION" : "BAC EN QUARANTAINE — PROTOCOLE DE CHLORATION"}
              </h4>
              <p className="text-xs text-rose-800 mt-0.5">
                {selectedTank?.chlorinationReason || "Pathogen contamination or lethal mortality detected. Tank population terminated to prevent cross-facility spread."}
              </p>
            </div>
          </div>
          <span className="px-3 py-1 bg-rose-200 text-rose-900 rounded-xl font-mono font-bold text-xs">
            STATUS: CLOSED
          </span>
        </div>
      )}

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
            {language === 'en' ? "Current Larval Population" : "Population Présente"}
          </span>
          <div className="text-2xl font-black text-slate-900 font-mono mt-1">
            {(nbEstimated / 1000).toFixed(0)}k <span className="text-xs text-slate-500 font-sans font-bold">animals</span>
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">
            Density: {(nbEstimated / tankVolumeLiters).toFixed(1)} larvae/L
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block flex items-center justify-between">
            <span>{language === 'en' ? "Invariable Survival Rate" : "Taux de Survie Réel"}</span>
            <Lock className="w-3 h-3 text-amber-500" />
          </span>
          <div className="text-2xl font-black text-emerald-700 font-mono mt-1">
            {survivalPct}%
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">
            Baseline: {(lockedNbInput / 1000).toFixed(0)}k Nii (Locked)
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
            {language === 'en' ? "Sample Health (AM / Total)" : "Santé Échantillon (AM)"}
          </span>
          <div className="text-2xl font-black text-ocean-700 font-mono mt-1">
            {sampleHealthPct}% <span className="text-xs text-slate-500 font-sans font-bold">AM</span>
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">
            {sampleActiveMotileCount} AM • {sampleMoribundWeakCount} Weak • {sampleDeadCount} Dead
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
            {language === 'en' ? "Gut Fullness (TD) Index" : "Indice Réplétion Digestive (TD)"}
          </span>
          <div className="text-2xl font-black text-amber-600 font-mono mt-1">
            Grade {gutFullnessGrade} <span className="text-xs text-slate-500 font-sans font-bold">({gutFullnessGrade * 25}%)</span>
          </div>
          <span className="text-[10px] text-amber-700 font-bold mt-1 block">
            {gutFullnessGrade === 4 ? (language === 'en' ? "Optimal Dark Digestive Line" : "Cordon digestif plein 100%") : (language === 'en' ? "Under-fed" : "Sous-alimenté")}
          </span>
        </div>
      </div>

      {/* Main Grid: Form Left, Biosafety & Chlorination Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-2 space-y-6">
          {/* Section 1: Biological Progression & Triplet Sampling */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center space-x-2">
              <Activity className="w-4 h-4 text-cyan-600" />
              <span>{language === 'en' ? "1. Stage Progression & AM/M/F Volumetric Sampling" : "1. Stade Biologique & Échantillonnage AM/M/F"}</span>
            </h3>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1.5">
                {language === 'en' ? "Majority Stage (Stade Majoritaire)" : "Stade Majoritaire"}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {STAGES.map(st => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStadeMajoritaire(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                      stadeMajoritaire === st
                        ? 'bg-ocean-600 text-white shadow-xs ring-2 ring-ocean-200'
                        : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Volumetric Triplet Sampling */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-slate-800 block">
                {language === 'en' ? "Daily Microscopic Volumetric Counting (50 mL Beaker)" : "Comptage Volumétrique Sous Loupe (Éprouvette 50 mL)"}
              </span>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-emerald-800 mb-1">
                    AM — {language === 'en' ? "Active Motile" : "Actif Mobile"}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={sampleActiveMotileCount}
                    onChange={e => setSampleActiveMotileCount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-center text-xs font-mono font-black border border-emerald-300 rounded-xl bg-emerald-50 text-emerald-950"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-amber-800 mb-1">
                    M — {language === 'en' ? "Moribund / Weak" : "Moribond / Faible"}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={sampleMoribundWeakCount}
                    onChange={e => setSampleMoribundWeakCount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-center text-xs font-mono font-black border border-amber-300 rounded-xl bg-amber-50 text-amber-950"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-rose-800 mb-1">
                    F — {language === 'en' ? "Dead / Bottoms" : "Fonds / Morts"}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={sampleDeadCount}
                    onChange={e => setSampleDeadCount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-center text-xs font-mono font-black border border-rose-300 rounded-xl bg-rose-50 text-rose-950"
                  />
                </div>
              </div>

              {/* Sample Microscopic Summary (From Field Transcript) */}
              <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                <div className="p-2 bg-white rounded-xl border border-slate-200 text-center">
                  <span className="text-[10px] text-slate-400 block font-bold">
                    {language === 'en' ? "Sample Total" : "Total Échantillon"}
                  </span>
                  <span className="font-mono font-black text-slate-800">
                    {formatCount(sampleActiveMotileCount + sampleMoribundWeakCount + sampleDeadCount)}
                  </span>
                </div>
                <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-200 text-center">
                  <span className="text-[10px] text-emerald-700 block font-bold">
                    {language === 'en' ? "Sample Survival Rate" : "Survie Échantillon"}
                  </span>
                  <span className="font-mono font-black text-emerald-800">
                    {formatPercent(
                      (sampleActiveMotileCount + sampleMoribundWeakCount + sampleDeadCount) > 0
                        ? (sampleActiveMotileCount / (sampleActiveMotileCount + sampleMoribundWeakCount + sampleDeadCount)) * 100
                        : 100
                    )}
                  </span>
                </div>
                <div className="p-2 bg-rose-50 rounded-xl border border-rose-200 text-center">
                  <span className="text-[10px] text-rose-700 block font-bold">
                    {language === 'en' ? "Dead Count (F)" : "Morts Constatés (F)"}
                  </span>
                  <span className="font-mono font-black text-rose-800">
                    {formatCount(sampleDeadCount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Gut Fullness (TD) Scoring */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                {language === 'en' ? "Digestive Tract Fullness (TD Grade 0 to 4)" : "Réplétion du Tube Digestif (TD 0 à 4)"}
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[0, 1, 2, 3, 4].map(g => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGutFullnessGrade(g as any)}
                    className={`py-2 px-1 text-center rounded-xl text-xs font-bold border transition-all ${
                      gutFullnessGrade === g
                        ? 'bg-amber-500 text-white shadow-xs ring-2 ring-amber-200'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span>TD {g}</span>
                    <span className="block text-[9px] opacity-80">{g * 25}%</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 2: Water Renewal & Microalgae Photobioreactor Feed */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center space-x-2">
              <FlaskConical className="w-4 h-4 text-emerald-600" />
              <span>{language === 'en' ? "2. Water Renewal & Live Feeds (Algae & Artemia)" : "2. Renouvellement d'Eau & Microalgues Bioréacteur"}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  {language === 'en' ? "Water Renewal (%)" : "Taux Renouvellement (%)"}
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="range"
                    min={1}
                    max={100}
                    value={waterRenewalPct}
                    onChange={e => setWaterRenewalPct(Number(e.target.value))}
                    className="flex-1"
                  />
                  <span className="font-mono font-bold text-xs w-10 text-right">{waterRenewalPct}%</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  {language === 'en' ? "Target Algae (c/mm³)" : "Cible Algues (c/mm³)"}
                </label>
                <input
                  type="number"
                  value={algaeTargetCellsPerMl}
                  onChange={e => setAlgaeTargetCellsPerMl(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  {language === 'en' ? "Algae to Transfer (L)" : "Volume Algues à Transférer"}
                </label>
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 font-mono font-black text-xs text-emerald-900 flex items-center justify-between">
                  <span>ALG_01:</span>
                  <span>{calculatedAlgaeLiters} Litres</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">Temp (°C)</label>
                <input
                  type="number"
                  step={0.1}
                  value={temperatureC}
                  onChange={e => setTemperatureC(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-xs font-mono border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">Salinity (PSU)</label>
                <input
                  type="number"
                  step={0.5}
                  value={salinityPsu}
                  onChange={e => setSalinityPsu(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-xs font-mono border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">pH</label>
                <input
                  type="number"
                  step={0.05}
                  value={ph}
                  onChange={e => setPh(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-xs font-mono border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">DO (% Sat)</label>
                <input
                  type="number"
                  value={doPercentSat}
                  onChange={e => setDoPercentSat(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 text-xs font-mono border rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isTankChlorinated}
              className={`px-6 py-3 rounded-2xl font-bold text-xs shadow-md transition-all flex items-center space-x-2 ${
                isTankChlorinated 
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-ocean-600 to-cyan-600 text-white hover:from-ocean-700 hover:to-cyan-700'
              }`}
            >
              <Save className="w-4 h-4" />
              <span>{language === 'en' ? "Commit Larval Daily Registration" : "Enregistrer Suivi Larvaire"}</span>
            </button>
          </div>
        </form>

        {/* Right Col: Biosafety & Emergency Chlorination Safety Gate */}
        <div className="space-y-6">
          {/* Emergency Chlorination Card */}
          <div className="bg-gradient-to-br from-rose-900 to-slate-900 text-white p-6 rounded-3xl shadow-lg border border-rose-800/50 space-y-4">
            <div className="flex items-center space-x-2 text-rose-300">
              <ShieldAlert className="w-5 h-5 text-rose-400" />
              <span className="text-xs font-black uppercase tracking-wider">
                {language === 'en' ? "Emergency Biosafety Protocol" : "Sécurité Sanitaire d'Urgence"}
              </span>
            </div>

            <h3 className="text-base font-black leading-tight">
              {language === 'en' ? "Emergency Tank Chlorination Gate" : "Portail de Chloration d'Urgence"}
            </h3>

            <p className="text-xs text-rose-100/80 leading-relaxed">
              {language === 'en' 
                ? "In accordance with UNIMA biosafety rules, in case of pathogen bloom (luminous vibriosis) or irreversible crash, triggering chlorination terminates the population and permanently locks the tank to prevent facility contamination."
                : "Règle UNIMA : En cas de vibriose luminescente ou crash, la chloration détruit le bac et le verrouille immédiatement."}
            </p>

            <button
              type="button"
              disabled={isTankChlorinated}
              onClick={() => setShowChlorinationModal(true)}
              className={`w-full py-3 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center space-x-2 ${
                isTankChlorinated
                  ? 'bg-rose-950/60 text-rose-400 cursor-not-allowed border border-rose-800'
                  : 'bg-rose-600 hover:bg-rose-500 text-white shadow-md shadow-rose-900/50 hover:shadow-lg'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              <span>
                {isTankChlorinated 
                  ? (language === 'en' ? "Tank Already Chlorinated (CLOSED)" : "Bac Déjà Chloré (FERMÉ)")
                  : (language === 'en' ? "Execute Chlorination Protocol" : "Déclencher la Chloration")}
              </span>
            </button>
          </div>

          {/* Active Batch & Production Traceability Specs */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {language === 'en' ? "Batch Traceability Blueprint" : "Spécification Traçabilité"}
            </h4>

            <div className="space-y-2 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between">
                <span className="text-slate-500">{language === 'en' ? "Batch Code:" : "Code Lot :"}</span>
                <span className="font-mono font-bold text-slate-900">{activeBatch?.code || '2026_02/BIO/0002'}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between">
                <span className="text-slate-500">{language === 'en' ? "Locked Baseline Input:" : "Base Verrouillée :"}</span>
                <span className="font-mono font-bold text-amber-700">{formatCount(lockedNbInput)} Nii</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between">
                <span className="text-slate-500">{language === 'en' ? "Quality Stream:" : "Filière Qualité :"}</span>
                <span className="font-bold text-emerald-700">{activeBatch?.certification || 'BIO'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Chlorination Confirmation Modal */}
      {showChlorinationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border-2 border-rose-500 overflow-hidden animate-fadeIn">
            <div className="bg-rose-600 p-5 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-amber-300" />
                <h3 className="font-black text-sm uppercase">
                  {language === 'en' ? "CONFIRM EMERGENCY CHLORINATION" : "CONFIRMATION DE CHLORATION D'URGENCE"}
                </h3>
              </div>
              <button onClick={() => setShowChlorinationModal(false)} className="text-white/80 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleChlorinationSubmit} className="p-6 space-y-4">
              <p className="text-xs text-rose-900 font-bold bg-rose-50 p-3 rounded-xl border border-rose-200">
                {language === 'en' 
                  ? "CRITICAL WARNING: This action is permanent. All larvae in this tank will be terminated and the tank status will be locked to CLOSED with an emergency QA incident log."
                  : "ATTENTION : Action irréversible. Le stock sera anéanti et le bac verrouillé en état FERMÉ avec ouverture d'un ticket d'incident qualité."}
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {language === 'en' ? "Mandatory Biosafety Reason / Clinical Trigger" : "Motif Obligatoire de Sécurité Biologique"}
                </label>
                <textarea
                  required
                  rows={3}
                  value={chlorinationReason}
                  onChange={e => setChlorinationReason(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-rose-300 rounded-xl focus:ring-2 focus:ring-rose-500"
                  placeholder={language === 'en' ? "e.g., Massive acute hepatopancreatic necrosis / Green Vibrio count exceeded critical bio-threshold..." : "Ex: Suspicion vibriose luminescente virulente..."}
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowChlorinationModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  {language === 'en' ? "Cancel" : "Annuler"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs shadow-md"
                >
                  {language === 'en' ? "Confirm & Chlorinate Tank" : "Confirmer la Chloration"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inception Modal */}
      <LarvalInceptionModal
        isOpen={showInceptionModal}
        onClose={() => setShowInceptionModal(false)}
      />

      {/* Transfer & Groupment Modal */}
      <LarvalTransferModal
        isOpen={showTransferModal}
        onClose={() => setShowTransferModal(false)}
      />
    </div>
  );
};