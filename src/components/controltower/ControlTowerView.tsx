// UNIMA Madagascar AMS
// Executive Control Tower & 4K TV Wallboard (FRD §18.4, Option 1: 6-Slide Rotation + Option 2: 4 Interactive Diagrams)
// Light Ocean ERP Default + 1-Click Dark 4K TV Kiosk Mode, Live Store Telemetry, and Embedded Governed AI Assistant

import React, { useEffect, useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { formatCount, formatNumber } from '../../utils/formatters';
import {
  Activity,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Layers,
  Maximize2,
  Minimize2,
  Monitor,
  Pause,
  Play,
  Sun,
  Tablet,
  TrendingUp,
  Tv,
  Wifi,
} from 'lucide-react';
import { GovernedAIAssistant } from './GovernedAIAssistant';

interface Props {
  initialSubTab?: string;
}

type CtMode = 'ROTATION' | 'DIAGRAMS';
type DiagramId = 'ct2-flow' | 'ct2-mifok01' | 'ct2-mifok02' | 'ct-farm';

const SLIDES = [
  { id: 0, titleEn: '1. Broodstock Storage & Maturation', titleFr: '1. Stockage & Maturation Géniteurs' },
  { id: 1, titleEn: '2. Nii Production & 14-Night Trend', titleFr: '2. Production Nauplii & Tendance 14 Nuits' },
  { id: 2, titleEn: '3. Larvae & Nursery Stage Mix (24 EL + 8 NU)', titleFr: '3. Mix Stades Larvaire & Nurserie' },
  { id: 3, titleEn: '4. Mahajamba Farm Ponds by Section', titleFr: '4. Bassins Ferme Mahajamba par Section' },
  { id: 4, titleEn: '5. 14-Day Cycle & Harvest Plan', titleFr: '5. Cycle 14 Jours & Plan Pêche Usine' },
  { id: 5, titleEn: '6. Complex Alerts & Supervisor Queue', titleFr: '6. Alertes Complexes & File Superviseur' },
];

const NII_14_NIGHTS = [4.2, 4.8, 3.9, 5.1, 4.6, 5.4, 5.0, 4.4, 5.6, 5.2, 4.9, 5.8, 5.3, 5.5];

export const ControlTowerView: React.FC<Props> = ({ initialSubTab }) => {
  const {
    tanks,
    batches,
    females,
    farmPonds,
    farmCycles,
    spawningRecords,
    naupliiContainers,
    devices,
    harvests,
    jobCards,
    aiAdjustments,
    syncConflicts,
    correctionRequests,
  } = useMockStore();
  const { language, t } = useLanguage();

  const resolveMode = (v?: string): CtMode => ((v || '').toUpperCase() === 'DIAGRAMS' ? 'DIAGRAMS' : 'ROTATION');
  const [ctMode, setCtMode] = useState<CtMode>(() => resolveMode(initialSubTab));
  const [slideIdx, setSlideIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [diagramId, setDiagramId] = useState<DiagramId>('ct2-flow');
  const [selectedNodeInfo, setSelectedNodeInfo] = useState<string>(
    'MIFOKO Complex ➔ Mahajamba Grow-Out ➔ BX / Factory Pipeline'
  );
  const [tvDarkMode, setTvDarkMode] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    if (initialSubTab) setCtMode(resolveMode(initialSubTab));
  }, [initialSubTab]);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString(language === 'en' ? 'en-US' : 'fr-FR', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [language]);

  useEffect(() => {
    if (!isPlaying || ctMode !== 'ROTATION') return;
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SLIDES.length);
    }, 20000);
    return () => clearInterval(id);
  }, [isPlaying, ctMode]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
      setTvDarkMode(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Aggregated Live Metrics
  const broodTanks = tanks.filter((x) => x.siteId === 'BROODSTOCK_FACILITY');
  const elTanks = tanks.filter((x) => x.shortCode.startsWith('EL_'));
  const nuTanks = tanks.filter((x) => x.shortCode.startsWith('NU_'));
  const totalLarvae = [...elTanks, ...nuTanks].reduce((a, b) => a + b.stockCount, 0);
  const totalBroodstock = females.filter((f) => f.status === 'ACTIVE').length;
  const totalFarmBiomassKg = farmCycles.reduce((a, b) => a + b.biomassKg, 0);
  const activeAlerts = tanks.filter((x) => x.hasAlert);
  const overdueJobs = jobCards.filter((j) => j.status === 'OVERDUE');
  const pendingConflicts = syncConflicts.filter((c) => c.status === 'PENDING');
  const pendingCorrections = correctionRequests.filter((c) => c.status === 'PENDING');
  const pendingAi = aiAdjustments.filter((a) => a.status === 'PENDING');

  const surfaceCls = tvDarkMode
    ? 'bg-slate-900/90 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200/90 text-slate-900';
  const subTextCls = tvDarkMode ? 'text-slate-400' : 'text-slate-500';
  const mutedCardCls = tvDarkMode
    ? 'bg-slate-950/80 border-slate-800 text-slate-200'
    : 'bg-slate-50 border-slate-200 text-slate-800';

  return (
    <div
      className={`space-y-6 max-w-[1440px] mx-auto transition-colors duration-300 ${
        tvDarkMode ? 'bg-[#050911] p-4 sm:p-6 rounded-3xl text-slate-100' : ''
      }`}
    >
      {/* Top Executive Wallboard Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-ocean-950 to-slate-900 text-white rounded-3xl p-5 sm:p-6 shadow-xl border border-slate-800 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-ocean-300">
              {language === 'en' ? 'UNIMA Operations Room • Live 4K Control Tower' : 'Operations Room UNIMA • Tour de Contrôle 4K'}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight">{t.controlTower.title}</h1>
          <p className="text-xs text-slate-400">{t.controlTower.subtitle}</p>
        </div>

        <div className="flex items-center flex-wrap gap-2 self-end lg:self-auto">
          {/* Option 1 vs Option 2 Mode Switch */}
          <div className="bg-white/10 p-1 rounded-xl border border-white/10 flex items-center text-xs font-bold">
            <button
              onClick={() => setCtMode('ROTATION')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                ctMode === 'ROTATION' ? 'bg-ocean-500 text-white shadow' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Tv className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'Opt 1: Rotation (6)' : 'Opt 1 : Rotation (6)'}</span>
            </button>
            <button
              onClick={() => setCtMode('DIAGRAMS')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                ctMode === 'DIAGRAMS' ? 'bg-ocean-500 text-white shadow' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'Opt 2: Diagrams (4)' : 'Opt 2 : Schémas (4)'}</span>
            </button>
          </div>

          {/* 4K Dark Kiosk Toggle */}
          <button
            onClick={() => setTvDarkMode(!tvDarkMode)}
            className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-white/10"
            title="Toggle Light Ocean / Dark 4K TV Kiosk"
          >
            {tvDarkMode ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Monitor className="w-3.5 h-3.5 text-ocean-300" />}
            <span>{tvDarkMode ? 'Light ERP' : 'Dark 4K TV'}</span>
          </button>

          {/* 6SEN AI Badge */}
          <div className="bg-white/95 px-3 py-1.5 rounded-xl border border-white flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              {language === 'en' ? 'Delivered by' : 'Livré par'}
            </span>
            <img src="/6sen-ai-logo.png" alt="6SEN AI" className="h-4 w-auto object-contain" />
          </div>

          <div className="text-right font-mono bg-white/10 px-3 py-1.5 rounded-xl border border-white/10">
            <div className="text-[9px] text-ocean-200 uppercase font-bold">Madagascar</div>
            <div className="text-base font-black text-white leading-none">{currentTime}</div>
          </div>

          <button
            onClick={toggleFullscreen}
            className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-white border border-white/10"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Hero KPIs Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`p-5 rounded-2xl border shadow-2xs ${surfaceCls}`}>
          <span className="text-xs font-bold uppercase text-slate-400 tracking-wider block">{t.controlTower.larvalStock}</span>
          <div className="text-3xl font-black text-ocean-500 font-mono mt-1">
            {formatNumber(totalLarvae / 1000000, 2)} M
            <span className="text-xs font-normal text-slate-400 ml-1">{language === 'en' ? 'larvae' : 'larves'}</span>
          </div>
          <div className="flex items-center text-xs font-semibold text-emerald-500 mt-2">
            <TrendingUp className="w-3.5 h-3.5 mr-1" />
            <span>{formatCount(elTanks.length)} EL + {formatCount(nuTanks.length)} NU tanks</span>
          </div>
        </div>

        <div className={`p-5 rounded-2xl border shadow-2xs ${surfaceCls}`}>
          <span className="text-xs font-bold uppercase text-slate-400 tracking-wider block">{t.controlTower.broodstockCount}</span>
          <div className="text-3xl font-black font-mono mt-1">
            {formatCount(totalBroodstock)}
            <span className="text-xs font-normal text-slate-400 ml-1">{language === 'en' ? 'live F/M' : 'actifs'}</span>
          </div>
          <div className={`text-xs mt-2 ${subTextCls}`}>16 BM maturation + 2 Storage P_1.1/1.2</div>
        </div>

        <div className={`p-5 rounded-2xl border shadow-2xs ${surfaceCls}`}>
          <span className="text-xs font-bold uppercase text-slate-400 tracking-wider block">Mahajamba Farm Biomass</span>
          <div className="text-3xl font-black text-emerald-500 font-mono mt-1">
            {formatCount(totalFarmBiomassKg)} <span className="text-xs font-normal text-slate-400">kg</span>
          </div>
          <div className={`text-xs mt-2 ${subTextCls}`}>
            {farmCycles.length} active cycles · {farmPonds.length} ponds (Red/BV/Green)
          </div>
        </div>

        <div
          className={`p-5 rounded-2xl border shadow-2xs ${
            activeAlerts.length > 0 && !tvDarkMode
              ? 'bg-rose-50 border-rose-300 text-slate-900'
              : activeAlerts.length > 0 && tvDarkMode
              ? 'bg-rose-950/60 border-rose-700 text-rose-100'
              : surfaceCls
          }`}
        >
          <span className="text-xs font-bold uppercase tracking-wider block text-slate-400">{t.controlTower.activeAlerts}</span>
          <div className="text-3xl font-black font-mono mt-1 text-rose-500">
            {activeAlerts.length + overdueJobs.length + pendingConflicts.length}
            <span className="text-xs font-normal text-slate-400 ml-1">{language === 'en' ? 'items' : 'anomalies'}</span>
          </div>
          <div className="text-xs font-bold text-rose-500 mt-2 flex items-center">
            <AlertTriangle className="w-3.5 h-3.5 mr-1" />
            <span>
              {activeAlerts.length} DO · {overdueJobs.length} jobs · {pendingConflicts.length} sync
            </span>
          </div>
        </div>
      </div>

      {/* OPTION 1: 6-SLIDE TV ROTATION */}
      {ctMode === 'ROTATION' && (
        <div className={`rounded-3xl border shadow-2xs p-6 space-y-5 ${surfaceCls}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/20">
            <div className="flex items-center gap-2 flex-wrap">
              {SLIDES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSlideIdx(s.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    slideIdx === s.id
                      ? 'bg-ocean-600 text-white shadow'
                      : tvDarkMode
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {language === 'en' ? s.titleEn : s.titleFr}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setSlideIdx((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
                className={`p-2 rounded-xl border ${mutedCardCls}`}
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="px-3 py-2 rounded-xl bg-ocean-600 text-white text-xs font-bold flex items-center gap-1.5"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? '20s Auto' : 'Paused'}</span>
              </button>
              <button
                onClick={() => setSlideIdx((prev) => (prev + 1) % SLIDES.length)}
                className={`p-2 rounded-xl border ${mutedCardCls}`}
                aria-label="Next slide"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* SLIDE 1: Broodstock Storage & Maturation */}
          {slideIdx === 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-base flex items-center gap-2">
                  <Activity className="w-5 h-5 text-ocean-500" />
                  <span>MIFOKO Storage (P_1.1–1.2) & Maturation (BM_1.1–2.8) Matrix</span>
                </h3>
                <span className={`text-xs font-mono ${subTextCls}`}>Density Cap &lt; 0.50 kg/m³</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {broodTanks.slice(0, 18).map((tk) => (
                  <div
                    key={tk.id}
                    className={`p-3 rounded-2xl border transition-all ${
                      tk.hasAlert
                        ? 'border-rose-500 bg-rose-500/10 ring-2 ring-rose-500/30'
                        : mutedCardCls
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-black text-sm">{tk.shortCode}</span>
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          tk.hasAlert ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'
                        }`}
                      />
                    </div>
                    <div className="text-xs font-mono font-bold mt-1.5">{formatCount(tk.stockCount)} animals</div>
                    <div className={`text-[10px] mt-0.5 ${subTextCls}`}>
                      {formatNumber(tk.biomassKg ?? 0, 1)} kg · {tk.waterSystem}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SLIDE 2: Nii Production & 14-Night Trend */}
          {slideIdx === 1 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="font-black text-base">Last Night Nii Outcomes & Container Chain (ST → HT → NT → T1–T4)</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className={`p-4 rounded-2xl border ${mutedCardCls}`}>
                    <div className="text-[11px] font-bold uppercase text-emerald-500">Spawned (Nii / Total)</div>
                    <div className="text-2xl font-black font-mono mt-1">
                      {spawningRecords.filter((s) => !s.outcome || s.outcome === 'TOTAL_SPAWN' || s.outcome === 'PARTIAL_SPAWN').length} pickups
                    </div>
                  </div>
                  <div className={`p-4 rounded-2xl border ${mutedCardCls}`}>
                    <div className="text-[11px] font-bold uppercase text-amber-500">Empty / Pending</div>
                    <div className="text-2xl font-black font-mono mt-1">
                      {spawningRecords.filter((s) => s.outcome === 'NO_SPAWN' || s.outcome === 'PENDING').length} pickups
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {naupliiContainers.map((c) => (
                    <div key={c.id} className={`p-3 rounded-xl border ${mutedCardCls}`}>
                      <div className="font-mono font-black text-xs text-ocean-500">{c.id}</div>
                      <div className="text-sm font-black font-mono mt-1">{formatCount(c.remainingNauplii)}</div>
                      <div className={`text-[10px] ${subTextCls}`}>{c.batchRef} · {c.status}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`p-4 rounded-2xl border space-y-3 ${mutedCardCls}`}>
                <div className="flex justify-between items-center">
                  <span className="font-bold text-xs uppercase tracking-wider">14-Night Nauplii Output (Millions)</span>
                  <span className="text-xs font-mono font-bold text-emerald-500">Target ≥ 4.5M / night</span>
                </div>
                <div className="h-44 flex items-end gap-2 pt-4">
                  {NII_14_NIGHTS.map((val, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <div
                        className="w-full rounded-t-lg bg-gradient-to-t from-ocean-600 to-cyan-400 transition-all"
                        style={{ height: `${Math.round((val / 6.2) * 130)}px` }}
                        title={`N-${14 - i}: ${val}M`}
                      />
                      <span className="text-[9px] font-mono text-slate-400">{14 - i}d</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 3: Larvae 24 EL & 8 NU Stage Mix */}
          {slideIdx === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-base">GH1–GH4 Larval Rearing (24 EL) & Nursery (8 NU) Distribution</h3>
                <span className={`text-xs font-mono ${subTextCls}`}>Temp Slots: 06:30 · 13:30 · 18:30</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
                {[...elTanks.slice(0, 12), ...nuTanks.slice(0, 6)].map((tk) => {
                  const batch = batches.find((b) => b.currentTankId === tk.id);
                  const mainStage = batch?.stageMix?.[0]?.stage || batch?.currentStadeMajoritaire || tk.currentStage;
                  return (
                    <div key={tk.id} className={`p-3 rounded-xl border ${mutedCardCls}`}>
                      <div className="flex justify-between items-center">
                        <span className="font-mono font-black text-xs">{tk.shortCode}</span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-ocean-500/15 text-ocean-500">
                          {mainStage}
                        </span>
                      </div>
                      <div className="text-xs font-mono font-bold mt-1">{formatCount(tk.stockCount)}</div>
                      <div className="w-full h-1.5 rounded-full bg-slate-200/40 overflow-hidden flex mt-2">
                        <div className="bg-ocean-500 h-full" style={{ width: '75%' }} />
                        <div className="bg-emerald-500 h-full" style={{ width: '25%' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SLIDE 4: Mahajamba Farm Ponds by Section */}
          {slideIdx === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-base">Mahajamba Grow-Out Ponds by Biosecurity Zone (Red · BV · Green)</h3>
                <span className={`text-xs font-mono ${subTextCls}`}>Ferme Nord 1/2/3 & Ferme Sud 5</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {farmPonds.map((p) => {
                  const cyc = farmCycles.find((c) => c.pondId === p.id);
                  return (
                    <div key={p.id} className={`p-4 rounded-2xl border ${mutedCardCls}`}>
                      <div className="flex justify-between items-center">
                        <span className="font-mono font-black text-sm">{p.code} · {p.sectorId}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                            p.bioZone === 'RED'
                              ? 'bg-rose-500/20 text-rose-500'
                              : p.bioZone === 'BUFFER_BV'
                              ? 'bg-amber-500/20 text-amber-500'
                              : 'bg-emerald-500/20 text-emerald-500'
                          }`}
                        >
                          {p.bioZone} · {p.pondType}
                        </span>
                      </div>
                      <div className="mt-2 text-xs">
                        {cyc ? (
                          <div className="flex justify-between font-mono">
                            <span>{cyc.cycleCode} (J{cyc.docDays})</span>
                            <strong>{formatNumber(cyc.avgBodyWeightG, 1)}g · {formatCount(cyc.biomassKg)} kg</strong>
                          </div>
                        ) : (
                          <span className={subTextCls}>Stage: {p.lifecycleStage} · {formatNumber(p.areaM2 / 10000, 2)} ha</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SLIDE 5: 14-Day Cycle & Harvest Plan */}
          {slideIdx === 4 && (
            <div className="space-y-4">
              <h3 className="font-black text-base">14-Day Cycle Projection & Factory Harvest Pipeline (BX → FAC)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="uppercase text-[10px] text-slate-400 border-b border-slate-200/20">
                    <tr>
                      <th className="py-2 pr-3">Cycle</th>
                      <th className="py-2 pr-3">Pond</th>
                      <th className="py-2 pr-3">Stream</th>
                      <th className="py-2 pr-3">DOC / ABW</th>
                      <th className="py-2 pr-3">Biomass</th>
                      <th className="py-2 pr-3">Target Harvest</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/10 font-mono">
                    {farmCycles.map((c) => (
                      <tr key={c.id}>
                        <td className="py-2.5 pr-3 font-bold text-ocean-500">{c.cycleCode}</td>
                        <td className="py-2.5 pr-3">{c.pondId}</td>
                        <td className="py-2.5 pr-3">{c.certification}</td>
                        <td className="py-2.5 pr-3">J{c.docDays} · {formatNumber(c.avgBodyWeightG, 1)}g</td>
                        <td className="py-2.5 pr-3 font-bold">{formatCount(c.biomassKg)} kg</td>
                        <td className="py-2.5 pr-3">
                          {harvests.find((h) => h.cycleCode === c.cycleCode)?.factoryLotCode || 'Projected J120'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SLIDE 6: Consolidated Alerts & Queue */}
          {slideIdx === 5 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className={`p-4 rounded-2xl border ${mutedCardCls} space-y-2`}>
                <div className="text-xs font-black uppercase text-rose-500">Critical Tank Alerts ({activeAlerts.length})</div>
                {activeAlerts.map((tk) => (
                  <div key={tk.id} className="text-xs p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20">
                    <div className="font-mono font-bold">{tk.shortCode}</div>
                    <div>{tk.alertType || 'DO_CRITICAL'} — Check parameter range</div>
                  </div>
                ))}
              </div>

              <div className={`p-4 rounded-2xl border ${mutedCardCls} space-y-2`}>
                <div className="text-xs font-black uppercase text-amber-500">
                  Supervisor Governance Queue ({pendingCorrections.length + pendingAi.length})
                </div>
                <div className="text-xs">• {pendingCorrections.length} Larval inception correction requests</div>
                <div className="text-xs">• {pendingAi.length} AI count adjustments awaiting review</div>
                <div className="text-xs">• {pendingConflicts.length} Offline sync conflicts</div>
              </div>

              <div className={`p-4 rounded-2xl border ${mutedCardCls} space-y-2`}>
                <div className="text-xs font-black uppercase text-ocean-500">Overdue Shift Tasks ({overdueJobs.length})</div>
                {overdueJobs.slice(0, 4).map((j) => (
                  <div key={j.id} className="text-xs p-2 rounded-lg border border-slate-200/20">
                    <span className="font-mono font-bold">{j.tankId}</span> · {j.title}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* OPTION 2: 4 INTERACTIVE SCHEMATIC DIAGRAMS */}
      {ctMode === 'DIAGRAMS' && (
        <div className={`rounded-3xl border shadow-2xs p-6 space-y-4 ${surfaceCls}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/20">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'ct2-flow', label: '1. End-to-End Complex Pipeline (ct2-flow)' },
                  { id: 'ct2-mifok01', label: '2. MIFOKO Broodstock + 40 Tubs (ct2-mifok01)' },
                  { id: 'ct2-mifok02', label: '3. MIFOKO Larvae 24 EL + 8 NU (ct2-mifok02)' },
                  { id: 'ct-farm', label: '4. Mahajamba Pond Map (ct-farm)' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  onClick={() => setDiagramId(d.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    diagramId === d.id
                      ? 'bg-ocean-600 text-white shadow'
                      : tvDarkMode
                      ? 'bg-slate-800 text-slate-300'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
            <div className="text-xs font-mono font-bold text-ocean-500">{selectedNodeInfo}</div>
          </div>

          <svg viewBox="0 0 1000 320" className={`w-full h-auto rounded-2xl border ${mutedCardCls}`}>
            {diagramId === 'ct2-flow' && (
              <g>
                {[
                  { x: 30, y: 110, w: 135, title: 'MIFOKO Broodstock', metric: `${totalBroodstock} F/M`, color: '#0284c7' },
                  { x: 195, y: 110, w: 135, title: 'Nii Spawning & T1-T4', metric: `${naupliiContainers.length} containers`, color: '#0d9488' },
                  { x: 360, y: 110, w: 135, title: 'Larvae 24 EL + 8 NU', metric: `${formatNumber(totalLarvae / 1e6, 2)}M`, color: '#2563eb' },
                  { x: 525, y: 110, w: 135, title: 'Boat Expedition <10h', metric: '20L Cold-Chain', color: '#7c3aed' },
                  { x: 690, y: 110, w: 135, title: 'Mahajamba PG → G', metric: `${formatCount(totalFarmBiomassKg)} kg`, color: '#059669' },
                  { x: 850, y: 110, w: 120, title: 'Harvest BX / FAC', metric: `${harvests.length} lots`, color: '#d97706' },
                ].map((n, idx, arr) => (
                  <g
                    key={n.title}
                    className="cursor-pointer"
                    onClick={() => setSelectedNodeInfo(`${n.title}: ${n.metric}`)}
                  >
                    {idx < arr.length - 1 && (
                      <line x1={n.x + n.w} y1={155} x2={arr[idx + 1].x} y2={155} stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="5 4" />
                    )}
                    <rect x={n.x} y={n.y} width={n.w} height={90} rx={16} fill={n.color} fillOpacity={0.14} stroke={n.color} strokeWidth={2} />
                    <text x={n.x + 11} y={n.y + 32} fontSize="10.5" fontWeight="bold" fill={tvDarkMode ? '#f8fafc' : '#0f172a'}>
                      {n.title}
                    </text>
                    <text x={n.x + 11} y={n.y + 60} fontSize="13" fontWeight="900" fill={n.color}>
                      {n.metric}
                    </text>
                  </g>
                ))}
              </g>
            )}

            {diagramId === 'ct2-mifok01' && (
              <g>
                <text x="24" y="34" fontSize="13" fontWeight="bold" fill={tvDarkMode ? '#e2e8f0' : '#0f172a'}>
                  MIFOKO Hall 1: Storage (P_1.1–1.2) + Maturation (BM_1.1–2.8) + 40 Spawning Tubs (ST/HT/NT)
                </text>
                {broodTanks.slice(0, 18).map((tk, i) => {
                  const col = i % 6;
                  const row = Math.floor(i / 6);
                  const x = 24 + col * 105;
                  const y = 55 + row * 78;
                  const stroke = tk.hasAlert ? '#e11d48' : '#059669';
                  return (
                    <g
                      key={tk.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedNodeInfo(`${tk.shortCode}: ${tk.stockCount} animals · ${tk.biomassKg ?? 0} kg`)}
                    >
                      <rect x={x} y={y} width={94} height={64} rx={12} fill={stroke} fillOpacity={0.14} stroke={stroke} strokeWidth={2} />
                      <text x={x + 10} y={y + 24} fontSize="12" fontWeight="bold" fill={tvDarkMode ? '#f8fafc' : '#0f172a'}>{tk.shortCode}</text>
                      <text x={x + 10} y={y + 46} fontSize="11" fill={stroke}>{tk.stockCount} ind</text>
                    </g>
                  );
                })}
                <rect x={680} y={55} width={290} height={220} rx={16} fill="#0284c7" fillOpacity={0.08} stroke="#0284c7" strokeWidth={2} />
                <text x={698} y={82} fontSize="12" fontWeight="bold" fill="#0284c7">40 Tubs: ST → HT → NT → T1..T4</text>
                {Array.from({ length: 20 }).map((_, i) => (
                  <circle key={i} cx={705 + (i % 5) * 52} cy={115 + Math.floor(i / 5) * 38} r={12} fill="#0ea5e9" fillOpacity={0.25} stroke="#0284c7" />
                ))}
              </g>
            )}

            {diagramId === 'ct2-mifok02' && (
              <g>
                <text x="24" y="34" fontSize="13" fontWeight="bold" fill={tvDarkMode ? '#e2e8f0' : '#0f172a'}>
                  MIFOKO Hall 2: 4 Greenhouses (EL_01..24) + 8 Nursery (NU_01..08) + Algae AT-1 & Artemia Art_01..20
                </text>
                {[1, 2, 3, 4].map((gh) => {
                  const x = 24 + (gh - 1) * 180;
                  return (
                    <g key={gh} onClick={() => setSelectedNodeInfo(`Greenhouse GH${gh}: EL_${(gh - 1) * 6 + 1}..${gh * 6}`)} className="cursor-pointer">
                      <rect x={x} y={55} width={166} height={150} rx={14} fill="#0284c7" fillOpacity={0.1} stroke="#0284c7" strokeWidth={1.8} />
                      <text x={x + 12} y={78} fontSize="12" fontWeight="bold" fill="#0284c7">Greenhouse GH{gh}</text>
                      {[0, 1, 2, 3, 4, 5].map((slot) => (
                        <rect
                          key={slot}
                          x={x + 12 + (slot % 2) * 74}
                          y={92 + Math.floor(slot / 2) * 34}
                          width={66}
                          height={26}
                          rx={6}
                          fill="#10b981"
                          fillOpacity={0.2}
                          stroke="#10b981"
                        />
                      ))}
                    </g>
                  );
                })}
                <rect x={760} y={55} width={210} height={150} rx={14} fill="#7c3aed" fillOpacity={0.1} stroke="#7c3aed" strokeWidth={1.8} />
                <text x={776} y={78} fontSize="12" fontWeight="bold" fill="#7c3aed">Nursery NU_01..NU_08</text>
                <text x={776} y={110} fontSize="11" fill={tvDarkMode ? '#e2e8f0' : '#334155'}>8 Tanks · PL1–PL25</text>
                <rect x={24} y={222} width={946} height={70} rx={14} fill="#f59e0b" fillOpacity={0.1} stroke="#d97706" strokeWidth={1.5} />
                <text x={42} y={262} fontSize="12" fontWeight="bold" fill="#d97706">
                  Live Feeds Wing: Algae Room AT-1 + 20 Artemia Parabolics (Art_01..Art_20)
                </text>
              </g>
            )}

            {diagramId === 'ct-farm' && (
              <g>
                <text x="24" y="34" fontSize="13" fontWeight="bold" fill={tvDarkMode ? '#e2e8f0' : '#0f172a'}>
                  Mahajamba Biosecurity Pond Map: Ferme Nord 1/2/3 & Ferme Sud 5
                </text>
                {farmPonds.map((p, idx) => {
                  const x = 30 + (idx % 3) * 315;
                  const y = 60 + Math.floor(idx / 3) * 115;
                  const color = p.bioZone === 'RED' ? '#e11d48' : p.bioZone === 'BUFFER_BV' ? '#d97706' : '#059669';
                  return (
                    <g
                      key={p.id}
                      className="cursor-pointer"
                      onClick={() =>
                        setSelectedNodeInfo(`${p.code} (${p.sectorId}): ${p.bioZone} · ${formatNumber(p.areaM2 / 10000, 2)} ha · ${p.lifecycleStage}`)
                      }
                    >
                      <rect x={x} y={y} width={295} height={95} rx={16} fill={color} fillOpacity={0.15} stroke={color} strokeWidth={2.5} />
                      <text x={x + 14} y={y + 30} fontSize="13" fontWeight="bold" fill={tvDarkMode ? '#f8fafc' : '#0f172a'}>
                        {p.code} — {p.sectorId}
                      </text>
                      <text x={x + 14} y={y + 54} fontSize="11" fill={color} fontWeight="bold">
                        {p.bioZone} · {p.pondType} · {formatNumber(p.areaM2 / 10000, 2)} ha
                      </text>
                      <text x={x + 14} y={y + 76} fontSize="10" fill={tvDarkMode ? '#cbd5e1' : '#475569'}>
                        Stage: {p.lifecycleStage}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}
          </svg>
        </div>
      )}

      {/* Fleet Telemetry & Rugged Blackview Tablets */}
      <div className={`rounded-3xl border shadow-2xs p-6 space-y-4 ${surfaceCls}`}>
        <div className="flex items-center justify-between pb-3 border-b border-slate-200/20">
          <div className="flex items-center space-x-2">
            <Tablet className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold text-base">{t.controlTower.deviceHealth}</h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">Blackview Active 8 Pro IP68 · Fleet ({devices.length})</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {devices.map((d) => (
            <div key={d.id} className={`p-4 rounded-2xl border space-y-2 ${mutedCardCls}`}>
              <div className="flex justify-between items-start">
                <span className="font-mono font-bold text-xs text-indigo-500">{d.code}</span>
                <span className="flex items-center text-[11px] font-bold text-emerald-500">
                  <Wifi className="w-3.5 h-3.5 mr-1" />
                  {d.status}
                </span>
              </div>
              <div>
                <h4 className="font-bold text-xs">{d.assignedOperator}</h4>
                <p className={`text-[11px] ${subTextCls}`}>{d.locationId} · {d.departmentId}</p>
              </div>
              <div className="pt-2 border-t border-slate-200/20 flex items-center justify-between text-[11px]">
                <span>Bat: <strong>{d.batteryPct}%</strong></span>
                <span>Queue: <strong>{d.queuedCount}</strong></span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Embedded Governed AI Assistant */}
      {!tvDarkMode && <GovernedAIAssistant />}
    </div>
  );
};
