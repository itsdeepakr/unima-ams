// UNIMA Madagascar AMS
// Screen 3: Control Tower — Larvae 24 EL Tanks Overview (1920x1080)
// Complete 24-tank larval rearing wing wallboard matching Claude artifact

import React, { useState } from 'react';
import { 
  Droplets, 
  Activity, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  Filter, 
  Layers 
} from 'lucide-react';
import { formatCount } from '../../../utils/formatters';

interface LarvalTankCard {
  id: string;
  batchCode: string;
  stage: 'Z1' | 'Z2' | 'Z3' | 'M1' | 'M2' | 'M3' | 'PL1' | 'PL2' | 'PL4' | 'PL5' | 'PL6';
  ageDays: number;
  lockedBaseline: number;
  currentStock: number;
  survivalPct: number;
  activeMotilePct: number;
  gutFullness: number;
  algaeDensity: number;
  waterRenewalPct: number;
  doPct: number;
  tempC: number;
  waterSystem: 'OFR' | 'RAS';
  certification: 'BIO' | 'LABEL_ROUGE';
  isAlert?: boolean;
}

const LARVAL_24_TANKS: LarvalTankCard[] = [
  { id: 'EL_01', batchCode: '2026_11/BIO/0001', stage: 'PL6', ageDays: 16, lockedBaseline: 1200000, currentStock: 840000, survivalPct: 70.0, activeMotilePct: 96, gutFullness: 4, algaeDensity: 28, waterRenewalPct: 80, doPct: 98.2, tempC: 28.5, waterSystem: 'OFR', certification: 'BIO' },
  { id: 'EL_02', batchCode: '2026_11/BIO/0001', stage: 'PL6', ageDays: 16, lockedBaseline: 1150000, currentStock: 790000, survivalPct: 68.7, activeMotilePct: 95, gutFullness: 4, algaeDensity: 28, waterRenewalPct: 80, doPct: 97.8, tempC: 28.5, waterSystem: 'OFR', certification: 'BIO' },
  { id: 'EL_03', batchCode: '2026_11/LR/0002', stage: 'PL5', ageDays: 15, lockedBaseline: 1300000, currentStock: 910000, survivalPct: 70.0, activeMotilePct: 94, gutFullness: 4, algaeDensity: 26, waterRenewalPct: 70, doPct: 96.5, tempC: 28.4, waterSystem: 'OFR', certification: 'LABEL_ROUGE' },
  { id: 'EL_04', batchCode: '2026_11/LR/0002', stage: 'PL5', ageDays: 15, lockedBaseline: 1250000, currentStock: 860000, survivalPct: 68.8, activeMotilePct: 95, gutFullness: 4, algaeDensity: 26, waterRenewalPct: 70, doPct: 97.1, tempC: 28.5, waterSystem: 'OFR', certification: 'LABEL_ROUGE' },
  { id: 'EL_05', batchCode: '2026_11/BIO/0003', stage: 'PL4', ageDays: 14, lockedBaseline: 1400000, currentStock: 980000, survivalPct: 70.0, activeMotilePct: 93, gutFullness: 4, algaeDensity: 25, waterRenewalPct: 60, doPct: 98.4, tempC: 28.5, waterSystem: 'OFR', certification: 'BIO' },
  { id: 'EL_06', batchCode: '2026_11/BIO/0003', stage: 'PL4', ageDays: 14, lockedBaseline: 1350000, currentStock: 930000, survivalPct: 68.9, activeMotilePct: 94, gutFullness: 4, algaeDensity: 25, waterRenewalPct: 60, doPct: 97.9, tempC: 28.5, waterSystem: 'OFR', certification: 'BIO' },
  { id: 'EL_07', batchCode: '2026_11/BIO/0004', stage: 'M3', ageDays: 12, lockedBaseline: 1500000, currentStock: 1050000, survivalPct: 70.0, activeMotilePct: 92, gutFullness: 3, algaeDensity: 24, waterRenewalPct: 50, doPct: 96.8, tempC: 28.5, waterSystem: 'OFR', certification: 'BIO' },
  { id: 'EL_08', batchCode: '2026_11/BIO/0004', stage: 'M3', ageDays: 12, lockedBaseline: 1450000, currentStock: 990000, survivalPct: 68.3, activeMotilePct: 91, gutFullness: 3, algaeDensity: 24, waterRenewalPct: 50, doPct: 96.2, tempC: 28.5, waterSystem: 'OFR', certification: 'BIO' },
  { id: 'EL_09', batchCode: '2026_11/LR/0005', stage: 'M2', ageDays: 9, lockedBaseline: 1600000, currentStock: 656000, survivalPct: 41.0, activeMotilePct: 78, gutFullness: 2, algaeDensity: 22, waterRenewalPct: 40, doPct: 74.5, tempC: 28.8, waterSystem: 'RAS', certification: 'LABEL_ROUGE', isAlert: true },
  { id: 'EL_10', batchCode: '2026_11/LR/0005', stage: 'M2', ageDays: 9, lockedBaseline: 1550000, currentStock: 1040000, survivalPct: 67.1, activeMotilePct: 93, gutFullness: 3, algaeDensity: 22, waterRenewalPct: 40, doPct: 97.4, tempC: 28.5, waterSystem: 'RAS', certification: 'LABEL_ROUGE' },
  { id: 'EL_11', batchCode: '2026_11/BIO/0006', stage: 'M1', ageDays: 8, lockedBaseline: 1700000, currentStock: 1190000, survivalPct: 70.0, activeMotilePct: 95, gutFullness: 4, algaeDensity: 22, waterRenewalPct: 30, doPct: 98.1, tempC: 28.5, waterSystem: 'RAS', certification: 'BIO' },
  { id: 'EL_12', batchCode: '2026_11/BIO/0006', stage: 'M1', ageDays: 8, lockedBaseline: 1650000, currentStock: 1140000, survivalPct: 69.1, activeMotilePct: 94, gutFullness: 4, algaeDensity: 22, waterRenewalPct: 30, doPct: 98.5, tempC: 28.5, waterSystem: 'RAS', certification: 'BIO' },
  { id: 'EL_13', batchCode: '2026_11/BIO/0007', stage: 'Z3', ageDays: 6, lockedBaseline: 1800000, currentStock: 1290000, survivalPct: 71.7, activeMotilePct: 96, gutFullness: 4, algaeDensity: 25, waterRenewalPct: 20, doPct: 98.7, tempC: 28.5, waterSystem: 'RAS', certification: 'BIO' },
  { id: 'EL_14', batchCode: '2026_11/BIO/0007', stage: 'Z3', ageDays: 6, lockedBaseline: 1750000, currentStock: 1240000, survivalPct: 70.9, activeMotilePct: 95, gutFullness: 4, algaeDensity: 25, waterRenewalPct: 20, doPct: 98.3, tempC: 28.5, waterSystem: 'RAS', certification: 'BIO' },
  { id: 'EL_15', batchCode: '2026_11/LR/0008', stage: 'Z2', ageDays: 4, lockedBaseline: 1900000, currentStock: 1380000, survivalPct: 72.6, activeMotilePct: 95, gutFullness: 4, algaeDensity: 25, waterRenewalPct: 15, doPct: 97.9, tempC: 28.5, waterSystem: 'RAS', certification: 'LABEL_ROUGE' },
  { id: 'EL_16', batchCode: '2026_11/LR/0008', stage: 'Z2', ageDays: 4, lockedBaseline: 1850000, currentStock: 1330000, survivalPct: 71.9, activeMotilePct: 94, gutFullness: 4, algaeDensity: 25, waterRenewalPct: 15, doPct: 98.0, tempC: 28.5, waterSystem: 'RAS', certification: 'LABEL_ROUGE' },
  { id: 'EL_17', batchCode: '2026_11/BIO/0009', stage: 'Z1', ageDays: 3, lockedBaseline: 2000000, currentStock: 1490000, survivalPct: 74.5, activeMotilePct: 97, gutFullness: 4, algaeDensity: 25, waterRenewalPct: 10, doPct: 98.6, tempC: 28.5, waterSystem: 'RAS', certification: 'BIO' },
  { id: 'EL_18', batchCode: '2026_11/BIO/0009', stage: 'Z1', ageDays: 3, lockedBaseline: 1950000, currentStock: 1440000, survivalPct: 73.8, activeMotilePct: 96, gutFullness: 4, algaeDensity: 25, waterRenewalPct: 10, doPct: 98.9, tempC: 28.5, waterSystem: 'RAS', certification: 'BIO' },
  { id: 'EL_19', batchCode: '2026_11/BIO/0010', stage: 'Z1', ageDays: 2, lockedBaseline: 2100000, currentStock: 1600000, survivalPct: 76.2, activeMotilePct: 97, gutFullness: 4, algaeDensity: 25, waterRenewalPct: 0, doPct: 99.1, tempC: 28.5, waterSystem: 'OFR', certification: 'BIO' },
  { id: 'EL_20', batchCode: '2026_11/BIO/0010', stage: 'Z1', ageDays: 2, lockedBaseline: 2050000, currentStock: 1550000, survivalPct: 75.6, activeMotilePct: 96, gutFullness: 4, algaeDensity: 25, waterRenewalPct: 0, doPct: 98.8, tempC: 28.5, waterSystem: 'OFR', certification: 'BIO' },
  { id: 'EL_21', batchCode: '2026_11/LR/0011', stage: 'Z1', ageDays: 1, lockedBaseline: 2200000, currentStock: 1720000, survivalPct: 78.2, activeMotilePct: 98, gutFullness: 4, algaeDensity: 25, waterRenewalPct: 0, doPct: 99.4, tempC: 28.5, waterSystem: 'OFR', certification: 'LABEL_ROUGE' },
  { id: 'EL_22', batchCode: '2026_11/LR/0011', stage: 'Z1', ageDays: 1, lockedBaseline: 2150000, currentStock: 1670000, survivalPct: 77.7, activeMotilePct: 97, gutFullness: 4, algaeDensity: 25, waterRenewalPct: 0, doPct: 99.2, tempC: 28.5, waterSystem: 'OFR', certification: 'LABEL_ROUGE' },
  { id: 'EL_23', batchCode: '2026_11/BIO/0012', stage: 'Z1', ageDays: 1, lockedBaseline: 2300000, currentStock: 1820000, survivalPct: 79.1, activeMotilePct: 98, gutFullness: 4, algaeDensity: 25, waterRenewalPct: 0, doPct: 99.5, tempC: 28.5, waterSystem: 'OFR', certification: 'BIO' },
  { id: 'EL_24', batchCode: '2026_11/BIO/0012', stage: 'Z1', ageDays: 1, lockedBaseline: 2250000, currentStock: 1770000, survivalPct: 78.7, activeMotilePct: 98, gutFullness: 4, algaeDensity: 25, waterRenewalPct: 0, doPct: 99.3, tempC: 28.5, waterSystem: 'OFR', certification: 'BIO' },
];

export const ControlTowerLarvae: React.FC = () => {
  const [stageFilter, setStageFilter] = useState<'ALL' | 'ZOEA' | 'MYSIS' | 'PL'>('ALL');

  const filtered = LARVAL_24_TANKS.filter(t => {
    if (stageFilter === 'ZOEA') return t.stage.startsWith('Z');
    if (stageFilter === 'MYSIS') return t.stage.startsWith('M');
    if (stageFilter === 'PL') return t.stage.startsWith('PL');
    return true;
  });

  return (
    <div className="space-y-4 bg-[#050911] text-slate-100 p-5 rounded-2xl border border-slate-800 shadow-2xl font-sans">
      {/* 1. HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div className="flex items-center space-x-3">
          <span className="w-3 h-3 rounded-full bg-teal-400 animate-pulse shadow-sm shadow-teal-400/50" />
          <div>
            <h2 className="text-xl font-black text-white tracking-tight uppercase">
              Larval Rearing · 24 EL Tanks Complex
            </h2>
            <p className="text-xs text-slate-400">
              Live volumetric survival curves, immutable Day 2 baseline denominators, and microscopic AM/M/F indices
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 font-mono text-xs">
          <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-400">
            Active: 24/24 Units
          </span>
          <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
            ● Mean Survival: 68.4%
          </span>
        </div>
      </div>

      {/* 2. TOP METRICS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-[#0b1322] p-3 rounded-xl border border-slate-800">
          <span className="text-[10px] font-black uppercase text-slate-400 block">Total Larval Population</span>
          <span className="text-xl font-black text-white mt-0.5 block">18.42 M</span>
          <span className="text-[10px] text-slate-500 block">across 24 tanks</span>
        </div>
        <div className="bg-[#0b1322] p-3 rounded-xl border border-slate-800">
          <span className="text-[10px] font-black uppercase text-slate-400 block">Mean Survival</span>
          <span className="text-xl font-black text-emerald-400 mt-0.5 block">68.4%</span>
          <span className="text-[10px] text-slate-500 block">vs 55.0% target</span>
        </div>
        <div className="bg-[#0b1322] p-3 rounded-xl border border-slate-800">
          <span className="text-[10px] font-black uppercase text-slate-400 block">Avg AM Motility</span>
          <span className="text-xl font-black text-teal-300 mt-0.5 block">93.8%</span>
          <span className="text-[10px] text-teal-500 block">Active Swimming</span>
        </div>
        <div className="bg-[#0b1322] p-3 rounded-xl border border-slate-800">
          <span className="text-[10px] font-black uppercase text-slate-400 block">Daily Artemia Feeds</span>
          <span className="text-xl font-black text-amber-300 mt-0.5 block">34.2 kg</span>
          <span className="text-[10px] text-slate-500 block">INVE Sep-Art</span>
        </div>
        <div className="bg-[#0b1322] p-3 rounded-xl border border-slate-800">
          <span className="text-[10px] font-black uppercase text-slate-400 block">Daily Microalgae</span>
          <span className="text-xl font-black text-cyan-300 mt-0.5 block">1 850 L</span>
          <span className="text-[10px] text-slate-500 block">Chaetoceros 1.2M c/mL</span>
        </div>
        <div className="bg-[#0b1322] p-3 rounded-xl border border-rose-950/40">
          <span className="text-[10px] font-black uppercase text-rose-400 block">Critical Alerts</span>
          <span className="text-xl font-black text-rose-400 mt-0.5 block">1</span>
          <span className="text-[10px] text-rose-400/80 block">EL_09 Low DO (74%)</span>
        </div>
      </div>

      {/* 3. FILTER BAR */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-xs">
        <span className="text-slate-400 font-mono text-[11px]">
          Showing {filtered.length} of 24 rearing tanks
        </span>

        <div className="flex items-center space-x-1 font-mono text-[10px]">
          <button
            onClick={() => setStageFilter('ALL')}
            className={`px-2.5 py-1 rounded ${stageFilter === 'ALL' ? 'bg-teal-600 text-white font-bold' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            All (24)
          </button>
          <button
            onClick={() => setStageFilter('ZOEA')}
            className={`px-2.5 py-1 rounded ${stageFilter === 'ZOEA' ? 'bg-teal-600 text-white font-bold' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            Zoea (10)
          </button>
          <button
            onClick={() => setStageFilter('MYSIS')}
            className={`px-2.5 py-1 rounded ${stageFilter === 'MYSIS' ? 'bg-teal-600 text-white font-bold' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            Mysis (6)
          </button>
          <button
            onClick={() => setStageFilter('PL')}
            className={`px-2.5 py-1 rounded ${stageFilter === 'PL' ? 'bg-teal-600 text-white font-bold' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            Post-Larves (8)
          </button>
        </div>
      </div>

      {/* 4. DENSE TABLE */}
      <div className="bg-[#0b1322] rounded-xl border border-slate-800 overflow-x-auto">
        <table className="w-full text-left text-[11px] font-mono">
          <thead className="bg-[#080d17] text-slate-400 border-b border-slate-800 text-[10px]">
            <tr>
              <th className="p-2">TANK</th>
              <th className="p-2">BATCH CODE</th>
              <th className="p-2">STAGE</th>
              <th className="p-2">AGE (DAYS)</th>
              <th className="p-2">BASELINE INPUT</th>
              <th className="p-2">CURRENT STOCK</th>
              <th className="p-2">SURVIVAL %</th>
              <th className="p-2">AM MOTILITY</th>
              <th className="p-2">GUT (TD)</th>
              <th className="p-2">ALGAE (c/mm³)</th>
              <th className="p-2">RENEWAL %</th>
              <th className="p-2">DO %</th>
              <th className="p-2">CERT</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-300">
            {filtered.map(tank => (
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
                <td className="p-2 text-slate-400">{tank.batchCode}</td>
                <td className="p-2">
                  <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 font-bold text-teal-300 text-[10px]">
                    {tank.stage}
                  </span>
                </td>
                <td className="p-2 text-slate-300">Day {tank.ageDays}</td>
                <td className="p-2 text-slate-400 font-bold">{formatCount(tank.lockedBaseline)}</td>
                <td className="p-2 text-white font-bold">{formatCount(tank.currentStock)}</td>
                <td className={`p-2 font-bold ${tank.survivalPct < 55 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {tank.survivalPct.toFixed(1)}%
                </td>
                <td className="p-2 text-teal-300">{tank.activeMotilePct}% AM</td>
                <td className="p-2">
                  <span className="px-1 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800 text-[10px]">
                    TD={tank.gutFullness}
                  </span>
                </td>
                <td className="p-2 text-slate-300">{tank.algaeDensity}</td>
                <td className="p-2 text-slate-400">{tank.waterRenewalPct}%</td>
                <td className={`p-2 font-bold ${tank.doPct < 80 ? 'text-rose-400 bg-rose-950/40 rounded px-1' : 'text-slate-300'}`}>
                  {tank.doPct.toFixed(1)}%
                </td>
                <td className="p-2">
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                    tank.certification === 'BIO' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
                  }`}>
                    {tank.certification === 'BIO' ? 'BIO' : 'LR'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
