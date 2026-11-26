// UNIMA Madagascar AMS
// Complete Web App (Laptop) Interactive Screen Implementations
// Matches all 12 Web App screens from Claude artifact gallery

import React, { useState } from 'react';
import { 
  Fish, 
  Layers, 
  Activity, 
  Sparkles, 
  Droplets, 
  GitFork, 
  Ship, 
  FlaskConical, 
  Clock, 
  Lock, 
  AlertTriangle, 
  CheckCircle2, 
  Plus, 
  Search, 
  ArrowRight, 
  Scale, 
  ShieldCheck, 
  Calendar,
  Thermometer,
  Eye,
  FileText,
  Boxes,
  Microscope,
  Check
} from 'lucide-react';
import { formatCount, formatNumber } from '../../../utils/formatters';

interface Props {
  screenId: string;
}

export const WebAppScreens: React.FC<Props> = ({ screenId }) => {
  // 1. BROODSTOCK RECEPTION GRID
  if (screenId === 'web-reception-grid') {
    return (
      <div className="space-y-4 font-sans text-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
          <div>
            <h3 className="text-lg font-black text-white">
              Broodstock Reception & Clinical Welfare Registry
            </h3>
            <p className="text-xs text-slate-400">
              Arrival lot MG26.01 · Wild Genitors from Moramba Bay · Quarantine Tank P_1.1
            </p>
          </div>
          <button className="px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center space-x-1.5 shadow-sm">
            <Plus className="w-3.5 h-3.5" />
            <span>+ Receive Genitor</span>
          </button>
        </div>

        {/* Dense Grid */}
        <div className="bg-[#0b1322] rounded-xl border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#080d17] text-slate-400 border-b border-slate-800 text-[10px]">
              <tr>
                <th className="p-2.5">ANIMAL ID</th>
                <th className="p-2.5">SEX</th>
                <th className="p-2.5">INITIAL WT</th>
                <th className="p-2.5">EYETAG COLOR</th>
                <th className="p-2.5">TAG #</th>
                <th className="p-2.5">STOREROOM LOT</th>
                <th className="p-2.5">WELFARE DEFECT CHECKLIST</th>
                <th className="p-2.5">GONAD</th>
                <th className="p-2.5">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {[
                { id: '26-F-NO-0001', sex: 'F', wt: 142, color: 'NO (Black)', tag: '0001', lot: 'LOT-CAL-26A', defects: 'None (Perfect)', stage: 'Stage 4 ★', status: 'ACTIVE' },
                { id: '26-F-BL-0002', sex: 'F', wt: 138, color: 'BL (White)', tag: '0002', lot: 'LOT-CAL-26A', defects: 'C_pa (Broken leg)', stage: 'Stage 3', status: 'ACTIVE' },
                { id: '26-F-BR-0003', sex: 'F', wt: 145, color: 'BR (Brown)', tag: '0003', lot: 'LOT-CAL-26A', defects: 'None', stage: 'Stage 2', status: 'ACTIVE' },
                { id: '26-F-VE-0004', sex: 'F', wt: 134, color: 'VE (Green)', tag: '0004', lot: 'LOT-CAL-26A', defects: 'Rc (Broken rostrum)', stage: 'Stage 1', status: 'ACTIVE' },
                { id: '26-F-RO-0005', sex: 'F', wt: 140, color: 'RO (Red)', tag: '0005', lot: 'LOT-CAL-26A', defects: 'None', stage: 'Stage 3', status: 'ACTIVE' },
                { id: '26-M-NO-0101', sex: 'M', wt: 98, color: '—', tag: '—', lot: 'LOT-CAL-26A', defects: 'None', stage: '—', status: 'ACTIVE' },
                { id: '26-M-NO-0102', sex: 'M', wt: 104, color: '—', tag: '—', lot: 'LOT-CAL-26A', defects: 'N_pa (Leg necrosis)', stage: '—', status: 'QUARANTINE' },
              ].map(row => (
                <tr key={row.id} className="hover:bg-slate-800/40">
                  <td className="p-2.5 font-bold text-white">{row.id}</td>
                  <td className="p-2.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${row.sex === 'F' ? 'bg-pink-950 text-pink-300 border border-pink-800' : 'bg-blue-950 text-blue-300 border border-blue-800'}`}>
                      {row.sex}
                    </span>
                  </td>
                  <td className="p-2.5 font-bold">{row.wt} g</td>
                  <td className="p-2.5 text-slate-300">{row.color}</td>
                  <td className="p-2.5 text-teal-300">{row.tag}</td>
                  <td className="p-2.5 text-slate-400">{row.lot}</td>
                  <td className="p-2.5">
                    <span className={`text-[11px] ${row.defects.includes('None') ? 'text-emerald-400' : 'text-amber-300 font-bold'}`}>
                      {row.defects}
                    </span>
                  </td>
                  <td className="p-2.5 font-bold text-teal-300">{row.stage}</td>
                  <td className="p-2.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${row.status === 'ACTIVE' ? 'bg-emerald-950 text-emerald-300' : 'bg-amber-950 text-amber-300'}`}>
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // 2. TANK BOARD & TRANSFER
  if (screenId === 'web-tank-board') {
    return (
      <div className="space-y-4 font-sans text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-black text-white">Tank Transfer Board & Live Biomass Density</h3>
            <p className="text-xs text-slate-400">Real-time stocking density safety guard (&lt; 0.5 kg/m³ threshold)</p>
          </div>
          <span className="px-3 py-1 rounded bg-teal-950 border border-teal-800 text-teal-300 text-xs font-mono font-bold">
            All 16 Tanks Normal
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Transfer Action Card */}
          <div className="p-4 bg-[#0b1322] rounded-xl border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-teal-300 uppercase tracking-wider font-mono">
              Execute Animal Transfer
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div>
                <label className="text-slate-400 block text-[10px] mb-1">Source Tank</label>
                <div className="p-2 bg-slate-900 border border-slate-800 rounded font-bold text-white">P_1.1 (Storage)</div>
              </div>
              <div>
                <label className="text-slate-400 block text-[10px] mb-1">Destination Tank</label>
                <div className="p-2 bg-slate-900 border border-slate-800 rounded font-bold text-teal-300">BM_1.2 (Maturation)</div>
              </div>
            </div>
            <div>
              <label className="text-slate-400 block text-[10px] mb-1">Animal Tag ID</label>
              <input 
                type="text" 
                defaultValue="26-F-NO-0001" 
                className="w-full p-2 bg-slate-900 border border-slate-800 rounded text-xs font-mono text-white"
              />
            </div>
            <div className="p-3 bg-teal-950/40 border border-teal-800/60 rounded text-xs space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Calculated Destination Biomass:</span>
                <span className="font-bold text-emerald-400 font-mono">0.42 kg/m³</span>
              </div>
              <div className="flex justify-between text-slate-400 text-[11px]">
                <span>Status:</span>
                <span className="text-teal-300">Conform (&lt; 0.50 threshold)</span>
              </div>
            </div>
            <button className="w-full py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg font-bold text-xs shadow-md">
              Confirm &amp; Log Transfer
            </button>
          </div>

          {/* Transfer History Log */}
          <div className="p-4 bg-[#0b1322] rounded-xl border border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
              Recent Transfer Audit Log
            </h4>
            <div className="space-y-2 text-xs font-mono">
              {[
                { time: '08:45', id: '26-F-RO-0012', from: 'P_1.1', to: 'BM_1.4', reason: 'Gonad Stage 4 Selection' },
                { time: '07:30', id: '26-M-NO-0089', from: 'P_1.2', to: 'BM_2.1', reason: 'Sex Ratio Rebalance' },
                { time: 'Yesterday', id: '26-F-BL-0004', from: 'BM_1.2', to: 'SP_04', reason: 'Spawning Induction' }
              ].map((log, idx) => (
                <div key={idx} className="p-2.5 bg-slate-900/60 rounded border border-slate-800/60 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-white block">{log.id}</span>
                    <span className="text-[10px] text-slate-400">{log.from} ➔ {log.to} · {log.reason}</span>
                  </div>
                  <span className="text-[10px] text-slate-500">{log.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. DAILY REGISTRATION HISTORY
  if (screenId === 'web-daily-history') {
    return (
      <div className="space-y-4 font-sans text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-black text-white">Daily Registration History & Environmental Audit</h3>
            <p className="text-xs text-slate-400">Consolidated history of environmental readings, feeding rations, and mortality across all 13 tanks</p>
          </div>
          <span className="text-xs font-mono text-teal-400">Filtered: Today (26 Nov)</span>
        </div>

        <div className="bg-[#0b1322] rounded-xl border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#080d17] text-slate-400 border-b border-slate-800 text-[10px]">
              <tr>
                <th className="p-2.5">TIMESTAMP</th>
                <th className="p-2.5">TANK</th>
                <th className="p-2.5">OPERATOR</th>
                <th className="p-2.5">TEMP (°C)</th>
                <th className="p-2.5">DO %</th>
                <th className="p-2.5">SALINITY</th>
                <th className="p-2.5">PH</th>
                <th className="p-2.5">RATION FED</th>
                <th className="p-2.5">MORTALITY</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {[
                { time: '10:00', tank: 'BM_1.1', op: 'Aina T.', temp: '28.5', do: '97.1%', sal: '35 PSU', ph: '8.16', fed: '1 850 g Squid', mort: '0' },
                { time: '10:00', tank: 'BM_1.2', op: 'Aina T.', temp: '28.5', do: '97.5%', sal: '35 PSU', ph: '8.18', fed: '1 920 g Squid', mort: '0' },
                { time: '09:45', tank: 'BM_2.7', op: 'Jean B.', temp: '27.6', do: '95.9%', sal: '35 PSU', ph: '8.12', fed: '1 750 g Squid', mort: '0 (Temp Alert)' },
                { time: '08:00', tank: 'EL_01', op: 'Jerome L.', temp: '29.0', do: '102.0%', sal: '32 PSU', ph: '8.22', fed: 'Sep-Art 80-90%', mort: '350 (0.04%)' },
                { time: '08:00', tank: 'EL_02', op: 'Jerome L.', temp: '29.1', do: '101.4%', sal: '32 PSU', ph: '8.20', fed: 'Sep-Art 80-90%', mort: '420 (0.05%)' },
                { time: '06:00', tank: 'P_1.1', op: 'Manda R.', temp: '28.0', do: '101.0%', sal: '35 PSU', ph: '8.16', fed: 'Pellet 40%', mort: '0' },
              ].map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40">
                  <td className="p-2.5 text-slate-400">{row.time}</td>
                  <td className="p-2.5 font-bold text-white">{row.tank}</td>
                  <td className="p-2.5 text-teal-300">{row.op}</td>
                  <td className={`p-2.5 font-bold ${parseFloat(row.temp) < 28.0 ? 'text-rose-400' : 'text-slate-200'}`}>{row.temp}°C</td>
                  <td className="p-2.5 text-emerald-400">{row.do}</td>
                  <td className="p-2.5">{row.sal}</td>
                  <td className="p-2.5">{row.ph}</td>
                  <td className="p-2.5 text-slate-300">{row.fed}</td>
                  <td className="p-2.5 text-slate-400">{row.mort}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // 4. GONADS & SAMPLING
  if (screenId === 'web-gonads-sampling') {
    return (
      <div className="space-y-4 font-sans text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-black text-white">Daily Gonad Staging & Insemination Check</h3>
            <p className="text-xs text-slate-400">Ovarian maturity staging (Stage 1..4) and spermatheca plug verification</p>
          </div>
          <div className="flex space-x-2">
            <span className="px-3 py-1 rounded bg-teal-950 border border-teal-800 text-teal-300 text-xs font-mono font-bold">
              41 Stage-4 Ready Tonight
            </span>
          </div>
        </div>

        {/* 4 Staging Distribution Cards */}
        <div className="grid grid-cols-4 gap-3">
          {[
            { stage: 'Stage 1', label: 'Immature / Resting', count: 184, color: 'text-slate-400', desc: 'No visible diamond pattern' },
            { stage: 'Stage 2', label: 'Early Vitellogenesis', count: 192, color: 'text-blue-400', desc: 'Thin translucent dorsal strip' },
            { stage: 'Stage 3', label: 'Late Vitellogenesis', count: 131, color: 'text-amber-400', desc: 'Opaque olive lobes visible' },
            { stage: 'Stage 4', label: 'Ready to Spawn', count: 41, color: 'text-emerald-400', desc: 'Full dark diamond on 1st segment' },
          ].map(s => (
            <div key={s.stage} className="p-3.5 bg-[#0b1322] rounded-xl border border-slate-800 space-y-1">
              <span className={`text-[10px] font-mono font-black uppercase ${s.color}`}>{s.stage}</span>
              <span className="text-2xl font-black text-white block">{s.count}</span>
              <span className="text-[11px] font-bold text-slate-300 block">{s.label}</span>
              <span className="text-[9px] text-slate-500 block truncate">{s.desc}</span>
            </div>
          ))}
        </div>

        {/* Female Gonad Check Roster */}
        <div className="bg-[#0b1322] rounded-xl border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#080d17] text-slate-400 border-b border-slate-800 text-[10px]">
              <tr>
                <th className="p-2.5">EYETAG ID</th>
                <th className="p-2.5">CURRENT TANK</th>
                <th className="p-2.5">WEIGHT</th>
                <th className="p-2.5">PREVIOUS STAGE</th>
                <th className="p-2.5">TODAY STAGE</th>
                <th className="p-2.5">SPERMATHECA</th>
                <th className="p-2.5">DAYS SINCE MOLT</th>
                <th className="p-2.5">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {[
                { id: '26-F-NO-0001', tank: 'BM_1.1', wt: 142, prev: 'Stage 3', curr: 'Stage 4', sperm: 'Inseminated (+)', molt: 4, action: 'Queue for Spawning' },
                { id: '26-F-BL-0004', tank: 'BM_1.2', wt: 138, prev: 'Stage 3', curr: 'Stage 4', sperm: 'Inseminated (+)', molt: 5, action: 'Queue for Spawning' },
                { id: '26-F-VE-0019', tank: 'BM_1.4', wt: 145, prev: 'Stage 4', curr: 'Stage 4', sperm: 'Inseminated (+)', molt: 6, action: 'Queue for Spawning' },
                { id: '26-F-RO-0008', tank: 'BM_2.1', wt: 130, prev: 'Stage 2', curr: 'Stage 3', sperm: 'Not detected (-)', molt: 2, action: 'Maintain in Maturation' },
              ].map(row => (
                <tr key={row.id} className="hover:bg-slate-800/40">
                  <td className="p-2.5 font-bold text-white">{row.id}</td>
                  <td className="p-2.5 text-slate-400">{row.tank}</td>
                  <td className="p-2.5 font-bold">{row.wt} g</td>
                  <td className="p-2.5 text-slate-400">{row.prev}</td>
                  <td className="p-2.5 font-bold text-emerald-300">{row.curr}</td>
                  <td className="p-2.5 text-teal-300">{row.sperm}</td>
                  <td className="p-2.5">{row.molt} d</td>
                  <td className="p-2.5">
                    <span className="px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-800 text-[10px] font-bold">
                      {row.action}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // 5. ABLATION & LIGATURE
  if (screenId === 'web-ablation-ligature') {
    return (
      <div className="space-y-4 font-sans text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-black text-white">Unilateral Eyestalk Ablation & Ligature Protocol</h3>
            <p className="text-xs text-slate-400">Strict endocrine induction tracking, surgical healing observation, and post-ablation gonad development</p>
          </div>
          <button className="px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs">
            + New Ablation Session
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 text-xs font-mono">
          <div className="p-3 bg-[#0b1322] rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">TOTAL ABLATED ACTIVE</span>
            <span className="text-2xl font-black text-white mt-1 block">524</span>
            <span className="text-[10px] text-teal-400">95.6% recovery rate</span>
          </div>
          <div className="p-3 bg-[#0b1322] rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">POST-SURGICAL HEALING</span>
            <span className="text-2xl font-black text-emerald-400 mt-1 block">0 Defects</span>
            <span className="text-[10px] text-slate-500">Antiseptic povidone iodine pass</span>
          </div>
          <div className="p-3 bg-[#0b1322] rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">AVG TIME TO FIRST SPAWN</span>
            <span className="text-2xl font-black text-teal-300 mt-1 block">6.4 Days</span>
            <span className="text-[10px] text-slate-500">Within optimal 5..8d window</span>
          </div>
        </div>

        <div className="bg-[#0b1322] rounded-xl border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#080d17] text-slate-400 border-b border-slate-800 text-[10px]">
              <tr>
                <th className="p-2.5">ANIMAL ID</th>
                <th className="p-2.5">EYESTALK</th>
                <th className="p-2.5">SURGERY DATE</th>
                <th className="p-2.5">OPERATOR</th>
                <th className="p-2.5">HEALING STATUS</th>
                <th className="p-2.5">FIRST SPAWN</th>
                <th className="p-2.5">CUMULATIVE SPAWNS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {[
                { id: '26-F-NO-0001', stalk: 'Left (Sinister)', date: '2026-11-12', op: 'Jean B.', heal: 'Clean Scar (Grade A)', first: '2026-11-18 (6d)', spawns: '3' },
                { id: '26-F-BL-0004', stalk: 'Right (Dexter)', date: '2026-11-14', op: 'Jean B.', heal: 'Clean Scar (Grade A)', first: '2026-11-20 (6d)', spawns: '2' },
                { id: '26-F-BR-0011', stalk: 'Left (Sinister)', date: '2026-11-21', op: 'Manda R.', heal: 'Healing (Grade B)', first: 'Pending', spawns: '0' },
              ].map(row => (
                <tr key={row.id} className="hover:bg-slate-800/40">
                  <td className="p-2.5 font-bold text-white">{row.id}</td>
                  <td className="p-2.5 text-teal-300">{row.stalk}</td>
                  <td className="p-2.5 text-slate-400">{row.date}</td>
                  <td className="p-2.5">{row.op}</td>
                  <td className="p-2.5 text-emerald-400 font-bold">{row.heal}</td>
                  <td className="p-2.5">{row.first}</td>
                  <td className="p-2.5 font-bold text-white">{row.spawns}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // 6. NII PRODUCTION WIZARD
  if (screenId === 'web-nii-production') {
    return (
      <div className="space-y-4 font-sans text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-black text-white">Nii Spawning Induction & Harvest Management</h3>
            <p className="text-xs text-slate-400">Sequential Spawning Protocol: Selection ➔ Individual Tub (SP_01..18) ➔ Harvest Counters</p>
          </div>
          <span className="px-3 py-1 rounded bg-teal-950 border border-teal-800 text-teal-300 text-xs font-mono font-bold">
            6.21M Viable Nauplii Harvested
          </span>
        </div>

        <div className="bg-[#0b1322] p-5 rounded-xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-mono font-bold text-teal-400">Step 2: Active Individual Spawning Tubs</span>
            <span className="text-xs text-slate-400">18 Tubs in Service</span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-xs font-mono">
            {Array.from({ length: 18 }).map((_, i) => {
              const tubNum = String(i + 1).padStart(2, '0');
              const hasSpawned = i < 14;
              return (
                <div 
                  key={tubNum} 
                  className={`p-2.5 rounded-lg border text-center ${
                    hasSpawned 
                      ? 'bg-teal-950/60 border-teal-600 text-teal-300' 
                      : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}
                >
                  <span className="text-[10px] font-bold block">SP_{tubNum}</span>
                  <span className="text-xs font-black block mt-1">
                    {hasSpawned ? 'SPAWNED' : 'EMPTY'}
                  </span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">
                    {hasSpawned ? `${400 + i * 20}k eggs` : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 7. LARVAE RECEPTION & INCEPTION
  if (screenId === 'web-larvae-reception') {
    return (
      <div className="space-y-4 font-sans text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-black text-white">Day 2 J1 Nauplii Reception & Inception Console</h3>
            <p className="text-xs text-slate-400">Locked Baseline Survival Denominator Protocol (IMMUTABLE after confirmation)</p>
          </div>
          <span className="px-3 py-1 rounded bg-teal-950 border border-teal-800 text-teal-300 text-xs font-mono font-bold">
            Tank EL_14 Inception
          </span>
        </div>

        <div className="p-4 bg-[#0b1322] rounded-xl border border-slate-800 space-y-4">
          <div className="grid grid-cols-3 gap-3 text-xs font-mono">
            <div className="p-3 bg-slate-900 rounded border border-slate-800">
              <span className="text-slate-400 text-[10px] block">DESTINATION TANK</span>
              <span className="text-base font-bold text-white mt-1 block">EL_14 (Larval Rearing)</span>
              <span className="text-[10px] text-slate-500">Volume: 12 m³</span>
            </div>
            <div className="p-3 bg-slate-900 rounded border border-slate-800">
              <span className="text-slate-400 text-[10px] block">INCEPTION COUNT (DENOMINATOR)</span>
              <span className="text-base font-bold text-teal-300 mt-1 block">1 850 000 Nii</span>
              <span className="text-[10px] text-teal-500 font-bold">Locked Baseline</span>
            </div>
            <div className="p-3 bg-slate-900 rounded border border-slate-800">
              <span className="text-slate-400 text-[10px] block">INITIAL DENSITY</span>
              <span className="text-base font-bold text-emerald-400 mt-1 block">154 Nii / L</span>
              <span className="text-[10px] text-slate-500">Within optimal range</span>
            </div>
          </div>

          <div className="p-3 bg-amber-950/40 border border-amber-800/60 rounded text-xs space-y-1">
            <div className="flex items-center space-x-1.5 text-amber-300 font-bold">
              <Lock className="w-3.5 h-3.5" />
              <span>Safety Safeguard &amp; Traceability Lock:</span>
            </div>
            <p className="text-slate-300 text-[11px]">
              Once committed, this initial baseline of 1 850 000 will serve as the immutable mathematical denominator for all daily survival % calculations through Zoea, Mysis, and PL harvesting.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 8. LARVAE TANK DETAIL
  if (screenId === 'web-larvae-tank-detail') {
    return (
      <div className="space-y-4 font-sans text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-black text-white">Larval Rearing Tank Detail — EL_04</h3>
            <p className="text-xs text-slate-400">Current Cohort: Zoea 3 · Day 5 of Rearing · Water Renewal 15%/h</p>
          </div>
          <span className="px-3 py-1 rounded bg-teal-950 border border-teal-800 text-teal-300 text-xs font-mono font-bold">
            Survival: 88.4% (1.52M Larvae)
          </span>
        </div>

        <div className="grid grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-3 bg-[#0b1322] rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">MICROALGAE CELL COUNT</span>
            <span className="text-xl font-black text-emerald-400 mt-1 block">85 000 c/mL</span>
            <span className="text-[10px] text-slate-500">Chaetoceros muelleri</span>
          </div>
          <div className="p-3 bg-[#0b1322] rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">GUT FULLNESS (TD)</span>
            <span className="text-xl font-black text-teal-300 mt-1 block">TD 3.8 / 4.0</span>
            <span className="text-[10px] text-teal-500">Fully fed and active</span>
          </div>
          <div className="p-3 bg-[#0b1322] rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">MOTILITY (AM %)</span>
            <span className="text-xl font-black text-cyan-300 mt-1 block">96.0%</span>
            <span className="text-[10px] text-slate-500">Vigorous phototaxis</span>
          </div>
          <div className="p-3 bg-[#0b1322] rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">DO &amp; TEMPERATURE</span>
            <span className="text-xl font-black text-white mt-1 block">101% · 29.2°C</span>
            <span className="text-[10px] text-slate-500">Optimal aeration</span>
          </div>
        </div>
      </div>
    );
  }

  // 9. LARVAE & NURSERY TRANSFERS (GROUPMENT)
  if (screenId === 'web-transfers-groupment') {
    return (
      <div className="space-y-4 font-sans text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-black text-white">Nursery Groupment &amp; G-Flag Transfer Wizard</h3>
            <p className="text-xs text-slate-400">Cohort Age Delta Compliance (≤ 2 days) &amp; Combined Baseline Denominator Generation</p>
          </div>
          <span className="px-3 py-1 rounded bg-teal-950 border border-teal-800 text-teal-300 text-xs font-mono font-bold">
            Groupment: G/0001
          </span>
        </div>

        <div className="p-4 bg-[#0b1322] rounded-xl border border-slate-800 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-xs font-mono">
            <div className="p-3 bg-slate-900 rounded border border-slate-800 space-y-2">
              <span className="text-teal-400 font-bold block">Source Tanks to Group</span>
              <div className="flex justify-between border-b border-slate-800 pb-1">
                <span>EL_01 (Day 12 PL1)</span>
                <span className="font-bold text-white">420 000 PL</span>
              </div>
              <div className="flex justify-between">
                <span>EL_02 (Day 13 PL2)</span>
                <span className="font-bold text-white">420 000 PL</span>
              </div>
              <div className="pt-1 text-[11px] text-emerald-400 flex items-center space-x-1">
                <Check className="w-3 h-3" />
                <span>Delta age = 1 day (Conform: &le; 2 days)</span>
              </div>
            </div>

            <div className="p-3 bg-slate-900 rounded border border-slate-800 space-y-2">
              <span className="text-cyan-400 font-bold block">Generated Nursery Cohort</span>
              <div className="flex justify-between border-b border-slate-800 pb-1">
                <span>Destination Nursery</span>
                <span className="font-bold text-white">NUR_01</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1">
                <span>Total Combined Population</span>
                <span className="font-bold text-teal-300">840 000 PL</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span>Generated Batch Tag</span>
                <span className="font-bold text-emerald-400">2026_11/BIO/G/0001</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 10. EXPEDITION & MARITIME DISPATCH (10H SLA)
  if (screenId === 'web-expedition') {
    return (
      <div className="space-y-4 font-sans text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-black text-white">Maritime Dispatch & 10-Hour Cold-Chain SLA</h3>
            <p className="text-xs text-slate-400">Vessel transit across Mozambique Channel to Aqualma Grow-Out Ponds</p>
          </div>
          <div className="flex items-center space-x-2 font-mono text-xs">
            <span className="px-2.5 py-1 rounded bg-teal-950 text-teal-300 border border-teal-800 font-bold">
              3.5h Remaining (Conform)
            </span>
          </div>
        </div>

        <div className="bg-[#0b1322] p-5 rounded-xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between text-xs font-mono border-b border-slate-800 pb-2">
            <div>
              <span className="font-bold text-white text-sm">DSP-2026-088</span>
              <span className="text-slate-400 ml-2">Batch: 2026_11/BIO/G/0001</span>
            </div>
            <span className="text-teal-300 font-bold">Fast Vessel UNIMA-NAV-03</span>
          </div>

          <div className="grid grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-3 rounded bg-slate-900 border border-slate-800">
              <span className="text-slate-400 text-[10px] block">TOTAL POST-LARVES</span>
              <span className="text-lg font-bold text-cyan-300 mt-1 block">840 000</span>
              <span className="text-[10px] text-slate-500">Nursery NUR_01</span>
            </div>
            <div className="p-3 rounded bg-slate-900 border border-slate-800">
              <span className="text-slate-400 text-[10px] block">TRANSPORT BOXES</span>
              <span className="text-lg font-bold text-white mt-1 block">84 boxes</span>
              <span className="text-[10px] text-slate-500">~10,000 PL / box</span>
            </div>
            <div className="p-3 rounded bg-slate-900 border border-slate-800">
              <span className="text-slate-400 text-[10px] block">INDIVIDUAL WEIGHT</span>
              <span className="text-lg font-bold text-teal-300 mt-1 block">11.8 mg</span>
              <span className="text-[10px] text-slate-500">PL6 micro-weighed</span>
            </div>
            <div className="p-3 rounded bg-slate-900 border border-slate-800">
              <span className="text-slate-400 text-[10px] block">PACKING DENSITY</span>
              <span className="text-lg font-bold text-emerald-400 mt-1 block">7.8 g/L</span>
              <span className="text-[10px] text-emerald-500">Conform (&lt; 10 g/L)</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 11. INVENTORY & STOREROOMS
  if (screenId === 'web-inventory') {
    return (
      <div className="space-y-4 font-sans text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-black text-white">Central Inventory &amp; Storeroom Balances</h3>
            <p className="text-xs text-slate-400">Artemia Cysts, Fresh Feed Rations, Chemicals, and Microalgae Nutrients</p>
          </div>
          <span className="px-3 py-1 rounded bg-teal-950 border border-teal-800 text-teal-300 text-xs font-mono font-bold">
            Real-time Depletion
          </span>
        </div>

        <div className="grid grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-3 bg-[#0b1322] rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">ARTEMIA SEP-ART 80-90%</span>
            <span className="text-xl font-black text-white mt-1 block">420 kg</span>
            <span className="text-[10px] text-emerald-400">14 Days buffer</span>
          </div>
          <div className="p-3 bg-[#0b1322] rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">FRESH SQUID (CALAMAR)</span>
            <span className="text-xl font-black text-teal-300 mt-1 block">1 240 kg</span>
            <span className="text-[10px] text-slate-500">Lot: LOT-CAL-26A (-20°C)</span>
          </div>
          <div className="p-3 bg-[#0b1322] rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">POLYCHAETE WORMS</span>
            <span className="text-xl font-black text-amber-300 mt-1 block">180 kg</span>
            <span className="text-[10px] text-slate-500">Fresh weekly shipment</span>
          </div>
          <div className="p-3 bg-[#0b1322] rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px] block">F/2 ALGAE NUTRIENTS</span>
            <span className="text-xl font-black text-emerald-400 mt-1 block">85 L</span>
            <span className="text-[10px] text-slate-500">Sterile stock</span>
          </div>
        </div>
      </div>
    );
  }

  // 12. MICROBIOLOGY LAB (TCBS QC)
  if (screenId === 'web-microbiology') {
    return (
      <div className="space-y-4 font-sans text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-black text-white">Microbiology Lab &amp; TCBS Agar Screening</h3>
            <p className="text-xs text-slate-400">Vibrio Plate Counts: Yellow Colonies (V. alginolyticus) vs Green Colonies (V. parahaemolyticus)</p>
          </div>
          <span className="px-3 py-1 rounded bg-teal-950 border border-teal-800 text-teal-300 text-xs font-mono font-bold">
            Y/G Ratio Gate: Passed
          </span>
        </div>

        <div className="bg-[#0b1322] rounded-xl border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#080d17] text-slate-400 border-b border-slate-800 text-[10px]">
              <tr>
                <th className="p-2.5">SAMPLE ID</th>
                <th className="p-2.5">LOCATION / TANK</th>
                <th className="p-2.5">INCUBATION</th>
                <th className="p-2.5">YELLOW COLONIES (CFU/ML)</th>
                <th className="p-2.5">GREEN COLONIES (CFU/ML)</th>
                <th className="p-2.5">RATIO (Y/G)</th>
                <th className="p-2.5">SAFETY STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {[
                { id: 'TCBS-2026-11-26-01', loc: 'BM_1.1 Water', inc: '24h @ 35°C', yellow: '450', green: '12', ratio: '37.5', status: 'PASS (Compliant)' },
                { id: 'TCBS-2026-11-26-02', loc: 'EL_04 Larvae', inc: '24h @ 35°C', yellow: '1 200', green: '35', ratio: '34.2', status: 'PASS (Compliant)' },
                { id: 'TCBS-2026-11-26-03', loc: 'Seawater Intake UV', inc: '24h @ 35°C', yellow: '80', green: '0', ratio: 'Safe (0 Green)', status: 'PASS (Compliant)' },
              ].map(row => (
                <tr key={row.id} className="hover:bg-slate-800/40">
                  <td className="p-2.5 font-bold text-white">{row.id}</td>
                  <td className="p-2.5 text-teal-300">{row.loc}</td>
                  <td className="p-2.5 text-slate-400">{row.inc}</td>
                  <td className="p-2.5 font-bold text-amber-300">{row.yellow}</td>
                  <td className="p-2.5 font-bold text-emerald-400">{row.green}</td>
                  <td className="p-2.5 font-bold text-cyan-300">{row.ratio}</td>
                  <td className="p-2.5">
                    <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold">
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // DEFAULT / OTHER WEB APP SCREENS
  return (
    <div className="p-6 bg-[#0b1322] rounded-xl border border-slate-800 text-xs font-mono text-slate-300 space-y-3">
      <div className="flex items-center space-x-2 text-teal-400 font-bold text-sm">
        <Sparkles className="w-4 h-4" />
        <span className="uppercase">{screenId.replace('web-', '').replace(/-/g, ' ')}</span>
      </div>
      <p className="text-slate-400">
        Production workstation view configured with complete schema validation, foreign-key integrity, and real-time synchronization.
      </p>
    </div>
  );
};
