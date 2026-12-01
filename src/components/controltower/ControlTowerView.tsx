// UNIMA Madagascar AMS
// Executive Control Tower & TV Wallboard Component (Clean English Default + French Toggle)

import React, { useState, useEffect } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { formatCount } from '../../utils/formatters';
import { 
  Activity, 
  AlertTriangle, 
  Tablet, 
  Wifi, 
  TrendingUp,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { GovernedAIAssistant } from './GovernedAIAssistant';

export const ControlTowerView: React.FC = () => {
  const { tanks, jobCards } = useMockStore();
  const { language, t } = useLanguage();
  const [currentTime, setCurrentTime] = useState<string>('');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString(language === 'en' ? 'en-US' : 'fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [language]);

  const totalLarvae = tanks.filter(t => t.siteId === 'LARVAL_FACILITY').reduce((acc, t) => acc + t.stockCount, 0);
  const totalBroodstock = tanks.filter(t => t.siteId === 'BROODSTOCK_FACILITY').reduce((acc, t) => acc + t.stockCount, 0);
  const activeAlerts = tanks.filter(t => t.hasAlert);
  const overdueJobs = jobCards.filter(j => j.status === 'OVERDUE');

  const fieldDevices = [
    { id: 'TAB-HATCH-01', name: language === 'en' ? 'Broodstock Facility Tablet' : 'Tablette Centre Géniteurs', battery: 84, lastSync: language === 'en' ? '3 mins ago' : 'Il y a 3 min', status: 'ONLINE', operator: 'Jean B.' },
    { id: 'TAB-LARV-01', name: language === 'en' ? 'Larval Rearing Tablet' : 'Tablette Élevage Larvaire', battery: 72, lastSync: language === 'en' ? '7 mins ago' : 'Il y a 7 min', status: 'ONLINE', operator: 'Aina T.' },
    { id: 'TAB-NUR-01', name: language === 'en' ? 'Nursery & Boat Dock Tablet' : 'Tablette Nurserie & Quai', battery: 91, lastSync: language === 'en' ? '12 mins ago' : 'Il y a 12 min', status: 'ONLINE', operator: 'Manda R.' },
    { id: 'TAB-LAB-01', name: language === 'en' ? 'Microbiology Lab Tablet' : 'Tablette Labo Microbiologie', battery: 65, lastSync: language === 'en' ? '1h 20m ago' : 'Il y a 1h 20m', status: 'ONLINE', operator: 'Dr. Jerome L.' },
  ];

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Control Tower Header / Wallboard Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-ocean-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-ocean-300">
              {language === 'en' ? "Operations Room • Live TV 4K Wallboard" : "Operations Room • Mur d'Écran TV 4K"}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            {t.controlTower.title}
          </h1>
          <p className="text-xs text-slate-400">
            {t.controlTower.subtitle}
          </p>
        </div>

        <div className="flex items-center space-x-3 self-end sm:self-auto flex-wrap justify-end gap-2">
          {/* 6SEN AI Wallboard Delivery Badge */}
          <div className="bg-white/95 px-3.5 py-2 rounded-2xl shadow-sm border border-white flex items-center space-x-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              {language === 'en' ? 'Delivered by' : 'Livré par'}
            </span>
            <img
              src="/6sen-ai-logo.png"
              alt="6SEN AI"
              className="h-5 w-auto object-contain"
            />
          </div>

          <div className="text-right font-mono bg-white/10 px-4 py-2 rounded-2xl backdrop-blur-md border border-white/10">
            <div className="text-xs text-ocean-200 uppercase font-bold">
              {language === 'en' ? "Madagascar Site Time" : "Heure Site Madagascar"}
            </div>
            <div className="text-2xl font-black text-white">{currentTime}</div>
          </div>

          <button
            onClick={toggleFullscreen}
            className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl text-white transition-colors border border-white/10"
            title="Toggle TV Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Hero KPIs Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Stock */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-xs font-bold uppercase text-slate-400 tracking-wider block">
            {t.controlTower.larvalStock}
          </span>
          <div className="text-3xl font-black text-ocean-700 font-mono mt-1">
            {(totalLarvae / 1000000).toFixed(2)} M
            <span className="text-xs font-normal text-slate-400 ml-1">{language === 'en' ? 'larvae' : 'larves'}</span>
          </div>
          <div className="flex items-center text-xs font-semibold text-emerald-600 mt-2">
            <TrendingUp className="w-3.5 h-3.5 mr-1" />
            <span>{language === 'en' ? "Hatchery survival rate: 77.4%" : "Survie globale : 77.4%"}</span>
          </div>
        </div>

        {/* Broodstock */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-xs font-bold uppercase text-slate-400 tracking-wider block">
            {t.controlTower.broodstockCount}
          </span>
          <div className="text-3xl font-black text-slate-900 font-mono mt-1">
            {totalBroodstock}
            <span className="text-xs font-normal text-slate-400 ml-1">{language === 'en' ? 'animals' : 'individus'}</span>
          </div>
          <div className="text-xs text-slate-500 mt-2">
            {language === 'en' ? "32 ready Stage 4 females selected" : "32 femelles sélectionnées pour pontes"}
          </div>
        </div>

        {/* Artemia efficiency */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-xs font-bold uppercase text-slate-400 tracking-wider block">
            {language === 'en' ? "Artemia Efficiency KPI" : "Efficacité Artemia"}
          </span>
          <div className="text-3xl font-black text-amber-600 font-mono mt-1">
            480 g
            <span className="text-xs font-normal text-slate-400 ml-1">{language === 'en' ? "/ million PL" : "/ million PL"}</span>
          </div>
          <div className="text-xs font-semibold text-emerald-600 mt-2">
            {t.calculators.targetBenchmark}
          </div>
        </div>

        {/* Critical Alerts */}
        <div className={`p-5 rounded-2xl border shadow-2xs transition-all ${
          activeAlerts.length > 0 ? 'bg-rose-50 border-rose-300' : 'bg-white border-slate-200/90'
        }`}>
          <span className="text-xs font-bold uppercase tracking-wider block text-slate-400">
            {t.controlTower.activeAlerts}
          </span>
          <div className="text-3xl font-black font-mono mt-1 text-rose-600">
            {activeAlerts.length + overdueJobs.length}
            <span className="text-xs font-normal text-slate-400 ml-1">{language === 'en' ? 'items' : 'anomalies'}</span>
          </div>
          <div className="text-xs font-bold text-rose-700 mt-2 flex items-center">
            <AlertTriangle className="w-3.5 h-3.5 mr-1" />
            <span>{activeAlerts.length} {language === 'en' ? 'critical DO' : 'oxygène critique'} • {overdueJobs.length} {language === 'en' ? 'overdue' : 'retard'}</span>
          </div>
        </div>
      </div>

      {/* Live Tank Matrix Wallboard */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-ocean-600" />
            <h3 className="font-bold text-slate-900 text-base">
              {language === 'en' ? "Real-Time Tank Health Status Matrix" : "Matrice Visuelle d'État des Bacs"}
            </h3>
          </div>
          <div className="flex items-center space-x-4 text-xs font-semibold">
            <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1.5"></span> {t.common.optimal}</span>
            <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 mr-1.5 animate-pulse"></span> {language === 'en' ? "DO Alert" : "Alerte Eau"}</span>
            <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-slate-300 mr-1.5"></span> {language === 'en' ? "Dry-Out" : "Assec"}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
          {tanks.map(t => {
            const isAlert = t.hasAlert;
            const isDry = t.status === 'DRY_OUT';

            return (
              <div
                key={t.id}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  isAlert 
                    ? 'bg-rose-50 border-rose-400 ring-2 ring-rose-200 animate-pulse' 
                    : isDry 
                      ? 'bg-slate-100 border-slate-200 opacity-60' 
                      : 'bg-emerald-50/40 border-emerald-200 hover:border-ocean-400'
                }`}
              >
                <div className="font-mono font-black text-sm text-slate-900">{t.shortCode}</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{t.siteId === 'BROODSTOCK_FACILITY' ? 'BC' : 'LC'}</div>
                <div className="text-[11px] font-mono font-bold mt-1 text-slate-700">
                  {t.stockCount > 0 ? (t.stockCount >= 1000000 ? `${(t.stockCount/1000000).toFixed(1)}M` : formatCount(t.stockCount)) : (language === 'en' ? 'Empty' : 'Vide')}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Fleet Telemetry & Mobile Device Health */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <Tablet className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-900 text-base">
              {t.controlTower.deviceHealth}
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Blackview Active 8 Pro IP68
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {fieldDevices.map(d => (
            <div key={d.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <div className="flex justify-between items-start">
                <span className="font-mono font-bold text-xs text-indigo-700 bg-white px-2 py-0.5 rounded border border-indigo-200">
                  {d.id}
                </span>
                <span className="flex items-center text-[11px] font-bold text-emerald-700">
                  <Wifi className="w-3.5 h-3.5 mr-1" />
                  {d.status}
                </span>
              </div>

              <div>
                <h4 className="font-bold text-xs text-slate-900">{d.name}</h4>
                <p className="text-[11px] text-slate-500">{language === 'en' ? "Assigned Operator:" : "Opérateur :"} {d.operator}</p>
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
                <span>{language === 'en' ? "Battery:" : "Batterie :"} <strong>{d.battery}%</strong></span>
                <span>{language === 'en' ? "Last Sync:" : "Dernière Sync :"} <strong className="text-slate-800">{d.lastSync}</strong></span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Governed AI Assistant Embedded */}
      <GovernedAIAssistant />
    </div>
  );
};
