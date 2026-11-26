// UNIMA Madagascar AMS
// Screen 2: Control Tower — Nii Production Last Night (1920x1080)
// Complete Spawning Harvest Ledger matching Claude artifact exactly

import React from 'react';
import { 
  Sparkles, 
  CheckCircle2, 
  Moon, 
  Scale, 
  Droplet, 
  Lock, 
  Calendar, 
  ArrowRight 
} from 'lucide-react';
import { formatCount } from '../../../utils/formatters';

interface SpawnerRow {
  femaleId: string;
  originTank: string;
  spawningTub: string;
  weightGrams: number;
  hourOfSpawn: string;
  spawnType: 'PT' | 'PP' | 'NP';
  eggsHarvested: number;
  niiEstimated: number;
  fertilityPct: number | null;
  niiCollected: number;
  hatchingPct: number | null;
  gutFullness: number;
  quality: 'BIO' | 'LABEL_ROUGE' | 'CONVENTIONAL';
}

const SPAWNING_BATCH: SpawnerRow[] = [
  { femaleId: '26-F-NO-0001', originTank: 'BM_1.4', spawningTub: 'SP_18', weightGrams: 142, hourOfSpawn: '23:15', spawnType: 'PT', eggsHarvested: 560000, niiEstimated: 450000, fertilityPct: 80.4, niiCollected: 428500, hatchingPct: 95.2, gutFullness: 4, quality: 'BIO' },
  { femaleId: '26-F-BL-0004', originTank: 'BM_1.2', spawningTub: 'SP_04', weightGrams: 138, hourOfSpawn: '01:40', spawnType: 'PT', eggsHarvested: 620000, niiEstimated: 510000, fertilityPct: 82.3, niiCollected: 485000, hatchingPct: 95.1, gutFullness: 4, quality: 'LABEL_ROUGE' },
  { femaleId: '26-F-RO-0012', originTank: 'BM_1.7', spawningTub: 'SP_08', weightGrams: 145, hourOfSpawn: '22:50', spawnType: 'PT', eggsHarvested: 580000, niiEstimated: 470000, fertilityPct: 81.0, niiCollected: 450000, hatchingPct: 95.7, gutFullness: 4, quality: 'BIO' },
  { femaleId: '26-F-VE-0023', originTank: 'BM_2.2', spawningTub: 'SP_12', weightGrams: 132, hourOfSpawn: '03:10', spawnType: 'PP', eggsHarvested: 320000, niiEstimated: 240000, fertilityPct: 75.0, niiCollected: 220000, hatchingPct: 91.7, gutFullness: 3, quality: 'BIO' },
  { femaleId: '26-F-BR-0009', originTank: 'BM_1.3', spawningTub: 'SP_02', weightGrams: 140, hourOfSpawn: '—', spawnType: 'NP', eggsHarvested: 0, niiEstimated: 0, fertilityPct: null, niiCollected: 0, hatchingPct: null, gutFullness: 2, quality: 'LABEL_ROUGE' },
  { femaleId: '26-F-NO-0034', originTank: 'BM_1.1', spawningTub: 'SP_01', weightGrams: 144, hourOfSpawn: '23:45', spawnType: 'PT', eggsHarvested: 590000, niiEstimated: 485000, fertilityPct: 82.2, niiCollected: 462000, hatchingPct: 95.3, gutFullness: 4, quality: 'BIO' },
  { femaleId: '26-F-BL-0018', originTank: 'BM_1.5', spawningTub: 'SP_09', weightGrams: 139, hourOfSpawn: '02:05', spawnType: 'PT', eggsHarvested: 570000, niiEstimated: 460000, fertilityPct: 80.7, niiCollected: 435000, hatchingPct: 94.6, gutFullness: 4, quality: 'BIO' },
  { femaleId: '26-F-VE-0041', originTank: 'BM_2.3', spawningTub: 'SP_14', weightGrams: 148, hourOfSpawn: '00:20', spawnType: 'PT', eggsHarvested: 640000, niiEstimated: 530000, fertilityPct: 82.8, niiCollected: 504000, hatchingPct: 95.1, gutFullness: 4, quality: 'LABEL_ROUGE' },
  { femaleId: '26-F-RO-0055', originTank: 'BM_2.1', spawningTub: 'SP_11', weightGrams: 136, hourOfSpawn: '01:15', spawnType: 'PT', eggsHarvested: 530000, niiEstimated: 425000, fertilityPct: 80.2, niiCollected: 401000, hatchingPct: 94.4, gutFullness: 4, quality: 'BIO' },
  { femaleId: '26-F-BR-0027', originTank: 'BM_1.8', spawningTub: 'SP_07', weightGrams: 141, hourOfSpawn: '04:10', spawnType: 'PP', eggsHarvested: 310000, niiEstimated: 235000, fertilityPct: 75.8, niiCollected: 215000, hatchingPct: 91.5, gutFullness: 3, quality: 'BIO' },
  { femaleId: '26-F-NO-0062', originTank: 'BM_2.6', spawningTub: 'SP_16', weightGrams: 143, hourOfSpawn: '00:55', spawnType: 'PT', eggsHarvested: 580000, niiEstimated: 475000, fertilityPct: 81.9, niiCollected: 452000, hatchingPct: 95.2, gutFullness: 4, quality: 'BIO' },
  { femaleId: '26-F-BL-0033', originTank: 'BM_1.6', spawningTub: 'SP_06', weightGrams: 135, hourOfSpawn: '—', spawnType: 'NP', eggsHarvested: 0, niiEstimated: 0, fertilityPct: null, niiCollected: 0, hatchingPct: null, gutFullness: 2, quality: 'BIO' },
];

export const ControlTowerNii: React.FC = () => {
  return (
    <div className="space-y-4 bg-[#050911] text-slate-100 p-5 rounded-2xl border border-slate-800 shadow-2xl font-sans">
      {/* 1. HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div className="flex items-center space-x-3">
          <span className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse shadow-sm shadow-cyan-400/50" />
          <div>
            <h2 className="text-xl font-black text-white tracking-tight uppercase">
              Broodstock · Nii production — night of 25 ➔ 26 Nov
            </h2>
            <p className="text-xs text-slate-400">
              Individual spawner induction, egg harvest, iodine wash, and nauplii incubation output
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 text-xs font-mono text-slate-400">
          <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800">
            Spawning Tubs: SP_01..SP_18
          </span>
          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
            ● Morning Harvest Finalized
          </span>
        </div>
      </div>

      {/* 2. TOP 6 METRICS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-[#0b1322] p-3.5 rounded-xl border border-slate-800 shadow-sm">
          <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">Females Selected</span>
          <span className="text-2xl font-black text-white mt-1 block">22</span>
          <span className="text-[10px] text-slate-500 block">from 8 maturation tanks</span>
        </div>

        <div className="bg-[#0b1322] p-3.5 rounded-xl border border-slate-800 shadow-sm">
          <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">Spawned</span>
          <span className="text-2xl font-black text-emerald-400 mt-1 block">14</span>
          <span className="text-[10px] text-emerald-500 block">spawn rate 64%</span>
        </div>

        <div className="bg-[#0b1322] p-3.5 rounded-xl border border-slate-800 shadow-sm">
          <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">Total Eggs</span>
          <span className="text-2xl font-black text-amber-300 mt-1 block">7.84 M</span>
          <span className="text-[10px] text-slate-500 block">560 k per spawn</span>
        </div>

        <div className="bg-[#0b1322] p-3.5 rounded-xl border border-slate-800 shadow-sm">
          <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">Nii Collected</span>
          <span className="text-2xl font-black text-cyan-300 mt-1 block">6.21 M</span>
          <span className="text-[10px] text-cyan-500 block">to 4 larval tanks (EL)</span>
        </div>

        <div className="bg-[#0b1322] p-3.5 rounded-xl border border-slate-800 shadow-sm">
          <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">% Fertility</span>
          <span className="text-2xl font-black text-teal-300 mt-1 block">81.2%</span>
          <span className="text-[10px] text-slate-500 block">Nii est. / eggs</span>
        </div>

        <div className="bg-[#0b1322] p-3.5 rounded-xl border border-slate-800 shadow-sm">
          <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">% Hatching</span>
          <span className="text-2xl font-black text-emerald-300 mt-1 block">94.6%</span>
          <span className="text-[10px] text-slate-500 block">Nii collected / est.</span>
        </div>
      </div>

      {/* 3. INDIVIDUAL SPAWNING HARVEST TABLE */}
      <div className="bg-[#0b1322] rounded-xl border border-slate-800 overflow-hidden">
        <div className="p-3 border-b border-slate-800 flex items-center justify-between text-xs font-mono">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-white uppercase text-[11px]">
              Individual Spawner Performance Ledger
            </span>
            <span className="text-[10px] text-slate-500">
              (PT = Total Spawn • PP = Partial • NP = No Spawn)
            </span>
          </div>

          <div className="flex items-center space-x-2 text-[10px] text-teal-400">
            <Lock className="w-3.5 h-3.5" />
            <span>Origin Return Tank Locked: Zero Cross-Contamination</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11px] font-mono">
            <thead className="bg-[#080d17] text-slate-400 border-b border-slate-800 text-[10px]">
              <tr>
                <th className="p-2.5">FEMALE ID</th>
                <th className="p-2.5">ORIGIN</th>
                <th className="p-2.5">TUB</th>
                <th className="p-2.5">WEIGHT</th>
                <th className="p-2.5">SPAWN HOUR</th>
                <th className="p-2.5">TYPE</th>
                <th className="p-2.5">EGGS HARVESTED</th>
                <th className="p-2.5">NII EST.</th>
                <th className="p-2.5">% FERT.</th>
                <th className="p-2.5">NII COLL.</th>
                <th className="p-2.5">% HATCH</th>
                <th className="p-2.5">TD</th>
                <th className="p-2.5">QUALITY</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {SPAWNING_BATCH.map((row, idx) => (
                <tr key={row.femaleId} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-2.5 font-bold text-white">{row.femaleId}</td>
                  <td className="p-2.5 text-slate-400 font-bold">{row.originTank}</td>
                  <td className="p-2.5 text-teal-300 font-bold">{row.spawningTub}</td>
                  <td className="p-2.5 text-slate-300">{row.weightGrams} g</td>
                  <td className="p-2.5 text-slate-400">{row.hourOfSpawn}</td>
                  <td className="p-2.5">
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-black ${
                      row.spawnType === 'PT' 
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' 
                        : row.spawnType === 'PP' 
                        ? 'bg-amber-950 text-amber-300 border border-amber-800' 
                        : 'bg-slate-800 text-slate-500'
                    }`}>
                      {row.spawnType}
                    </span>
                  </td>
                  <td className="p-2.5 text-amber-300 font-semibold">{formatCount(row.eggsHarvested)}</td>
                  <td className="p-2.5 text-slate-300">{formatCount(row.niiEstimated)}</td>
                  <td className="p-2.5 text-teal-300 font-bold">{row.fertilityPct ? `${row.fertilityPct}%` : '—'}</td>
                  <td className="p-2.5 text-cyan-300 font-bold">{formatCount(row.niiCollected)}</td>
                  <td className="p-2.5 text-emerald-400 font-bold">{row.hatchingPct ? `${row.hatchingPct}%` : '—'}</td>
                  <td className="p-2.5">
                    <span className="px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
                      TD={row.gutFullness}
                    </span>
                  </td>
                  <td className="p-2.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      row.quality === 'BIO' 
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' 
                        : 'bg-amber-950 text-amber-300 border border-amber-700'
                    }`}>
                      {row.quality}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
