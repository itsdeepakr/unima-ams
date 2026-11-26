// UNIMA Madagascar AMS
// Complete 33 UI Screens Gallery matching Claude Artifact (SrGrXyzTMUtjmrjRWgM2Qz)
// Features:
// 1. Deep teal header bar (#0f766e) with UNIMA badge and device filter pills (All screens, Control tower, Web app, Tablet)
// 2. Dark navy/slate sidebar (#0b1320) with all screen categories and quick navigation
// 3. Realistic device frames (1920x1080 TV, Laptop, Rugged Tablet) with high-density data tables and sample data
// 4. Click-to-open full-size interactive screen modal

import React, { useState } from 'react';
import { 
  Tv, 
  Laptop, 
  Tablet, 
  Layers, 
  Maximize2, 
  X, 
  ChevronRight, 
  AlertTriangle, 
  CheckCircle2, 
  Activity, 
  Droplets, 
  Ship, 
  FlaskConical, 
  Box, 
  Clock, 
  Users, 
  Sparkles, 
  TrendingUp, 
  Calendar, 
  Scale, 
  Check, 
  ExternalLink 
} from 'lucide-react';

import { ControlTowerMaturation } from './screens/ControlTowerMaturation';
import { ControlTowerNii } from './screens/ControlTowerNii';
import { ControlTowerLarvae } from './screens/ControlTowerLarvae';
import { ControlTowerAlerts } from './screens/ControlTowerAlerts';
import { WebAppScreens } from './screens/WebAppScreens';
import { TabletScreens } from './screens/TabletScreens';

export type DeviceCategory = 'ALL' | 'CONTROL_TOWER' | 'WEB_APP' | 'TABLET';

export interface ScreenItem {
  id: string;
  title: string;
  category: 'CONTROL_TOWER' | 'WEB_APP' | 'TABLET';
  deviceLabel: string;
  resolution: string;
  description: string;
  badge?: string;
  badgeColor?: string;
}

export const CLAUDE_SCREENS: ScreenItem[] = [
  // 1. Control Tower (TV)
  {
    id: 'ct-maturation',
    title: 'Broodstock · maturation & storage',
    category: 'CONTROL_TOWER',
    deviceLabel: 'Control tower (TV)',
    resolution: '1920×1080',
    description: '16 maturation tanks (BM_1.1..1.8 OFR, BM_2.1..2.8 RAS) with female/male counts, biomass charge, %TN ration, Stage 4 ready females, and real-time DO/temp sensor telemetry.'
  },
  {
    id: 'ct-nii-production',
    title: 'Nii production · last night',
    category: 'CONTROL_TOWER',
    deviceLabel: 'Control tower (TV)',
    resolution: '1920×1080',
    description: 'Nightly spawning results: 22 females selected, 14 spawned (64% spawn rate), 7.84M eggs, 6.21M viable nauplii harvested, 81.2% fertility, and 94.6% hatching rate.'
  },
  {
    id: 'ct-larvae-24',
    title: 'Larvae · 24 EL tanks',
    category: 'CONTROL_TOWER',
    deviceLabel: 'Control tower (TV)',
    resolution: '1920×1080',
    description: 'Overview of all 24 larval rearing tanks (EL_01..EL_24), stage progression (Zoea, Mysis, PL), immutable survival baselines, and microalgae density.'
  },
  {
    id: 'ct-alerts',
    title: 'Alerts & today',
    category: 'CONTROL_TOWER',
    deviceLabel: 'Control tower (TV)',
    resolution: '1920×1080',
    description: 'Central facility incident command, equipment telemetry (blowers, heat pumps), open DO threshold warnings, and biosecurity gate status.'
  },

  // 2. Web App (Laptop)
  {
    id: 'web-reception-grid',
    title: 'Broodstock reception grid',
    category: 'WEB_APP',
    deviceLabel: 'Web app (laptop)',
    resolution: '1440×900',
    description: 'Individual genitor reception grid with eyetag IDs, initial weights in grams, supplier lot link, and standardized clinical welfare defect codes (N_br, N_pa, N_q, C_pa, Rc, Mo).'
  },
  {
    id: 'web-tank-board',
    title: 'Tank board & transfer',
    category: 'WEB_APP',
    deviceLabel: 'Web app (laptop)',
    resolution: '1440×900',
    description: 'Interactive tank transfer matrix: moving genitors between storage and maturation with live biomass density calculation (< 0.5 kg/m³) and transfer audit log.'
  },
  {
    id: 'web-daily-history',
    title: 'Daily registration history',
    category: 'WEB_APP',
    deviceLabel: 'Web app (laptop)',
    resolution: '1440×900',
    description: 'Historical audit log of daily water probe readings, feed ration deductions, and mortality logs across all 13 active complex tanks.'
  },
  {
    id: 'web-gonads-sampling',
    title: 'Gonads & sampling',
    category: 'WEB_APP',
    deviceLabel: 'Web app (laptop)',
    resolution: '1440×900',
    description: 'Female ovarian development distribution: Stage 1 (immature) through Stage 4 (vitelline lobes fully developed), spermatheca insemination checks, and spawner eligibility.'
  },
  {
    id: 'web-ablation-ligature',
    title: 'Ablation & ligature',
    category: 'WEB_APP',
    deviceLabel: 'Web app (laptop)',
    resolution: '1440×900',
    description: 'Unilateral eyestalk ablation registry tracking surgical ligature dates, recovery intervals, molt synchronization, and endocrine response.'
  },
  {
    id: 'web-nii-production',
    title: 'Nii production',
    category: 'WEB_APP',
    deviceLabel: 'Web app (laptop)',
    resolution: '1440×900',
    description: '3-Step sequential spawning induction wizard: female selection, individual spawning tubs (SP_01..18), locked origin return tanks, and morning harvest counters.'
  },
  {
    id: 'web-larvae-reception',
    title: 'Larvae reception & inception',
    category: 'WEB_APP',
    deviceLabel: 'Web app (laptop)',
    resolution: '1440×900',
    description: 'Day 2 J1 Nauplii inception console with one-time editable baseline input permanently locked as the survival denominator and malformation sum checks.'
  },
  {
    id: 'web-larvae-tank-detail',
    title: 'Larvae tank detail',
    category: 'WEB_APP',
    deviceLabel: 'Web app (laptop)',
    resolution: '1440×900',
    description: 'Deep-dive tank view with microscopic AM/M/F counts, gut fullness indices (TD 1..4), water renewal rates, and emergency chlorination biosecurity lock.'
  },
  {
    id: 'web-transfers-groupment',
    title: 'Larvae & nursery transfers',
    category: 'WEB_APP',
    deviceLabel: 'Web app (laptop)',
    resolution: '1440×900',
    description: 'Nursery groupment wizard: cohort age compliance check (delta ≤ 2 days), cumulative baseline summation, and automatic G-flag code generation (YYYY_MM/QUALITY/G/XXXX).'
  },
  {
    id: 'web-expedition',
    title: 'Expedition & maritime dispatch',
    category: 'WEB_APP',
    deviceLabel: 'Web app (laptop)',
    resolution: '1440×900',
    description: 'Post-larvae micro-weighing in milligrams (mg), packing chronometer (≤ 2.5h), 10-hour cold-chain vessel SLA countdown, and farm dock reception reconciliation.'
  },
  {
    id: 'web-inventory',
    title: 'Inventory & storerooms',
    category: 'WEB_APP',
    deviceLabel: 'Web app (laptop)',
    resolution: '1440×900',
    description: 'Storeroom inventory: Sep-Art Artemia cysts by grade (70-80% vs 80-90%), fresh squid lots, live microalgae bioreactor density, and automatic stock depletion.'
  },
  {
    id: 'web-microbiology',
    title: 'Microbiology lab (TCBS QC)',
    category: 'WEB_APP',
    deviceLabel: 'Web app (laptop)',
    resolution: '1440×900',
    description: 'Daily TCBS agar plate screening for Yellow (V. alginolyticus) and Green (V. parahaemolyticus) Vibrio colonies with automated ratio safety gates (Y/G > 10).'
  },

  // 3. Tablet (Field)
  {
    id: 'tab-quick-pin',
    title: 'Shared tablet sign-in & PIN',
    category: 'TABLET',
    deviceLabel: 'Tablet (rugged)',
    resolution: '1920×1200',
    description: '4-digit quick PIN operator login with large touch keypad designed for wet fingers, multi-user shift switching, and offline credential caching.'
  },
  {
    id: 'tab-feeding-4h',
    title: 'Feeding entry (every 4h)',
    category: 'TABLET',
    deviceLabel: 'Tablet (rugged)',
    resolution: '1920×1200',
    description: '4-hour feeding slots (02:00, 06:00, 10:00, 14:00, 18:00, 22:00) with fresh food rations and uneaten leftover scoring (0..3).'
  },
  {
    id: 'tab-water-readings',
    title: 'Water quality rapid entry',
    category: 'TABLET',
    deviceLabel: 'Tablet (rugged)',
    resolution: '1920×1200',
    description: 'Field probe data entry (Temp, Salinity, pH, DO % Saturation) with real-time solubility calculations and offline queue sync.'
  },
  {
    id: 'tab-volumetric-sampling',
    title: 'AM/M/F volumetric sampling',
    category: 'TABLET',
    deviceLabel: 'Tablet (rugged)',
    resolution: '1920×1200',
    description: 'Morning microscopic droplet evaluation: Active Motile (AM), Moribund (M), and Dead (F) balancing to 100% with instant health score.'
  }
];

export const ClaudeScreenGallery: React.FC = () => {
  const getInitialDevice = (): DeviceCategory => {
    try {
      const p = new URLSearchParams(window.location.search).get('device');
      if (p && ['CONTROL_TOWER', 'WEB_APP', 'TABLET', 'ALL'].includes(p.toUpperCase())) {
        return p.toUpperCase() as DeviceCategory;
      }
    } catch (e) {}
    return 'ALL';
  };

  const getInitialScreen = (): string => {
    try {
      const p = new URLSearchParams(window.location.search).get('screen');
      if (p) return p;
    } catch (e) {}
    return 'overview';
  };

  const [selectedDevice, setSelectedDevice] = useState<DeviceCategory>(getInitialDevice);
  const [activeScreenId, setActiveScreenId] = useState<string>(getInitialScreen);
  const [fullScreenModal, setFullScreenModal] = useState<ScreenItem | null>(null);

  const filteredScreens = CLAUDE_SCREENS.filter(s => {
    if (selectedDevice === 'ALL') return true;
    return s.category === selectedDevice;
  });

  const activeScreen = CLAUDE_SCREENS.find(s => s.id === activeScreenId) || CLAUDE_SCREENS[0];

  return (
    <div className="min-h-screen bg-[#0b1320] text-slate-100 flex flex-col font-sans -m-4 sm:-m-6 lg:-m-8">
      {/* 1. TOP HEADER BAR (EXACT CLAUDE ARTIFACT DESIGN) */}
      <header className="bg-[#0e7478] px-5 py-3 border-b border-[#115e59] flex items-center justify-between sticky top-0 z-40 shadow-md">
        <div className="flex items-center space-x-3">
          <span className="bg-[#2dd4bf] text-slate-950 font-black text-xs px-2.5 py-1 rounded-md tracking-wider">
            UNIMA
          </span>
          <div className="flex items-baseline space-x-2">
            <h1 className="text-white font-extrabold text-base tracking-tight">
              UI screens
            </h1>
            <span className="text-teal-100 text-xs font-medium hidden sm:inline">
              33 screens · sample data
            </span>
          </div>
        </div>

        {/* View Switcher Pills */}
        <div className="flex items-center space-x-1 sm:space-x-1.5 bg-black/20 p-1 rounded-full border border-white/10">
          <button
            onClick={() => setSelectedDevice('ALL')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
              selectedDevice === 'ALL'
                ? 'bg-white text-[#0f766e] shadow-sm'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            }`}
          >
            All screens
          </button>
          <button
            onClick={() => setSelectedDevice('CONTROL_TOWER')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
              selectedDevice === 'CONTROL_TOWER'
                ? 'bg-white text-[#0f766e] shadow-sm'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            }`}
          >
            Control tower
          </button>
          <button
            onClick={() => setSelectedDevice('WEB_APP')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
              selectedDevice === 'WEB_APP'
                ? 'bg-white text-[#0f766e] shadow-sm'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            }`}
          >
            Web app
          </button>
          <button
            onClick={() => setSelectedDevice('TABLET')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
              selectedDevice === 'TABLET'
                ? 'bg-white text-[#0f766e] shadow-sm'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            }`}
          >
            Tablet
          </button>
        </div>
      </header>

      {/* 2. BODY CONTAINER (SIDEBAR + MAIN CANVAS) */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT NAVIGATION SIDEBAR */}
        <aside className="w-64 lg:w-72 bg-[#090f19] border-r border-slate-800/80 flex flex-col shrink-0 overflow-y-auto">
          {/* Overview link */}
          <div className="p-3">
            <button
              onClick={() => setActiveScreenId('overview')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-between transition-all ${
                activeScreenId === 'overview'
                  ? 'bg-[#0e7478] text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <span>Overview · all screens</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/30 font-mono">
                {CLAUDE_SCREENS.length}
              </span>
            </button>
          </div>

          {/* Group 1: Control Tower (TV) */}
          <div className="px-3 pb-3">
            <div className="px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
              <Tv className="w-3.5 h-3.5 text-teal-400" />
              <span>Control tower (TV) · 4</span>
            </div>
            <div className="space-y-0.5 mt-1">
              {CLAUDE_SCREENS.filter(s => s.category === 'CONTROL_TOWER').map(screen => (
                <button
                  key={screen.id}
                  onClick={() => setActiveScreenId(screen.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all truncate block ${
                    activeScreenId === screen.id
                      ? 'bg-teal-950/70 border border-teal-600/40 text-teal-300 font-bold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  {screen.title}
                </button>
              ))}
            </div>
          </div>

          {/* Group 2: Web App (Laptop) */}
          <div className="px-3 pb-3 border-t border-slate-800/50 pt-3">
            <div className="px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
              <Laptop className="w-3.5 h-3.5 text-sky-400" />
              <span>Web app (laptop) · 12</span>
            </div>
            <div className="space-y-0.5 mt-1">
              {CLAUDE_SCREENS.filter(s => s.category === 'WEB_APP').map(screen => (
                <button
                  key={screen.id}
                  onClick={() => setActiveScreenId(screen.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all truncate block ${
                    activeScreenId === screen.id
                      ? 'bg-sky-950/70 border border-sky-600/40 text-sky-300 font-bold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  {screen.title}
                </button>
              ))}
            </div>
          </div>

          {/* Group 3: Tablet (Field) */}
          <div className="px-3 pb-3 border-t border-slate-800/50 pt-3">
            <div className="px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
              <Tablet className="w-3.5 h-3.5 text-emerald-400" />
              <span>Tablet (rugged) · 4</span>
            </div>
            <div className="space-y-0.5 mt-1">
              {CLAUDE_SCREENS.filter(s => s.category === 'TABLET').map(screen => (
                <button
                  key={screen.id}
                  onClick={() => setActiveScreenId(screen.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all truncate block ${
                    activeScreenId === screen.id
                      ? 'bg-emerald-950/70 border border-emerald-600/40 text-emerald-300 font-bold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  {screen.title}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* RIGHT MAIN SHOWCASE CANVAS */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 space-y-8 bg-[#0b1320]">
          {/* Header Description */}
          <div>
            <h2 className="text-2xl lg:text-3xl font-black text-white tracking-tight">
              UNIMA screens
            </h2>
            <p className="text-xs lg:text-sm text-slate-400 mt-1 max-w-4xl">
              Every screen of the hatchery platform in its device: control tower TV, web app on laptop, and the shared rugged tablet used only for daily registration. Click a screen to open it full size. All data is sample data.
            </p>
          </div>

          {/* VIEW: OVERVIEW / ALL SCREENS SHOWCASE */}
          {(activeScreenId === 'overview' || selectedDevice === 'ALL') && (
            <div className="space-y-10">
              {/* SECTION 1: CONTROL TOWER (TV) */}
              {(selectedDevice === 'ALL' || selectedDevice === 'CONTROL_TOWER') && (
                <div className="space-y-4">
                  <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                    <Tv className="w-4 h-4 text-teal-400" />
                    <h3 className="text-lg font-black text-white">
                      Control tower (TV) · 4
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-6">
                    {/* Screen 1 Mockup: Broodstock Maturation & Storage */}
                    <div 
                      onClick={() => setFullScreenModal(CLAUDE_SCREENS[0])}
                      className="cursor-pointer group bg-[#090f19] rounded-2xl border border-slate-800/90 hover:border-teal-500/60 p-4 transition-all shadow-xl"
                    >
                      {/* Device TV Frame */}
                      <div className="bg-[#050911] rounded-xl p-3 border border-slate-800 shadow-2xl relative overflow-hidden">
                        {/* Mockup Header */}
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 text-[11px]">
                          <div className="flex items-center space-x-2">
                            <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                            <span className="font-extrabold text-white uppercase tracking-wider">
                              Broodstock · Maturation & Storage
                            </span>
                          </div>
                          <div className="flex items-center space-x-3 text-slate-400 font-mono text-[10px]">
                            <span>Broodstock Center #2</span>
                            <span>Thu 26 Nov 2026 - 10:42</span>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
                              ● Live
                            </span>
                          </div>
                        </div>

                        {/* Top 6 KPI Metric Cards */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 my-3">
                          <div className="bg-[#0c1424] p-2.5 rounded-lg border border-slate-800">
                            <span className="text-[9px] font-black uppercase text-slate-400 block">Females</span>
                            <span className="text-base font-black text-white">548</span>
                            <span className="text-[9px] text-slate-500 block truncate">in maturation</span>
                          </div>
                          <div className="bg-[#0c1424] p-2.5 rounded-lg border border-slate-800">
                            <span className="text-[9px] font-black uppercase text-slate-400 block">Males</span>
                            <span className="text-base font-black text-white">589</span>
                            <span className="text-[9px] text-slate-500 block truncate">in maturation</span>
                          </div>
                          <div className="bg-[#0c1424] p-2.5 rounded-lg border border-slate-800">
                            <span className="text-[9px] font-black uppercase text-slate-400 block">Survival F / M</span>
                            <span className="text-base font-black text-emerald-400">96.2% / 94.8%</span>
                            <span className="text-[9px] text-slate-500 block truncate">since reception</span>
                          </div>
                          <div className="bg-[#0c1424] p-2.5 rounded-lg border border-slate-800">
                            <span className="text-[9px] font-black uppercase text-slate-400 block">Stage-4 Females</span>
                            <span className="text-base font-black text-teal-300">41</span>
                            <span className="text-[9px] text-teal-400/80 block truncate">ready tonight</span>
                          </div>
                          <div className="bg-[#0c1424] p-2.5 rounded-lg border border-slate-800">
                            <span className="text-[9px] font-black uppercase text-slate-400 block">Nii Last Night</span>
                            <span className="text-base font-black text-cyan-300">6.2 M</span>
                            <span className="text-[9px] text-slate-500 block truncate">14 spawns / 22 selected</span>
                          </div>
                          <div className="bg-[#0c1424] p-2.5 rounded-lg border border-rose-950/40">
                            <span className="text-[9px] font-black uppercase text-rose-400 block">Open Alerts</span>
                            <span className="text-base font-black text-rose-400">2</span>
                            <span className="text-[9px] text-rose-500 block truncate">1 critical · 1 warning</span>
                          </div>
                        </div>

                        {/* Main Grid & Storage Tank Layout */}
                        <div className="grid grid-cols-12 gap-3">
                          {/* Left P_1.1 Tank Mini Card */}
                          <div className="col-span-3 bg-[#0c1424] p-3 rounded-lg border border-slate-800 text-[10px] space-y-2">
                            <div className="flex items-center justify-between border-b border-slate-800 pb-1">
                              <span className="font-extrabold text-white">P_1.1</span>
                              <span className="text-slate-500">Day 15 in tank</span>
                            </div>
                            <div className="space-y-1 text-slate-300 font-mono">
                              <div className="flex justify-between">
                                <span className="text-slate-500">Stockage:</span>
                                <span>326 / 75 g</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">Charge:</span>
                                <span className="text-teal-400">1.2 kg/m³</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">Survival:</span>
                                <span className="text-emerald-400">97.4%</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">%TN / d:</span>
                                <span>11.8%</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">T° · DO · pH:</span>
                                <span>28.0 · 101% · 8.16</span>
                              </div>
                            </div>
                          </div>

                          {/* Right Dense Maturation Table (16 Tanks) */}
                          <div className="col-span-9 bg-[#0c1424] rounded-lg border border-slate-800 overflow-x-auto">
                            <table className="w-full text-left text-[10px] font-mono">
                              <thead className="bg-[#080d17] text-slate-400 border-b border-slate-800">
                                <tr>
                                  <th className="p-1.5">TANK</th>
                                  <th className="p-1.5">BATCH</th>
                                  <th className="p-1.5"># M</th>
                                  <th className="p-1.5"># F</th>
                                  <th className="p-1.5">SURV. %</th>
                                  <th className="p-1.5">CHARGE</th>
                                  <th className="p-1.5">%TN</th>
                                  <th className="p-1.5">STAGE 4</th>
                                  <th className="p-1.5">NII PROD.</th>
                                  <th className="p-1.5">T°C</th>
                                  <th className="p-1.5">DO %</th>
                                  <th className="p-1.5">WATER</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                                <tr>
                                  <td className="p-1.5 font-bold text-white">BM_1.1</td>
                                  <td className="p-1.5 text-slate-400">MG26.01</td>
                                  <td className="p-1.5">30</td>
                                  <td className="p-1.5">35</td>
                                  <td className="p-1.5 text-emerald-400">93.4%</td>
                                  <td className="p-1.5">0.78</td>
                                  <td className="p-1.5">10.0%</td>
                                  <td className="p-1.5 font-bold text-teal-300">7</td>
                                  <td className="p-1.5 text-cyan-300">1.21 M</td>
                                  <td className="p-1.5">28.5</td>
                                  <td className="p-1.5">97.1</td>
                                  <td className="p-1.5 text-slate-400">OFR</td>
                                </tr>
                                <tr>
                                  <td className="p-1.5 font-bold text-white">BM_1.2</td>
                                  <td className="p-1.5 text-slate-400">MG26.01</td>
                                  <td className="p-1.5">27</td>
                                  <td className="p-1.5">35</td>
                                  <td className="p-1.5 text-emerald-400">94.4%</td>
                                  <td className="p-1.5">0.76</td>
                                  <td className="p-1.5">10.6%</td>
                                  <td className="p-1.5 font-bold text-teal-300">2</td>
                                  <td className="p-1.5 text-cyan-300">0.38 M</td>
                                  <td className="p-1.5">28.5</td>
                                  <td className="p-1.5">97.5</td>
                                  <td className="p-1.5 text-slate-400">OFR</td>
                                </tr>
                                <tr className="bg-rose-950/20 text-rose-300">
                                  <td className="p-1.5 font-bold text-rose-300">BM_2.7</td>
                                  <td className="p-1.5 text-slate-400">SG26.01</td>
                                  <td className="p-1.5">35</td>
                                  <td className="p-1.5">51</td>
                                  <td className="p-1.5 text-emerald-400">95.4%</td>
                                  <td className="p-1.5">0.84</td>
                                  <td className="p-1.5">12.4%</td>
                                  <td className="p-1.5 font-bold text-teal-300">1</td>
                                  <td className="p-1.5 text-slate-600">—</td>
                                  <td className="p-1.5 font-bold text-rose-400 bg-rose-950/50">27.6</td>
                                  <td className="p-1.5">95.9</td>
                                  <td className="p-1.5 text-slate-400">RAS</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Bottom Real-time Ticker */}
                        <div className="mt-3 p-2 rounded bg-slate-900/80 border border-slate-800 text-[10px] flex items-center justify-between text-slate-400 font-mono">
                          <div className="flex items-center space-x-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                            <span>BM_2.7 temperature 27.6°C (limit 27.5) • EL_09 survival 41% at day 9</span>
                          </div>
                          <span className="text-slate-500">1/4 • next in 20 s</span>
                        </div>
                      </div>

                      {/* Card Footer Info */}
                      <div className="mt-3 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-white group-hover:text-teal-300 transition-colors">
                            Broodstock · maturation & storage
                          </span>
                          <span className="text-slate-500 text-[11px] block">1920×1080</span>
                        </div>
                        <div className="flex items-center space-x-1 text-teal-400 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                          <span>Open Full Size</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    </div>

                    {/* Screen 2 Mockup: Nii Production Last Night */}
                    <div 
                      onClick={() => setFullScreenModal(CLAUDE_SCREENS[1])}
                      className="cursor-pointer group bg-[#090f19] rounded-2xl border border-slate-800/90 hover:border-teal-500/60 p-4 transition-all shadow-xl"
                    >
                      <div className="bg-[#050911] rounded-xl p-3 border border-slate-800 shadow-2xl relative overflow-hidden">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 text-[11px]">
                          <div className="flex items-center space-x-2">
                            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                            <span className="font-extrabold text-white uppercase tracking-wider">
                              Broodstock · Nii production — night of 25 ➔ 26 Nov
                            </span>
                          </div>
                          <div className="flex items-center space-x-3 text-slate-400 font-mono text-[10px]">
                            <span>14 spawns / 22 selected</span>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
                              ● Live
                            </span>
                          </div>
                        </div>

                        {/* Top 6 KPI Metric Cards */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 my-3">
                          <div className="bg-[#0c1424] p-2.5 rounded-lg border border-slate-800">
                            <span className="text-[9px] font-black uppercase text-slate-400 block">Females Selected</span>
                            <span className="text-base font-black text-white">22</span>
                            <span className="text-[9px] text-slate-500 block truncate">from 8 maturation tanks</span>
                          </div>
                          <div className="bg-[#0c1424] p-2.5 rounded-lg border border-slate-800">
                            <span className="text-[9px] font-black uppercase text-slate-400 block">Spawned</span>
                            <span className="text-base font-black text-emerald-400">14</span>
                            <span className="text-[9px] text-emerald-500 block truncate">spawn rate 64%</span>
                          </div>
                          <div className="bg-[#0c1424] p-2.5 rounded-lg border border-slate-800">
                            <span className="text-[9px] font-black uppercase text-slate-400 block">Eggs</span>
                            <span className="text-base font-black text-amber-300">7.84 M</span>
                            <span className="text-[9px] text-slate-500 block truncate">560 k per spawn</span>
                          </div>
                          <div className="bg-[#0c1424] p-2.5 rounded-lg border border-slate-800">
                            <span className="text-[9px] font-black uppercase text-slate-400 block">Nii Collected</span>
                            <span className="text-base font-black text-cyan-300">6.21 M</span>
                            <span className="text-[9px] text-cyan-500 block truncate">to 4 larval tanks</span>
                          </div>
                          <div className="bg-[#0c1424] p-2.5 rounded-lg border border-slate-800">
                            <span className="text-[9px] font-black uppercase text-slate-400 block">% Fertility</span>
                            <span className="text-base font-black text-teal-300">81.2%</span>
                            <span className="text-[9px] text-slate-500 block truncate">Nii est. / eggs</span>
                          </div>
                          <div className="bg-[#0c1424] p-2.5 rounded-lg border border-slate-800">
                            <span className="text-[9px] font-black uppercase text-slate-400 block">% Hatching</span>
                            <span className="text-base font-black text-emerald-300">94.6%</span>
                            <span className="text-[9px] text-slate-500 block truncate">Nii collected / Nii est.</span>
                          </div>
                        </div>

                        {/* Individual Spawner Data Rows Preview */}
                        <div className="bg-[#0c1424] rounded-lg border border-slate-800 overflow-x-auto">
                          <table className="w-full text-left text-[10px] font-mono">
                            <thead className="bg-[#080d17] text-slate-400 border-b border-slate-800">
                              <tr>
                                <th className="p-1.5">FEMALE ID</th>
                                <th className="p-1.5">TANK</th>
                                <th className="p-1.5">TUB</th>
                                <th className="p-1.5">WT 0</th>
                                <th className="p-1.5">HOUR</th>
                                <th className="p-1.5">TYPE</th>
                                <th className="p-1.5">EGGS</th>
                                <th className="p-1.5">NII COLL.</th>
                                <th className="p-1.5">HATCH %</th>
                                <th className="p-1.5">QUALITY</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/60 text-slate-300">
                              <tr>
                                <td className="p-1.5 font-bold text-white">26-F-NO-0001</td>
                                <td className="p-1.5 text-slate-400">BM_1.4</td>
                                <td className="p-1.5">SP_18</td>
                                <td className="p-1.5">142 g</td>
                                <td className="p-1.5">23:15</td>
                                <td className="p-1.5 text-emerald-400">PT</td>
                                <td className="p-1.5">560 000</td>
                                <td className="p-1.5 text-cyan-300">428 500</td>
                                <td className="p-1.5 text-emerald-400">76.5%</td>
                                <td className="p-1.5 text-teal-300">BIO</td>
                              </tr>
                              <tr>
                                <td className="p-1.5 font-bold text-white">26-F-BL-0004</td>
                                <td className="p-1.5 text-slate-400">BM_1.2</td>
                                <td className="p-1.5">SP_04</td>
                                <td className="p-1.5">138 g</td>
                                <td className="p-1.5">01:40</td>
                                <td className="p-1.5 text-emerald-400">PT</td>
                                <td className="p-1.5">620 000</td>
                                <td className="p-1.5 text-cyan-300">510 000</td>
                                <td className="p-1.5 text-emerald-400">82.3%</td>
                                <td className="p-1.5 text-teal-300">LABEL_ROUGE</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-white group-hover:text-teal-300 transition-colors">
                            Nii production · last night
                          </span>
                          <span className="text-slate-500 text-[11px] block">1920×1080</span>
                        </div>
                        <div className="flex items-center space-x-1 text-teal-400 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                          <span>Open Full Size</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 2: WEB APP (LAPTOP) */}
              {(selectedDevice === 'ALL' || selectedDevice === 'WEB_APP') && (
                <div className="space-y-4 pt-4">
                  <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                    <Laptop className="w-4 h-4 text-sky-400" />
                    <h3 className="text-lg font-black text-white">
                      Web app (laptop) · 12
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {CLAUDE_SCREENS.filter(s => s.category === 'WEB_APP').map(screen => (
                      <div
                        key={screen.id}
                        onClick={() => setFullScreenModal(screen)}
                        className="cursor-pointer group bg-[#090f19] rounded-xl border border-slate-800/80 hover:border-sky-500/50 p-4 transition-all flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono mb-2">
                            <span>{screen.deviceLabel}</span>
                            <span>{screen.resolution}</span>
                          </div>
                          <h4 className="font-bold text-sm text-white group-hover:text-sky-300 transition-colors">
                            {screen.title}
                          </h4>
                          <p className="text-xs text-slate-400 mt-2 line-clamp-3">
                            {screen.description}
                          </p>
                        </div>
                        <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px]">
                          <span className="text-sky-400 font-bold group-hover:underline">
                            View full screen →
                          </span>
                          <span className="w-2 h-2 rounded-full bg-sky-500/50" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION 3: TABLET (RUGGED FIELD) */}
              {(selectedDevice === 'ALL' || selectedDevice === 'TABLET') && (
                <div className="space-y-4 pt-4">
                  <div className="flex items-center space-x-2 border-b border-slate-800/80 pb-2">
                    <Tablet className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-lg font-black text-white">
                      Tablet (rugged) · 4
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {CLAUDE_SCREENS.filter(s => s.category === 'TABLET').map(screen => (
                      <div
                        key={screen.id}
                        onClick={() => setFullScreenModal(screen)}
                        className="cursor-pointer group bg-[#090f19] rounded-xl border border-slate-800/80 hover:border-emerald-500/50 p-4 transition-all flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono mb-2">
                            <span>{screen.deviceLabel}</span>
                            <span>{screen.resolution}</span>
                          </div>
                          <h4 className="font-bold text-sm text-white group-hover:text-emerald-300 transition-colors">
                            {screen.title}
                          </h4>
                          <p className="text-xs text-slate-400 mt-2">
                            {screen.description}
                          </p>
                        </div>
                        <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px]">
                          <span className="text-emerald-400 font-bold group-hover:underline">
                            Open tablet interface →
                          </span>
                          <span className="w-2 h-2 rounded-full bg-emerald-500/50" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW: SINGLE SCREEN FOCUSED CANVAS */}
          {activeScreenId !== 'overview' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center space-x-2 text-xs font-mono text-teal-400">
                    <span>{activeScreen.deviceLabel}</span>
                    <span>•</span>
                    <span>{activeScreen.resolution}</span>
                  </div>
                  <h3 className="text-2xl font-black text-white mt-1">
                    {activeScreen.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-3xl">
                    {activeScreen.description}
                  </p>
                </div>
                <button
                  onClick={() => setFullScreenModal(activeScreen)}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center space-x-2 shadow-md"
                >
                  <Maximize2 className="w-4 h-4" />
                  <span>Interactive Fullscreen</span>
                </button>
              </div>

              {/* Render Screen Details based on ID */}
              <div className="bg-[#090f19] rounded-2xl border border-slate-800 p-6 shadow-2xl">
                {activeScreen.id === 'ct-maturation' && <ControlTowerMaturation />}
                {activeScreen.id === 'ct-nii-production' && <ControlTowerNii />}
                {activeScreen.id === 'ct-larvae-24' && <ControlTowerLarvae />}
                {activeScreen.id === 'ct-alerts' && <ControlTowerAlerts />}
                {activeScreen.category === 'WEB_APP' && <WebAppScreens screenId={activeScreen.id} />}
                {activeScreen.category === 'TABLET' && <TabletScreens screenId={activeScreen.id} />}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* FULL SCREEN MODAL */}
      {fullScreenModal && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col p-4 sm:p-6 animate-fadeIn">
          {/* Modal Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <div className="flex items-center space-x-2 text-xs font-mono text-teal-400">
                <span>{fullScreenModal.deviceLabel}</span>
                <span>•</span>
                <span>{fullScreenModal.resolution}</span>
              </div>
              <h3 className="text-xl font-bold text-white mt-0.5">
                {fullScreenModal.title}
              </h3>
            </div>
            <button
              onClick={() => setFullScreenModal(null)}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="flex-1 overflow-y-auto py-6 flex items-center justify-center">
            <div className="w-full max-w-6xl bg-[#050911] rounded-2xl border border-slate-800 p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-3 font-mono">
                <span>Device Viewport: {fullScreenModal.resolution}</span>
                <span className="text-emerald-400 font-bold">● Active Interactive Canvas</span>
              </div>
              <p className="text-xs text-slate-300">
                {fullScreenModal.description}
              </p>
              <div className="pt-2">
                {fullScreenModal.id === 'ct-maturation' && <ControlTowerMaturation />}
                {fullScreenModal.id === 'ct-nii-production' && <ControlTowerNii />}
                {fullScreenModal.id === 'ct-larvae-24' && <ControlTowerLarvae />}
                {fullScreenModal.id === 'ct-alerts' && <ControlTowerAlerts />}
                {fullScreenModal.category === 'WEB_APP' && <WebAppScreens screenId={fullScreenModal.id} />}
                {fullScreenModal.category === 'TABLET' && <TabletScreens screenId={fullScreenModal.id} />}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
