// UNIMA Madagascar AMS
// Complete Tablet (Rugged Field) Interactive Screen Implementations
// Matches all 4 Tablet screens from Claude artifact gallery

import React, { useState } from 'react';
import { 
  Users, 
  Lock, 
  CheckCircle2, 
  Utensils, 
  Droplet, 
  Clock, 
  Sparkles, 
  Activity, 
  WifiOff, 
  RotateCcw,
  Thermometer,
  Layers,
  Check
} from 'lucide-react';
import { formatCount } from '../../../utils/formatters';

interface Props {
  screenId: string;
}

export const TabletScreens: React.FC<Props> = ({ screenId }) => {
  // 1. SHARED TABLET PIN LOGIN
  if (screenId === 'tab-quick-pin') {
    const [pin, setPin] = useState<string>('');
    const [selectedOperator, setSelectedOperator] = useState<string>('Aina T. (Shift Technician)');

    const handleKey = (digit: string) => {
      if (pin.length < 4) setPin(prev => prev + digit);
    };

    const handleClear = () => setPin('');

    return (
      <div className="max-w-md mx-auto space-y-5 font-sans text-slate-100 p-6 bg-[#0b1322] rounded-2xl border border-slate-800 shadow-2xl">
        <div className="text-center space-y-1">
          <div className="w-12 h-12 rounded-2xl bg-teal-500/20 border border-teal-500/40 text-teal-300 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-black text-white mt-2">
            Shared Shift Tablet Sign-In
          </h3>
          <p className="text-xs text-slate-400">
            Quick 4-Digit PIN for Wet Fingers & Glove Mode
          </p>
        </div>

        {/* Operator Tile Selection */}
        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          {['Aina T. (Technician)', 'Jean B. (Biologist)', 'Jerome L. (QC Lead)', 'Manda R. (Director)'].map(name => (
            <button
              key={name}
              onClick={() => setSelectedOperator(name)}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                selectedOperator.includes(name.split(' ')[0])
                  ? 'bg-teal-950/80 border-teal-500 text-teal-300 font-bold'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400'
              }`}
            >
              <span className="block text-[11px] font-bold text-white truncate">{name.split(' ')[0]} {name.split(' ')[1]}</span>
              <span className="text-[9px] text-slate-500 truncate">{name.split('(')[1]?.replace(')', '')}</span>
            </button>
          ))}
        </div>

        {/* PIN Display */}
        <div className="flex justify-center space-x-3 py-2">
          {[0, 1, 2, 3].map(i => (
            <span 
              key={i} 
              className={`w-10 h-10 rounded-xl border flex items-center justify-center text-lg font-black font-mono ${
                pin.length > i 
                  ? 'bg-teal-600 border-teal-400 text-white shadow-md' 
                  : 'bg-slate-900 border-slate-800 text-slate-600'
              }`}
            >
              {pin.length > i ? '●' : ''}
            </span>
          ))}
        </div>

        {/* Big Touch Keypad */}
        <div className="grid grid-cols-3 gap-2 font-mono text-lg font-bold">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'].map(btn => (
            <button
              key={btn}
              onClick={() => {
                if (btn === 'C') handleClear();
                else if (btn === '✓') {
                  if (pin.length === 4) alert(`Operator verified: ${selectedOperator}`);
                } else handleKey(btn);
              }}
              className="py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 active:bg-teal-600 active:text-white transition-all text-white flex items-center justify-center shadow-sm"
            >
              {btn}
            </button>
          ))}
        </div>

        <div className="text-center text-[10px] text-slate-500 font-mono">
          Offline Local Hash Matching · Zero Network Required
        </div>
      </div>
    );
  }

  // 2. 4-HOUR FEEDING ENTRY
  if (screenId === 'tab-feeding-4h') {
    return (
      <div className="space-y-4 font-sans text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-black text-white">4-Hour Feeding Schedule</h3>
            <p className="text-xs text-slate-400">Current Slot: 10:00 AM · Maturation Tank BM_1.2</p>
          </div>
          <span className="px-3 py-1 rounded bg-amber-950 border border-amber-800 text-amber-300 text-xs font-mono font-bold">
            Due in 15 mins
          </span>
        </div>

        <div className="bg-[#0b1322] p-4 rounded-xl border border-slate-800 space-y-4">
          <div className="grid grid-cols-3 gap-3 text-xs font-mono">
            <div className="p-3 rounded bg-slate-900 border border-slate-800">
              <span className="text-slate-400 text-[10px] block">RATION TYPE</span>
              <span className="text-base font-bold text-white mt-1 block">Fresh Squid (Calamar)</span>
              <span className="text-[10px] text-slate-500">Lot: LOT-CAL-26A</span>
            </div>
            <div className="p-3 rounded bg-slate-900 border border-slate-800">
              <span className="text-slate-400 text-[10px] block">PLANNED WEIGHT</span>
              <span className="text-base font-bold text-teal-300 mt-1 block">1 850 g</span>
              <span className="text-[10px] text-teal-500">Biomass × %TN formula</span>
            </div>
            <div className="p-3 rounded bg-slate-900 border border-slate-800">
              <span className="text-slate-400 text-[10px] block">PRIOR LEFTOVER SCORE</span>
              <span className="text-base font-bold text-emerald-400 mt-1 block">0 (Consumed)</span>
              <span className="text-[10px] text-emerald-500">Multiplier × 1.25</span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400">Operator: Aina T.</span>
            <button className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-md">
              Confirm 1 850 g Fed
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. RAPID WATER QUALITY READINGS
  if (screenId === 'tab-water-readings') {
    return (
      <div className="space-y-4 font-sans text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-black text-white">Water Quality Rapid Field Entry</h3>
            <p className="text-xs text-slate-400">Probe Direct Entry · Offline Queue Sync Enabled</p>
          </div>
          <span className="px-3 py-1 rounded bg-teal-950 border border-teal-800 text-teal-300 text-xs font-mono font-bold">
            Tank: BM_1.1
          </span>
        </div>

        <div className="bg-[#0b1322] p-5 rounded-xl border border-slate-800 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
              <span className="text-slate-400 text-[10px] block">TEMPERATURE</span>
              <div className="flex items-center space-x-1 mt-1">
                <input 
                  type="text" 
                  defaultValue="28.5" 
                  className="w-16 bg-[#080d17] border border-slate-700 rounded px-2 py-1 text-base font-bold text-white font-mono"
                />
                <span className="text-slate-400">°C</span>
              </div>
              <span className="text-[9px] text-emerald-400 block mt-1">Target: 28.0 - 29.0</span>
            </div>

            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
              <span className="text-slate-400 text-[10px] block">DISSOLVED O2</span>
              <div className="flex items-center space-x-1 mt-1">
                <input 
                  type="text" 
                  defaultValue="97.1" 
                  className="w-16 bg-[#080d17] border border-slate-700 rounded px-2 py-1 text-base font-bold text-teal-300 font-mono"
                />
                <span className="text-slate-400">%</span>
              </div>
              <span className="text-[9px] text-teal-400 block mt-1">Target: &gt; 90%</span>
            </div>

            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
              <span className="text-slate-400 text-[10px] block">SALINITY</span>
              <div className="flex items-center space-x-1 mt-1">
                <input 
                  type="text" 
                  defaultValue="35" 
                  className="w-16 bg-[#080d17] border border-slate-700 rounded px-2 py-1 text-base font-bold text-white font-mono"
                />
                <span className="text-slate-400">PSU</span>
              </div>
              <span className="text-[9px] text-slate-500 block mt-1">Optimal Oceanic</span>
            </div>

            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
              <span className="text-slate-400 text-[10px] block">PH LEVEL</span>
              <div className="flex items-center space-x-1 mt-1">
                <input 
                  type="text" 
                  defaultValue="8.16" 
                  className="w-16 bg-[#080d17] border border-slate-700 rounded px-2 py-1 text-base font-bold text-white font-mono"
                />
              </div>
              <span className="text-[9px] text-emerald-400 block mt-1">Target: 8.0 - 8.3</span>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-md">
              Save &amp; Queue Sync
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 4. VOLUMETRIC SAMPLING
  return (
    <div className="space-y-4 font-sans text-slate-100">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-lg font-black text-white">Volumetric AM/M/F Droplet Sampling</h3>
          <p className="text-xs text-slate-400">Microscopic evaluation: Active Motile vs Moribund vs Fixed</p>
        </div>
        <span className="px-3 py-1 rounded bg-teal-950 border border-teal-800 text-teal-300 text-xs font-mono font-bold">
          94% Health Score
        </span>
      </div>

      <div className="grid grid-cols-3 gap-4 text-xs font-mono">
        <div className="bg-[#0b1322] p-4 rounded-xl border border-teal-800/80 text-center space-y-1">
          <span className="text-[11px] font-black uppercase text-teal-400">AM — Active Motile</span>
          <span className="text-3xl font-black text-white block">94</span>
          <span className="text-[10px] text-slate-500">Fast swimming setae</span>
        </div>
        <div className="bg-[#0b1322] p-4 rounded-xl border border-amber-800/80 text-center space-y-1">
          <span className="text-[11px] font-black uppercase text-amber-400">M — Moribund</span>
          <span className="text-3xl font-black text-amber-300 block">4</span>
          <span className="text-[10px] text-slate-500">Weak circular motion</span>
        </div>
        <div className="bg-[#0b1322] p-4 rounded-xl border border-slate-800 text-center space-y-1">
          <span className="text-[11px] font-black uppercase text-slate-400">F — Fixed / Dead</span>
          <span className="text-3xl font-black text-slate-300 block">2</span>
          <span className="text-[10px] text-slate-500">Bottom precipitate</span>
        </div>
      </div>
    </div>
  );
};
