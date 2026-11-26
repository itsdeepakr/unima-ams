// UNIMA Madagascar AMS
// Facility Overview & Interactive Tank Matrix (ERP Workspace)
// Unified biological pipeline (All 13 Tanks) + Wing & Stage Filters (Pure English Default + French Toggle)

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { Tank, WaterSystemType } from '../../types/aquaculture';
import { formatCount } from '../../utils/formatters';
import { TankCard } from './TankCard';
import { TankDetailDrawer } from './TankDetailDrawer';
import { WaterQualityEntryModal } from '../field/WaterQualityEntryModal';
import { 
  Building2, 
  Search, 
  AlertTriangle, 
  Calendar, 
  RefreshCw,
  Layers,
  Sparkles,
  ShieldCheck,
  Droplets
} from 'lucide-react';

export const FacilityOverview: React.FC = () => {
  const { 
    tanks, 
    selectedSite, 
    setSelectedSite, 
    selectedDateStr, 
    resetToDefaults
  } = useMockStore();

  const { language, t } = useLanguage();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedArea, setSelectedArea] = useState<string>('ALL');
  const [filterSystem, setFilterSystem] = useState<'ALL' | WaterSystemType>('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'ALERT' | 'DRY_OUT'>('ALL');

  // Drawer & modal states
  const [inspectingTank, setInspectingTank] = useState<Tank | null>(null);
  const [readingTank, setReadingTank] = useState<Tank | null>(null);

  // Filter tanks: if 'ALL', include all 13 tanks across the whole biological pipeline
  const siteTanks = selectedSite === 'ALL' 
    ? tanks 
    : tanks.filter(t => t.siteId === selectedSite);

  const filteredTanks = siteTanks.filter(t => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchCode = t.shortCode.toLowerCase().includes(q);
      const matchName = t.name.toLowerCase().includes(q);
      if (!matchCode && !matchName) return false;
    }
    if (selectedArea !== 'ALL') {
      if (selectedArea === 'FEEDS') {
        if (t.areaId !== 'ALGAE' && t.areaId !== 'ARTEMIA') return false;
      } else if (selectedArea === 'MATURATION') {
        if (t.areaId !== 'PREPARATION' && t.areaId !== 'MATURATION') return false;
      } else if (selectedArea === 'SPAWNING') {
        if (t.areaId !== 'SPAWNING' && t.areaId !== 'INCUBATION') return false;
      } else if (t.areaId !== selectedArea) {
        return false;
      }
    }
    if (filterSystem !== 'ALL' && t.waterSystem !== filterSystem) return false;
    if (filterStatus === 'ALERT' && !t.hasAlert) return false;
    if (filterStatus === 'DRY_OUT' && t.status !== 'DRY_OUT') return false;

    return true;
  });

  const totalStock = siteTanks.reduce((sum, t) => sum + t.stockCount, 0);
  const alertCount = siteTanks.filter(t => t.hasAlert).length;
  const activeCount = siteTanks.filter(t => t.status === 'ACTIVE').length;

  return (
    <div className="space-y-6">
      {/* Top Banner: Unified Facility & Wing Switcher */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-ocean-500 animate-pulse"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-ocean-700">
              {language === 'en' ? "Integrated Operations Matrix" : "Matrice des Opérations Intégrées"}
            </span>
          </div>

          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {selectedSite === 'ALL' 
              ? (language === 'en' ? "Integrated Aquaculture Complex (All 13 Tanks)" : "Complexe Aquacole Intégré (13 Bacs)")
              : (selectedSite === 'BROODSTOCK_FACILITY' ? t.sites.BROODSTOCK_FACILITY : t.sites.LARVAL_FACILITY)}
          </h1>

          <p className="text-xs text-slate-500 max-w-2xl">
            {selectedSite === 'ALL'
              ? (language === 'en'
                  ? "Continuous biological lifecycle: Broodstock Conditioning ➔ Overnight Spawning ➔ Incubation (Nauplii) ➔ Larval Rearing (Zoea, Mysis, PL1–PL6) ➔ Live Feeds ➔ Boat Dispatch."
                  : "Cycle biologique continu : Maturation géniteurs ➔ Ponte nocturne ➔ Incubation nauplii ➔ Élevage larvaire (Zoé, Mysis, PL1–PL6) ➔ Proies vivantes ➔ Expédition bateau.")
              : selectedSite === 'BROODSTOCK_FACILITY'
                ? (language === 'en'
                    ? "Broodstock reception, RAS/open-flow maturation, overnight spawning induction, and egg incubation for Penaeus monodon."
                    : "Réception des géniteurs, maturation en circuit RAS/ouvert, ponte nocturne et incubation des œufs de Penaeus monodon.")
                : (language === 'en'
                    ? "Strict single-day nauplii larval rearing (Z1–PL6), inline live microalgae dosage, Artemia enrichment, and nursery dispatch."
                    : "Élevage larvaire strict par jour de nauplii (Z1-PL6), dosage microalgues fraîches, enrichissement Artemia et nursery avant expédition.")}
          </p>
        </div>

        {/* Continuous Pipeline Stage Switcher */}
        <div className="flex flex-wrap items-center bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80 gap-1 text-xs font-bold">
          <button
            onClick={() => { setSelectedSite('ALL'); setSelectedArea('ALL'); }}
            className={`px-3 py-2 rounded-xl transition-all shadow-xs ${
              selectedArea === 'ALL'
                ? 'bg-white text-ocean-700 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'en' ? "All 13 Tanks" : "Tous les 13 Bacs"}
          </button>

          <button
            onClick={() => { setSelectedSite('ALL'); setSelectedArea('MATURATION'); }}
            className={`px-3 py-2 rounded-xl transition-all shadow-xs ${
              selectedArea === 'MATURATION'
                ? 'bg-white text-ocean-700 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'en' ? "Maturation & Prep (BM/P)" : "Maturation & Prépa"}
          </button>

          <button
            onClick={() => { setSelectedSite('ALL'); setSelectedArea('SPAWNING'); }}
            className={`px-3 py-2 rounded-xl transition-all shadow-xs ${
              selectedArea === 'SPAWNING'
                ? 'bg-white text-ocean-700 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'en' ? "Spawning (SP/INC)" : "Pontes & Incubation"}
          </button>

          <button
            onClick={() => { setSelectedSite('ALL'); setSelectedArea('LARVAL'); }}
            className={`px-3 py-2 rounded-xl transition-all shadow-xs ${
              selectedArea === 'LARVAL'
                ? 'bg-white text-ocean-700 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'en' ? "Larval Rearing (EL)" : "Élevage Larvaire (EL)"}
          </button>

          <button
            onClick={() => { setSelectedSite('ALL'); setSelectedArea('NURSERY'); }}
            className={`px-3 py-2 rounded-xl transition-all shadow-xs ${
              selectedArea === 'NURSERY'
                ? 'bg-white text-ocean-700 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'en' ? "Nursery (NUR)" : "Nurserie (NUR)"}
          </button>

          <button
            onClick={() => { setSelectedSite('ALL'); setSelectedArea('FEEDS'); }}
            className={`px-3 py-2 rounded-xl transition-all shadow-xs ${
              selectedArea === 'FEEDS'
                ? 'bg-white text-ocean-700 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {language === 'en' ? "Live Feeds (ALG/ART)" : "Proies Vivantes"}
          </button>
        </div>
      </div>

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            {language === 'en' ? "Active Operational Tanks" : "Bacs en Service"}
          </span>
          <div className="text-2xl font-black text-slate-900 mt-1 font-mono">
            {activeCount} <span className="text-xs font-normal text-slate-400">/ {siteTanks.length}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            {language === 'en' ? "Total Live Stock / Biomass" : "Population Totale Live"}
          </span>
          <div className="text-2xl font-black text-ocean-700 mt-1 font-mono">
            {totalStock >= 1000000 
              ? `${(totalStock / 1000000).toFixed(2)} M` 
              : formatCount(totalStock)}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            {language === 'en' ? "Critical DO Alerts (O2 < 80%)" : "Alertes Critiques Oxygène"}
          </span>
          <div className={`text-2xl font-black mt-1 font-mono flex items-center space-x-1.5 ${
            alertCount > 0 ? 'text-rose-600' : 'text-emerald-600'
          }`}>
            <span>{alertCount}</span>
            {alertCount > 0 && <AlertTriangle className="w-4 h-4 animate-bounce" />}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            {language === 'en' ? "Target Species" : "Espèce Élevée"}
          </span>
          <div className="text-sm font-bold text-slate-800 mt-1.5 truncate italic">
            Penaeus monodon
          </div>
          <span className="text-[10px] text-ocean-600 font-semibold block mt-0.5">
            {language === 'en' ? "Label Rouge & Organic Certified" : "Certifié Label Rouge & Bio"}
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={language === 'en' ? "Search tanks by code (BM1.1, L-01), batch ID, stage..." : "Rechercher bac (BM1.1, L-01), lot, stade..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:bg-white transition-all"
            />
          </div>

          {/* Quick Filter Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setFilterStatus(filterStatus === 'ALERT' ? 'ALL' : 'ALERT')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center space-x-1.5 ${
                filterStatus === 'ALERT'
                  ? 'bg-rose-50 text-rose-700 border-rose-300'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
              <span>{language === 'en' ? "Alerts Only" : "Alertes Seules"} ({alertCount})</span>
            </button>

            <button
              onClick={() => setFilterStatus(filterStatus === 'DRY_OUT' ? 'ALL' : 'DRY_OUT')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                filterStatus === 'DRY_OUT'
                  ? 'bg-amber-50 text-amber-700 border-amber-300'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>{t.common.dryOut}</span>
            </button>

            <select
              value={filterSystem}
              onChange={(e) => setFilterSystem(e.target.value as any)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 focus:outline-none"
            >
              <option value="ALL">{language === 'en' ? "All Water Circuits" : "Tous Circuits d'Eau"}</option>
              <option value="OPEN_FLOW">{language === 'en' ? "Open Flow" : "Circuit Ouvert"}</option>
              <option value="RECIRCULATING_RAS">RAS (Recirculating)</option>
              <option value="STATIC">{language === 'en' ? "Static Water" : "Circuit Statique"}</option>
            </select>
          </div>
        </div>

        {/* Biological Stage / Area Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-100 text-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">
            {t.common.area}:
          </span>
          <button
            onClick={() => setSelectedArea('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
              selectedArea === 'ALL'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {language === 'en' ? `All Stages (${siteTanks.length})` : `Tous Stades (${siteTanks.length})`}
          </button>

          {(selectedSite === 'ALL' || selectedSite === 'BROODSTOCK_FACILITY') && (
            <>
              <button
                onClick={() => setSelectedArea('MATURATION')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                  selectedArea === 'MATURATION' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {language === 'en' ? "Maturation (BM)" : "Maturation (BM)"}
              </button>
              <button
                onClick={() => setSelectedArea('SPAWNING')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                  selectedArea === 'SPAWNING' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {language === 'en' ? "Spawning (SP)" : "Ponte (SP)"}
              </button>
              <button
                onClick={() => setSelectedArea('INCUBATION')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                  selectedArea === 'INCUBATION' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {language === 'en' ? "Incubation (INC)" : "Incubation (INC)"}
              </button>
              <button
                onClick={() => setSelectedArea('PREPARATION')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                  selectedArea === 'PREPARATION' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {language === 'en' ? "Storage / Prep (P)" : "Stockage / Prep (P)"}
              </button>
            </>
          )}

          {(selectedSite === 'ALL' || selectedSite === 'LARVAL_FACILITY') && (
            <>
              <button
                onClick={() => setSelectedArea('LARVAL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                  selectedArea === 'LARVAL' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {language === 'en' ? "Larval Rearing (L-01..08)" : "Élevage Larvaire (L)"}
              </button>
              <button
                onClick={() => setSelectedArea('NURSERY')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                  selectedArea === 'NURSERY' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {language === 'en' ? "Nursery (NUR)" : "Nurserie (NUR)"}
              </button>
              <button
                onClick={() => setSelectedArea('FEEDS')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                  selectedArea === 'FEEDS' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {language === 'en' ? "Live Feeds (Algae & Artemia)" : "Proies Vivantes (Algues & Artemia)"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Tank Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filteredTanks.length === 0 ? (
          <div className="col-span-full bg-white rounded-2xl p-12 text-center border border-dashed border-slate-300">
            <Layers className="w-12 h-12 text-slate-400 mx-auto mb-2 opacity-60" />
            <p className="font-bold text-slate-700 text-sm">
              {language === 'en' ? "No tanks matching the active filters" : "Aucun bac correspondant aux critères"}
            </p>
          </div>
        ) : (
          filteredTanks.map((tank) => (
            <TankCard
              key={tank.id}
              tank={tank}
              onSelect={() => setInspectingTank(tank)}
              onLogReading={() => setReadingTank(tank)}
              onQuickFeed={() => setInspectingTank(tank)}
            />
          ))
        )}
      </div>

      {/* Tank Detail Drawer */}
      {inspectingTank && (
        <TankDetailDrawer
          tank={inspectingTank}
          onClose={() => setInspectingTank(null)}
        />
      )}

      {/* Water Quality Entry Modal */}
      {readingTank && (
        <WaterQualityEntryModal
          tank={readingTank}
          onClose={() => setReadingTank(null)}
        />
      )}
    </div>
  );
};
