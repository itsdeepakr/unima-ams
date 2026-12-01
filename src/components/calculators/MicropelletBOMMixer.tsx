// UNIMA Madagascar AMS
// In-House Feed Mix Formulator (% Split OR Direct Qty kg) + FEFO Lot Deduction + Earliest Component Expiry (FRD §14.2)

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { getFefoAvailableLots } from '../../utils/fieldRules';
import { formatNumber } from '../../utils/formatters';
import { CheckCircle2, Layers, Scale, Sparkles } from 'lucide-react';

export const MicropelletBOMMixer: React.FC = () => {
  const { inventory, addInventoryLot, deductInventoryFefo, selectedDateStr } = useMockStore();
  const { language } = useLanguage();

  const [mode, setMode] = useState<'PERCENT' | 'QTY'>('PERCENT');
  const [targetKg, setTargetKg] = useState<number>(10);
  const [mixName, setMixName] = useState<string>('Mix-Larval-S2 (150-250µm)');

  const [frippakPct, setFrippakPct] = useState<number>(40);
  const [gemmaPct, setGemmaPct] = useState<number>(40);
  const [spirulinePct, setSpirulinePct] = useState<number>(20);

  const [frippakKg, setFrippakKg] = useState<number>(4.0);
  const [gemmaKg, setGemmaKg] = useState<number>(4.0);
  const [spirulineKg, setSpirulineKg] = useState<number>(2.0);
  const [createdBatch, setCreatedBatch] = useState<{ code: string; totalKg: number; expiry: string } | null>(null);

  const fpkItem = inventory.find((i) => i.id === 'INV-FEED-01');
  const gemItem = inventory.find((i) => i.id === 'INV-FEED-02');
  const spiItem = inventory.find((i) => i.id === 'INV-FEED-03');

  const fpkLot = fpkItem ? getFefoAvailableLots(fpkItem, selectedDateStr)[0] : undefined;
  const gemLot = gemItem ? getFefoAvailableLots(gemItem, selectedDateStr)[0] : undefined;
  const spiLot = spiItem ? getFefoAvailableLots(spiItem, selectedDateStr)[0] : undefined;

  const pctSum = frippakPct + gemmaPct + spirulinePct;
  const reqFpkKg = mode === 'PERCENT' ? Math.round((targetKg * (frippakPct / 100)) * 100) / 100 : frippakKg;
  const reqGemKg = mode === 'PERCENT' ? Math.round((targetKg * (gemmaPct / 100)) * 100) / 100 : gemmaKg;
  const reqSpiKg = mode === 'PERCENT' ? Math.round((targetKg * (spirulinePct / 100)) * 100) / 100 : spirulineKg;
  const effectiveTotalKg = Math.round((reqFpkKg + reqGemKg + reqSpiKg) * 100) / 100;

  const isInvalidPct = mode === 'PERCENT' && pctSum !== 100;

  const handleCreateMix = (e: React.FormEvent) => {
    e.preventDefault();
    if (isInvalidPct || effectiveTotalKg <= 0) return;
    deductInventoryFefo('INV-FEED-01', reqFpkKg);
    deductInventoryFefo('INV-FEED-02', reqGemKg);
    deductInventoryFefo('INV-FEED-03', reqSpiKg);

    const expiries = [fpkLot?.expiryDate, gemLot?.expiryDate, spiLot?.expiryDate].filter(Boolean) as string[];
    const earliestExpiry = expiries.sort()[0] || '2027-01-20';
    const newCode = `MIX-${selectedDateStr.substring(0, 7).replace('-', '')}-${Date.now().toString().slice(-3)}`;

    addInventoryLot(
      'INV-MIX-CUSTOM',
      {
        lotCode: newCode,
        supplier: 'UNIMA In-House Mix',
        receivedDate: selectedDateStr,
        expiryDate: earliestExpiry,
        initialQuantity: effectiveTotalKg,
        remainingQuantity: effectiveTotalKg,
        unit: 'kg',
        storeroomId: 'LARVAE_STORE',
        status: 'AVAILABLE',
      },
      mixName
    );
    setCreatedBatch({ code: newCode, totalKg: effectiveTotalKg, expiry: earliestExpiry });
  };

  return (
    <div className="space-y-5 text-xs">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-ocean-700">
            In-House Feed Mixing · FEFO Lot Deduction (§14.2)
          </span>
          <h3 className="text-lg font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <Scale className="w-5 h-5 text-ocean-600" />
            <span>{language === 'en' ? 'Feed Mix Formulator (% or Direct Qty)' : 'Formulateur Mélanges (% ou Qté)'}</span>
          </h3>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 font-bold">
          <button type="button" onClick={() => setMode('PERCENT')} className={`px-3 py-1.5 rounded-lg ${mode === 'PERCENT' ? 'bg-white text-ocean-700 shadow-2xs' : 'text-slate-600'}`}>
            By % + Target kg
          </button>
          <button type="button" onClick={() => setMode('QTY')} className={`px-3 py-1.5 rounded-lg ${mode === 'QTY' ? 'bg-white text-ocean-700 shadow-2xs' : 'text-slate-600'}`}>
            By Direct Qty (kg)
          </button>
        </div>
      </div>

      {createdBatch && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl font-bold text-emerald-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Created Mix Lot <strong className="font-mono">{createdBatch.code}</strong> ({createdBatch.totalKg} kg)</span>
          </div>
          <span className="font-mono text-[11px]">Earliest Component Expiry: {createdBatch.expiry}</span>
        </div>
      )}

      <form onSubmit={handleCreateMix} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-slate-600 mb-1">Mix Recipe Label</label>
            <input type="text" value={mixName} onChange={(e) => setMixName(e.target.value)} className="w-full p-2 border rounded-xl font-bold" />
          </div>
          {mode === 'PERCENT' ? (
            <div>
              <label className="block font-bold text-slate-600 mb-1">Target Batch Weight (kg)</label>
              <input type="number" step="0.5" value={targetKg} onChange={(e) => setTargetKg(Number(e.target.value))} className="w-full p-2 border rounded-xl font-mono font-bold" />
            </div>
          ) : (
            <div>
              <label className="block font-bold text-slate-600 mb-1">Computed Total Batch (kg)</label>
              <div className="p-2 bg-ocean-50 border border-ocean-200 rounded-xl font-mono font-black text-ocean-800">{effectiveTotalKg} kg</div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Frippak (<150µm)', lot: fpkLot, pct: frippakPct, setPct: setFrippakPct, qty: frippakKg, setQty: setFrippakKg, req: reqFpkKg },
            { label: 'Gemma Micro 300', lot: gemLot, pct: gemmaPct, setPct: setGemmaPct, qty: gemmaKg, setQty: setGemmaKg, req: reqGemKg },
            { label: 'Spiruline Pure Bio', lot: spiLot, pct: spirulinePct, setPct: setSpirulinePct, qty: spirulineKg, setQty: setSpirulineKg, req: reqSpiKg },
          ].map((c) => (
            <div key={c.label} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="font-bold text-slate-900">{c.label}</div>
              <div className="text-[10px] font-mono text-emerald-700">
                FEFO: {c.lot?.lotCode || 'N/A'} ({formatNumber(c.lot?.remainingQuantity || 0, 1)} kg · Exp {c.lot?.expiryDate || '-'})
              </div>
              {mode === 'PERCENT' ? (
                <div className="flex items-center gap-2">
                  <input type="number" min={0} max={100} value={c.pct} onChange={(e) => c.setPct(Number(e.target.value))} className="w-20 p-1.5 border rounded-lg font-mono font-bold text-center bg-white" />
                  <span className="font-bold text-slate-500">% → <strong className="text-slate-900">{c.req} kg</strong></span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <input type="number" step="0.1" min={0} value={c.qty} onChange={(e) => c.setQty(Number(e.target.value))} className="w-24 p-1.5 border rounded-lg font-mono font-bold bg-white" />
                  <span className="font-bold text-slate-500">kg</span>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <div className="font-bold">
            {mode === 'PERCENT' && (
              <span className={isInvalidPct ? 'text-rose-600' : 'text-emerald-700'}>
                Ratio Sum: {pctSum}% {isInvalidPct ? '(must equal 100%)' : '✓'}
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={isInvalidPct}
            className="px-5 py-2.5 rounded-xl bg-ocean-600 hover:bg-ocean-700 disabled:bg-slate-300 text-white font-bold flex items-center gap-1.5"
          >
            <Layers className="w-4 h-4" />
            <span>Create Traceable Mix Lot ({effectiveTotalKg} kg)</span>
          </button>
        </div>
      </form>
    </div>
  );
};
