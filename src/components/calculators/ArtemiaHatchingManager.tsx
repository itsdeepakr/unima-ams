// UNIMA Madagascar AMS
// Artemia Production & Concentrated Sub-Inventory (FRD §14.3, Nov 28)
// Supports 2 Greenhouses x 10 tanks (Art_01..Art_20), Brand eggs/g override, 16/20/24h cycles, & 24h max batch age lockout

import React, { useMemo, useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { formatCount, formatNumber } from '../../utils/formatters';
import { getFefoAvailableLots } from '../../utils/fieldRules';
import { AlertTriangle, CheckCircle2, Clock, Droplet, Flame, Lock, Layers } from 'lucide-react';

interface HarvestSubBatch {
  id: string;
  tankId: string;
  gh: string;
  sourceLotCode: string;
  brand: string;
  eggsPerGramOverride: number;
  cystsUsedKg: number;
  protocol: '16H' | '20H' | '24H';
  ageHours: number;
  totalVolumeL: number;
  remainingVolumeL: number;
  totalNaupliiMillions: number;
}

export const ArtemiaHatchingManager: React.FC = () => {
  const { inventory, tanks, addFeedingEvent, deductInventoryFefo, currentPersona, selectedDateStr } = useMockStore();
  const { language } = useLanguage();

  const artemiaTanks = useMemo(() => tanks.filter((t) => t.areaId === 'ARTEMIA'), [tanks]);
  const larvalDestTanks = useMemo(() => tanks.filter((t) => (t.areaId === 'LARVAL' || t.areaId === 'NURSERY') && t.stockCount > 0), [tanks]);
  const cystInventory = inventory.find((i) => i.id === 'INV-CYST-01');
  const nextCystLot = cystInventory ? getFefoAvailableLots(cystInventory, selectedDateStr)[0] : undefined;

  const [selectedArtTank, setSelectedArtTank] = useState<string>('Art_02');
  const [brand, setBrand] = useState<string>('INVE Sep-Art');
  const [eggsPerGOverride, setEggsPerGOverride] = useState<number>(240000);
  const [hatchEfficiencyPct, setHatchEfficiencyPct] = useState<number>(92);
  const [cystWeightKg, setCystWeightKg] = useState<number>(1.5);
  const [protocol, setProtocol] = useState<'16H' | '20H' | '24H'>('20H');
  const [batchAgeHours, setBatchAgeHours] = useState<number>(6);
  const [distTargetTank, setDistTargetTank] = useState<string>(larvalDestTanks[0]?.id || 'EL_12');
  const [distLiters, setDistLiters] = useState<number>(15);

  const [activeHarvest, setActiveHarvest] = useState<HarvestSubBatch>({
    id: 'ART-BATCH-1126',
    tankId: 'Art_02',
    gh: 'ARTEMIA_GH1',
    sourceLotCode: nextCystLot?.lotCode || 'LOT-ART-26A',
    brand: 'INVE Sep-Art',
    eggsPerGramOverride: 240000,
    cystsUsedKg: 1.5,
    protocol: '20H',
    ageHours: 6,
    totalVolumeL: 120,
    remainingVolumeL: 120,
    totalNaupliiMillions: 331.2,
  });

  const [toast, setToast] = useState<string | null>(null);
  const isExpiredOver24h = batchAgeHours > 24;

  const handleStartCycle = (e: React.FormEvent) => {
    e.preventDefault();
    const fefo = deductInventoryFefo('INV-CYST-01', cystWeightKg);
    const estM = Math.round(((cystWeightKg * 1000 * eggsPerGOverride * (hatchEfficiencyPct / 100)) / 1000000) * 10) / 10;
    const gh = parseInt(selectedArtTank.replace('Art_', ''), 10) <= 10 ? 'ARTEMIA_GH1' : 'ARTEMIA_GH2';
    setActiveHarvest({
      id: `ART-${Date.now()}`,
      tankId: selectedArtTank,
      gh,
      sourceLotCode: fefo.lotCode || nextCystLot?.lotCode || 'LOT-ART-26A',
      brand,
      eggsPerGramOverride: eggsPerGOverride,
      cystsUsedKg: cystWeightKg,
      protocol,
      ageHours: 0,
      totalVolumeL: 120,
      remainingVolumeL: 120,
      totalNaupliiMillions: estM,
    });
    setBatchAgeHours(0);
    setToast(`Started ${protocol} cycle in ${selectedArtTank} (${gh}) · Est ${estM}M nauplii`);
    setTimeout(() => setToast(null), 3500);
  };

  const handleDistribute = () => {
    if (isExpiredOver24h) return;
    addFeedingEvent({
      tankId: distTargetTank,
      timestamp: `${selectedDateStr} ${new Date().toTimeString().substring(0, 5)}`,
      feedType: 'ARTEMIA',
      itemName: `Live Artemia (${activeHarvest.tankId} · ${activeHarvest.protocol})`,
      inventoryLotCode: activeHarvest.sourceLotCode,
      quantity: distLiters,
      unit: 'L',
      operator: currentPersona.name,
      notes: `Age ${batchAgeHours}h / 24h max`,
    });
    setActiveHarvest((prev) => ({ ...prev, remainingVolumeL: Math.max(0, prev.remainingVolumeL - distLiters) }));
    setToast(`Distributed ${distLiters}L concentrated Artemia to ${distTargetTank}`);
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
            MIFOKO · Artemia Production (2 Greenhouses × 10 Tanks: Art_01..Art_20) — FRD §14.3
          </span>
          <h3 className="text-lg font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-600" />
            <span>{language === 'en' ? 'Artemia Hatching & 24h Max Batch Age Guard' : 'Production Artemia & Garde 24h Max'}</span>
          </h3>
        </div>
        <span className="px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 font-mono text-xs font-bold text-amber-900">
          FEFO Cyst Lot: {nextCystLot?.lotCode || 'LOT-ART-26A'} ({formatNumber(nextCystLot?.remainingQuantity || 0, 1)} kg)
        </span>
      </div>

      {/* 2 x 10 Artemia Tank Grid */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2.5">
        <div className="text-xs font-extrabold uppercase text-slate-500">Select Tank (GH1: Art_01–10 · GH2: Art_11–20)</div>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
          {artemiaTanks.slice(0, 20).map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedArtTank(t.id)}
              className={`py-1.5 px-2 rounded-lg font-mono text-[11px] font-bold border transition-all ${
                selectedArtTank === t.id
                  ? 'bg-amber-600 text-white border-amber-600'
                  : t.status === 'ACTIVE'
                  ? 'bg-amber-50/70 text-amber-900 border-amber-200'
                  : 'bg-slate-50 text-slate-400 border-slate-200'
              }`}
            >
              {t.shortCode}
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
        {/* Left: Start Hatch Cycle w/ Brand Eggs/g Override */}
        <form onSubmit={handleStartCycle} className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3.5">
          <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5 border-b border-slate-100 pb-2">
            <Layers className="w-4 h-4 text-amber-600" />
            <span>Incubate Cysts ({selectedArtTank})</span>
          </h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Cyst Brand</label>
              <select value={brand} onChange={(e) => setBrand(e.target.value)} className="w-full p-2 border rounded-lg font-bold bg-slate-50">
                <option value="INVE Sep-Art">INVE Sep-Art</option>
                <option value="Great Salt Lake AF">Great Salt Lake AF</option>
                <option value="BioMar Premium">BioMar Premium</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Eggs / g Override</label>
              <input type="number" step={5000} value={eggsPerGOverride} onChange={(e) => setEggsPerGOverride(Number(e.target.value))} className="w-full p-2 border rounded-lg font-mono font-bold" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(['16H', '20H', '24H'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setProtocol(p)}
                className={`py-2 rounded-lg font-bold border ${protocol === p ? 'bg-amber-600 text-white border-amber-600' : 'bg-slate-50 text-slate-700 border-slate-200'}`}
              >
                {p} Cycle
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Cysts Weight (kg)</label>
              <input type="number" step="0.1" value={cystWeightKg} onChange={(e) => setCystWeightKg(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Hatch Eff. (%)</label>
              <input type="number" value={hatchEfficiencyPct} onChange={(e) => setHatchEfficiencyPct(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
            </div>
          </div>

          <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold">
            Deduct FEFO Cysts & Launch Cycle
          </button>
        </form>

        {/* Right: Concentrated Sub-Inventory & 24h Age Lockout */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div>
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Droplet className="w-4 h-4 text-ocean-600" />
                <span>Harvest Ready Suspension ({activeHarvest.tankId})</span>
              </h4>
              <div className="text-[11px] font-mono text-slate-500">
                {activeHarvest.brand} · {formatCount(activeHarvest.eggsPerGramOverride)} eggs/g · {activeHarvest.totalNaupliiMillions}M Nii
              </div>
            </div>
            <div className="text-right font-mono">
              <div className="text-lg font-black text-ocean-700">{activeHarvest.remainingVolumeL} / {activeHarvest.totalVolumeL} L</div>
            </div>
          </div>

          {/* Simulate / Monitor Batch Age (Max 24h Rule) */}
          <div className={`p-3.5 rounded-xl border space-y-2 ${isExpiredOver24h ? 'bg-rose-50 border-rose-300' : 'bg-slate-50 border-slate-200'}`}>
            <div className="flex items-center justify-between">
              <span className="font-bold flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-600" />
                Harvest Batch Age: <strong className="font-mono">{batchAgeHours}h / 24h max</strong>
              </span>
              {isExpiredOver24h && (
                <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black flex items-center gap-1">
                  <Lock className="w-3 h-3" /> EXPIRED &gt; 24H BLOCKED
                </span>
              )}
            </div>
            <input type="range" min={0} max={30} value={batchAgeHours} onChange={(e) => setBatchAgeHours(Number(e.target.value))} className="w-full accent-amber-600" />
            {isExpiredOver24h && (
              <div className="text-rose-800 font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Cold-stored Artemia older than 24h is blocked from larval distribution per FRD §14.3.
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Destination EL / NU Tank</label>
              <select value={distTargetTank} onChange={(e) => setDistTargetTank(e.target.value)} className="w-full p-2 border rounded-xl font-mono font-bold bg-slate-50">
                {larvalDestTanks.map((t) => <option key={t.id} value={t.id}>{t.id} ({t.greenhouse})</option>)}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Volume to Distribute (L)</label>
              <input type="number" value={distLiters} onChange={(e) => setDistLiters(Number(e.target.value))} className="w-full p-2 border rounded-xl font-mono font-bold" />
            </div>
          </div>

          <button
            type="button"
            disabled={isExpiredOver24h || activeHarvest.remainingVolumeL < distLiters}
            onClick={handleDistribute}
            className="w-full py-2.5 rounded-xl bg-ocean-600 hover:bg-ocean-700 disabled:bg-slate-300 text-white font-bold"
          >
            {isExpiredOver24h ? 'Blocked (> 24h Old Batch)' : `Distribute ${distLiters}L to ${distTargetTank}`}
          </button>
        </div>
      </div>
    </div>
  );
};
