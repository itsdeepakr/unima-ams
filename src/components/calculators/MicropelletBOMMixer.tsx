// UNIMA Madagascar AMS
// FR-09: Micropellet Custom Mixing (In-House Formulations / Bill of Materials)
// Crisp light theme with dual bilingual French / English labels

import React, { useState, useId } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { 
  Scale, 
  Layers, 
  CheckCircle2, 
  AlertCircle, 
  AlertTriangle, 
  Sparkles, 
  FileText, 
  QrCode, 
  Barcode, 
  ShieldCheck, 
  ArrowRight, 
  Package, 
  Droplet, 
  Clock, 
  Info,
  Calendar,
  Utensils
} from 'lucide-react';

interface FormulationPreset {
  id: string;
  gradeCode: 'S1' | 'S2' | 'S3';
  name: string;
  nameEn: string;
  targetStage: string;
  particleSize: string;
  defaultBlend: {
    frippakPct: number;
    gemmaPct: number;
    spirulinePct: number;
  };
  description: string;
}

const FORMULATION_PRESETS: FormulationPreset[] = [
  {
    id: 'PRESET-S1',
    gradeCode: 'S1',
    name: 'Mix-Larval-S1 (<150µm)',
    nameEn: 'Larval Mix Grade 1',
    targetStage: 'Zoé 3 à Mysis 1 (Z3 - M1)',
    particleSize: '< 150 µm',
    defaultBlend: { frippakPct: 50, gemmaPct: 30, spirulinePct: 20 },
    description: 'Particules ultra-fines haute digestibilité pour transition carnivore précoce.'
  },
  {
    id: 'PRESET-S2',
    gradeCode: 'S2',
    name: 'Mix-Larval-S2 (150-250µm)',
    nameEn: 'Larval Mix Grade 2',
    targetStage: 'Mysis 2 à Mysis 3 (M2 - M3)',
    particleSize: '150 - 250 µm',
    defaultBlend: { frippakPct: 40, gemmaPct: 40, spirulinePct: 20 },
    description: 'Équilibre protéines marines et caroténoïdes naturels pour la métamorphose.'
  },
  {
    id: 'PRESET-S3',
    gradeCode: 'S3',
    name: 'Mix-Larval-S3 (250-400µm)',
    nameEn: 'Larval Mix Grade 3',
    targetStage: 'Post-Larves PL1 à PL6 (PL1 - PL6)',
    particleSize: '250 - 400 µm',
    defaultBlend: { frippakPct: 25, gemmaPct: 60, spirulinePct: 15 },
    description: 'Fortifiant post-larvaire haute tenue à l\'eau pour préparation au sevrage.'
  }
];

interface ProducedBatch {
  batchCode: string;
  grade: string;
  particleSize: string;
  totalWeightKg: number;
  createdAt: string;
  expiryDate: string;
  operator: string;
  ingredients: {
    name: string;
    lotCode: string;
    percentage: number;
    weightKg: number;
  }[];
}

export const MicropelletBOMMixer: React.FC = () => {
  const { 
    inventory, 
    tanks, 
    addFeedingEvent, 
    deductInventoryLot, 
    addInventoryLot, 
    currentPersona, 
    isOnline 
  } = useMockStore();
  const { language } = useLanguage();

  // Find Ingredients in Inventory
  const frippakItem = inventory.find(i => i.id === 'INV-FEED-01');
  const gemmaItem = inventory.find(i => i.id === 'INV-FEED-02');
  const spirulineItem = inventory.find(i => i.id === 'INV-FEED-03');

  // Fallback Lots if store was initialized before
  const frippakLot = frippakItem?.lots[0] || {
    lotCode: 'LOT-FPK-09',
    remainingQuantity: 68.0,
    unit: 'kg'
  };
  const gemmaLot = gemmaItem?.lots[0] || {
    lotCode: 'LOT-GEM-12',
    remainingQuantity: 95.0,
    unit: 'kg'
  };
  const spirulineLot = spirulineItem?.lots[0] || {
    lotCode: 'LOT-SPI-01',
    remainingQuantity: 28.5,
    unit: 'kg'
  };

  // Form State
  const [selectedGradeCode, setSelectedGradeCode] = useState<'S1' | 'S2' | 'S3'>('S2');
  const [frippakPct, setFrippakPct] = useState<number>(40);
  const [gemmaPct, setGemmaPct] = useState<number>(40);
  const [spirulinePct, setSpirulinePct] = useState<number>(20);
  const [batchWeightKg, setBatchWeightKg] = useState<number>(5.0); // 5.0 kg batch
  const [customBatchSeq, setCustomBatchSeq] = useState<string>('01');

  // Distribution direct state
  const [directFeedTankId, setDirectFeedTankId] = useState<string>('L-02');
  const [directFeedKg, setDirectFeedKg] = useState<number>(0.25);
  const [directFeedSuccess, setDirectFeedSuccess] = useState<string | null>(null);

  // Produced Batch Record State
  const [latestProducedBatch, setLatestProducedBatch] = useState<ProducedBatch | null>({
    batchCode: 'MIX-S2-202611-01',
    grade: 'Mix-Larval-S2',
    particleSize: '150 - 250 µm',
    totalWeightKg: 5.0,
    createdAt: '2026-11-25 09:15',
    expiryDate: '2026-12-09',
    operator: currentPersona.name,
    ingredients: [
      { name: 'Micro-granulés Frippak PL Feeds (<150µm)', lotCode: frippakLot.lotCode, percentage: 40, weightKg: 2.0 },
      { name: 'Gemma Micro 300 (Skretting Bio)', lotCode: gemmaLot.lotCode, percentage: 40, weightKg: 2.0 },
      { name: 'Spiruline Pure Micronisée', lotCode: spirulineLot.lotCode, percentage: 20, weightKg: 1.0 }
    ]
  });

  const [productionMessage, setProductionMessage] = useState<string | null>(null);

  // Accessible IDs for inputs
  const batchWeightId = useId();
  const batchCodeId = useId();
  const directFeedTankId_ = useId();
  const directFeedKgId_ = useId();

  // Active Preset
  const activePreset = FORMULATION_PRESETS.find(p => p.gradeCode === selectedGradeCode) || FORMULATION_PRESETS[1];

  // Select Grade Handler
  const handleSelectGrade = (grade: 'S1' | 'S2' | 'S3') => {
    setSelectedGradeCode(grade);
    const preset = FORMULATION_PRESETS.find(p => p.gradeCode === grade);
    if (preset) {
      setFrippakPct(preset.defaultBlend.frippakPct);
      setGemmaPct(preset.defaultBlend.gemmaPct);
      setSpirulinePct(preset.defaultBlend.spirulinePct);
    }
  };

  // Percentage Calculations & Validation
  const totalPercentage = frippakPct + gemmaPct + spirulinePct;
  const is100Percent = totalPercentage === 100;

  // Weight required per ingredient
  const frippakKgNeeded = Number(((frippakPct / 100) * batchWeightKg).toFixed(3));
  const gemmaKgNeeded = Number(((gemmaPct / 100) * batchWeightKg).toFixed(3));
  const spirulineKgNeeded = Number(((spirulinePct / 100) * batchWeightKg).toFixed(3));

  // Check inventory stock sufficiency
  const isFrippakSufficient = frippakLot.remainingQuantity >= frippakKgNeeded;
  const isGemmaSufficient = gemmaLot.remainingQuantity >= gemmaKgNeeded;
  const isSpirulineSufficient = spirulineLot.remainingQuantity >= spirulineKgNeeded;
  const isAllStockSufficient = isFrippakSufficient && isGemmaSufficient && isSpirulineSufficient;

  // Traceable batch code: MIX-[GRADE]-[YYYYMM]-[SEQ]
  const generatedBatchCode = `MIX-${selectedGradeCode}-202611-${customBatchSeq.padStart(2, '0')}`;

  // Cost estimates
  const frippakCost = frippakKgNeeded * 45; // €45/kg
  const gemmaCost = gemmaKgNeeded * 52; // €52/kg
  const spirulineCost = spirulineKgNeeded * 65; // €65/kg
  const totalBatchCostEur = Number((frippakCost + gemmaCost + spirulineCost).toFixed(2));
  const costPerKg = batchWeightKg > 0 ? Number((totalBatchCostEur / batchWeightKg).toFixed(2)) : 0;

  // Production Action Handler
  const handleProduceBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!is100Percent || !isAllStockSufficient || batchWeightKg <= 0) return;

    // Deduct each ingredient from store inventory
    deductInventoryLot(frippakLot.lotCode, frippakKgNeeded);
    deductInventoryLot(gemmaLot.lotCode, gemmaKgNeeded);
    deductInventoryLot(spirulineLot.lotCode, spirulineKgNeeded);

    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    // Expiry in 14 days
    const expDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    // Add newly produced mixed batch to store inventory
    addInventoryLot('INV-FEED-MIX', {
      lotCode: generatedBatchCode,
      supplier: `Atelier Nutrition Unima (${activePreset.name})`,
      receivedDate: now.split(' ')[0],
      expiryDate: expDate,
      initialQuantity: batchWeightKg,
      remainingQuantity: batchWeightKg,
      unit: 'kg'
    }, 'Mélanges Micropellets Maison (In-House Blends)');

    const newBatch: ProducedBatch = {
      batchCode: generatedBatchCode,
      grade: activePreset.name,
      particleSize: activePreset.particleSize,
      totalWeightKg: batchWeightKg,
      createdAt: now,
      expiryDate: expDate,
      operator: currentPersona.name,
      ingredients: [
        { name: 'Micro-granulés Frippak PL Feeds (<150µm)', lotCode: frippakLot.lotCode, percentage: frippakPct, weightKg: frippakKgNeeded },
        { name: 'Gemma Micro 300 (Skretting Bio)', lotCode: gemmaLot.lotCode, percentage: gemmaPct, weightKg: gemmaKgNeeded },
        { name: 'Spiruline Pure Micronisée', lotCode: spirulineLot.lotCode, percentage: spirulinePct, weightKg: spirulineKgNeeded }
      ]
    };

    setLatestProducedBatch(newBatch);
    setProductionMessage(
      `Lot ${generatedBatchCode} fabriqué avec succès (${batchWeightKg} kg)! Déduction effectuée sur les 3 lots sources. Certificat de traçabilité généré.`
    );
    // Increment sequence for next run
    const nextSeq = (parseInt(customBatchSeq) + 1).toString().padStart(2, '0');
    setCustomBatchSeq(nextSeq);
    setTimeout(() => setProductionMessage(null), 8000);
  };

  // Direct Distribution of freshly produced mix to a larval tank
  const handleDirectFeed = () => {
    if (!latestProducedBatch || directFeedKg <= 0) return;
    const targetTank = tanks.find(t => t.id === directFeedTankId);
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);

    addFeedingEvent({
      tankId: directFeedTankId,
      batchId: targetTank?.currentBatchId,
      timestamp: now,
      feedType: 'MICROPELLET',
      itemName: `${latestProducedBatch.grade} (${latestProducedBatch.batchCode})`,
      inventoryLotCode: latestProducedBatch.batchCode,
      quantity: directFeedKg,
      unit: 'kg',
      operator: currentPersona.name,
      notes: `Distribution mélange maison ${latestProducedBatch.batchCode} (${latestProducedBatch.particleSize}). Réf formulation BOM Unima.`
    });

    setDirectFeedSuccess(
      `${directFeedKg} kg du lot ${latestProducedBatch.batchCode} distribués au bac ${directFeedTankId}!`
    );
    setTimeout(() => setDirectFeedSuccess(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-ocean-600 text-white rounded-xl shadow-sm">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  {language === 'en' ? "FR-09 • In-House Pellet BOM Formulations" : "FR-09 • Formulations Maison (In-House BOM)"}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center space-x-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  <span>{language === 'en' ? "Full FIFO Lot Traceability" : "Traçabilité Totale Lots Sources"}</span>
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-800 mt-1">
                {language === 'en'
                  ? "Micropellet Mixing Workshop & Formulation Engine (BOM)"
                  : "Atelier Formulation & Mélange Micropellets (BOM Mixer)"}
              </h2>
              <p className="text-sm text-slate-500">
                {language === 'en'
                  ? "Formulate size-graded micropellet diets by larval stage with automated stock deduction"
                  : "Préparation contrôlée des rations composées par calibre larvaire avec déduction automatique des stocks"}
              </p>
            </div>
          </div>

          {/* Quick Active Formula Chip */}
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3 text-right">
            <div className="text-xs text-indigo-700 font-medium">
              {language === 'en' ? "Active Size Grade" : "Calibre Actif"}
            </div>
            <div className="font-bold text-sm text-indigo-950 mt-0.5">
              {activePreset.name} • {activePreset.particleSize}
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Formulator vs BOM & Traceability (7 cols / 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Left Column: Grade Wizard & Blend Sliders (7 cols) */}
        <div className="lg:col-span-7 space-y-6">

          {/* 1. Grade Selection Wizard */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-indigo-500" />
                <h3 className="font-semibold text-slate-800 text-sm">
                  {language === 'en' ? "1. Size Grade & Larval Stage Selection" : "1. Sélection du Calibre & Stade Larvaire"}
                </h3>
              </div>
              <span className="text-xs text-slate-400">UNIMA Standard</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {FORMULATION_PRESETS.map((preset) => {
                const isSelected = selectedGradeCode === preset.gradeCode;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectGrade(preset.gradeCode)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-indigo-50/70 border-indigo-500 ring-2 ring-indigo-500/20 shadow-sm'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900">{preset.gradeCode}</span>
                      <span className="text-[10px] bg-indigo-100 text-indigo-800 font-bold px-1.5 py-0.5 rounded">
                        {preset.particleSize}
                      </span>
                    </div>
                    <div className="font-semibold text-xs text-slate-800 mt-1">
                      {preset.name}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {preset.targetStage}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 text-xs text-slate-600 flex items-start space-x-2">
              <Info className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
              <span>{activePreset.description}</span>
            </div>
          </div>

          {/* 2. Blend Percentages & Target Weight */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-ocean-500" />
                <h3 className="font-semibold text-slate-800 text-sm">
                  2. Formulation Multi-Ingrédients & Poids du Lot (Blend BOM)
                </h3>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                  is100Percent 
                    ? 'bg-emerald-100 text-emerald-800' 
                    : 'bg-rose-100 text-rose-800'
                }`}>
                  Total: {totalPercentage}% {is100Percent ? '✓' : '(Doit être 100%)'}
                </span>
              </div>
            </div>

            {/* Target Batch Weight */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor={batchWeightId} className="text-xs font-semibold text-slate-700">
                  Poids Total du Mélange à Préparer (Target Batch Weight)
                </label>
                <div className="flex items-center space-x-1.5">
                  <span className="text-lg font-black text-slate-900">{batchWeightKg}</span>
                  <span className="text-xs font-semibold text-slate-500">kg</span>
                </div>
              </div>

              {/* Quick weight chips */}
              <div className="grid grid-cols-4 gap-2">
                {[1.0, 2.5, 5.0, 10.0].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setBatchWeightKg(w)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all ${
                      batchWeightKg === w
                        ? 'bg-ocean-600 text-white border-ocean-700 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {w} kg
                  </button>
                ))}
              </div>

              <div className="relative pt-1">
                <input
                  id={batchWeightId}
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="50"
                  value={batchWeightKg}
                  onChange={(e) => setBatchWeightKg(Math.max(0.1, parseFloat(e.target.value) || 1.0))}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3.5 py-2 text-sm font-bold focus:ring-2 focus:ring-ocean-500 outline-none pr-12"
                />
                <span className="absolute right-3.5 top-3.5 text-xs font-semibold text-slate-400">
                  kg
                </span>
              </div>
            </div>

            {/* In-House Blend Percentage Sliders */}
            <div className="space-y-4 pt-2 border-t border-slate-100">
              
              {/* Ingredient 1: Frippak */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-800 block">Micro-granulés Frippak PL Feeds (&lt;150µm)</span>
                    <span className="text-[11px] text-slate-500">Lot: {frippakLot.lotCode} • Reste: {frippakLot.remainingQuantity} kg</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black text-indigo-700">{frippakPct}%</span>
                    <span className="text-[11px] text-slate-500 block font-semibold">{frippakKgNeeded} kg</span>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={frippakPct}
                    aria-label="Pourcentage Micro-granulés Frippak"
                    onChange={(e) => setFrippakPct(parseInt(e.target.value))}
                    className="flex-1 accent-indigo-600"
                  />
                  <div className="flex space-x-1">
                    <button
                      type="button"
                      onClick={() => setFrippakPct(p => Math.max(0, p - 5))}
                      className="w-6 h-6 flex items-center justify-center rounded bg-white border border-slate-200 text-slate-600 text-xs font-bold"
                    >
                      -5
                    </button>
                    <button
                      type="button"
                      onClick={() => setFrippakPct(p => Math.min(100, p + 5))}
                      className="w-6 h-6 flex items-center justify-center rounded bg-white border border-slate-200 text-slate-600 text-xs font-bold"
                    >
                      +5
                    </button>
                  </div>
                </div>
              </div>

              {/* Ingredient 2: Gemma Micro 300 */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-800 block">Gemma Micro 300 (Skretting Bio)</span>
                    <span className="text-[11px] text-slate-500">Lot: {gemmaLot.lotCode} • Reste: {gemmaLot.remainingQuantity} kg</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black text-ocean-700">{gemmaPct}%</span>
                    <span className="text-[11px] text-slate-500 block font-semibold">{gemmaKgNeeded} kg</span>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={gemmaPct}
                    aria-label="Pourcentage Gemma Micro 300"
                    onChange={(e) => setGemmaPct(parseInt(e.target.value))}
                    className="flex-1 accent-ocean-600"
                  />
                  <div className="flex space-x-1">
                    <button
                      type="button"
                      onClick={() => setGemmaPct(p => Math.max(0, p - 5))}
                      className="w-6 h-6 flex items-center justify-center rounded bg-white border border-slate-200 text-slate-600 text-xs font-bold"
                    >
                      -5
                    </button>
                    <button
                      type="button"
                      onClick={() => setGemmaPct(p => Math.min(100, p + 5))}
                      className="w-6 h-6 flex items-center justify-center rounded bg-white border border-slate-200 text-slate-600 text-xs font-bold"
                    >
                      +5
                    </button>
                  </div>
                </div>
              </div>

              {/* Ingredient 3: Spiruline Pure Micronisée */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-800 block">Spiruline Pure Micronisée (Bio Madagascar)</span>
                    <span className="text-[11px] text-slate-500">Lot: {spirulineLot.lotCode} • Reste: {spirulineLot.remainingQuantity} kg</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black text-emerald-700">{spirulinePct}%</span>
                    <span className="text-[11px] text-slate-500 block font-semibold">{spirulineKgNeeded} kg</span>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={spirulinePct}
                    aria-label="Pourcentage Spiruline Pure Micronisée"
                    onChange={(e) => setSpirulinePct(parseInt(e.target.value))}
                    className="flex-1 accent-emerald-600"
                  />
                  <div className="flex space-x-1">
                    <button
                      type="button"
                      onClick={() => setSpirulinePct(p => Math.max(0, p - 5))}
                      className="w-6 h-6 flex items-center justify-center rounded bg-white border border-slate-200 text-slate-600 text-xs font-bold"
                    >
                      -5
                    </button>
                    <button
                      type="button"
                      onClick={() => setSpirulinePct(p => Math.min(100, p + 5))}
                      className="w-6 h-6 flex items-center justify-center rounded bg-white border border-slate-200 text-slate-600 text-xs font-bold"
                    >
                      +5
                    </button>
                  </div>
                </div>
              </div>

            </div>

            {/* Percentage Bar Visualization */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                <span>Composition:</span>
                <span>Frippak {frippakPct}% • Gemma {gemmaPct}% • Spiruline {spirulinePct}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden flex">
                <div style={{ width: `${frippakPct}%` }} className="bg-indigo-500 h-full transition-all" title="Frippak" />
                <div style={{ width: `${gemmaPct}%` }} className="bg-ocean-500 h-full transition-all" title="Gemma Micro" />
                <div style={{ width: `${spirulinePct}%` }} className="bg-emerald-500 h-full transition-all" title="Spiruline" />
              </div>
            </div>

          </div>

          {/* 3. Bill of Materials (BOM) Table & Deduction Form */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <h3 className="font-semibold text-slate-800 text-sm">
                  3. Déduction des Stocks & Code Lot Traçable (BOM Execution)
                </h3>
              </div>
              <span className="text-xs text-slate-400">Contrôle Disponibilité</span>
            </div>

            {/* Detailed BOM Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="pb-2 font-semibold">Ingrédient Source</th>
                    <th className="pb-2 font-semibold">Lot Magasin</th>
                    <th className="pb-2 font-semibold text-right">Ration (kg)</th>
                    <th className="pb-2 font-semibold text-right">Dispo Stock</th>
                    <th className="pb-2 font-semibold text-center">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  <tr>
                    <td className="py-2.5 text-slate-800 font-semibold">Frippak PL (&lt;150µm)</td>
                    <td className="py-2.5 font-mono text-slate-600">{frippakLot.lotCode}</td>
                    <td className="py-2.5 text-right font-bold text-slate-900">{frippakKgNeeded} kg</td>
                    <td className="py-2.5 text-right text-slate-600">{frippakLot.remainingQuantity} kg</td>
                    <td className="py-2.5 text-center">
                      {isFrippakSufficient ? (
                        <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[11px] font-bold">Suffisant</span>
                      ) : (
                        <span className="text-rose-700 bg-rose-50 px-2 py-0.5 rounded text-[11px] font-bold">Insuffisant</span>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 text-slate-800 font-semibold">Gemma Micro 300</td>
                    <td className="py-2.5 font-mono text-slate-600">{gemmaLot.lotCode}</td>
                    <td className="py-2.5 text-right font-bold text-slate-900">{gemmaKgNeeded} kg</td>
                    <td className="py-2.5 text-right text-slate-600">{gemmaLot.remainingQuantity} kg</td>
                    <td className="py-2.5 text-center">
                      {isGemmaSufficient ? (
                        <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[11px] font-bold">Suffisant</span>
                      ) : (
                        <span className="text-rose-700 bg-rose-50 px-2 py-0.5 rounded text-[11px] font-bold">Insuffisant</span>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 text-slate-800 font-semibold">Spiruline Micronisée</td>
                    <td className="py-2.5 font-mono text-slate-600">{spirulineLot.lotCode}</td>
                    <td className="py-2.5 text-right font-bold text-slate-900">{spirulineKgNeeded} kg</td>
                    <td className="py-2.5 text-right text-slate-600">{spirulineLot.remainingQuantity} kg</td>
                    <td className="py-2.5 text-center">
                      {isSpirulineSufficient ? (
                        <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[11px] font-bold">Suffisant</span>
                      ) : (
                        <span className="text-rose-700 bg-rose-50 px-2 py-0.5 rounded text-[11px] font-bold">Insuffisant</span>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Generated Code & Action Button */}
            <form onSubmit={handleProduceBatch} className="space-y-3 pt-3 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor={batchCodeId} className="block text-xs font-medium text-slate-600 mb-1">
                    Code Lot Traçable Automatique (Batch Code)
                  </label>
                  <input
                    id={batchCodeId}
                    type="text"
                    value={generatedBatchCode}
                    readOnly
                    className="w-full bg-slate-100 border border-slate-200 text-slate-800 font-mono font-bold rounded-xl px-3.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Opérateur Responsable (Blender Technician)
                  </label>
                  <input
                    type="text"
                    value={currentPersona.name}
                    readOnly
                    className="w-full bg-slate-100 border border-slate-200 text-slate-800 rounded-xl px-3.5 py-2 text-xs font-medium"
                  />
                </div>
              </div>

              {!is100Percent && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>Le total des ingrédients doit égaler exactement 100% (actuel: {totalPercentage}%).</span>
                </div>
              )}

              {!isAllStockSufficient && (
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>Stock insuffisant pour au moins un des ingrédients du mélange.</span>
                </div>
              )}

              <button
                type="submit"
                disabled={!is100Percent || !isAllStockSufficient || batchWeightKg <= 0}
                className={`w-full py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center space-x-2 transition-all shadow-sm ${
                  is100Percent && isAllStockSufficient && batchWeightKg > 0
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white active:scale-[0.99] shadow-indigo-600/20'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Package className="w-4 h-4" />
                <span>Fabriquer & Homogénéiser le Lot ({batchWeightKg} kg)</span>
              </button>
            </form>

            {productionMessage && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start space-x-2 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div className="leading-tight">{productionMessage}</div>
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Traceability Certificate & Direct Distribution (5 cols) */}
        <div className="lg:col-span-5 space-y-6">

          {/* Traceability Certificate Card */}
          <div className="bg-white rounded-2xl border-2 border-indigo-500/20 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                  Certificat de Formulation (Batch Sheet)
                </span>
                <h3 className="font-bold text-slate-800 text-base mt-1">
                  Traçabilité du Lot Composé
                </h3>
              </div>
              <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg">
                <QrCode className="w-7 h-7 text-slate-700" />
              </div>
            </div>

            {latestProducedBatch ? (
              <div className="space-y-4">
                {/* Code & Weight Hero */}
                <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-50 to-ocean-50 border border-indigo-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 block">
                      Code Traçabilité Officiel
                    </span>
                    <span className="font-mono text-lg font-black text-slate-900">
                      {latestProducedBatch.batchCode}
                    </span>
                    <span className="text-xs text-slate-600 block font-medium mt-0.5">
                      {latestProducedBatch.grade} ({latestProducedBatch.particleSize})
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-indigo-700">
                      {latestProducedBatch.totalWeightKg}
                      <span className="text-sm font-bold text-indigo-600 ml-0.5">kg</span>
                    </span>
                    <span className="text-[10px] text-slate-500 block">Homogénéisé</span>
                  </div>
                </div>

                {/* Dates & Operator */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block text-[11px]">Date Fabrication:</span>
                    <span className="font-semibold text-slate-800">{latestProducedBatch.createdAt}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block text-[11px]">Date Limite (14j):</span>
                    <span className="font-semibold text-slate-800">{latestProducedBatch.expiryDate}</span>
                  </div>
                </div>

                {/* Parent Lots Traceability List */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-700 block">
                    Lots Fournisseurs Incorporés (Parent Lots):
                  </span>
                  <div className="space-y-1.5">
                    {latestProducedBatch.ingredients.map((ing, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-slate-800">{ing.name}</div>
                          <div className="font-mono text-[11px] text-slate-500">Source: {ing.lotCode}</div>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-slate-900">{ing.weightKg} kg</span>
                          <span className="text-[11px] text-slate-500 block">({ing.percentage}%)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Barcode Mockup */}
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 text-center space-y-1">
                  <div className="flex items-center justify-center space-x-1 text-slate-700">
                    <Barcode className="w-12 h-6" />
                    <span className="font-mono text-xs tracking-widest font-bold">
                      *{latestProducedBatch.batchCode}*
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Étiquette étanche pour seau d'alimentation salle larvaire
                  </div>
                </div>

                {/* Storage Instructions */}
                <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-[11px] text-amber-900 space-y-1">
                  <div className="font-bold flex items-center space-x-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                    <span>Consignes de Conservation:</span>
                  </div>
                  <div>• Conserver au sec à 20°C à l'abri de l'humidité et de la lumière.</div>
                  <div>• Fermer hermétiquement le récipient après chaque distribution.</div>
                </div>

              </div>
            ) : (
              <div className="text-center py-8 text-xs text-slate-400">
                Aucun lot mélangé n'a encore été produit dans cette session
              </div>
            )}
          </div>

          {/* Quick Direct Feeding Action */}
          {latestProducedBatch && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2">
                  <Utensils className="w-4 h-4 text-ocean-600" />
                  <h4 className="font-bold text-xs text-slate-800">
                    Distribution Immédiate au Bac (Quick Feed)
                  </h4>
                </div>
                <span className="text-[11px] text-slate-400">Alimentation en direct</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor={directFeedTankId_} className="block text-[11px] font-medium text-slate-600 mb-1">
                    Bac Larvaire Destinataire
                  </label>
                  <select
                    id={directFeedTankId_}
                    value={directFeedTankId}
                    onChange={(e) => setDirectFeedTankId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-medium focus:ring-2 focus:ring-ocean-500 outline-none"
                  >
                    {tanks.filter(t => t.areaId === 'LARVAL').map(t => (
                      <option key={t.id} value={t.id}>
                        {t.id} ({t.currentStage})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={directFeedKgId_} className="block text-[11px] font-medium text-slate-600 mb-1">
                    Dose (kg)
                  </label>
                  <div className="relative">
                    <input
                      id={directFeedKgId_}
                      type="number"
                      step="0.05"
                      min="0.05"
                      max="2.0"
                      value={directFeedKg}
                      onChange={(e) => setDirectFeedKg(parseFloat(e.target.value) || 0.1)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-bold focus:ring-2 focus:ring-ocean-500 outline-none pr-8"
                    />
                    <span className="absolute right-2 top-2 text-[10px] font-semibold text-slate-400">
                      kg
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDirectFeed}
                className="w-full py-2.5 px-3 rounded-xl font-bold text-xs bg-ocean-600 hover:bg-ocean-700 text-white transition-all shadow-sm active:scale-[0.99] flex items-center justify-center space-x-1.5"
              >
                <Droplet className="w-3.5 h-3.5" />
                <span>Enregistrer la Ration ({directFeedKg} kg au bac {directFeedTankId})</span>
              </button>

              {directFeedSuccess && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start space-x-2 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div>{directFeedSuccess}</div>
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
