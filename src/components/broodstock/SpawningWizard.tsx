// UNIMA Madagascar AMS
// Spawning Wizard (FR-04: Female Spawning Selection, Overnight Monitoring & Return-to-Origin)
// 3-Step sequential workflow with locked origin tank, non-blocking monitoring, and volumetric egg sampling
// Clean English Default + French Toggle

import React, { useState, useMemo, useEffect } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { BroodstockFemale, SpawningRecord, SpawningOutcome } from '../../types/aquaculture';
import { formatCount } from '../../utils/formatters';
import { RING_COLORS } from './FemaleRegistry';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Lock,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  ArrowRight,
  ArrowLeft,
  Info,
  Calendar,
  Scale,
  Droplets,
  Calculator,
  User,
  ShieldCheck,
  Check,
  RotateCcw,
  Eye,
  AlertTriangle,
  Flame,
  ChevronRight,
} from 'lucide-react';

interface SpawningWizardProps {
  initialFemaleId?: string;
  initialStep?: 1 | 2 | 3;
  onClose?: () => void;
  onSpawningCompleted?: (recordId: string) => void;
}

interface CheckLogEntry {
  id: string;
  timestamp: string;
  behavior: string;
  spermatophore: 'INTACT' | 'LOST' | 'UNVERIFIED';
  waterFlow: 'OPTIMAL' | 'ADJUSTED' | 'CHECKED';
  notes: string;
}

export const SpawningWizard: React.FC<SpawningWizardProps> = ({
  initialFemaleId,
  initialStep = 1,
  onClose,
  onSpawningCompleted,
}) => {
  const {
    females,
    tanks,
    spawningRecords,
    currentPersona,
    recordSpawningSelection,
    completeSpawningOutcome,
  } = useMockStore();

  const { language } = useLanguage();

  // Wizard active step: 1 (Selection), 2 (Monitoring), 3 (Morning Outcome), 4 (Completed)
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(initialStep);

  // Active Spawning Record ID (for step 2 & 3)
  const [activeRecordId, setActiveRecordId] = useState<string | null>(null);

  // STEP 1 STATE: Evening Selection (~19:00)
  const [selectedFemaleId, setSelectedFemaleId] = useState<string>(initialFemaleId || '');
  const [selectedSpawningTankId, setSelectedSpawningTankId] = useState<string>('SP-01');
  const [selectionTime, setSelectionTime] = useState<string>(() => {
    const today = new Date().toISOString().split('T')[0];
    return `${today} 19:00`;
  });
  const [operatorName, setOperatorName] = useState<string>(currentPersona.name || 'Maturation Technician');
  const [selectionNotes, setSelectionNotes] = useState<string>(
    language === 'en' 
      ? 'Stage 4 female ready for spawning, spermatophore well anchored.' 
      : 'Femelle prête au Stade 4, spermatophore bien fixé.'
  );
  const [showAllActiveFemales, setShowAllActiveFemales] = useState<boolean>(false);
  const [colorFilterStep1, setColorFilterStep1] = useState<string>('ALL');

  // STEP 2 STATE: Overnight Monitoring (20:00 - 04:00)
  const [checkLogs, setCheckLogs] = useState<CheckLogEntry[]>([
    {
      id: 'chk-1',
      timestamp: '20:00',
      behavior: language === 'en' ? 'Female calm on bottom, normal acclimation' : 'Femelle calme au fond, acclimatation normale',
      spermatophore: 'INTACT',
      waterFlow: 'OPTIMAL',
      notes: language === 'en' ? 'Water flow set to 0.5 L/s, gentle aeration.' : 'Débit régulé à 0.5 L/s, bullage doux.',
    },
    {
      id: 'chk-2',
      timestamp: '22:30',
      behavior: language === 'en' ? 'Exploratory swimming along tank perimeter' : 'Nage exploratoire le long des parois',
      spermatophore: 'INTACT',
      waterFlow: 'OPTIMAL',
      notes: language === 'en' ? 'Infrared torch inspection performed.' : 'Contrôle visuel torche infrarouge effectué.',
    },
  ]);
  const [newCheckTime, setNewCheckTime] = useState<string>('01:30');
  const [newCheckBehavior, setNewCheckBehavior] = useState<string>(
    language === 'en' ? 'Vigorous pleopod beating (oviposition beginning)' : 'Battement vigoureux des pléopodes (Début ponte)'
  );
  const [newCheckSpermatophore, setNewCheckSpermatophore] = useState<'INTACT' | 'LOST' | 'UNVERIFIED'>('INTACT');
  const [newCheckWaterFlow, setNewCheckWaterFlow] = useState<'OPTIMAL' | 'ADJUSTED' | 'CHECKED'>('OPTIMAL');
  const [newCheckNotes, setNewCheckNotes] = useState<string>('');

  // STEP 3 STATE: Morning Outcome Logging (~05:00)
  const [outcome, setOutcome] = useState<'TOTAL_SPAWN' | 'PARTIAL_SPAWN' | 'NO_SPAWN'>('TOTAL_SPAWN');
  const [postSpawnWeight, setPostSpawnWeight] = useState<number>(195);
  const [eggsEstimate, setEggsEstimate] = useState<number>(450000);
  const [outcomeTime, setOutcomeTime] = useState<string>(() => {
    const today = new Date().toISOString().split('T')[0];
    return `${today} 05:15`;
  });

  // Return tank override state
  const [isOverrideReturnTank, setIsOverrideReturnTank] = useState<boolean>(false);
  const [overrideTankId, setOverrideTankId] = useState<string>('BM1.2');
  const [overrideReason, setOverrideReason] = useState<string>('');

  // Volumetric sampling calculator state
  const [showCalculator, setShowCalculator] = useState<boolean>(false);
  const [calcCollectorVolumeL, setCalcCollectorVolumeL] = useState<number>(100);
  const [calcBeakerSampleVolumeMl, setCalcBeakerSampleVolumeMl] = useState<number>(50);
  const [calcSampleEggsCount, setCalcSampleEggsCount] = useState<number>(225);

  // Success summary state
  const [completedSummary, setCompletedSummary] = useState<{
    recordId: string;
    femaleId: string;
    outcome: string;
    eggs: number;
    postWeight: number;
    returnTankId: string;
  } | null>(null);

  // If initialFemaleId was given and female is already in SPAWNING status, check if there's a pending record
  useEffect(() => {
    if (initialFemaleId) {
      setSelectedFemaleId(initialFemaleId);
      const pendingRecord = spawningRecords.find(
        (r) => r.femaleId === initialFemaleId && (r.outcome === 'PENDING' || r.typeOfSpawn === 'PENDING')
      );
      if (pendingRecord) {
        setActiveRecordId(pendingRecord.id);
        setCurrentStep(2);
      }
    }
  }, [initialFemaleId, spawningRecords]);

  // Selected female object
  const selectedFemale = useMemo(() => {
    return females.find((f) => f.id === selectedFemaleId) || null;
  }, [females, selectedFemaleId]);

  // Update post spawn weight default when selected female changes
  useEffect(() => {
    if (selectedFemale) {
      const weight = selectedFemale.weightGrams || selectedFemale.averageWeightGrams || 95;
      const estimatedPost = Math.round(weight * 0.91);
      setPostSpawnWeight(estimatedPost);
      setOverrideTankId(selectedFemale.originalMaturationTankId || selectedFemale.currentTankId);
    }
  }, [selectedFemale]);

  // Active record object (for Step 2 and 3)
  const activeRecord = useMemo(() => {
    if (activeRecordId) {
      return spawningRecords.find((r) => r.id === activeRecordId) || null;
    }
    return spawningRecords.find((r) => r.outcome === 'PENDING' || r.typeOfSpawn === 'PENDING') || null;
  }, [spawningRecords, activeRecordId]);

  // Active female being monitored / evaluated
  const currentOperatingFemale = useMemo(() => {
    if (activeRecord) {
      return females.find((f) => f.id === activeRecord.femaleId) || selectedFemale;
    }
    return selectedFemale;
  }, [activeRecord, females, selectedFemale]);

  // List of eligible females for Step 1
  const eligibleFemales = useMemo(() => {
    return females.filter((f) => {
      if (colorFilterStep1 !== 'ALL' && f.ringColor !== colorFilterStep1) {
        return false;
      }
      if (showAllActiveFemales) {
        return f.status === 'ACTIVE';
      }
      return f.gonadStage === 4 && f.status === 'ACTIVE';
    });
  }, [females, showAllActiveFemales, colorFilterStep1]);

  // Available individual spawning tanks
  const spawningTanks = useMemo(() => {
    const found = tanks.filter((t) => t.areaId === 'SPAWNING');
    if (found.length > 0) return found;
    return [
      { id: 'SP-01', name: 'SP-01 — Individual Spawning Tank 1', status: 'ACTIVE' },
      { id: 'SP-02', name: 'SP-02 — Individual Spawning Tank 2', status: 'ACTIVE' },
      { id: 'SP-03', name: 'SP-03 — Individual Spawning Tank 3', status: 'ACTIVE' },
      { id: 'SP-04', name: 'SP-04 — Individual Spawning Tank 4', status: 'ACTIVE' },
    ];
  }, [tanks]);

  // Volumetric formula result
  const calculatedEggs = useMemo(() => {
    if (calcBeakerSampleVolumeMl <= 0) return 0;
    const totalMl = calcCollectorVolumeL * 1000;
    const concentrationPerMl = calcSampleEggsCount / calcBeakerSampleVolumeMl;
    return Math.round(concentrationPerMl * totalMl);
  }, [calcCollectorVolumeL, calcBeakerSampleVolumeMl, calcSampleEggsCount]);

  // Handle Step 1 Submit: Record evening female selection
  const handleConfirmSelection = () => {
    if (!selectedFemale) return;

    const record = recordSpawningSelection(
      selectedFemale.id,
      selectedSpawningTankId,
      operatorName
    );

    if (record) {
      setActiveRecordId(record.id);
    }
    setCurrentStep(2);
  };

  // Handle Step 2: Add overnight check
  const handleAddCheckLog = () => {
    const newEntry: CheckLogEntry = {
      id: `chk-${Date.now()}`,
      timestamp: newCheckTime,
      behavior: newCheckBehavior,
      spermatophore: newCheckSpermatophore,
      waterFlow: newCheckWaterFlow,
      notes: newCheckNotes,
    };
    setCheckLogs([...checkLogs, newEntry]);
    setNewCheckNotes('');
  };

  // Handle Step 3 Submit: Complete morning outcome
  const handleCompleteSpawning = () => {
    const femaleId = currentOperatingFemale?.id || selectedFemaleId;
    if (!femaleId) return;

    const finalReturnTank = isOverrideReturnTank
      ? overrideTankId
      : currentOperatingFemale?.originalMaturationTankId || currentOperatingFemale?.currentTankId || 'BM1.1';

    const recordId = activeRecord?.id || `SPWN-${Date.now().toString().slice(-4)}`;

    completeSpawningOutcome(
      recordId,
      outcome,
      Number(postSpawnWeight),
      outcome === 'NO_SPAWN' ? 0 : Number(eggsEstimate),
      finalReturnTank
    );

    // Trigger celebration confetti on success
    if (outcome === 'TOTAL_SPAWN') {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore
      }
    }

    setCompletedSummary({
      recordId,
      femaleId,
      outcome,
      eggs: outcome === 'NO_SPAWN' ? 0 : Number(eggsEstimate),
      postWeight: Number(postSpawnWeight),
      returnTankId: finalReturnTank,
    });

    setCurrentStep(4);
    if (onSpawningCompleted) {
      onSpawningCompleted(recordId);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden max-w-5xl mx-auto">
      {/* Top Banner & Header */}
      <div className="bg-gradient-to-r from-ocean-700 via-ocean-800 to-slate-900 text-white px-6 py-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white/10 backdrop-blur-xs border border-white/20">
              <Sparkles className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-ocean-500/30 text-ocean-100 border border-ocean-400/30">
                  FR-04 Workflow
                </span>
                <span className="text-xs text-ocean-200">
                  {language === 'en' ? "Broodstock Center — Spawning Induction" : "Centre Géniteurs — Maturation & Ponte"}
                </span>
              </div>
              <h2 className="text-xl font-black tracking-tight mt-0.5">
                {language === 'en' ? "Individual Spawning Induction Wizard" : "Assistant de Ponte Individuelle (Spawning Wizard)"}
              </h2>
            </div>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/15 transition-colors"
              title="Close"
            >
              <XCircle className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Wizard Steps Progress Indicator */}
        <div className="mt-6 grid grid-cols-3 gap-2">
          {/* Step 1 Tab */}
          <button
            onClick={() => setCurrentStep(1)}
            disabled={currentStep === 4}
            className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
              currentStep === 1
                ? 'bg-white text-slate-900 border-white shadow-lg'
                : currentStep > 1
                ? 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                : 'bg-white/5 text-white/50 border-white/10'
            }`}
          >
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs ${
                currentStep === 1
                  ? 'bg-ocean-600 text-white'
                  : currentStep > 1
                  ? 'bg-emerald-500 text-white'
                  : 'bg-white/20 text-white/70'
              }`}
            >
              {currentStep > 1 ? <Check className="w-4 h-4" /> : '1'}
            </div>
            <div className="truncate">
              <p className="text-xs font-bold leading-tight truncate">
                {language === 'en' ? "Evening Selection" : "Sélection Soirée"}
              </p>
              <p className="text-[10px] opacity-80 leading-tight">~19:00 (Selection)</p>
            </div>
          </button>

          {/* Step 2 Tab */}
          <button
            onClick={() => {
              if (activeRecord || currentOperatingFemale) setCurrentStep(2);
            }}
            disabled={currentStep === 4 || (!activeRecord && !selectedFemale)}
            className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
              currentStep === 2
                ? 'bg-white text-slate-900 border-white shadow-lg'
                : currentStep > 2
                ? 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                : 'bg-white/5 text-white/50 border-white/10'
            }`}
          >
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs ${
                currentStep === 2
                  ? 'bg-ocean-600 text-white'
                  : currentStep > 2
                  ? 'bg-emerald-500 text-white'
                  : 'bg-white/20 text-white/70'
              }`}
            >
              {currentStep > 2 ? <Check className="w-4 h-4" /> : '2'}
            </div>
            <div className="truncate">
              <p className="text-xs font-bold leading-tight truncate">
                {language === 'en' ? "Overnight Checks" : "Suivi Nocturne"}
              </p>
              <p className="text-[10px] opacity-80 leading-tight">20:00 - 04:00 (Monitoring)</p>
            </div>
          </button>

          {/* Step 3 Tab */}
          <button
            onClick={() => {
              if (activeRecord || currentOperatingFemale) setCurrentStep(3);
            }}
            disabled={currentStep === 4 || (!activeRecord && !selectedFemale)}
            className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
              currentStep === 3
                ? 'bg-white text-slate-900 border-white shadow-lg'
                : currentStep > 3
                ? 'bg-white/10 text-white border-white/20'
                : 'bg-white/5 text-white/50 border-white/10'
            }`}
          >
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs ${
                currentStep === 3
                  ? 'bg-ocean-600 text-white'
                  : currentStep === 4
                  ? 'bg-emerald-500 text-white'
                  : 'bg-white/20 text-white/70'
              }`}
            >
              {currentStep === 4 ? <Check className="w-4 h-4" /> : '3'}
            </div>
            <div className="truncate">
              <p className="text-xs font-bold leading-tight truncate">
                {language === 'en' ? "Morning Outcome" : "Bilan Matinal"}
              </p>
              <p className="text-[10px] opacity-80 leading-tight">~05:00 & Return Tank</p>
            </div>
          </button>
        </div>
      </div>

      {/* Main Wizard Content Area */}
      <div className="p-6">
        {/* STEP 1: EVENING SELECTION (~19:00) */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <span>
                  {language === 'en' 
                    ? "Step 1: Evening Female Selection (~19:00)" 
                    : "Étape 1 : Sélection Soirée ~19:00 (Evening Female Selection)"}
                </span>
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                {language === 'en'
                  ? "Select an elite female spawner at Stage 4 (ovarian lobes fully developed) and assign her to an individual spawning tank. Her original maturation tank will be locked as the return destination."
                  : "Choisissez une femelle mature au Stade 4 prête pour la ponte, et assignez-lui un bac de ponte individuel. Son bac d'origine sera verrouillé."}
              </p>
            </div>

            {/* Color Filter & Active Toggle */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-700">
                  {language === 'en' ? "Filter by Ring Color:" : "Filtrer par Bague :"}
                </span>
                <button
                  onClick={() => setColorFilterStep1('ALL')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    colorFilterStep1 === 'ALL'
                      ? 'bg-slate-800 text-white'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {language === 'en' ? "All" : "Toutes"}
                </button>
                {Object.keys(RING_COLORS).map((cKey) => {
                  const cfg = RING_COLORS[cKey];
                  const isSel = colorFilterStep1 === cKey;
                  return (
                    <button
                      key={cKey}
                      onClick={() => setColorFilterStep1(cKey)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all border ${
                        isSel
                          ? `${cfg.ringBg} ${cfg.ringText} ${cfg.badgeBorder} shadow-xs`
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${cfg.dotColor}`} />
                      <span>{cKey}</span>
                    </button>
                  );
                })}
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showAllActiveFemales}
                  onChange={(e) => setShowAllActiveFemales(e.target.checked)}
                  className="rounded text-ocean-600 focus:ring-ocean-500"
                />
                <span>
                  {language === 'en' 
                    ? `Show Stages 1-3 (${females.filter((f) => f.status === 'ACTIVE').length} active)`
                    : `Afficher aussi les stades 1-3 (${females.filter((f) => f.status === 'ACTIVE').length} actives)`}
                </span>
              </label>
            </div>

            {/* Females Selection Cards List */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                {language === 'en' ? `Available Females (${eligibleFemales.length}):` : `Femelles Disponibles (${eligibleFemales.length}) :`}
              </label>

              {eligibleFemales.length === 0 ? (
                <div className="rounded-xl border-2 border-dashed border-slate-200 p-8 text-center text-slate-500">
                  <AlertCircle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-800">
                    {language === 'en' ? "No Stage 4 females found with active filters." : "Aucune femelle au Stade 4 trouvée avec les filtres actuels."}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[340px] overflow-y-auto pr-1">
                  {eligibleFemales.map((female) => {
                    const colorKey = female.ringColor || female.eyetagColor || 'NO';
                    const ringCfg = RING_COLORS[colorKey] || RING_COLORS.NO;
                    const isSelected = selectedFemaleId === female.id;
                    const isStage4 = female.gonadStage === 4;

                    return (
                      <div
                        key={female.id}
                        onClick={() => setSelectedFemaleId(female.id)}
                        className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'border-ocean-600 bg-ocean-50/70 shadow-md ring-2 ring-ocean-200'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div
                              className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-black border ${ringCfg.ringBg} ${ringCfg.ringText} ${ringCfg.badgeBorder}`}
                            >
                              <span className="w-2 h-2 rounded-full bg-white" />
                              <span>{female.ringColor}-{female.ringNumber}</span>
                            </div>
                            <div>
                              <p className="text-xs font-extrabold text-slate-900 leading-none">
                                {female.id}
                              </p>
                              <p className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[180px]">
                                {female.family}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {isStage4 ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                                {language === 'en' ? "Stage 4 ★" : "Stade 4 ★"}
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
                                Stage {female.gonadStage}
                              </span>
                            )}
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                isSelected
                                  ? 'border-ocean-600 bg-ocean-600 text-white'
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
                              {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600">
                          <span>
                            {language === 'en' ? "Tank:" : "Bac :"} <strong className="text-slate-800">{female.currentTankId}</strong>
                          </span>
                          <span>
                            {language === 'en' ? "Weight:" : "Poids :"} <strong className="text-slate-800">{female.weightGrams} g</strong>
                          </span>
                          <span>
                            {language === 'en' ? "Spawns:" : "Pontes :"} <strong className="text-slate-800">{female.spawningHistoryCount}</strong>
                          </span>
                          <span>
                            {language === 'en' ? "Last Molt:" : "Dernière Mue :"} <strong className="text-slate-800">{female.lastMoltDate}</strong>
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Selected Female Locked Origin Tank Callout */}
            {selectedFemale && (
              <div className="bg-ocean-50 border-2 border-ocean-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fadeIn">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-ocean-600 text-white rounded-xl shadow-xs mt-0.5">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                      <span>{language === 'en' ? "Origin Tank Locked as Default Return:" : "Bac d'Origine Verrouillé pour Retour :"}</span>
                      <span className="font-mono text-ocean-700 bg-white px-2.5 py-0.5 rounded-lg border border-ocean-200">
                        {selectedFemale.originalMaturationTankId || selectedFemale.currentTankId}
                      </span>
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {language === 'en'
                        ? "Mandatory traceability constraint: After spawning induction, the female will be safely returned to this exact tank."
                        : "Règle de traçabilité stricte : après la ponte, la femelle retournera obligatoirement dans son bac de maturation initial."}
                    </p>
                  </div>
                </div>

                <div className="w-full sm:w-auto">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {language === 'en' ? "Destination Spawning Tank:" : "Bac de Ponte Destination :"}
                  </label>
                  <select
                    value={selectedSpawningTankId}
                    onChange={(e) => setSelectedSpawningTankId(e.target.value)}
                    className="w-full sm:w-56 px-3 py-2 text-xs font-bold rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-ocean-500"
                  >
                    {spawningTanks.map((tank) => (
                      <option key={tank.id} value={tank.id}>
                        {tank.id} — {language === 'en' ? "Individual Spawning (0.5 m³)" : "Bac de Ponte (0.5 m³)"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Step 1 Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200">
              <span className="text-xs text-slate-500">
                {language === 'en' ? "Typical selection schedule: ~19:00" : "Sélection typique à ~19:00"}
              </span>

              <button
                disabled={!selectedFemaleId}
                onClick={handleConfirmSelection}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-ocean-600 hover:bg-ocean-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-ocean-600/25 transition-all"
              >
                <span>{language === 'en' ? "Confirm Selection & Start Monitoring →" : "Confirmer la Sélection et Démarrer le Suivi →"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: OVERNIGHT MONITORING (20:00 - 04:00) */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <span>
                    {language === 'en' 
                      ? "Step 2: Overnight Monitoring (20:00 - 04:00)" 
                      : "Étape 2 : Suivi Nocturne 20:00 - 04:00"}
                  </span>
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  {language === 'en'
                    ? "Log periodic non-blocking behavioral inspections every 30-60 minutes without disturbing spawning induction."
                    : "Enregistrez les contrôles périodiques toutes les 30 à 60 minutes sans perturber le cycle d'oviposition."}
                </p>
              </div>

              <button
                onClick={() => setCurrentStep(3)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-ocean-700 bg-ocean-50 hover:bg-ocean-100 border border-ocean-200 transition-colors self-start sm:self-auto"
              >
                <span>{language === 'en' ? "Skip to Morning Outcome (~05:00) →" : "Passer au Bilan Matinal (~05:00) →"}</span>
              </button>
            </div>

            {/* Check Logs Table */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {language === 'en' ? "Overnight Check Log (Non-blocking):" : "Journal des Contrôles Nocturnes :"}
              </h4>
              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 uppercase font-bold text-[10px] border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">{language === 'en' ? "Time" : "Heure"}</th>
                      <th className="py-2.5 px-3">{language === 'en' ? "Observed Behavior" : "Comportement"}</th>
                      <th className="py-2.5 px-3">{language === 'en' ? "Spermatophore" : "Spermatophore"}</th>
                      <th className="py-2.5 px-3">{language === 'en' ? "Aeration / Flow" : "Aération / Débit"}</th>
                      <th className="py-2.5 px-3">{language === 'en' ? "Notes" : "Remarques"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {checkLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-3 font-mono font-bold text-ocean-700">{log.timestamp}</td>
                        <td className="py-2.5 px-3 font-medium text-slate-800">{log.behavior}</td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            {log.spermatophore}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                            {log.waterFlow}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-500">{log.notes || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Add New Check Bar */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                {language === 'en' ? "+ Log New Overnight Check" : "+ Ajouter un Contrôle"}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                    {language === 'en' ? "Time" : "Heure"}
                  </label>
                  <input
                    type="text"
                    value={newCheckTime}
                    onChange={(e) => setNewCheckTime(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-300 bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                    {language === 'en' ? "Observed Behavior" : "Comportement"}
                  </label>
                  <input
                    type="text"
                    value={newCheckBehavior}
                    onChange={(e) => setNewCheckBehavior(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={handleAddCheckLog}
                    className="w-full px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold transition-colors"
                  >
                    {language === 'en' ? "Log Entry" : "Enregistrer"}
                  </button>
                </div>
              </div>
            </div>

            {/* Step 2 Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200">
              <button
                onClick={() => setCurrentStep(1)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                {language === 'en' ? "← Back to Selection" : "← Retour à la Sélection"}
              </button>

              <button
                onClick={() => setCurrentStep(3)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-ocean-600 hover:bg-ocean-700 shadow-md shadow-ocean-600/25 transition-all"
              >
                <span>{language === 'en' ? "Proceed to Morning Outcome (~05:00) →" : "Passer au Bilan Matinal (~05:00) →"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: MORNING OUTCOME & RETURN TO ORIGIN (~05:00) */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <span>
                  {language === 'en' 
                    ? "Step 3: Morning Outcome Logging (~05:00) & Return to Origin" 
                    : "Étape 3 : Bilan Matinal ~05:00 & Retour au Bac d'Origine"}
                </span>
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                {language === 'en'
                  ? "At ~05:00 morning inspection, record spawning outcome, weigh female post-spawn, estimate egg volume, and return female to her locked origin tank."
                  : "À 05:00, enregistrez l'issue de ponte, pesez la femelle, estimez la récolte d'œufs et validez le retour au bac d'origine."}
              </p>
            </div>

            {/* 1. Spawning Outcome Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                {language === 'en' ? "1. Spawning Outcome:" : "1. Issue de la Ponte :"}
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setOutcome('TOTAL_SPAWN')}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    outcome === 'TOTAL_SPAWN'
                      ? 'border-emerald-500 bg-emerald-50/70 shadow-sm ring-1 ring-emerald-300'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      PT
                    </span>
                    {outcome === 'TOTAL_SPAWN' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mt-2">
                    {language === 'en' ? "Total Spawn (PT)" : "Ponte Totale (PT)"}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {language === 'en' ? "Ovaries completely evacuated (>350k eggs)" : "Ovaires complètement évacués"}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setOutcome('PARTIAL_SPAWN')}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    outcome === 'PARTIAL_SPAWN'
                      ? 'border-amber-500 bg-amber-50/70 shadow-sm ring-1 ring-amber-300'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      PP
                    </span>
                    {outcome === 'PARTIAL_SPAWN' && <CheckCircle2 className="w-4 h-4 text-amber-600" />}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mt-2">
                    {language === 'en' ? "Partial Spawn (PP)" : "Ponte Partielle (PP)"}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {language === 'en' ? "Partial release (100k - 300k eggs)" : "Évacuation partielle des ovaires"}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOutcome('NO_SPAWN');
                    setEggsEstimate(0);
                  }}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    outcome === 'NO_SPAWN'
                      ? 'border-rose-500 bg-rose-50/70 shadow-sm ring-1 ring-rose-300'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                      NP
                    </span>
                    {outcome === 'NO_SPAWN' && <CheckCircle2 className="w-4 h-4 text-rose-600" />}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mt-2">
                    {language === 'en' ? "No Spawn (NP)" : "Aucune Ponte (NP)"}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {language === 'en' ? "No eggs released overnight" : "Aucune ponte observée"}
                  </p>
                </button>
              </div>
            </div>

            {/* 2. Measurements & Egg Volumetric Sampling */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  {language === 'en' ? "Post-Spawn Female Weight (g):" : "Poids Post-Ponte (g) :"}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={postSpawnWeight}
                    onChange={(e) => setPostSpawnWeight(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono font-bold rounded-xl border border-slate-300 bg-white"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">g</span>
                </div>
              </div>

              {outcome !== 'NO_SPAWN' && (
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      {language === 'en' ? "Estimated Eggs Collected:" : "Œufs Récoltés :"}
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowCalculator(!showCalculator)}
                      className="text-[10px] font-bold text-ocean-600 hover:underline flex items-center gap-1"
                    >
                      <Calculator className="w-3 h-3" />
                      <span>{showCalculator ? "Hide Calculator" : "Volumetric Calculator"}</span>
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      value={eggsEstimate}
                      onChange={(e) => setEggsEstimate(Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm font-mono font-bold rounded-xl border border-slate-300 bg-white text-ocean-700"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">eggs</span>
                  </div>
                </div>
              )}
            </div>

            {/* Volumetric Sampling Sub-Calculator */}
            {showCalculator && outcome !== 'NO_SPAWN' && (
              <div className="p-4 bg-ocean-50 rounded-xl border border-ocean-200 space-y-3 animate-fadeIn text-xs">
                <span className="font-bold uppercase tracking-wider text-ocean-800 block">
                  {language === 'en' ? "Volumetric Egg Harvest Sampling Formula:" : "Calcul Volumétrique de Récolte des Œufs :"}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold">Collector Tank Volume (L)</label>
                    <input
                      type="number"
                      value={calcCollectorVolumeL}
                      onChange={(e) => setCalcCollectorVolumeL(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-ocean-300 bg-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold">Sample Beaker Volume (mL)</label>
                    <input
                      type="number"
                      value={calcBeakerSampleVolumeMl}
                      onChange={(e) => setCalcBeakerSampleVolumeMl(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-ocean-300 bg-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold">Sample Count (eggs)</label>
                    <input
                      type="number"
                      value={calcSampleEggsCount}
                      onChange={(e) => setCalcSampleEggsCount(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-ocean-300 bg-white font-mono"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-ocean-200">
                  <span className="font-bold text-ocean-900">
                    Calculated Result: {formatCount(calculatedEggs)} eggs
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEggsEstimate(calculatedEggs);
                      setShowCalculator(false);
                    }}
                    className="px-3 py-1 bg-ocean-600 text-white rounded-lg font-bold hover:bg-ocean-700"
                  >
                    Apply to Form
                  </button>
                </div>
              </div>
            )}

            {/* 3. Return Destination Tank Locked Callout */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
              <Lock className="w-5 h-5 text-emerald-700 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-xs text-emerald-900 block">
                  {language === 'en' ? "Automatic Return-to-Origin Destination Tank:" : "Bac de Retour d'Origine Verrouillé :"}
                </span>
                <span className="text-sm font-black text-emerald-950 font-mono">
                  {currentOperatingFemale?.originalMaturationTankId || currentOperatingFemale?.currentTankId || 'BM1.1'}
                </span>
                <p className="text-[11px] text-emerald-800 mt-0.5">
                  {language === 'en'
                    ? "Strict protocol adherence: Female will be securely restored to this exact maturation tank."
                    : "Conformité stricte : La femelle est réintégrée dans son bac de maturation d'origine."}
                </p>
              </div>
            </div>

            {/* Step 3 Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200">
              <button
                onClick={() => setCurrentStep(2)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                {language === 'en' ? "← Back to Checks" : "← Retour au Suivi"}
              </button>

              <button
                onClick={handleCompleteSpawning}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/25 transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{language === 'en' ? "Validate & Complete Spawning Cycle" : "Valider et Clôturer la Ponte"}</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: SUCCESS SUMMARY */}
        {currentStep === 4 && completedSummary && (
          <div className="py-8 px-4 text-center space-y-5 animate-fadeIn max-w-xl mx-auto">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                {language === 'en' ? "Spawning Cycle Successfully Closed" : "Cycle de Ponte Clôturé avec Succès"}
              </span>
              <h3 className="text-2xl font-black text-slate-900 mt-2">
                {language === 'en' ? "Female Returned to Origin Tank" : "Femelle Réintégrée dans son Bac d'Origine"}
              </h3>
            </div>

            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 text-left space-y-2 text-xs">
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">{language === 'en' ? "Female ID:" : "ID Génitrice :"}</span>
                <span className="font-mono font-bold text-slate-900">{completedSummary.femaleId}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">{language === 'en' ? "Outcome:" : "Issue :"}</span>
                <span className="font-bold text-emerald-700">{completedSummary.outcome}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">{language === 'en' ? "Eggs Harvested:" : "Œufs Récoltés :"}</span>
                <span className="font-bold text-ocean-700">{formatCount(completedSummary.eggs)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{language === 'en' ? "Return Destination Tank:" : "Bac de Retour :"}</span>
                <span className="font-bold text-slate-900 font-mono">{completedSummary.returnTankId}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => {
                  setCurrentStep(1);
                  setSelectedFemaleId('');
                }}
                className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-ocean-600 hover:bg-ocean-700 shadow-md transition-all"
              >
                {language === 'en' ? "Start New Spawning Induction" : "Nouvelle Sélection de Ponte"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
