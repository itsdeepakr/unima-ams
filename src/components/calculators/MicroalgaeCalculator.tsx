// UNIMA Madagascar AMS
// Algae Production Phase 1 (Single Tank AT-1 Concentration & Harvest Readiness Trend)
// Aligned with Nov 28 FRD §14.4: Separate from Artemia; concentration readings in cells/mL; ZERO larvae tank dosing calculator in Phase 1.

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { formatCount } from '../../utils/formatters';
import { CheckCircle2, Droplets, FlaskConical, Plus, TrendingUp } from 'lucide-react';

export const MicroalgaeCalculator: React.FC = () => {
  const { algaeReadings, addAlgaeReading } = useMockStore();
  const { language } = useLanguage();

  const [cellsPerMl, setCellsPerMl] = useState<number>(1350000);
  const [salinityPsu, setSalinityPsu] = useState<number>(33.5);
  const [temperatureC, setTemperatureC] = useState<number>(27.2);
  const [species, setSpecies] = useState<string>('Chaetoceros calcitrans');
  const [toast, setToast] = useState<string | null>(null);

  const latest = algaeReadings[0];
  const isReady = (latest?.cellsPerMl || 0) >= 1000000;

  const handleLogReading = (e: React.FormEvent) => {
    e.preventDefault();
    addAlgaeReading(cellsPerMl, salinityPsu, temperatureC, species);
    setToast(`Logged AT-1 reading: ${formatCount(cellsPerMl)} cells/mL`);
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <div className="space-y-5">
      {/* Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
            MIFOKO · Phase 1 Algae Monitoring · Single Tank AT-1 (§14.4)
          </span>
          <h3 className="text-lg font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-emerald-600" />
            <span>{language === 'en' ? 'Algae Culture Concentration (AT-1)' : 'Culture Algues AT-1 (Concentrations)'}</span>
          </h3>
          <p className="text-xs text-slate-500">
            {language === 'en'
              ? 'Concentration trend in cells/mL; harvest ready at ≥ 1 000 000 cells/mL (larvae dosing calculator deferred).'
              : 'Suivi concentration en cell/mL ; prêt récolte ≥ 1 000 000 cell/mL.'}
          </p>
        </div>

        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-right">
          <div className="text-[10px] font-bold uppercase text-emerald-700">AT-1 Latest Status</div>
          <div className="font-mono font-black text-base text-slate-900">
            {formatCount(latest?.cellsPerMl || 0)} cells/mL
          </div>
          <span className={`text-[11px] font-bold ${isReady ? 'text-emerald-700' : 'text-amber-700'}`}>
            {isReady ? '● Harvest Ready (≥ 1.0M)' : '● Growing (< 1.0M)'}
          </span>
        </div>
      </div>

      {toast && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Form */}
        <form onSubmit={handleLogReading} className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 text-xs">
          <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-2">
            <Droplets className="w-4 h-4 text-emerald-600" />
            <span>Record AT-1 Cell Count (Malassez / Hemocytometer)</span>
          </h4>
          <div>
            <label className="block font-bold text-slate-600 mb-1">Algae Species</label>
            <select value={species} onChange={(e) => setSpecies(e.target.value)} className="w-full p-2 border rounded-xl font-bold bg-slate-50">
              <option value="Chaetoceros calcitrans">Chaetoceros calcitrans</option>
              <option value="Thalassiosira weissflogii">Thalassiosira weissflogii</option>
              <option value="Isochrysis galbana">Isochrysis galbana</option>
            </select>
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">Concentration (cells / mL)</label>
            <input
              type="number"
              step={50000}
              value={cellsPerMl}
              onChange={(e) => setCellsPerMl(Number(e.target.value))}
              className="w-full p-2.5 border border-emerald-300 bg-emerald-50/40 rounded-xl font-mono font-black text-base text-slate-900"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Temperature (°C)</label>
              <input type="number" step="0.1" value={temperatureC} onChange={(e) => setTemperatureC(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Salinity (PSU)</label>
              <input type="number" step="0.5" value={salinityPsu} onChange={(e) => setSalinityPsu(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center justify-center gap-1.5">
            <Plus className="w-4 h-4" />
            <span>Record AT-1 Reading</span>
          </button>
        </form>

        {/* Trend & History */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <span>AT-1 Harvest Readiness Trend (Target ≥ 1 000 000 cells/mL)</span>
          </h4>
          <div className="space-y-2.5">
            {algaeReadings.map((r) => {
              const pctWidth = Math.min(100, Math.round((r.cellsPerMl / 1600000) * 100));
              return (
                <div key={r.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                  <div className="flex justify-between font-mono">
                    <span className="font-bold text-slate-900">{r.date} {r.time} · {r.species}</span>
                    <span className={`font-black ${r.readyForHarvest ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {formatCount(r.cellsPerMl)} cells/mL
                    </span>
                  </div>
                  <div className="h-2.5 bg-white rounded-full overflow-hidden border border-slate-200">
                    <div className={`h-full ${r.readyForHarvest ? 'bg-emerald-500' : 'bg-amber-400'}`} style={{ width: `${pctWidth}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
