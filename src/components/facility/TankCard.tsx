// UNIMA Madagascar AMS
// Interactive Tank Card Component (Clean English Default + French Toggle)

import React from 'react';
import { Tank } from '../../types/aquaculture';
import { useLanguage } from '../../utils/LanguageContext';
import { 
  Droplet, 
  Clock, 
  AlertTriangle, 
  ChevronRight,
  Utensils
} from 'lucide-react';

interface Props {
  tank: Tank;
  onSelect: (tank: Tank) => void;
  onLogReading: (tank: Tank) => void;
  onQuickFeed: (tank: Tank) => void;
}

export const TankCard: React.FC<Props> = ({ 
  tank, 
  onSelect, 
  onLogReading,
  onQuickFeed 
}) => {
  const { language, t } = useLanguage();

  const isRas = tank.waterSystem === 'RAS';
  const isDryOut = tank.status === 'DRY_OUT';
  const isCleaning = tank.status === 'CLEANING';
  const isAlert = tank.hasAlert;

  const stageDisplay = () => {
    switch (tank.currentStage) {
      case 'BROODSTOCK_PREP': return language === 'en' ? 'Preparation' : 'Préparation';
      case 'MATURATION': return 'Maturation';
      case 'SPAWNING': return language === 'en' ? 'Spawning' : 'Ponte';
      case 'INCUBATION': return 'Incubation';
      case 'NAUPLII': return 'Nauplii';
      case 'ZOEA_1': return 'Zoea 1';
      case 'ZOEA_2': return 'Zoea 2';
      case 'ZOEA_3': return 'Zoea 3';
      case 'MYSIS_1': return 'Mysis 1';
      case 'MYSIS_2': return 'Mysis 2';
      case 'MYSIS_3': return 'Mysis 3';
      case 'PL_1_6': return language === 'en' ? 'Post-Larvae (PL1-6)' : 'Post-Larves (PL1-6)';
      case 'NURSERY': return language === 'en' ? 'Nursery' : 'Nurserie';
      default: return tank.currentStage;
    }
  };

  const statusDisplay = () => {
    switch (tank.status) {
      case 'ACTIVE': return t.common.active;
      case 'DRY_OUT': return t.common.dryOut;
      case 'CLEANING': return t.common.cleaning;
      case 'MAINTENANCE': return t.common.maintenance;
      case 'CLOSED': return t.common.closed;
      default: return tank.status;
    }
  };

  const formatCount = (count: number) => {
    if (count >= 1000000) {
      return (count / 1000000).toFixed(2) + ' M';
    }
    if (count >= 1000) {
      return (count / 1000).toFixed(1) + ' k';
    }
    return count.toString();
  };

  return (
    <div 
      className={`group bg-white rounded-2xl border transition-all duration-200 shadow-2xs hover:shadow-md flex flex-col justify-between overflow-hidden ${
        isAlert 
          ? 'border-rose-400 ring-2 ring-rose-200 bg-rose-50/15' 
          : isDryOut 
            ? 'border-slate-300 bg-slate-50/80' 
            : 'border-slate-200/90 hover:border-ocean-400'
      }`}
    >
      {/* Top Card Bar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex items-start justify-between gap-2">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center flex-wrap gap-1.5">
            <span className="font-mono font-extrabold text-lg text-slate-900 group-hover:text-ocean-600 transition-colors whitespace-nowrap">
              {tank.shortCode}
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider whitespace-nowrap ${
              isRas 
                ? 'bg-cyan-100 text-cyan-800 border border-cyan-200' 
                : 'bg-blue-100 text-blue-800 border border-blue-200'
            }`}>
              {isRas ? 'RAS' : 'Open-Flow'}
            </span>
            {isAlert && (
              <span className="flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 animate-pulse whitespace-nowrap">
                <AlertTriangle className="w-3 h-3 mr-0.5 text-rose-600 flex-shrink-0" />
                DO &lt; 80%
              </span>
            )}
          </div>
          <h4 className="text-xs text-slate-500 font-medium line-clamp-1">
            {tank.name}
          </h4>
        </div>

        {/* Status Pill */}
        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg whitespace-nowrap flex-shrink-0 ${
          isDryOut 
            ? 'bg-amber-100 text-amber-800' 
            : isCleaning 
              ? 'bg-purple-100 text-purple-800' 
              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
        }`}>
          {statusDisplay()}
        </span>
      </div>

      {/* Middle: Biology & Population */}
      <div className="p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500 font-medium">
            {language === 'en' ? "Biological Stage:" : "Stade Biologique:"}
          </span>
          <span className="font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md text-right">
            {stageDisplay()}
          </span>
        </div>

        {/* Stock Metrics Box */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              {tank.siteId === 'BROODSTOCK_FACILITY' ? (language === 'en' ? "Broodstock Stock" : "Géniteurs Présents") : (language === 'en' ? "Larval Population" : "Population Larvaire")}
            </span>
            <div className="text-xl font-extrabold text-slate-900 mt-0.5">
              {formatCount(tank.stockCount)}
              <span className="text-xs font-normal text-slate-500 ml-1">
                {tank.siteId === 'BROODSTOCK_FACILITY' ? (language === 'en' ? 'animals' : 'géniteurs') : (language === 'en' ? 'larvae' : 'larves')}
              </span>
            </div>
          </div>

          {tank.biomassKg ? (
            <div className="text-right">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                {language === 'en' ? "Biomass" : "Biomasse"}
              </span>
              <div className="text-sm font-bold text-ocean-700 mt-0.5">
                {tank.biomassKg} kg
              </div>
            </div>
          ) : (
            <div className="text-right">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                {language === 'en' ? "Volume" : "Volume"}
              </span>
              <div className="text-sm font-bold text-slate-700 mt-0.5">
                {tank.volumeM3} m³
              </div>
            </div>
          )}
        </div>

        {/* Operational Last Check Info */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
          <span className="flex items-center">
            <Clock className="w-3.5 h-3.5 mr-1 text-slate-400" />
            {language === 'en' ? "Last Log:" : "Relevé:"} {tank.lastReadingTime ? tank.lastReadingTime.split(' ')[1] : '--:--'}
          </span>
          {tank.lastFeedingTime && (
            <span className="flex items-center text-slate-600">
              <Utensils className="w-3.5 h-3.5 mr-1 text-amber-500" />
              {language === 'en' ? "Feed:" : "Ration:"} {tank.lastFeedingTime.split(' ')[1]}
            </span>
          )}
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="p-2.5 bg-slate-50/70 border-t border-slate-100 grid grid-cols-3 gap-1.5">
        <button
          onClick={() => onLogReading(tank)}
          className="px-1.5 py-2 bg-white hover:bg-ocean-50 active:bg-ocean-100 border border-slate-200 hover:border-ocean-300 rounded-xl text-[11px] font-bold text-ocean-700 transition-colors flex items-center justify-center space-x-1 whitespace-nowrap"
        >
          <Droplet className="w-3 h-3 text-ocean-600 flex-shrink-0" />
          <span>{t.common.measure}</span>
        </button>

        <button
          onClick={() => onQuickFeed(tank)}
          className="px-1.5 py-2 bg-white hover:bg-amber-50 active:bg-amber-100 border border-slate-200 hover:border-amber-300 rounded-xl text-[11px] font-bold text-amber-700 transition-colors flex items-center justify-center space-x-1 whitespace-nowrap"
        >
          <Utensils className="w-3 h-3 text-amber-600 flex-shrink-0" />
          <span>{t.common.feed}</span>
        </button>

        <button
          onClick={() => onSelect(tank)}
          className="px-1.5 py-2 bg-ocean-600 hover:bg-ocean-700 active:bg-ocean-800 rounded-xl text-[11px] font-bold text-white transition-colors flex items-center justify-center space-x-1 shadow-xs whitespace-nowrap"
        >
          <span>{t.common.details}</span>
          <ChevronRight className="w-3 h-3 flex-shrink-0" />
        </button>
      </div>
    </div>
  );
};
