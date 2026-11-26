// UNIMA Madagascar AMS
// FR-08: Artemia Hatching & Concentrated Sub-Inventory Manager
// Crisp light theme with dual bilingual French / English labels

import React, { useState, useId } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { Tank } from '../../types/aquaculture';
import { formatCount, formatNumber } from '../../utils/formatters';
import { 
  Clock, 
  Layers, 
  Droplet, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  TrendingUp, 
  Sliders, 
  Gauge, 
  Info, 
  ArrowRight, 
  Flame, 
  Award, 
  PlusCircle,
  Thermometer,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';

interface HarvestSubInventory {
  id: string;
  coneId: string;
  sourceLotCode: string;
  cystsUsedKg: number;
  protocol: '16H' | '20H' | '24H';
  brand?: string;
  hatchingGrade?: string;
  harvestedAt: string;
  totalVolumeL: number;
  remainingVolumeL: number;
  totalNaupliiBillions: number;
  densityNaupliiPerMl: number;
  separationQualityPct: number;
}

export const ArtemiaHatchingManager: React.FC = () => {
  const { 
    inventory, 
    tanks, 
    addFeedingEvent, 
    deductInventoryLot, 
    currentPersona, 
    isOnline 
  } = useMockStore();
  const { language } = useLanguage();

  // Find Artemia Cyst inventory item & lots
  const cystInventory = inventory.find(i => i.id === 'INV-CYST-01') || {
    id: 'INV-CYST-01',
    name: 'Cystes Artemia Sep-Art (INVE Aquaculture)',
    availableQuantity: 42.5,
    unit: 'kg',
    lots: [
      {
        lotCode: 'LOT-ART-26A',
        supplier: 'INVE Europe',
        receivedDate: '2026-08-15',
        expiryDate: '2027-08-15',
        initialQuantity: 50.0,
        remainingQuantity: 17.5,
        unit: 'kg'
      },
      {
        lotCode: 'LOT-ART-26B',
        supplier: 'INVE Europe',
        receivedDate: '2026-10-10',
        expiryDate: '2027-10-10',
        initialQuantity: 25.0,
        remainingQuantity: 25.0,
        unit: 'kg'
      }
    ]
  };

  const cystLots = cystInventory.lots.filter(l => l.remainingQuantity > 0);

  // Larval tanks for feeding allocation
  const larvalTanks = tanks.filter(t => t.areaId === 'LARVAL' || t.id.startsWith('L-') || t.id.startsWith('NUR-'));

  // Form State: Dry cyst withdrawal
  const [selectedLotCode, setSelectedLotCode] = useState<string>(cystLots[0]?.lotCode || 'LOT-ART-26A');
  const [artemiaBrand, setArtemiaBrand] = useState<string>('INVE Sep-Art');
  const [hatchingRateGrade, setHatchingRateGrade] = useState<string>('80-90%');
  const [cystsWeightGrams, setCystsWeightGrams] = useState<number>(1500); // 1.5 kg
  const [selectedCone, setSelectedCone] = useState<string>('ART-01 (Cône 500L Sud)');
  const [hatchingSchedule, setHatchingSchedule] = useState<'16H' | '20H' | '24H'>('16H');
  const [isIncubating, setIsIncubating] = useState<boolean>(false);
  const [withdrawalSuccess, setWithdrawalSuccess] = useState<string | null>(null);

  // Accessible IDs for inputs
  const cystLotSelectId = useId();
  const cystWeightInputId = useId();
  const coneSelectId = useId();
  const cystConsumedInputId = useId();
  const plProducedInputId = useId();

  // Current Harvested Sub-Inventory State
  // Initialized with an active, fresh harvest ready for distribution
  const [activeHarvest, setActiveHarvest] = useState<HarvestSubInventory>({
    id: 'HARV-ART-20261125-01',
    coneId: 'ART-01',
    sourceLotCode: 'LOT-ART-26A',
    cystsUsedKg: 1.5,
    protocol: '16H',
    brand: 'INVE Sep-Art',
    hatchingGrade: '80-90%',
    harvestedAt: '2026-11-25 08:00',
    totalVolumeL: 50.0,
    remainingVolumeL: 50.0,
    totalNaupliiBillions: 0.33, // 330 Million nauplii (240k nauplii/g * 1500g * 0.92 eff)
    densityNaupliiPerMl: 6600, // 330M / 50,000 mL = 6,600 nauplii/mL
    separationQualityPct: 99.4 // Sep-Art magnetic separation efficiency
  });

  // Multi-tank distribution state (litres allocated per tank)
  const [tankAllocations, setTankAllocations] = useState<{ [tankId: string]: number }>({
    'L-01': 15.0,
    'L-02': 15.0,
    'L-03': 10.0,
    'NUR-01': 0.0
  });

  const [distributionSuccessMsg, setDistributionSuccessMsg] = useState<string | null>(null);

  // Executive KPI Card State: Efficiency (g cysts / million PL produced)
  const [kpiCystsConsumedGrams, setKpiCystsConsumedGrams] = useState<number>(480);
  const [kpiPlProducedMillions, setKpiPlProducedMillions] = useState<number>(1.0);

  // Selected Lot Details
  const selectedLot = cystLots.find(l => l.lotCode === selectedLotCode) || cystLots[0];

  // Handle dry cyst withdrawal
  const handleWithdrawCysts = (e: React.FormEvent) => {
    e.preventDefault();
    const kgToDeduct = cystsWeightGrams / 1000;
    if (selectedLot && selectedLot.remainingQuantity >= kgToDeduct) {
      deductInventoryLot(selectedLot.lotCode, kgToDeduct);
      setIsIncubating(true);
      setWithdrawalSuccess(
        `${formatCount(cystsWeightGrams)}g prélevés du lot ${selectedLot.lotCode}. Cône ${selectedCone} en incubation (${hatchingSchedule === '16H' ? '16h - Nauplii Instar I' : hatchingSchedule === '20H' ? '20h - Transition' : '24h - Nauplii Enrichis Instar II'}).`
      );
      setTimeout(() => setWithdrawalSuccess(null), 5000);
    }
  };

  // Simulate Completing Hatch to Sub-Inventory
  const handleSimulateHarvestReady = () => {
    const kg = cystsWeightGrams / 1000;
    // ~240,000 nauplii per gram at 92% hatching rate
    const naupliiBillions = Number(((kg * 1000 * 240000 * 0.92) / 1_000_000_000).toFixed(3));
    const volumeL = 50.0;
    const density = Math.round((naupliiBillions * 1_000_000_000) / (volumeL * 1000));

    const newHarvest: HarvestSubInventory = {
      id: `HARV-ART-${Date.now().toString().slice(-6)}`,
      coneId: selectedCone.split(' ')[0],
      sourceLotCode: selectedLotCode,
      cystsUsedKg: kg,
      protocol: hatchingSchedule,
      harvestedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      totalVolumeL: volumeL,
      remainingVolumeL: volumeL,
      totalNaupliiBillions: naupliiBillions,
      densityNaupliiPerMl: density,
      separationQualityPct: 99.5
    };

    setActiveHarvest(newHarvest);
    setIsIncubating(false);
    setWithdrawalSuccess(`Récolte du cône validée! Sous-inventaire actualisé: ${volumeL}L (${naupliiBillions} Milliards de Nauplii).`);
    setTimeout(() => setWithdrawalSuccess(null), 6000);
  };

  // Calculation of total allocated litres
  const totalAllocatedL = Object.values(tankAllocations).reduce((sum, v) => sum + (Number(v) || 0), 0);
  const remainingUnallocatedL = Math.max(0, activeHarvest.remainingVolumeL - totalAllocatedL);
  const isOverAllocated = totalAllocatedL > activeHarvest.remainingVolumeL;

  // Handle distribution logging to useMockStore
  const handleDispatchFeeding = () => {
    if (isOverAllocated || totalAllocatedL <= 0) return;

    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    let countLogged = 0;

    Object.entries(tankAllocations).forEach(([tankId, volume]) => {
      const volNum = Number(volume);
      if (volNum > 0) {
        const targetTank = tanks.find(t => t.id === tankId);
        const fraction = volNum / activeHarvest.totalVolumeL;
        const naupliiMillions = Number((fraction * activeHarvest.totalNaupliiBillions * 1000).toFixed(1));

        addFeedingEvent({
          tankId,
          batchId: targetTank?.currentBatchId,
          timestamp: now,
          feedType: 'ARTEMIA',
          itemName: `Artemia Salina (${activeHarvest.protocol === '16H' ? 'Instar I 16h' : 'Instar II Enrichi 24h'})`,
          inventoryLotCode: activeHarvest.sourceLotCode,
          quantity: volNum,
          unit: 'L',
          operator: currentPersona.name,
          notes: `Distribution récolte ${activeHarvest.coneId} (${formatCount(activeHarvest.densityNaupliiPerMl)} nauplii/mL). Ration estimée: ~${naupliiMillions}M nauplii.`
        });
        countLogged++;
      }
    });

    // Update active harvest remaining volume
    setActiveHarvest(prev => ({
      ...prev,
      remainingVolumeL: Math.max(0, Number((prev.remainingVolumeL - totalAllocatedL).toFixed(1)))
    }));

    // Reset allocations
    setTankAllocations({
      'L-01': 0,
      'L-02': 0,
      'L-03': 0,
      'NUR-01': 0
    });

    setDistributionSuccessMsg(
      `Distribution enregistrée avec succès pour ${countLogged} bac(s)! Volume restant sous-inventaire: ${Math.max(0, Number((activeHarvest.remainingVolumeL - totalAllocatedL).toFixed(1)))} L.`
    );
    setTimeout(() => setDistributionSuccessMsg(null), 6000);
  };

  // Executive KPI Calculation
  // Grammes de cystes / Million de PL produites
  const artermiaEfficiencyRatio = kpiPlProducedMillions > 0 
    ? Math.round(kpiCystsConsumedGrams / kpiPlProducedMillions) 
    : 0;

  // Benchmark rating
  const isOptimalEfficiency = artermiaEfficiencyRatio <= 500;
  const isAcceptableEfficiency = artermiaEfficiencyRatio > 500 && artermiaEfficiencyRatio <= 650;
  const cystCostPerMillionPl = Number(((artermiaEfficiencyRatio / 1000) * 180).toFixed(2)); // €180/kg

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-xl shadow-sm">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                  {language === 'en' ? "FR-08 • Live Feeds & Decapsulation" : "FR-08 • Écloserie & Proies Vivantes"}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center space-x-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  <span>{language === 'en' ? "Sep-Art Magnetic Separation (0% Shells)" : "Sep-Art Magnétique (Coquilles 0%)"}</span>
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-800 mt-1">
                {language === 'en' 
                  ? "Artemia Hatching & Concentrated Sub-Inventory Manager" 
                  : "Gestion Écloserie Artemia & Sous-Inventaire (Artemia Hatching Manager)"}
              </h2>
              <p className="text-sm text-slate-500">
                {language === 'en'
                  ? "Live feed monitoring, 16h vs 24h hatching protocols, and multi-tank feeding distribution"
                  : "Suivi du sevrage vivant, protocole d'éclosion différencié (16h vs 24h) et multi-allocation"}
              </p>
            </div>
          </div>

          {/* Quick Stock Indicator */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-right">
            <div className="text-xs text-amber-700 font-medium">
              {language === 'en' ? "Dry Cyst Warehouse Stock" : "Stock Magasin Cystes (Dry Cysts)"}
            </div>
            <div className="text-base font-bold text-amber-900 mt-0.5">
              {cystInventory.availableQuantity.toFixed(1)} kg {language === 'en' ? "available" : "disponibles"}
            </div>
          </div>
        </div>
      </div>

      {/* Grid: 3 Major Columns / Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Column 1: Dry Cyst Withdrawal & Incubation Launch (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-amber-500" />
                <h3 className="font-semibold text-slate-800 text-sm">
                  {language === 'en' ? "1. Dry Cysts Withdrawal" : "1. Prélèvement Cystes Secs (Dry Cysts Withdrawal)"}
                </h3>
              </div>
              <span className="text-xs text-slate-400">
                {language === 'en' ? "Feed Store" : "Magasin Central"}
              </span>
            </div>

            <form onSubmit={handleWithdrawCysts} className="space-y-4">
              {/* Brand and Hatching Rate Grade (From Transcript) */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    {language === 'en' ? "Artemia Brand" : "Marque Artemia"}
                  </label>
                  <select
                    value={artemiaBrand}
                    onChange={(e) => setArtemiaBrand(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="INVE Sep-Art">INVE Sep-Art (240 000 Nii/g)</option>
                    <option value="Great Salt Lake">Great Salt Lake (GSL)</option>
                    <option value="OSI Pro-Hatch">OSI Pro-Hatch</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    {language === 'en' ? "Hatching Rate Grade" : "Grade Taux d'Éclosion"}
                  </label>
                  <select
                    value={hatchingRateGrade}
                    onChange={(e) => setHatchingRateGrade(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="70-80%">70-80% (Standard Grade)</option>
                    <option value="80-90%">80-90% (Premium Grade)</option>
                    <option value="90-95%">90-95% (Elite Grade)</option>
                  </select>
                </div>
              </div>

              {/* Lot Selector */}
              <div>
                <label htmlFor={cystLotSelectId} className="block text-xs font-medium text-slate-600 mb-1.5">
                  Lot de Cystes en Stock (Cyst Lot Code)
                </label>
                <select
                  id={cystLotSelectId}
                  value={selectedLotCode}
                  onChange={(e) => setSelectedLotCode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:ring-2 focus:ring-amber-500 outline-none"
                >
                  {cystLots.map((l) => (
                    <option key={l.lotCode} value={l.lotCode}>
                      {l.lotCode} — Reste: {formatNumber(l.remainingQuantity, 1)} kg ({l.supplier})
                    </option>
                  ))}
                </select>
                <div className="text-[11px] text-slate-400 mt-1 flex justify-between">
                  <span>Exp: {selectedLot?.expiryDate || 'N/A'}</span>
                  <span>Taux éclosion: {hatchingRateGrade} ({artemiaBrand})</span>
                </div>
              </div>

              {/* Quantity to withdraw */}
              <div>
                <label htmlFor={cystWeightInputId} className="block text-xs font-medium text-slate-600 mb-1.5">
                  Quantité à Hydrater (Cysts to Withdraw)
                </label>
                <div className="grid grid-cols-4 gap-1.5 mb-2">
                  {[240, 500, 1000, 1500].map((grams) => (
                    <button
                      key={grams}
                      type="button"
                      onClick={() => setCystsWeightGrams(grams)}
                      className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all ${
                        cystsWeightGrams === grams
                          ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {grams < 1000 ? `${grams}g` : `${grams / 1000}kg`}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <input
                    id={cystWeightInputId}
                    type="number"
                    step="50"
                    min="100"
                    max="10000"
                    value={cystsWeightGrams}
                    onChange={(e) => setCystsWeightGrams(Math.max(50, parseInt(e.target.value) || 500))}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3.5 py-2 text-sm font-bold focus:ring-2 focus:ring-amber-500 outline-none pr-16 font-mono"
                  />
                  <span className="absolute right-3.5 top-2.5 text-xs font-semibold text-slate-400">
                    grammes
                  </span>
                </div>
              </div>

              {/* Target Cone / Tanks Sorted by Incubation Hours */}
              <div>
                <label htmlFor={coneSelectId} className="block text-xs font-medium text-slate-600 mb-1.5">
                  Cône d'Incubation (Cones Sorted by Age/Hours: 16h, 20h, 24h)
                </label>
                <select
                  id={coneSelectId}
                  value={selectedCone}
                  onChange={(e) => setSelectedCone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-2 focus:ring-amber-500 outline-none"
                >
                  <option value="ART-01 (16h Incubation • Sud)">ART-01 (16h Incubation • 500L Sud • Ready)</option>
                  <option value="ART-02 (20h Incubation • Nord)">ART-02 (20h Incubation • 500L Nord • Mid)</option>
                  <option value="ART-03 (24h Incubation • Pilote)">ART-03 (24h Incubation • 300L Pilote • Enriched)</option>
                </select>
              </div>

              {/* Hatching Protocol Selector (16h, 20h, 24h from Transcript) */}
              <div>
                <span className="block text-xs font-medium text-slate-600 mb-1.5">
                  {language === 'en' ? "Incubation Duration Protocol" : "Protocole d'Incubation & Heures"}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setHatchingSchedule('16H')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      hatchingSchedule === '16H'
                        ? 'bg-amber-50/80 border-amber-500 ring-2 ring-amber-500/20'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-800">16h</span>
                      <span className="text-[9px] bg-amber-200/60 text-amber-900 font-bold px-1 rounded">
                        Z3/M1
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 leading-tight">
                      Instar I (&lt;450µm)
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setHatchingSchedule('20H')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      hatchingSchedule === '20H'
                        ? 'bg-amber-50/80 border-amber-500 ring-2 ring-amber-500/20'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-800">20h</span>
                      <span className="text-[9px] bg-teal-200/60 text-teal-900 font-bold px-1 rounded">
                        M2
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 leading-tight">
                      Instar I/II Transition
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setHatchingSchedule('24H')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      hatchingSchedule === '24H'
                        ? 'bg-orange-50/80 border-orange-500 ring-2 ring-orange-500/20'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-800">24h</span>
                      <span className="text-[9px] bg-orange-200/60 text-orange-900 font-bold px-1 rounded">
                        M3/PL
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 leading-tight">
                      Instar II (~650µm)
                    </div>
                  </button>
                </div>
              </div>

              {/* Incubation Conditions Checklist */}
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-1.5 text-xs text-slate-600">
                <div className="font-semibold text-slate-700 flex items-center space-x-1.5 mb-1">
                  <Thermometer className="w-3.5 h-3.5 text-amber-600" />
                  <span>Conditions de Milieu Requises:</span>
                </div>
                <div className="flex justify-between">
                  <span>• Température Eau:</span>
                  <span className="font-semibold text-slate-800">28.0 - 29.0°C</span>
                </div>
                <div className="flex justify-between">
                  <span>• Salinité Éclosion:</span>
                  <span className="font-semibold text-slate-800">30 - 32 PSU</span>
                </div>
                <div className="flex justify-between">
                  <span>• Aération Conique:</span>
                  <span className="font-semibold text-slate-800">Vigoureuse (Pas de dépôt)</span>
                </div>
                <div className="flex justify-between">
                  <span>• Éclairage Continu:</span>
                  <span className="font-semibold text-slate-800">2 000 Lux</span>
                </div>
              </div>

              {/* Action Buttons */}
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-amber-600 hover:bg-amber-700 text-white transition-all shadow-sm active:scale-[0.99] flex items-center justify-center space-x-2"
              >
                <Flame className="w-4 h-4" />
                <span>Prélèvement & Lancement Incubation</span>
              </button>

              {/* Quick simulation button for demo */}
              <button
                type="button"
                onClick={handleSimulateHarvestReady}
                className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-all flex items-center justify-center space-x-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Simuler Récolte Prête (Harvest to Sub-Inventory)</span>
              </button>
            </form>

            {withdrawalSuccess && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start space-x-2 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="leading-tight">{withdrawalSuccess}</div>
              </div>
            )}
          </div>
        </div>

        {/* Column 2: Harvested Sub-Inventory View & Multi-Dose Tank Allocation (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Sub-Inventory Card */}
          <div className="bg-white rounded-2xl border-2 border-amber-500/20 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  Sous-Inventaire Récolte (Harvested Sub-Inventory)
                </span>
                <h3 className="font-bold text-slate-800 text-base mt-1">
                  Suspension Concentrée de Nauplii
                </h3>
              </div>
              <div className="text-right">
                <span className="text-xs font-semibold text-slate-700 block">Réf: {activeHarvest.id}</span>
                <span className="text-[11px] text-slate-400">Récolté à {activeHarvest.harvestedAt}</span>
              </div>
            </div>

            {/* Hero Sub-Inventory Metrics */}
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="bg-gradient-to-b from-amber-50/60 to-white p-3 rounded-xl border border-amber-100">
                <div className="text-[11px] text-slate-500 font-medium">Volume Restant</div>
                <div className="text-2xl font-black text-amber-900 mt-0.5">
                  {activeHarvest.remainingVolumeL}
                  <span className="text-xs font-bold text-amber-600 ml-0.5">L</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">sur {activeHarvest.totalVolumeL}L initiaux</div>
              </div>

              <div className="bg-gradient-to-b from-amber-50/60 to-white p-3 rounded-xl border border-amber-100">
                <div className="text-[11px] text-slate-500 font-medium">Population Totale</div>
                <div className="text-2xl font-black text-slate-800 mt-0.5">
                  {activeHarvest.totalNaupliiBillions}
                  <span className="text-xs font-bold text-slate-500 ml-0.5">Mrd</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">~{(activeHarvest.totalNaupliiBillions * 1000).toFixed(0)} M nauplii</div>
              </div>

              <div className="bg-gradient-to-b from-amber-50/60 to-white p-3 rounded-xl border border-amber-100">
                <div className="text-[11px] text-slate-500 font-medium">Densité Récolte</div>
                <div className="text-2xl font-black text-slate-800 mt-0.5">
                  {(activeHarvest.densityNaupliiPerMl / 1000).toFixed(1)}k
                  <span className="text-xs font-bold text-slate-500 ml-0.5">/mL</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">{formatCount(activeHarvest.densityNaupliiPerMl)} n/mL</div>
              </div>
            </div>

            {/* Quality & Traceability Specs */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span className="text-slate-700">Séparation Coquilles Sep-Art:</span>
              </div>
              <span className="font-bold text-emerald-700">{activeHarvest.separationQualityPct}% pureté</span>
            </div>

            {/* Multi-Dose Tank Allocation Section */}
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-xs text-slate-800">
                    Répartition Multi-Bacs (Multi-Tank Allocation Slider)
                  </h4>
                  <span className="text-[11px] text-slate-500">
                    Ajustez les volumes à distribuer dans chaque bac larvaire actif
                  </span>
                </div>
                <div className="text-right">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                    isOverAllocated 
                      ? 'bg-rose-100 text-rose-700' 
                      : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {totalAllocatedL} L / {activeHarvest.remainingVolumeL} L
                  </span>
                </div>
              </div>

              {/* Tank Sliders */}
              <div className="space-y-3">
                {larvalTanks.map((tank) => {
                  const currentAlloc = tankAllocations[tank.id] || 0;
                  const naupliiInAllocM = activeHarvest.totalVolumeL > 0
                    ? Number(((currentAlloc / activeHarvest.totalVolumeL) * activeHarvest.totalNaupliiBillions * 1000).toFixed(1))
                    : 0;

                  return (
                    <div key={tank.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-800">{tank.id}</span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-ocean-100 text-ocean-700 font-medium">
                            {tank.currentStage}
                          </span>
                          <span className="text-slate-400 font-mono text-[11px]">
                            {tank.currentBatchId || ''}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-[11px] text-slate-500 font-medium">
                            ~{naupliiInAllocM}M nauplii
                          </span>
                          <span className="font-bold text-slate-800 w-12 text-right">
                            {currentAlloc} L
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <input
                          type="range"
                          min="0"
                          max={Math.max(25, activeHarvest.remainingVolumeL)}
                          step="0.5"
                          value={currentAlloc}
                          aria-label={`Allocation volume for ${tank.id}`}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setTankAllocations(prev => ({
                              ...prev,
                              [tank.id]: val
                            }));
                          }}
                          className="flex-1 accent-amber-600"
                        />
                        <div className="flex space-x-1">
                          <button
                            type="button"
                            onClick={() => setTankAllocations(prev => ({
                              ...prev,
                              [tank.id]: Math.max(0, (prev[tank.id] || 0) - 2.5)
                            }))}
                            className="w-6 h-6 flex items-center justify-center rounded bg-white border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-100"
                          >
                            -
                          </button>
                          <button
                            type="button"
                            onClick={() => setTankAllocations(prev => ({
                              ...prev,
                              [tank.id]: (prev[tank.id] || 0) + 2.5
                            }))}
                            className="w-6 h-6 flex items-center justify-center rounded bg-white border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-100"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Over-allocation warning */}
              {isOverAllocated && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>Volume total alloué ({totalAllocatedL}L) supérieur au volume disponible ({activeHarvest.remainingVolumeL}L)! Réduisez les rations.</span>
                </div>
              )}

              {/* Action Button: Dispatch to Tanks */}
              <button
                type="button"
                disabled={isOverAllocated || totalAllocatedL <= 0}
                onClick={handleDispatchFeeding}
                className={`w-full py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center space-x-2 transition-all shadow-sm ${
                  !isOverAllocated && totalAllocatedL > 0
                    ? 'bg-amber-600 hover:bg-amber-700 text-white active:scale-[0.99] shadow-amber-600/20'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Droplet className="w-4 h-4" />
                <span>Distribuer & Enregistrer aux Bacs ({totalAllocatedL} L)</span>
              </button>

              {distributionSuccessMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start space-x-2 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div className="leading-tight">{distributionSuccessMsg}</div>
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Column 3: Executive KPI Card - Artemia Efficiency (3 cols) */}
        <div className="lg:col-span-3 space-y-6">
          
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <Award className="w-4 h-4 text-amber-600" />
                <h3 className="font-semibold text-slate-800 text-sm">
                  Indicateur de Performance (Executive KPI)
                </h3>
              </div>
            </div>

            {/* Title & Concept */}
            <div>
              <div className="text-xs font-bold text-slate-800">
                Efficacité Artemia (Artemia Efficiency)
              </div>
              <div className="text-[11px] text-slate-500">
                Grammes de cystes consommés par million de PL produites
              </div>
            </div>

            {/* Hero Ratio Card */}
            <div className={`p-4 rounded-2xl border text-center transition-all ${
              isOptimalEfficiency 
                ? 'bg-emerald-50/60 border-emerald-200' 
                : isAcceptableEfficiency 
                  ? 'bg-amber-50/60 border-amber-200' 
                  : 'bg-rose-50/60 border-rose-200'
            }`}>
              <div className="text-[11px] font-semibold text-slate-600">
                Ratio Réel de Consommation
              </div>
              <div className="text-4xl font-black text-slate-900 mt-1 flex items-center justify-center space-x-1">
                <span>{artermiaEfficiencyRatio}</span>
                <span className="text-sm font-bold text-slate-600">g / M PL</span>
              </div>

              {/* Status Badge */}
              <div className="mt-2">
                {isOptimalEfficiency ? (
                  <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Excellence Opérationnelle (Label Rouge)</span>
                  </span>
                ) : isAcceptableEfficiency ? (
                  <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                    <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
                    <span>Standard Industriel Acceptable</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                    <span>Surconsommation de Cystes (&gt; 650g)</span>
                  </span>
                )}
              </div>
            </div>

            {/* Target vs Industry Benchmarks */}
            <div className="space-y-2 text-xs">
              <div className="font-semibold text-slate-700">Objectifs de Référence Unima:</div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Cible Label Rouge / Bio:</span>
                  <span className="font-bold text-emerald-700">&lt; 500 g / M PL</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Moyenne Industrielle:</span>
                  <span className="font-medium text-slate-700">650 g / M PL</span>
                </div>
                <div className="flex justify-between items-center border-t border-slate-200 pt-1.5">
                  <span className="text-slate-600">Coût Cystes Estimé:</span>
                  <span className="font-bold text-slate-800">~{cystCostPerMillionPl} € / M PL</span>
                </div>
              </div>
            </div>

            {/* Interactive Simulator Inputs */}
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <span className="block text-xs font-medium text-slate-600">
                Simulateur de Lot (Batch Calculator):
              </span>

              <div>
                <label htmlFor={cystConsumedInputId} className="block text-[11px] text-slate-500 mb-1">
                  Cystes Totaux Consommés (Total Cysts Consumed)
                </label>
                <div className="relative">
                  <input
                    id={cystConsumedInputId}
                    type="number"
                    step="20"
                    min="100"
                    max="5000"
                    value={kpiCystsConsumedGrams}
                    onChange={(e) => setKpiCystsConsumedGrams(Math.max(10, parseInt(e.target.value) || 0))}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-bold focus:ring-2 focus:ring-amber-500 outline-none pr-10"
                  />
                  <span className="absolute right-2 top-2 text-[10px] font-semibold text-slate-400">
                    g
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor={plProducedInputId} className="block text-[11px] text-slate-500 mb-1">
                  Post-Larves Produites (PL Produced - Millions)
                </label>
                <div className="relative">
                  <input
                    id={plProducedInputId}
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="10"
                    value={kpiPlProducedMillions}
                    onChange={(e) => setKpiPlProducedMillions(Math.max(0.1, parseFloat(e.target.value) || 1.0))}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-bold focus:ring-2 focus:ring-amber-500 outline-none pr-10"
                  />
                  <span className="absolute right-2 top-2 text-[10px] font-semibold text-slate-400">
                    M PL
                  </span>
                </div>
              </div>
            </div>

            {/* Biological Protocol Note */}
            <div className="bg-ocean-50/70 border border-ocean-200 rounded-xl p-3 text-[11px] text-ocean-900 leading-relaxed">
              <span className="font-bold">Protocole 16h:</span> Réduit l'obstruction intestinale des jeunes Zoé 3 grâce au calibre étroit (&lt;450µm) et maximise l'efficacité sans surconsommation.
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
