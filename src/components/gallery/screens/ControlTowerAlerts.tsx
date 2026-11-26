// UNIMA Madagascar AMS
// Screen 4: Control Tower — Alerts & Today Operations (1920x1080)
// Central Incident Command & Scheduled Daily Milestones matching Claude artifact

import React, { useState } from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Activity, 
  Clock, 
  Cpu, 
  Ship, 
  Sparkles, 
  Droplet, 
  ShieldCheck, 
  Users 
} from 'lucide-react';

export const ControlTowerAlerts: React.FC = () => {
  const [acknowledgedAlerts, setAcknowledgedAlerts] = useState<Record<string, boolean>>({});

  const toggleAck = (id: string) => {
    setAcknowledgedAlerts(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4 bg-[#050911] text-slate-100 p-5 rounded-2xl border border-slate-800 shadow-2xl font-sans">
      {/* 1. HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div className="flex items-center space-x-3">
          <span className="w-3 h-3 rounded-full bg-rose-500 animate-pulse shadow-sm shadow-rose-500/50" />
          <div>
            <h2 className="text-xl font-black text-white tracking-tight uppercase">
              Incident Command · Alerts & Today's Schedule
            </h2>
            <p className="text-xs text-slate-400">
              Active water threshold warnings, equipment telemetry, biosecurity status, and scheduled shift milestones
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 font-mono text-xs text-slate-400">
          <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800">
            Shift: Day Shift (06:00 - 14:00)
          </span>
          <span className="px-2.5 py-1 rounded bg-rose-500/20 text-rose-400 font-bold border border-rose-500/30">
            2 Active Alerts
          </span>
        </div>
      </div>

      {/* 2. ACTIVE ALERTS SECTION */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Alert 1 */}
        <div className="bg-[#0b1322] p-4 rounded-xl border border-rose-900/60 shadow-lg space-y-3 bg-gradient-to-br from-[#0b1322] to-rose-950/20">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2.5">
              <span className="p-2 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
                <AlertTriangle className="w-5 h-5" />
              </span>
              <div>
                <span className="px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 font-mono text-[10px] font-bold border border-rose-800 uppercase">
                  Critical Threshold
                </span>
                <h4 className="text-sm font-black text-white mt-1">
                  BM_2.7 — Temperature Spike (27.6°C)
                </h4>
              </div>
            </div>
            <span className="text-[10px] font-mono text-slate-400">10:14 AM</span>
          </div>

          <p className="text-xs text-slate-300">
            Maturation tank BM_2.7 recorded 27.6°C exceeding the maximum optimal limit of 27.5°C on RAS loop 2. Heat exchanger valve HX-02 adjusted automatically.
          </p>

          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-[11px] font-mono text-slate-400">Impact: 86 Broodstock Spawners</span>
            <button
              onClick={() => toggleAck('bm-27')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                acknowledgedAlerts['bm-27']
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                  : 'bg-rose-900 hover:bg-rose-800 text-white'
              }`}
            >
              {acknowledgedAlerts['bm-27'] ? '✓ Acknowledged' : 'Acknowledge Alert'}
            </button>
          </div>
        </div>

        {/* Alert 2 */}
        <div className="bg-[#0b1322] p-4 rounded-xl border border-amber-900/60 shadow-lg space-y-3 bg-gradient-to-br from-[#0b1322] to-amber-950/20">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2.5">
              <span className="p-2 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
                <Droplet className="w-5 h-5" />
              </span>
              <div>
                <span className="px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 font-mono text-[10px] font-bold border border-amber-800 uppercase">
                  Warning Level
                </span>
                <h4 className="text-sm font-black text-white mt-1">
                  EL_09 — Low Dissolved Oxygen (74.5% Sat)
                </h4>
              </div>
            </div>
            <span className="text-[10px] font-mono text-slate-400">09:45 AM</span>
          </div>

          <p className="text-xs text-slate-300">
            Larval rearing tank EL_09 dropped to 74.5% saturation (limit: 80.0%). Supplemental pure oxygen injection active. Emergency water renewal flow increased to 40%.
          </p>

          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-[11px] font-mono text-slate-400">Impact: 656k Zoea Larvae</span>
            <button
              onClick={() => toggleAck('el-09')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                acknowledgedAlerts['el-09']
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                  : 'bg-amber-900 hover:bg-amber-800 text-white'
              }`}
            >
              {acknowledgedAlerts['el-09'] ? '✓ Acknowledged' : 'Acknowledge Alert'}
            </button>
          </div>
        </div>
      </div>

      {/* 3. EQUIPMENT STATUS & TODAY SCHEDULE */}
      <div className="grid grid-cols-12 gap-4">
        {/* Equipment Telemetry */}
        <div className="col-span-12 lg:col-span-6 bg-[#0b1322] p-4 rounded-xl border border-slate-800/90 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-bold text-white text-xs uppercase tracking-wider flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-teal-400" />
              <span>Central Equipment Health Telemetry</span>
            </span>
            <span className="text-[10px] text-emerald-400 font-mono">All Systems Online</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="p-2.5 rounded bg-slate-900/80 border border-slate-800 flex justify-between items-center">
              <div>
                <span className="text-slate-400 text-[10px] block">Aeration Blower B-01</span>
                <span className="text-white font-bold">1.2 bar • 45 Hz</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>

            <div className="p-2.5 rounded bg-slate-900/80 border border-slate-800 flex justify-between items-center">
              <div>
                <span className="text-slate-400 text-[10px] block">Heat Exchanger HX-02</span>
                <span className="text-white font-bold">28.4°C Supply</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>

            <div className="p-2.5 rounded bg-slate-900/80 border border-slate-800 flex justify-between items-center">
              <div>
                <span className="text-slate-400 text-[10px] block">UV Sterilizer Bank 03</span>
                <span className="text-white font-bold">254 nm • 1 420h</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>

            <div className="p-2.5 rounded bg-slate-900/80 border border-slate-800 flex justify-between items-center">
              <div>
                <span className="text-slate-400 text-[10px] block">Liquid O₂ Tank Level</span>
                <span className="text-teal-300 font-bold">88% Capacity</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
          </div>
        </div>

        {/* Today's Operational Milestones */}
        <div className="col-span-12 lg:col-span-6 bg-[#0b1322] p-4 rounded-xl border border-slate-800/90 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-bold text-white text-xs uppercase tracking-wider flex items-center space-x-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>Today's Critical Operational Milestones</span>
            </span>
            <span className="text-[10px] text-slate-400 font-mono">4 Scheduled</span>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="p-2 rounded bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Ship className="w-4 h-4 text-teal-400" />
                <span>14:00 Maritime Boat Dispatch (DSP-2026-088)</span>
              </div>
              <span className="text-[10px] text-teal-300 font-bold">840 000 PL</span>
            </div>

            <div className="p-2 rounded bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Droplet className="w-4 h-4 text-amber-400" />
                <span>18:00 Maturation Slot 5 Feeding (Squid + Polychaetes)</span>
              </div>
              <span className="text-[10px] text-amber-300 font-bold">21.0 kg</span>
            </div>

            <div className="p-2 rounded bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>20:00 Stage 4 Female Gonad Selection</span>
              </div>
              <span className="text-[10px] text-indigo-300 font-bold">41 Candidates</span>
            </div>

            <div className="p-2 rounded bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="w-4 h-4 text-emerald-400" />
                <span>22:00 Spawning Induction Transfer (SP_01..18)</span>
              </div>
              <span className="text-[10px] text-emerald-300 font-bold">Shift Handover</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
