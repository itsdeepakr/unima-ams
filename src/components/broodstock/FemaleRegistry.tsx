// UNIMA Madagascar AMS
// Master Female Broodstock Registry (FR-01, FR-02, FR-03)
// Individual eyestalk ring tracking, gonad maturation, molting & lifetime spawning (English Default + French Toggle)

import React, { useState, useMemo } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { BroodstockFemale, SpawningRecord, EyestalkRingColor } from '../../types/aquaculture';
import { formatCount } from '../../utils/formatters';
import {
  Search,
  Award,
  Info,
  Scale,
  Sparkles,
  Droplets,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  ChevronRight,
  ArrowUpDown,
  History,
  Tag,
  CircleDot,
  Dna,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';

export const RING_COLORS: Record<string, {
  code: string;
  labelFr: string;
  labelEn: string;
  dotColor: string;
  ringBg: string;
  ringText: string;
  badgeBorder: string;
}> = {
  NO: {
    code: 'NO',
    labelFr: 'Noir',
    labelEn: 'Black',
    dotColor: 'bg-slate-900 ring-2 ring-slate-400',
    ringBg: 'bg-slate-900',
    ringText: 'text-white',
    badgeBorder: 'border-slate-800',
  },
  BL: {
    code: 'BL',
    labelFr: 'Bleu',
    labelEn: 'Blue',
    dotColor: 'bg-blue-600 ring-2 ring-blue-300',
    ringBg: 'bg-blue-600',
    ringText: 'text-white',
    badgeBorder: 'border-blue-500',
  },
  BR: {
    code: 'BR',
    labelFr: 'Brun',
    labelEn: 'Brown',
    dotColor: 'bg-amber-800 ring-2 ring-amber-300',
    ringBg: 'bg-amber-800',
    ringText: 'text-white',
    badgeBorder: 'border-amber-700',
  },
  VE: {
    code: 'VE',
    labelFr: 'Vert',
    labelEn: 'Green',
    dotColor: 'bg-emerald-600 ring-2 ring-emerald-300',
    ringBg: 'bg-emerald-600',
    ringText: 'text-white',
    badgeBorder: 'border-emerald-500',
  },
  RO: {
    code: 'RO',
    labelFr: 'Rouge',
    labelEn: 'Red',
    dotColor: 'bg-rose-600 ring-2 ring-rose-300',
    ringBg: 'bg-rose-600',
    ringText: 'text-white',
    badgeBorder: 'border-rose-500',
  },
};

interface FemaleRegistryProps {
  onSelectForSpawning?: (femaleId: string) => void;
}

export const FemaleRegistry: React.FC<FemaleRegistryProps> = ({ onSelectForSpawning }) => {
  const { females, spawningRecords, tanks } = useMockStore();
  const { language } = useLanguage();

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedColor, setSelectedColor] = useState<string>('ALL');
  const [selectedTank, setSelectedTank] = useState<string>('ALL');
  const [selectedStage, setSelectedStage] = useState<string>('ALL');
  const [selectedFamily, setSelectedFamily] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  // Sorting state
  const [sortField, setSortField] = useState<'id' | 'weight' | 'molt' | 'spawns' | 'eggs' | 'stage'>('stage');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Modal inspection state
  const [inspectingFemale, setInspectingFemale] = useState<BroodstockFemale | null>(null);

  const getRingColor = (f: BroodstockFemale): EyestalkRingColor => f.ringColor || f.eyetagColor || 'NO';
  const getRingNumber = (f: BroodstockFemale): string => f.ringNumber || f.eyetagNumber || '0000';
  const getWeight = (f: BroodstockFemale): number => f.weightGrams || f.averageWeightGrams || 0;
  const getGonadStage = (f: BroodstockFemale): number => f.gonadStage || 1;
  const getSpawningCount = (f: BroodstockFemale): number => f.spawningHistoryCount || f.spawningCount || 0;
  const getLastMoltDate = (f: BroodstockFemale): string => f.lastMoltDate || '';

  // Filter females
  const filteredFemales = useMemo(() => {
    return females.filter((female) => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchId = female.id.toLowerCase().includes(q);
        const matchRing = `${getRingColor(female)}-${getRingNumber(female)}`.toLowerCase().includes(q);
        const matchNumber = getRingNumber(female).includes(q);
        const matchTank = female.currentTankId.toLowerCase().includes(q);
        const matchFamily = female.family.toLowerCase().includes(q);
        if (!matchId && !matchRing && !matchNumber && !matchTank && !matchFamily) return false;
      }

      // Color filter
      if (selectedColor !== 'ALL' && getRingColor(female) !== selectedColor) return false;

      // Tank filter
      if (selectedTank !== 'ALL' && female.currentTankId !== selectedTank) return false;

      // Stage filter
      if (selectedStage !== 'ALL' && getGonadStage(female).toString() !== selectedStage) return false;

      // Family filter
      if (selectedFamily !== 'ALL' && female.family !== selectedFamily) return false;

      // Status filter
      if (selectedStatus !== 'ALL' && female.status !== selectedStatus) return false;

      return true;
    }).sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'id':
          comparison = a.id.localeCompare(b.id);
          break;
        case 'weight':
          comparison = getWeight(a) - getWeight(b);
          break;
        case 'molt':
          comparison = getLastMoltDate(a).localeCompare(getLastMoltDate(b));
          break;
        case 'spawns':
          comparison = getSpawningCount(a) - getSpawningCount(b);
          break;
        case 'eggs':
          comparison = a.cumulativeEggs - b.cumulativeEggs;
          break;
        case 'stage':
          comparison = getGonadStage(a) - getGonadStage(b);
          break;
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [females, searchQuery, selectedColor, selectedTank, selectedStage, selectedFamily, selectedStatus, sortField, sortDirection]);

  // Statistics summaries
  const stats = useMemo(() => {
    const totalFemales = females.length;
    const stage4Females = females.filter((f) => getGonadStage(f) === 4 && f.status === 'ACTIVE').length;
    const currentlySpawning = females.filter((f) => f.status === 'SPAWNING').length;
    const totalEggs = females.reduce((acc, f) => acc + f.cumulativeEggs, 0);
    const avgWeight = totalFemales > 0
      ? Math.round(females.reduce((acc, f) => acc + getWeight(f), 0) / totalFemales)
      : 0;

    return { totalFemales, stage4Females, currentlySpawning, totalEggs, avgWeight };
  }, [females]);

  // Unique options for filters
  const uniqueTanks = useMemo(() => {
    return Array.from(new Set(females.map((f) => f.currentTankId))).sort();
  }, [females]);

  const uniqueFamilies = useMemo(() => {
    return Array.from(new Set(females.map((f) => f.family))).sort();
  }, [females]);

  // Count by color
  const colorCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    Object.keys(RING_COLORS).forEach((c) => (counts[c] = 0));
    females.forEach((f) => {
      const color = getRingColor(f);
      if (counts[color] !== undefined) counts[color]++;
    });
    return counts;
  }, [females]);

  const toggleSort = (field: 'id' | 'weight' | 'molt' | 'spawns' | 'eggs' | 'stage') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const getStageBadge = (stage: number) => {
    switch (stage) {
      case 4:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
            {language === 'en' ? "Stage 4 (Ready to Spawn)" : "Stade 4 (Prête Ponte)"}
          </span>
        );
      case 3:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
            {language === 'en' ? "Stage 3 (Advanced)" : "Stade 3 (Avancé)"}
          </span>
        );
      case 2:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            {language === 'en' ? "Stage 2 (Early)" : "Stade 2 (Début)"}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            {language === 'en' ? "Stage 1 (Immature)" : "Stade 1 (Immature)"}
          </span>
        );
    }
  };

  const getStatusBadge = (status: BroodstockFemale['status']) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            {language === 'en' ? "Active" : "En Service"}
          </span>
        );
      case 'SPAWNING':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
            {language === 'en' ? "Spawning" : "En Ponte"}
          </span>
        );
      case 'RESTING':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
            {language === 'en' ? "Resting" : "En Repos"}
          </span>
        );
      case 'CULLED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
            {language === 'en' ? "Culled" : "Réformée"}
          </span>
        );
    }
  };

  return (
    <div className="space-y-5">
      {/* Policy Mandate Card */}
      <div className="bg-gradient-to-r from-ocean-50/80 via-white to-slate-50 border border-ocean-200/80 rounded-2xl p-5 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-ocean-600 text-white shadow-xs flex-shrink-0 mt-0.5">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-ocean-700 bg-ocean-100/70 px-2 py-0.5 rounded">
                  {language === 'en' ? "UNIMA BIOLOGICAL POLICY" : "POLITIQUE BIOLOGIQUE UNIMA"}
                </span>
                <span className="text-xs text-slate-400">
                  {language === 'en' ? "Broodstock Maturation Center" : "Centre de Maturation Géniteurs"}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
                {language === 'en' 
                  ? "UNIMA Mandate: No automatic retirement strictly based on spawn count"
                  : "Règle UNIMA : Aucune réforme automatique basée uniquement sur le nombre de pontes"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {language === 'en'
                  ? "Preservation of elite female broodstock is governed by physical vitality, molt intervals, and observed egg quality under manual biologist authority."
                  : "La préservation de nos génitrices d'élite repose sur l'examen clinique, la fréquence des mues et la fertilité ovocytaire réelle sous l'autorité du biologiste."}
              </p>
            </div>
          </div>
          <div className="flex-shrink-0 self-end md:self-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-ocean-200 text-xs font-semibold text-ocean-700 shadow-2xs">
              <Award className="w-4 h-4 text-amber-500" />
              <span>{language === 'en' ? "Elite Domesticated Spawners" : "Géniteurs d'Élite"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{language === 'en' ? "Total Female Spawners" : "Total Géniteurs Femelles"}</span>
            <Tag className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">{stats.totalFemales}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Master Registry</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-50 to-white p-4 rounded-xl border-2 border-emerald-300 shadow-2xs">
          <div className="flex items-center justify-between text-emerald-800 text-xs font-bold">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              {language === 'en' ? "Stage 4 (Ready to Spawn)" : "Stade 4 (Prêtes Ponte)"}
            </span>
            <Sparkles className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-900 mt-2">{stats.stage4Females}</p>
          <p className="text-[11px] text-emerald-700 font-medium mt-0.5">
            {language === 'en' ? "Eligible for tonight's induction" : "Éligibles ponte ce soir"}
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{language === 'en' ? "Currently Spawning" : "En Cours de Ponte"}</span>
            <Clock className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-2xl font-extrabold text-indigo-700 mt-2">{stats.currentlySpawning}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {language === 'en' ? "Individual spawning tanks" : "Bacs individuels"}
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{language === 'en' ? "Cumulative Total Eggs" : "Œufs Totaux Cumulés"}</span>
            <Droplets className="w-4 h-4 text-ocean-500" />
          </div>
          <p className="text-2xl font-extrabold text-ocean-700 mt-2">
            {(stats.totalEggs / 1_000_000).toFixed(2)} M
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {formatCount(stats.totalEggs)} {language === 'en' ? "eggs" : "œufs"}
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>{language === 'en' ? "Average Weight" : "Poids Moyen"}</span>
            <Scale className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">{stats.avgWeight} g</p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {language === 'en' ? "Active female biomass" : "Biomasse active"}
          </p>
        </div>
      </div>

      {/* Main Filter Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4 sm:p-5 space-y-4">
        {/* Top Search & Reset Row */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'en' ? "Search by ID (27-F-NO-0001), ring number (0001), family, tank..." : "Rechercher par ID (27-F-NO-0001), bague (0001), famille, bac..."}
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-ocean-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {(selectedColor !== 'ALL' ||
              selectedTank !== 'ALL' ||
              selectedStage !== 'ALL' ||
              selectedFamily !== 'ALL' ||
              selectedStatus !== 'ALL' ||
              searchQuery) && (
              <button
                onClick={() => {
                  setSelectedColor('ALL');
                  setSelectedTank('ALL');
                  setSelectedStage('ALL');
                  setSelectedFamily('ALL');
                  setSelectedStatus('ALL');
                  setSearchQuery('');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{language === 'en' ? "Reset Filters" : "Réinitialiser"}</span>
              </button>
            )}
            <span className="text-xs text-slate-500 font-medium px-2.5 py-1.5 bg-slate-100 rounded-xl">
              {filteredFemales.length} / {females.length} {language === 'en' ? "females" : "femelles"}
            </span>
          </div>
        </div>

        {/* Ring Color Quick Selector Buttons */}
        <div className="border-t border-slate-100 pt-3">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <CircleDot className="w-3.5 h-3.5 text-ocean-600" />
              {language === 'en' ? "Eyestalk Ring Color:" : "Couleur Bague Pédonculaire:"}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedColor('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                selectedColor === 'ALL'
                  ? 'bg-slate-800 text-white border-slate-800 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {language === 'en' ? "All Colors" : "Toutes Couleurs"} ({females.length})
            </button>
            {Object.keys(RING_COLORS).map((colorKey) => {
              const cfg = RING_COLORS[colorKey];
              const count = colorCounts[colorKey] || 0;
              const isSelected = selectedColor === colorKey;

              return (
                <button
                  key={colorKey}
                  onClick={() => setSelectedColor(colorKey)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                    isSelected
                      ? `${cfg.ringBg} ${cfg.ringText} ${cfg.badgeBorder} shadow-sm ring-2 ring-offset-1 ring-slate-400`
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className={`w-3 h-3 rounded-full ${cfg.dotColor}`} />
                  <span>
                    {cfg.code} — {language === 'en' ? cfg.labelEn : cfg.labelFr}
                  </span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isSelected ? 'bg-white/30 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dropdowns Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1 border-t border-slate-100">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
              {language === 'en' ? "Maturation Tank" : "Bac de Maturation"}
            </label>
            <select
              value={selectedTank}
              onChange={(e) => setSelectedTank(e.target.value)}
              className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-ocean-500"
            >
              <option value="ALL">{language === 'en' ? "All Tanks" : "Tous les bacs"}</option>
              {uniqueTanks.map((tId) => (
                <option key={tId} value={tId}>
                  Tank {tId}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
              {language === 'en' ? "Gonad Stage" : "Stade Gonadique"}
            </label>
            <select
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value)}
              className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-ocean-500"
            >
              <option value="ALL">{language === 'en' ? "All Stages (1-4)" : "Tous les stades (1-4)"}</option>
              <option value="4">{language === 'en' ? "Stage 4 — Ready to Spawn" : "Stade 4 — Prête pour ponte"}</option>
              <option value="3">{language === 'en' ? "Stage 3 — Advanced Maturation" : "Stade 3 — Maturation avancée"}</option>
              <option value="2">{language === 'en' ? "Stage 2 — Early Maturation" : "Stade 2 — Début maturation"}</option>
              <option value="1">{language === 'en' ? "Stage 1 — Immature / Resting" : "Stade 1 — Immature / Repos"}</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
              {language === 'en' ? "Family / Lineage" : "Famille / Lignée"}
            </label>
            <select
              value={selectedFamily}
              onChange={(e) => setSelectedFamily(e.target.value)}
              className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-ocean-500 truncate"
            >
              <option value="ALL">{language === 'en' ? "All Genetic Families" : "Toutes les familles"}</option>
              {uniqueFamilies.map((fam) => (
                <option key={fam} value={fam}>
                  {fam}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
              {language === 'en' ? "Operational Status" : "Statut Opérationnel"}
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-ocean-500"
            >
              <option value="ALL">{language === 'en' ? "All Statuses" : "Tous les statuts"}</option>
              <option value="ACTIVE">{language === 'en' ? "Active" : "En Service"}</option>
              <option value="SPAWNING">{language === 'en' ? "Spawning" : "En Ponte"}</option>
              <option value="RESTING">{language === 'en' ? "Resting" : "En Repos"}</option>
              <option value="CULLED">{language === 'en' ? "Culled" : "Réformée"}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table View */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-slate-800 text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px] tracking-wider select-none">
                <th
                  onClick={() => toggleSort('id')}
                  className="py-3 px-4 cursor-pointer hover:text-slate-900 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>{language === 'en' ? "Ring & ID" : "Bague & ID"}</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-3 px-3">{language === 'en' ? "Tank" : "Bac"}</th>
                <th
                  onClick={() => toggleSort('stage')}
                  className="py-3 px-3 cursor-pointer hover:text-slate-900 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>{language === 'en' ? "Gonad Stage" : "Stade Gonade"}</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('weight')}
                  className="py-3 px-3 cursor-pointer hover:text-slate-900 transition-colors text-right"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>{language === 'en' ? "Weight (g)" : "Poids (g)"}</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('molt')}
                  className="py-3 px-3 cursor-pointer hover:text-slate-900 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>{language === 'en' ? "Last Molt" : "Dernière Mue"}</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('spawns')}
                  className="py-3 px-3 cursor-pointer hover:text-slate-900 transition-colors text-right"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>{language === 'en' ? "Spawns" : "Pontes"}</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('eggs')}
                  className="py-3 px-3 cursor-pointer hover:text-slate-900 transition-colors text-right"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>{language === 'en' ? "Cumulative Eggs" : "Œufs Cumulés"}</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-3 px-3">{language === 'en' ? "Family & Lineage" : "Famille & Lignée"}</th>
                <th className="py-3 px-3">{language === 'en' ? "Status" : "Statut"}</th>
                <th className="py-3 px-4 text-center">{language === 'en' ? "Action" : "Action"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredFemales.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Info className="w-8 h-8 text-slate-400" />
                      <p className="text-sm font-semibold">
                        {language === 'en' ? "No female broodstock matching current filters." : "Aucune génitrice ne correspond aux critères."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredFemales.map((female) => {
                  const ringColor = getRingColor(female);
                  const ringNumber = getRingNumber(female);
                  const ringCfg = RING_COLORS[ringColor] || RING_COLORS.NO;
                  const gonadStage = getGonadStage(female);
                  const isStage4 = gonadStage === 4;

                  return (
                    <tr
                      key={female.id}
                      className={`hover:bg-ocean-50/40 transition-colors ${
                        isStage4 ? 'bg-emerald-50/20' : ''
                      }`}
                    >
                      {/* Eyestalk Ring & ID */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border shadow-xs ${ringCfg.ringBg} ${ringCfg.ringText} ${ringCfg.badgeBorder}`}
                          >
                            <span className="w-2 h-2 rounded-full bg-white/90" />
                            <span>{ringColor}-{ringNumber}</span>
                          </div>
                          <div>
                            <p className="font-mono font-bold text-slate-900 text-xs leading-none">
                              {female.id}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              {language === 'en' ? ringCfg.labelEn : ringCfg.labelFr} • {language === 'en' ? "Rec'd" : "Reçu"} {female.receptionDate}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Tank */}
                      <td className="py-3 px-3">
                        <div className="flex flex-col">
                          <span className="inline-flex items-center gap-1 font-bold text-slate-800 text-xs">
                            <span className="w-2 h-2 rounded-full bg-ocean-500" />
                            {female.currentTankId}
                          </span>
                          {female.currentTankId !== female.originalMaturationTankId && (
                            <span className="text-[10px] text-amber-700 font-medium">
                              {language === 'en' ? "Origin:" : "Origine:"} {female.originalMaturationTankId}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Gonad Stage */}
                      <td className="py-3 px-3">{getStageBadge(gonadStage)}</td>

                      {/* Weight */}
                      <td className="py-3 px-3 text-right">
                        <span className="font-bold text-slate-900 text-xs">{getWeight(female)} g</span>
                      </td>

                      {/* Last Molt */}
                      <td className="py-3 px-3">
                        <div>
                          <p className="font-medium text-slate-800 text-xs">{female.lastMoltDate}</p>
                          <p className="text-[10px] text-slate-400">
                            {female.moltCount} {language === 'en' ? "molts logged" : "mues"}
                          </p>
                        </div>
                      </td>

                      {/* Spawns Count */}
                      <td className="py-3 px-3 text-right">
                        <span className="font-bold text-slate-900 text-xs">
                          {female.spawningHistoryCount}
                        </span>
                      </td>

                      {/* Cumulative Eggs */}
                      <td className="py-3 px-3 text-right">
                        <div>
                          <p className="font-bold text-ocean-700 text-xs">
                            {(female.cumulativeEggs / 1_000_000).toFixed(2)} M
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {formatCount(female.cumulativeEggs)}
                          </p>
                        </div>
                      </td>

                      {/* Family */}
                      <td className="py-3 px-3">
                        <p className="font-semibold text-slate-800 text-xs">{female.family}</p>
                        <span className="text-[10px] text-ocean-600 font-bold block">{female.certification}</span>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3">{getStatusBadge(female.status)}</td>

                      {/* Action */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setInspectingFemale(female)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-ocean-600 hover:bg-ocean-50 transition-colors"
                            title={language === 'en' ? "Inspect lifetime history" : "Consulter historique"}
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>

                          {isStage4 && female.status === 'ACTIVE' && onSelectForSpawning && (
                            <button
                              onClick={() => onSelectForSpawning(female.id)}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-2xs transition-colors flex items-center gap-1"
                              title={language === 'en' ? "Induce spawning tonight" : "Déclencher la ponte ce soir"}
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>{language === 'en' ? "Spawn" : "Ponte"}</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Female Detail Modal */}
      {inspectingFemale && (
        <FemaleDetailModal
          female={inspectingFemale}
          spawningRecords={spawningRecords.filter((r) => r.femaleId === inspectingFemale.id)}
          onClose={() => setInspectingFemale(null)}
          onSelectForSpawning={
            inspectingFemale.gonadStage === 4 && inspectingFemale.status === 'ACTIVE' && onSelectForSpawning
              ? () => {
                  const id = inspectingFemale.id;
                  setInspectingFemale(null);
                  onSelectForSpawning(id);
                }
              : undefined
          }
        />
      )}
    </div>
  );
};

// ==========================================
// Female Individual Lifetime History Modal
// ==========================================
interface FemaleDetailModalProps {
  female: BroodstockFemale;
  spawningRecords: SpawningRecord[];
  onClose: () => void;
  onSelectForSpawning?: () => void;
}

const FemaleDetailModal: React.FC<FemaleDetailModalProps> = ({
  female,
  spawningRecords,
  onClose,
  onSelectForSpawning,
}) => {
  const { language } = useLanguage();
  const ringColor = female.ringColor || female.eyetagColor || 'NO';
  const ringNumber = female.ringNumber || female.eyetagNumber || '0000';
  const ringCfg = RING_COLORS[ringColor] || RING_COLORS.NO;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-ocean-700 to-ocean-800 text-white">
          <div className="flex items-center gap-3">
            <div
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-black border shadow-sm ${ringCfg.ringBg} ${ringCfg.ringText} ${ringCfg.badgeBorder}`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-white" />
              <span>{ringColor}-{ringNumber}</span>
            </div>
            <div>
              <h3 className="text-lg font-extrabold flex items-center gap-2">
                <span>{female.id}</span>
                <span className="text-xs font-normal text-ocean-200">
                  ({language === 'en' ? ringCfg.labelEn : ringCfg.labelFr})
                </span>
              </h3>
              <p className="text-xs text-ocean-100">
                {female.family} • {language === 'en' ? "Origin:" : "Origine:"} {female.originSource}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 transition-colors text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Policy Reminder Banner in Modal */}
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900">
              <span className="font-bold">
                {language === 'en' ? "UNIMA Individual Vitality Policy: " : "Politique UNIMA d'Évaluation Individuelle : "}
              </span>
              {language === 'en'
                ? `This female has achieved ${female.spawningHistoryCount} total lifetime spawns. Under hatchery biological rules, retention is governed by physical vitality, regular molting, and egg quality under biologist discretion.`
                : `Cette femelle cumule déjà ${female.spawningHistoryCount} pontes. Conformément aux directives, elle reste en service tant que son intégrité biologique et ses mues sont vérifiées.`}
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-[11px] font-bold text-slate-500 uppercase">
                {language === 'en' ? "Current Weight" : "Poids Actuel"}
              </span>
              <p className="text-xl font-black text-slate-900 mt-1">{female.weightGrams} g</p>
              <span className="text-[10px] text-slate-400">
                {language === 'en' ? "Last recorded weighing" : "Dernière pesée"}
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-[11px] font-bold text-slate-500 uppercase">
                {language === 'en' ? "Gonad Stage" : "Stade Gonadique"}
              </span>
              <p className="text-xl font-black text-slate-900 mt-1">Stage {female.gonadStage} / 4</p>
              <span className="text-[10px] text-slate-400">
                {female.gonadStage === 4 
                  ? (language === 'en' ? "Ready to Spawn" : "Prête pour ponte")
                  : (language === 'en' ? "In Maturation" : "En maturation")}
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-[11px] font-bold text-slate-500 uppercase">
                {language === 'en' ? "Current Tank" : "Bac Actuel"}
              </span>
              <p className="text-xl font-black text-ocean-700 mt-1">{female.currentTankId}</p>
              <span className="text-[10px] text-slate-400">
                {language === 'en' ? "Origin:" : "Origine:"} {female.originalMaturationTankId}
              </span>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-[11px] font-bold text-slate-500 uppercase">
                {language === 'en' ? "Cumulative Eggs" : "Œufs Totaux"}
              </span>
              <p className="text-xl font-black text-emerald-700 mt-1">
                {(female.cumulativeEggs / 1_000_000).toFixed(2)} M
              </p>
              <span className="text-[10px] text-slate-400">
                {formatCount(female.cumulativeEggs)} {language === 'en' ? "eggs" : "œufs"}
              </span>
            </div>
          </div>

          {/* Pedigree & Molt Tracking Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Dna className="w-4 h-4 text-ocean-600" />
                {language === 'en' ? "Origin & Certifications" : "Origine & Certifications"}
              </h4>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between border-b border-slate-100 pb-1">
                  <span className="text-slate-500">{language === 'en' ? "Source Origin:" : "Origine Source :"}</span>
                  <span className="font-semibold text-slate-800">{female.originSource}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1">
                  <span className="text-slate-500">{language === 'en' ? "Reception Date:" : "Date Réception :"}</span>
                  <span className="font-semibold text-slate-800">{female.receptionDate}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1">
                  <span className="text-slate-500">{language === 'en' ? "Family / Lineage:" : "Lignée / Famille :"}</span>
                  <span className="font-semibold text-slate-800">{female.family}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">{language === 'en' ? "Certification:" : "Certification :"}</span>
                  <span className="font-bold text-slate-800">{female.certification}</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <History className="w-4 h-4 text-emerald-600" />
                {language === 'en' ? "Molting Lifecycle & Intermolt" : "Cycle de Mue (Molting Log)"}
              </h4>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between border-b border-slate-100 pb-1">
                  <span className="text-slate-500">{language === 'en' ? "Last Molt Date:" : "Dernière Mue :"}</span>
                  <span className="font-semibold text-slate-800">{female.lastMoltDate}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1">
                  <span className="text-slate-500">{language === 'en' ? "Observed Molts:" : "Mues Observées :"}</span>
                  <span className="font-bold text-slate-800">{female.moltCount} {language === 'en' ? "molts" : "mues"}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1">
                  <span className="text-slate-500">{language === 'en' ? "Intermolt Interval:" : "Régularité :"}</span>
                  <span className="font-medium text-emerald-700">
                    {language === 'en' ? "Normal (~12-14 days)" : "Normale (~12-14 jours)"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{language === 'en' ? "Exoskeleton Status:" : "Statut Exosquelette :"}</span>
                  <span className="font-medium text-slate-700">
                    {language === 'en' ? "Hardened / Clean" : "Durci / Propre"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Lifetime Spawning Records Table */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-ocean-600" />
                {language === 'en' ? "Lifetime Spawning Records" : "Historique des Pontes Réalisées"}
              </h4>
              <span className="text-xs font-semibold text-slate-500">
                {spawningRecords.length} {language === 'en' ? "event(s) logged" : "événement(s)"}
              </span>
            </div>

            {spawningRecords.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-slate-500">
                <p className="text-xs font-semibold">
                  {language === 'en' ? "No spawning events logged in current demo session." : "Aucun enregistrement dans la session courante."}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {language === 'en' 
                    ? `Prior lifetime spawns (${female.spawningHistoryCount}) are tracked in cumulative total.`
                    : `Les pontes antérieures (${female.spawningHistoryCount}) sont dans le total cumulé.`}
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 uppercase font-bold text-[10px] border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">{language === 'en' ? "Selection Date" : "Date Sélection"}</th>
                      <th className="py-2.5 px-3">{language === 'en' ? "Spawning Tank" : "Bac Ponte"}</th>
                      <th className="py-2.5 px-3">{language === 'en' ? "Outcome" : "Issue"}</th>
                      <th className="py-2.5 px-3 text-right">{language === 'en' ? "Post Wt (g)" : "Poids Post (g)"}</th>
                      <th className="py-2.5 px-3 text-right">{language === 'en' ? "Eggs Harvested" : "Œufs Récoltés"}</th>
                      <th className="py-2.5 px-3">{language === 'en' ? "Return Tank" : "Bac Retour"}</th>
                      <th className="py-2.5 px-3">{language === 'en' ? "Operator" : "Opérateur"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {spawningRecords.map((rec) => (
                      <tr key={rec.id} className="hover:bg-slate-50/50">
                        <td className="py-2 px-3 font-mono font-medium">{rec.selectionTimestamp}</td>
                        <td className="py-2 px-3 font-bold text-ocean-700">{rec.spawningTankId}</td>
                        <td className="py-2 px-3">
                          {rec.outcome === 'TOTAL_SPAWN' && (
                            <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold text-[11px]">
                              {language === 'en' ? "Total Spawn (PT)" : "Ponte Totale (PT)"}
                            </span>
                          )}
                          {rec.outcome === 'PARTIAL_SPAWN' && (
                            <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-bold text-[11px]">
                              {language === 'en' ? "Partial Spawn (PP)" : "Ponte Partielle (PP)"}
                            </span>
                          )}
                          {rec.outcome === 'NO_SPAWN' && (
                            <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-800 font-bold text-[11px]">
                              {language === 'en' ? "No Spawn (NP)" : "Aucune (NP)"}
                            </span>
                          )}
                          {rec.outcome === 'PENDING' && (
                            <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 font-bold text-[11px]">
                              {language === 'en' ? "Overnight" : "En cours"}
                            </span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-right font-medium">
                          {(rec.femaleWeightGrams || rec.postSpawnWeightGrams) ? `${rec.femaleWeightGrams || rec.postSpawnWeightGrams} g` : '-'}
                        </td>
                        <td className="py-2 px-3 text-right font-bold text-ocean-700">
                          {(rec.eggsHarvestedCount || rec.eggsCollectedEstimate) ? formatCount(rec.eggsHarvestedCount || rec.eggsCollectedEstimate) : '-'}
                        </td>
                        <td className="py-2 px-3 font-medium text-slate-800">{rec.returnTankId}</td>
                        <td className="py-2 px-3 text-slate-600 truncate max-w-[120px]">{rec.operator}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-t border-slate-200">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 transition-colors"
          >
            {language === 'en' ? "Close" : "Fermer"}
          </button>

          {onSelectForSpawning && (
            <button
              onClick={onSelectForSpawning}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-2xs transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>{language === 'en' ? "Select for Tonight's Spawn" : "Sélectionner pour la Ponte"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
