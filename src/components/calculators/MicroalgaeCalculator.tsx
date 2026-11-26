// UNIMA Madagascar AMS
// FR-07: Microalgae Concentration-Based Dosage Calculator
// Crisp light theme with dual bilingual French / English labels

import React, { useState, useId } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { Tank } from '../../types/aquaculture';
import { formatCount } from '../../utils/formatters';
import { 
  FlaskConical, 
  Droplet, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  HelpCircle, 
  History, 
  Sparkles, 
  Info,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export const MicroalgaeCalculator: React.FC = () => {
  const { tanks, feedingEvents, addFeedingEvent, currentPersona, isOnline } = useMockStore();
  const { language } = useLanguage();

  // Larval tanks available
  const larvalTanks = tanks.filter(t => t.areaId === 'LARVAL' || t.id.startsWith('L-'));
  const defaultTank = larvalTanks[0] || tanks[0];

  // IDs for accessibility
  const targetId = useId();
  const currentReadingId = useId();
  const cultureDensityId = useId();
  const tankSelectId = useId();
  const tankVolumeId = useId();
  const strainSelectId = useId();
  const leftoverId = useId();
  const notesId = useId();

  // Calculator State
  const [selectedTankId, setSelectedTankId] = useState<string>(defaultTank?.id || 'L-01');
  const [tankVolumeM3, setTankVolumeM3] = useState<number>(defaultTank?.volumeM3 || 15);
  const [targetConcentration, setTargetConcentration] = useState<number>(25); // cells/mm³
  const [currentReading, setCurrentReading] = useState<number>(17); // cells/mm³
  const [cultureDensity, setCultureDensity] = useState<number>(1200); // cells/mm³ (1.2M cells/mL)
  const [selectedStrain, setSelectedStrain] = useState<string>('Chaetoceros muelleri');
  const [cultureTankId, setCultureTankId] = useState<string>('ALG-01 (Fût 200L)');
  const [leftoverObs, setLeftoverObs] = useState<'NONE' | 'LIGHT' | 'MODERATE' | 'HEAVY'>('NONE');
  const [customNotes, setCustomNotes] = useState<string>('');

  // UI state
  const [showFormulaDetails, setShowFormulaDetails] = useState<boolean>(false);
  const [lastLoggedEvent, setLastLoggedEvent] = useState<{ id: string; litres: number; tankId: string } | null>(null);

  // Sync volume when tank changes
  const handleTankChange = (id: string) => {
    setSelectedTankId(id);
    const found = tanks.find(t => t.id === id);
    if (found) {
      setTankVolumeM3(found.volumeM3 || 15);
    }
  };

  const selectedTank = tanks.find(t => t.id === selectedTankId) || defaultTank;

  // Calculation Math:
  // Deficit in cells/mm³
  const deficit = Math.max(0, targetConcentration - currentReading);
  
  // Litres needed = (Deficit * TankVolumeM3 * 1,000,000,000) / (CultureDensity * 1,000,000)
  // Simplified: (Deficit * TankVolumeM3 * 1000) / CultureDensity
  const litresNeeded = cultureDensity > 0 
    ? (deficit * tankVolumeM3 * 1000) / cultureDensity 
    : 0;
  
  const roundedLitres = Number(litresNeeded.toFixed(1));
  const totalBillionCells = Number(((deficit * tankVolumeM3 * 1_000_000_000) / 1_000_000_000).toFixed(2));
  const cultureDrumPercent = Math.min(100, Math.round((roundedLitres / 200) * 100));

  // Handle logging feeding event to store
  const handleLogDistribution = () => {
    if (roundedLitres <= 0) return;

    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const event = addFeedingEvent({
      tankId: selectedTank.id,
      batchId: selectedTank.currentBatchId,
      timestamp: now,
      feedType: 'MICROALGAE',
      itemName: `Microalgues ${selectedStrain} (${cultureDensity} c/mm³)`,
      inventoryLotCode: 'ALG-BATCH-200L',
      quantity: roundedLitres,
      unit: 'L',
      operator: currentPersona.name,
      leftoverObservation: leftoverObs,
      notes: customNotes 
        ? `${customNotes} [Dosage: cible ${targetConcentration} c/mm³, avant ${currentReading} c/mm³, déficit ${deficit} c/mm³]`
        : `Dosage calculé: cible ${targetConcentration} c/mm³, avant ${currentReading} c/mm³ (Déficit: ${deficit} c/mm³). Source: ${cultureTankId}`
    });

    setLastLoggedEvent({
      id: event.id,
      litres: roundedLitres,
      tankId: selectedTank.id
    });
    setCustomNotes('');
  };

  // Recent algae feeds from store
  const recentAlgaeFeeds = feedingEvents
    .filter(f => f.feedType === 'MICROALGAE')
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-xl shadow-sm">
              <FlaskConical className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {language === 'en' ? "FR-07 • Zoea & Mysis Feeding" : "FR-07 • Standard Zoé & Mysis"}
                </span>
                {!isOnline && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                    {language === 'en' ? "Offline Queue Active" : "Mode Hors-Ligne"}
                  </span>
                )}
              </div>
              <h2 className="text-xl font-bold text-slate-800 mt-1">
                {language === 'en' 
                  ? "Microalgae Concentration-Based Live Feed Calculator" 
                  : "Calculateur Dosage Microalgues (Microalgae Concentration Calculator)"}
              </h2>
              <p className="text-sm text-slate-500">
                {language === 'en'
                  ? "Volumetric closed-system dosage adjustment based on standard UNIMA Madagascar formula"
                  : "Ajustement volumétrique en circuit fermé d'après la formule standard Unima Madagascar"}
              </p>
            </div>
          </div>

          {/* Quick Info Chip */}
          <div className="bg-ocean-50 border border-ocean-200 rounded-xl px-4 py-3 text-right">
            <div className="text-xs text-ocean-600 font-medium">
              {language === 'en' ? "Operational Formula (Standard AMS)" : "Formule Opérationnelle (Standard AMS)"}
            </div>
            <div className="font-mono text-xs font-semibold text-ocean-900 mt-0.5">
              Litres = (Target - Current) × V_tank(m³) × 1000 / Drum_Density
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Inputs vs Output Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Inputs (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Section 1: Tank Selection & Volume */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-ocean-500" />
                <h3 className="font-semibold text-slate-800 text-sm">
                  {language === 'en' ? "1. Target Larval Tank" : "1. Bac Larvaire Destinataire"}
                </h3>
              </div>
              <span className="text-xs text-slate-400">
                {language === 'en' ? "Larval Rearing Center" : "Élevage Larvaire"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor={tankSelectId} className="block text-xs font-medium text-slate-600 mb-1.5">
                  {language === 'en' ? "Selected Tank" : "Sélection du Bac"}
                </label>
                <select
                  id={tankSelectId}
                  value={selectedTankId}
                  onChange={(e) => handleTankChange(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:ring-2 focus:ring-ocean-500 focus:border-ocean-500 outline-none transition-all"
                >
                  {larvalTanks.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.volumeM3} m³)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor={tankVolumeId} className="block text-xs font-medium text-slate-600 mb-1.5">
                  Volume Réel d'Eau (Effective Tank Volume - m³)
                </label>
                <div className="relative">
                  <input
                    id={tankVolumeId}
                    type="number"
                    step="0.5"
                    min="1"
                    max="50"
                    value={tankVolumeM3}
                    onChange={(e) => setTankVolumeM3(Math.max(1, parseFloat(e.target.value) || 15))}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:ring-2 focus:ring-ocean-500 focus:border-ocean-500 outline-none transition-all pr-12"
                  />
                  <span className="absolute right-3.5 top-2.5 text-xs font-semibold text-slate-400">
                    m³
                  </span>
                </div>
              </div>
            </div>

            {/* Tank Status Mini-Card */}
            {selectedTank && (
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 flex flex-wrap items-center justify-between text-xs gap-2">
                <div className="flex items-center space-x-3">
                  <span className="font-semibold text-slate-700">{selectedTank.id}</span>
                  <span className="px-2 py-0.5 rounded-md bg-ocean-100 text-ocean-700 font-medium">
                    Stade: {selectedTank.currentStage}
                  </span>
                  <span className="text-slate-500 font-mono">
                    Lot: {selectedTank.currentBatchId || 'Non assigné'}
                  </span>
                </div>
                <div className="text-slate-600 font-medium">
                  Population: <span className="text-slate-900 font-bold">{formatCount(selectedTank.stockCount || 0)} larves</span>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Concentrations (Target vs Current) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <h3 className="font-semibold text-slate-800 text-sm">
                  2. Mesures & Concentration Cible (Density Readings)
                </h3>
              </div>
              <span className="text-xs text-slate-400">Comptage Malassez / Cellule Bürker</span>
            </div>

            {/* Target Concentration Config */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor={targetId} className="text-xs font-medium text-slate-600">
                  Concentration Cible dans le Bac (Target Concentration)
                </label>
                <div className="flex items-center space-x-1.5">
                  <span className="text-sm font-bold text-slate-800">{targetConcentration}</span>
                  <span className="text-xs text-slate-500 font-medium">cellules / mm³</span>
                </div>
              </div>

              {/* Quick Presets for Larval Stages */}
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: 'Zoé 1-2', val: 20 },
                  { label: 'Zoé 3 (Std)', val: 25 },
                  { label: 'Mysis 1-2', val: 30 },
                  { label: 'Mysis 3', val: 35 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setTargetConcentration(preset.val)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-all ${
                      targetConcentration === preset.val
                        ? 'bg-emerald-500 text-white border-emerald-600 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {preset.label} ({preset.val})
                  </button>
                ))}
              </div>

              <div className="flex items-center space-x-3 pt-1">
                <input
                  id={targetId}
                  type="range"
                  min="10"
                  max="50"
                  step="1"
                  value={targetConcentration}
                  aria-label="Concentration Cible dans le Bac (Target Concentration)"
                  onChange={(e) => setTargetConcentration(parseInt(e.target.value))}
                  className="flex-1 accent-emerald-600"
                />
                <div className="flex space-x-1">
                  <button
                    type="button"
                    onClick={() => setTargetConcentration(c => Math.max(5, c - 1))}
                    className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                  >
                    -1
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetConcentration(c => Math.min(60, c + 1))}
                    className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                  >
                    +1
                  </button>
                </div>
              </div>
            </div>

            {/* Current Larval Tank Reading */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <label htmlFor={currentReadingId} className="text-xs font-medium text-slate-700 block">
                    Comptage Actuel dans le Bac (Current Tank Reading)
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Mesure microscope avant distribution
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="relative w-28">
                    <input
                      id={currentReadingId}
                      type="number"
                      step="1"
                      min="0"
                      max="60"
                      value={currentReading}
                      onChange={(e) => setCurrentReading(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-2.5 py-1.5 text-right font-bold text-base focus:ring-2 focus:ring-ocean-500 focus:border-ocean-500 outline-none pr-8"
                    />
                    <span className="absolute right-2 top-2 text-[10px] text-slate-400 font-semibold">
                      c/mm³
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Indicator */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-600">
                  État du Milieu:
                </div>
                {deficit > 0 ? (
                  <div className="flex items-center space-x-1.5 text-amber-700 font-semibold text-xs bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                    <span>Déficit constaté: -{deficit} cellules/mm³ (-{Math.round((deficit / targetConcentration) * 100)}%)</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold text-xs bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Concentration optimale atteinte (Aucun ajout nécessaire)</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 3: Culture Bioreactor Source */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-teal-500" />
                <h3 className="font-semibold text-slate-800 text-sm">
                  3. Source Microalgues & Bioréacteur (Culture Bioreactor Reading)
                </h3>
              </div>
              <span className="text-xs text-slate-400">Secteur Phyto (Algae Center)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor={strainSelectId} className="block text-xs font-medium text-slate-600 mb-1.5">
                  Souche Algale (Algae Strain)
                </label>
                <select
                  id={strainSelectId}
                  value={selectedStrain}
                  onChange={(e) => setSelectedStrain(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:ring-2 focus:ring-ocean-500 outline-none"
                >
                  <option value="Chaetoceros muelleri">Chaetoceros muelleri (Diatomée Standard)</option>
                  <option value="Thalassiosira weissflogii">Thalassiosira weissflogii (Grande Taille)</option>
                  <option value="Tetraselmis suecica">Tetraselmis suecica (Flagellée Verte)</option>
                  <option value="Isochrysis galbana">Isochrysis galbana (T-Iso Dorée)</option>
                </select>
              </div>

              <div>
                <label htmlFor={cultureDensityId} className="block text-xs font-medium text-slate-600 mb-1.5">
                  Densité du Fût 200L (Culture Tank Reading)
                </label>
                <div className="relative">
                  <input
                    id={cultureDensityId}
                    type="number"
                    step="50"
                    min="200"
                    max="4000"
                    value={cultureDensity}
                    onChange={(e) => setCultureDensity(Math.max(100, parseInt(e.target.value) || 1200))}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:ring-2 focus:ring-ocean-500 outline-none pr-16"
                  />
                  <span className="absolute right-3.5 top-2.5 text-xs font-semibold text-slate-400">
                    c/mm³
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs bg-teal-50/60 p-3 rounded-xl border border-teal-100">
              <span className="text-teal-800 font-medium">Équivalence cellulaire:</span>
              <span className="font-mono font-semibold text-teal-900">
                {(cultureDensity / 1000).toFixed(2)} × 10⁶ cellules / mL ({((cultureDensity * 1000) / 1_000_000).toFixed(2)} M/mL)
              </span>
            </div>
          </div>

        </div>

        {/* Right Column: Calculation Result Card & Logging Action (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Main Calculation Card */}
          <div className="bg-gradient-to-b from-white to-slate-50 rounded-2xl border-2 border-emerald-500/20 p-6 shadow-md relative overflow-hidden space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                Résultat Dosage (Dosage Result)
              </span>
              <span className="text-xs text-slate-400 font-medium">
                {selectedTank.id} • {tankVolumeM3} m³
              </span>
            </div>

            {/* Hero Volume Display */}
            <div className="text-center py-2">
              <div className="text-xs text-slate-500 font-medium mb-1">
                Volume de Culture Microalgues à Transférer
              </div>
              <div className="text-5xl font-black tracking-tight text-slate-900 flex items-center justify-center space-x-2">
                <span>{roundedLitres}</span>
                <span className="text-2xl font-bold text-emerald-600">Litres</span>
              </div>
              <div className="text-xs text-slate-500 mt-1">
                (Volume to Transfer from Culture Bioreactor)
              </div>
            </div>

            {/* Gauge of 200L Drum */}
            <div className="space-y-1.5 bg-white p-3.5 rounded-xl border border-slate-200">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-600">Prélèvement sur Fût 200L:</span>
                <span className="font-bold text-slate-800">{roundedLitres} L / 200 L ({cultureDrumPercent}%)</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 rounded-full ${
                    cultureDrumPercent > 100 
                      ? 'bg-rose-500' 
                      : cultureDrumPercent > 75 
                        ? 'bg-amber-500' 
                        : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(100, cultureDrumPercent)}%` }}
                />
              </div>
              {roundedLitres > 200 && (
                <div className="text-[11px] text-rose-600 flex items-center space-x-1 mt-1 font-medium">
                  <AlertCircle className="w-3 h-3 flex-shrink-0" />
                  <span>Dépasse la capacité d'un seul fût (200L). Prévoir 2 fûts de culture.</span>
                </div>
              )}
            </div>

            {/* Metric Summary Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-white p-3 rounded-xl border border-slate-200">
                <div className="text-slate-500">Déficit Cellulaire</div>
                <div className="text-base font-bold text-slate-800 mt-0.5">
                  {deficit} <span className="text-xs font-normal text-slate-500">c/mm³</span>
                </div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-slate-200">
                <div className="text-slate-500">Cellules Totales</div>
                <div className="text-base font-bold text-slate-800 mt-0.5">
                  {totalBillionCells} <span className="text-xs font-normal text-slate-500">Milliards</span>
                </div>
              </div>
            </div>

            {/* Mathematical Formula Explanation Dropdown */}
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
              <button
                type="button"
                onClick={() => setShowFormulaDetails(!showFormulaDetails)}
                className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center space-x-1.5">
                  <Info className="w-3.5 h-3.5 text-ocean-600" />
                  <span>Détail du Calcul Opérationnel (Math Breakdown)</span>
                </div>
                {showFormulaDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showFormulaDetails && (
                <div className="p-3.5 bg-slate-50 border-t border-slate-200 text-xs font-mono space-y-2 text-slate-700">
                  <div className="text-slate-500 font-sans text-[11px]">Étape 1: Déficit à combler</div>
                  <div className="bg-white p-2 rounded border border-slate-200">
                    ΔC = {targetConcentration} - {currentReading} = {deficit} c/mm³
                  </div>
                  <div className="text-slate-500 font-sans text-[11px]">Étape 2: Nombre total de cellules requis</div>
                  <div className="bg-white p-2 rounded border border-slate-200">
                    N = {deficit} c/mm³ × ({tankVolumeM3} × 10⁹ mm³) = {totalBillionCells} × 10⁹ cellules
                  </div>
                  <div className="text-slate-500 font-sans text-[11px]">Étape 3: Volume de culture (L)</div>
                  <div className="bg-white p-2 rounded border border-slate-200 text-emerald-700 font-bold">
                    V = ({deficit} × {tankVolumeM3} × 1000) / {cultureDensity} = {roundedLitres} L
                  </div>
                </div>
              )}
            </div>

            {/* Event Logging Form */}
            <div className="pt-2 border-t border-slate-200 space-y-3">
              <div>
                <label htmlFor={leftoverId} className="block text-xs font-medium text-slate-600 mb-1">
                  Observation Résidus / Prise Alimentaire (Leftovers)
                </label>
                <select
                  id={leftoverId}
                  value={leftoverObs}
                  onChange={(e: any) => setLeftoverObs(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-800 rounded-lg px-3 py-1.5 text-xs font-medium focus:ring-2 focus:ring-ocean-500 outline-none"
                >
                  <option value="NONE">Aucun résidu - Eau claire (None / Consumed)</option>
                  <option value="LIGHT">Résidu léger - Traces fines (Light)</option>
                  <option value="MODERATE">Résidu modéré (Moderate)</option>
                  <option value="HEAVY">Résidu lourd - Sur-alimentation (Heavy)</option>
                </select>
              </div>

              <div>
                <label htmlFor={notesId} className="block text-xs font-medium text-slate-600 mb-1">
                  Notes Opérateur (Notes & Observations)
                </label>
                <input
                  id={notesId}
                  type="text"
                  placeholder="Ex: Réparti en 2 arrosages de 50L..."
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-800 rounded-lg px-3 py-1.5 text-xs focus:ring-2 focus:ring-ocean-500 outline-none"
                />
              </div>

              {/* Log Distribution Button */}
              <button
                type="button"
                disabled={roundedLitres <= 0}
                onClick={handleLogDistribution}
                className={`w-full py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center space-x-2 transition-all shadow-sm ${
                  roundedLitres > 0
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white active:scale-[0.99] shadow-emerald-600/20'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Droplet className="w-4 h-4" />
                <span>Enregistrer la Distribution (Log Feeding Event)</span>
              </button>
            </div>

            {/* Success Feedback Card */}
            {lastLoggedEvent && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-start space-x-3 text-emerald-800 text-xs animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="font-bold">Distribution enregistrée avec succès!</div>
                  <div className="text-emerald-700 mt-0.5">
                    {lastLoggedEvent.litres} L distribués au bac {lastLoggedEvent.tankId} (Réf: {lastLoggedEvent.id})
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setLastLoggedEvent(null)}
                  className="text-emerald-600 hover:text-emerald-800 font-bold text-xs"
                >
                  ✕
                </button>
              </div>
            )}

          </div>

          {/* Recent Feeding Distributions Widget */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-slate-800 font-semibold text-xs">
                <History className="w-4 h-4 text-slate-500" />
                <span>Distributions Récentes Microalgues (Recent Log)</span>
              </div>
              <span className="text-[11px] text-slate-400">Dernières 24h</span>
            </div>

            {recentAlgaeFeeds.length > 0 ? (
              <div className="space-y-2">
                {recentAlgaeFeeds.map((feed) => (
                  <div
                    key={feed.id}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-800">
                        {feed.tankId} • {feed.quantity} {feed.unit}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {feed.timestamp} • {feed.operator}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                      {feed.syncStatus === 'SYNCED' ? 'SYNCHRONISÉ' : 'EN ATTENTE'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-xs text-slate-400">
                Aucune distribution de microalgues enregistrée aujourd'hui
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
