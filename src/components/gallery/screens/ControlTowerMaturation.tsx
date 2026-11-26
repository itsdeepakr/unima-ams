// UNIMA Madagascar AMS
// Screen 1: Control Tower — Broodstock Maturation & Storage (1920x1080)
// High-contrast, dense operations wall display matching Claude artifact exactly

import React, { useState } from 'react';
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle2, 
  Droplets, 
  TrendingUp, 
  Clock, 
  Flame, 
  RefreshCw 
} from 'lucide-react';
import { formatCount, formatNumber } from '../../../utils/formatters';

interface TankRow {
  id: string;
  batch: string;
  origin: string;
  males: number;
  maleAvgWeight: number;
  females: number;
  femaleAvgWeight: number;
  survivalPct: number;
  biomassCharge: number;
  feedRationPct: number;
  stage4Females: number;
  niiProdEstimate: string;
  tempC: number;
  doPct: number;
  salinity: number;
  waterSystem: 'OFR' | 'RAS';
  isAlert?: boolean;
}

const TANK_DATA: TankRow[] = [
  { id: 'BM_1.1', batch: 'MG26.01', origin: 'MG', males: 30, maleAvgWeight: 98, females: 35, femaleAvgWeight: 58, survivalPct: 93.4, biomassCharge: 0.78, feedRationPct: 10.0, stage4Females: 7, niiProdEstimate: '1.21 M', tempC: 28.5, doPct: 97.1, salinity: 35, waterSystem: 'OFR' },
  { id: 'BM_1.2', batch: 'MG26.01', origin: 'MG', males: 27, maleAvgWeight: 98, females: 35, femaleAvgWeight: 58, survivalPct: 94.4, biomassCharge: 0.76, feedRationPct: 10.6, stage4Females: 2, niiProdEstimate: '0.38 M', tempC: 28.5, doPct: 97.5, salinity: 35, waterSystem: 'OFR' },
  { id: 'BM_1.3', batch: 'MG26.01', origin: 'MG', males: 30, maleAvgWeight: 93, females: 34, femaleAvgWeight: 59, survivalPct: 95.4, biomassCharge: 0.78, feedRationPct: 11.2, stage4Females: 3, niiProdEstimate: '0.52 M', tempC: 28.5, doPct: 95.9, salinity: 35, waterSystem: 'OFR' },
  { id: 'BM_1.4', batch: 'MG26.01', origin: 'MG', males: 31, maleAvgWeight: 94, females: 35, femaleAvgWeight: 50, survivalPct: 96.4, biomassCharge: 0.79, feedRationPct: 11.8, stage4Females: 1, niiProdEstimate: '—', tempC: 28.5, doPct: 98.1, salinity: 35, waterSystem: 'OFR' },
  { id: 'BM_1.5', batch: 'MG26.01', origin: 'MG', males: 33, maleAvgWeight: 95, females: 34, femaleAvgWeight: 60, survivalPct: 97.4, biomassCharge: 0.81, feedRationPct: 12.4, stage4Females: 4, niiProdEstimate: '0.74 M', tempC: 28.5, doPct: 96.3, salinity: 35, waterSystem: 'OFR' },
  { id: 'BM_1.6', batch: 'MG26.01', origin: 'MG', males: 25, maleAvgWeight: 88, females: 29, femaleAvgWeight: 59, survivalPct: 98.4, biomassCharge: 0.72, feedRationPct: 10.0, stage4Females: 0, niiProdEstimate: '—', tempC: 28.5, doPct: 98.5, salinity: 35, waterSystem: 'OFR' },
  { id: 'BM_1.7', batch: 'SG26.01', origin: 'SG', males: 33, maleAvgWeight: 102, females: 49, femaleAvgWeight: 60, survivalPct: 93.4, biomassCharge: 0.84, feedRationPct: 10.6, stage4Females: 5, niiProdEstimate: '0.96 M', tempC: 28.5, doPct: 98.1, salinity: 35, waterSystem: 'OFR' },
  { id: 'BM_1.8', batch: 'SG26.01', origin: 'SG', males: 44, maleAvgWeight: 104, females: 49, femaleAvgWeight: 60, survivalPct: 94.4, biomassCharge: 0.96, feedRationPct: 11.2, stage4Females: 3, niiProdEstimate: '0.41 M', tempC: 28.5, doPct: 97.9, salinity: 35, waterSystem: 'OFR' },
  { id: 'BM_2.1', batch: 'SG26.01', origin: 'SG', males: 34, maleAvgWeight: 105, females: 35, femaleAvgWeight: 86, survivalPct: 95.4, biomassCharge: 0.86, feedRationPct: 11.8, stage4Females: 2, niiProdEstimate: '0.33 M', tempC: 28.5, doPct: 96.8, salinity: 35, waterSystem: 'RAS' },
  { id: 'BM_2.2', batch: 'SG26.01', origin: 'SG', males: 36, maleAvgWeight: 107, females: 37, femaleAvgWeight: 86, survivalPct: 96.4, biomassCharge: 0.89, feedRationPct: 12.4, stage4Females: 4, niiProdEstimate: '0.62 M', tempC: 28.5, doPct: 97.8, salinity: 35, waterSystem: 'RAS' },
  { id: 'BM_2.3', batch: 'SG26.01', origin: 'SG', males: 36, maleAvgWeight: 108, females: 35, femaleAvgWeight: 89, survivalPct: 97.4, biomassCharge: 0.88, feedRationPct: 10.0, stage4Females: 3, niiProdEstimate: '0.47 M', tempC: 28.5, doPct: 98.9, salinity: 35, waterSystem: 'RAS' },
  { id: 'BM_2.4', batch: 'SG26.01', origin: 'SG', males: 35, maleAvgWeight: 108, females: 38, femaleAvgWeight: 91, survivalPct: 98.4, biomassCharge: 0.87, feedRationPct: 10.6, stage4Females: 1, niiProdEstimate: '—', tempC: 28.5, doPct: 97.8, salinity: 35, waterSystem: 'RAS' },
  { id: 'BM_2.5', batch: 'SG26.01', origin: 'SG', males: 34, maleAvgWeight: 105, females: 36, femaleAvgWeight: 85, survivalPct: 93.4, biomassCharge: 0.86, feedRationPct: 11.2, stage4Females: 2, niiProdEstimate: '0.21 M', tempC: 28.5, doPct: 97.4, salinity: 35, waterSystem: 'RAS' },
  { id: 'BM_2.6', batch: 'SG26.01', origin: 'SG', males: 35, maleAvgWeight: 107, females: 34, femaleAvgWeight: 88, survivalPct: 94.4, biomassCharge: 0.87, feedRationPct: 11.8, stage4Females: 3, niiProdEstimate: '0.35 M', tempC: 28.5, doPct: 98.7, salinity: 35, waterSystem: 'RAS' },
  { id: 'BM_2.7', batch: 'SG26.01', origin: 'SG', males: 35, maleAvgWeight: 97, females: 51, femaleAvgWeight: 55, survivalPct: 95.4, biomassCharge: 0.84, feedRationPct: 12.4, stage4Females: 1, niiProdEstimate: '—', tempC: 27.6, doPct: 95.9, salinity: 35, waterSystem: 'RAS', isAlert: true },
  { id: 'BM_2.8', batch: 'SG26.01', origin: 'SG', males: 35, maleAvgWeight: 103, females: 49, femaleAvgWeight: 58, survivalPct: 96.4, biomassCharge: 0.86, feedRationPct: 10.0, stage4Females: 0, niiProdEstimate: '—', tempC: 28.5, doPct: 98.7, salinity: 35, waterSystem: 'RAS' },
];

export const ControlTowerMaturation: React.FC = () => {
  const [selectedWaterSystem, setSelectedWaterSystem] = useState<'ALL' | 'OFR' | 'RAS'>('ALL');

  const filteredTanks = TANK_DATA.filter(t => {
    if (selectedWaterSystem === 'ALL') return true;
    return t.waterSystem === selectedWaterSystem;
  });

  return (
    <div className="space-y-4 bg-[#050911] text-slate-100 p-5 rounded-2xl border border-slate-800 shadow-2xl font-sans">
      {/* 1. KIOSK HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div className="flex items-center space-x-3">
          <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400/50" />
          <div>
            <h2 className="text-xl font-black text-white tracking-tight uppercase">
              Broodstock · Maturation & Storage
            </h2>
            <p className="text-xs text-slate-400">
              Live facility operational telemetry across 16 maturation tanks & storage quarantine
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 text-xs font-mono text-slate-400">
          <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800">
            Center: Zone 2 Maturation
          </span>
          <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800">
            Thu 26 Nov 2026 - 10:42
          </span>
          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
            ● Live
          </span>
        </div>
      </div>

      {/* 2. TOP 6 KPI METRICS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-[#0b1322] p-3.5 rounded-xl border border-slate-800/90 shadow-sm">
          <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">Females</span>
          <span className="text-2xl font-black text-white mt-1 block">548</span>
          <span className="text-[10px] text-slate-500 block">in maturation</span>
        </div>

        <div className="bg-[#0b1322] p-3.5 rounded-xl border border-slate-800/90 shadow-sm">
          <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">Males</span>
          <span className="text-2xl font-black text-white mt-1 block">589</span>
          <span className="text-[10px] text-slate-500 block">in maturation</span>
        </div>

        <div className="bg-[#0b1322] p-3.5 rounded-xl border border-slate-800/90 shadow-sm">
          <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">Survival F / M</span>
          <span className="text-xl font-black text-emerald-400 mt-1 block">96.2% / 94.8%</span>
          <span className="text-[10px] text-slate-500 block">since reception</span>
        </div>

        <div className="bg-[#0b1322] p-3.5 rounded-xl border border-slate-800/90 shadow-sm">
          <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">Stage-4 Females</span>
          <span className="text-2xl font-black text-teal-300 mt-1 block">41</span>
          <span className="text-[10px] text-teal-400/80 block">ready tonight</span>
        </div>

        <div className="bg-[#0b1322] p-3.5 rounded-xl border border-slate-800/90 shadow-sm">
          <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">Nii Last Night</span>
          <span className="text-2xl font-black text-cyan-300 mt-1 block">6.2 M</span>
          <span className="text-[10px] text-slate-500 block">14 spawns / 22 selected</span>
        </div>

        <div className="bg-[#0b1322] p-3.5 rounded-xl border border-rose-900/40 shadow-sm bg-gradient-to-br from-[#0b1322] to-rose-950/20">
          <span className="text-[10px] font-black uppercase text-rose-400 block tracking-wider">Open Alerts</span>
          <span className="text-2xl font-black text-rose-400 mt-1 block">2</span>
          <span className="text-[10px] text-rose-400/80 block">1 critical · 1 warning</span>
        </div>
      </div>

      {/* 3. STORAGE TANK SIDE-CARD & 16-TANK GRID */}
      <div className="grid grid-cols-12 gap-4">
        {/* Storage Tank Card: P_1.1 */}
        <div className="col-span-12 lg:col-span-3 bg-[#0b1322] p-4 rounded-xl border border-slate-800/90 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div>
              <span className="text-base font-black text-white">P_1.1</span>
              <span className="text-[10px] text-slate-400 block font-mono">Storage · MG26.01 · batch 2026_11</span>
            </div>
            <span className="px-2 py-0.5 rounded bg-teal-950 border border-teal-800 text-teal-300 text-[10px] font-mono">
              Day 15
            </span>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="flex justify-between py-1 border-b border-slate-800/50">
              <span className="text-slate-400">Stockage (M/F):</span>
              <span className="text-white font-bold">326 / 75 g • 337 / 49 g</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/50">
              <span className="text-slate-400">Biomass Charge:</span>
              <span className="text-teal-400 font-bold">1.2 kg/m³</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/50">
              <span className="text-slate-400">Survival:</span>
              <span className="text-emerald-400 font-bold">97.4%</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/50">
              <span className="text-slate-400">%TN / day:</span>
              <span className="text-white">11.8%</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/50">
              <span className="text-slate-400">Motile / Dead:</span>
              <span className="text-white">21 / 2</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">T° · O₂ · pH:</span>
              <span className="text-cyan-300 font-bold">28.0°C · 101% · 8.16</span>
            </div>
          </div>

          {/* Mini Storage Tank P_1.2 */}
          <div className="pt-3 border-t border-slate-800 space-y-2 text-xs font-mono">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white">P_1.2 (Domesticated)</span>
              <span className="text-slate-400 text-[10px]">Day 11</span>
            </div>
            <div className="flex justify-between text-[11px] text-slate-300">
              <span>Stock: 318 / 71g • 330 / 47g</span>
              <span className="text-teal-400 font-bold">1.1 kg/m³</span>
            </div>
          </div>
        </div>

        {/* 16 Maturation Tanks Grid */}
        <div className="col-span-12 lg:col-span-9 bg-[#0b1322] rounded-xl border border-slate-800/90 overflow-hidden flex flex-col">
          {/* Table Header Filter */}
          <div className="p-3 border-b border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-white uppercase tracking-wider text-[11px]">
                Maturation Tanks (16 Units)
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                8 OFR (Open Flow) • 8 RAS (Recirculating)
              </span>
            </div>

            <div className="flex items-center space-x-1 font-mono text-[10px]">
              <button
                onClick={() => setSelectedWaterSystem('ALL')}
                className={`px-2 py-0.5 rounded ${selectedWaterSystem === 'ALL' ? 'bg-teal-600 text-white font-bold' : 'text-slate-400 hover:bg-slate-800'}`}
              >
                All (16)
              </button>
              <button
                onClick={() => setSelectedWaterSystem('OFR')}
                className={`px-2 py-0.5 rounded ${selectedWaterSystem === 'OFR' ? 'bg-teal-600 text-white font-bold' : 'text-slate-400 hover:bg-slate-800'}`}
              >
                OFR (8)
              </button>
              <button
                onClick={() => setSelectedWaterSystem('RAS')}
                className={`px-2 py-0.5 rounded ${selectedWaterSystem === 'RAS' ? 'bg-teal-600 text-white font-bold' : 'text-slate-400 hover:bg-slate-800'}`}
              >
                RAS (8)
              </button>
            </div>
          </div>

          {/* Dense High-Resolution Table */}
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-[11px] font-mono">
              <thead className="bg-[#080d17] text-slate-400 border-b border-slate-800 text-[10px]">
                <tr>
                  <th className="p-2">TANK</th>
                  <th className="p-2">BATCH</th>
                  <th className="p-2">ORIGIN</th>
                  <th className="p-2"># M</th>
                  <th className="p-2">AVG W (g)</th>
                  <th className="p-2"># F</th>
                  <th className="p-2">AVG W (g)</th>
                  <th className="p-2">SURV. %</th>
                  <th className="p-2">CHARGE</th>
                  <th className="p-2">%TN</th>
                  <th className="p-2">STAGE 4</th>
                  <th className="p-2">NII PROD.</th>
                  <th className="p-2">T°C</th>
                  <th className="p-2">DO %</th>
                  <th className="p-2">SAL</th>
                  <th className="p-2">WATER</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {filteredTanks.map(tank => (
                  <tr 
                    key={tank.id} 
                    className={`hover:bg-slate-800/40 transition-colors ${
                      tank.isAlert ? 'bg-rose-950/20 text-rose-300 font-semibold' : ''
                    }`}
                  >
                    <td className="p-2 font-bold text-white flex items-center space-x-1.5">
                      {tank.isAlert && <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
                      <span>{tank.id}</span>
                    </td>
                    <td className="p-2 text-slate-400">{tank.batch}</td>
                    <td className="p-2 text-slate-400">{tank.origin}</td>
                    <td className="p-2 font-semibold text-slate-200">{tank.males}</td>
                    <td className="p-2 text-slate-400">{tank.maleAvgWeight}</td>
                    <td className="p-2 font-semibold text-slate-200">{tank.females}</td>
                    <td className="p-2 text-slate-400">{tank.femaleAvgWeight}</td>
                    <td className="p-2 text-emerald-400 font-bold">{tank.survivalPct}%</td>
                    <td className="p-2 text-teal-300">{tank.biomassCharge}</td>
                    <td className="p-2">{tank.feedRationPct}%</td>
                    <td className="p-2 font-black text-teal-300 text-xs">
                      {tank.stage4Females > 0 ? (
                        <span className="px-1.5 py-0.5 rounded bg-teal-950 border border-teal-800">
                          {tank.stage4Females} ★
                        </span>
                      ) : (
                        <span className="text-slate-600">0</span>
                      )}
                    </td>
                    <td className="p-2 text-cyan-300 font-bold">{tank.niiProdEstimate}</td>
                    <td className={`p-2 font-bold ${tank.isAlert ? 'text-rose-400 bg-rose-950/40 rounded px-1' : ''}`}>
                      {tank.tempC.toFixed(1)}
                    </td>
                    <td className="p-2 text-slate-300">{tank.doPct.toFixed(1)}%</td>
                    <td className="p-2 text-slate-400">{tank.salinity}</td>
                    <td className="p-2">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        tank.waterSystem === 'OFR' 
                          ? 'bg-sky-950 text-sky-300 border border-sky-800' 
                          : 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                      }`}>
                        {tank.waterSystem}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 4. BOTTOM REAL-TIME TICKER & KIOSK SLIDESHOW STATUS */}
      <div className="p-2.5 rounded-xl bg-[#080d17] border border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          <span className="text-rose-400 font-bold">ALERTE OPÉRATIONNELLE:</span>
          <span>BM_2.7 temperature 27.6°C (seuil max 27.5°C) • EL_09 survie 41% à J9</span>
        </div>

        <div className="flex items-center space-x-3 text-[11px] text-slate-500">
          <span>Kiosk Slide 1/4</span>
          <span>•</span>
          <span>Next rotation in 15s</span>
        </div>
      </div>
    </div>
  );
};
