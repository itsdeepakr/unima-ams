// UNIMA Madagascar AMS
// Global Search Palette (Ctrl+K / Cmd+K) — FRD §18.9
// Searches across Animals (ID/eyetag/colour), Tanks, Farm Ponds, Batches, Containers/Lots, Expeditions/Harvests, Users

import React, { useEffect, useMemo, useState } from 'react';
import { GlobalSearchResult } from '../../mock/mockStore';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import {
  Search,
  X,
  Fish,
  Layers,
  MapPin,
  GitFork,
  Package,
  Ship,
  Users,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tabId: string, subTab?: string) => void;
}

const CATEGORY_META: Record<
  GlobalSearchResult['category'],
  { labelEn: string; labelFr: string; icon: React.ComponentType<{ className?: string }> }
> = {
  ANIMALS: { labelEn: 'Animals (Broodstock)', labelFr: 'Animaux (Géniteurs)', icon: Fish },
  TANKS: { labelEn: 'Hatchery & Nursery Tanks', labelFr: 'Bacs Écloserie & Nurserie', icon: Layers },
  PONDS: { labelEn: 'Mahajamba Farm Ponds', labelFr: 'Bassins Ferme Mahajamba', icon: MapPin },
  BATCHES: { labelEn: 'Production Batches', labelFr: 'Lots de Production', icon: GitFork },
  CONTAINERS_LOTS: { labelEn: 'Containers & Storeroom Lots', labelFr: 'Conteneurs & Lots Stock', icon: Package },
  EXPEDITIONS: { labelEn: 'Expeditions & Factory Harvests', labelFr: 'Expéditions & Pêches Usine', icon: Ship },
  ENTRIES: { labelEn: 'Operational Logs', labelFr: 'Saisies Opérationnelles', icon: Sparkles },
  USERS: { labelEn: 'Users & Roles', labelFr: 'Utilisateurs & Rôles', icon: Users },
};

export const GlobalSearchPalette: React.FC<Props> = ({ isOpen, onClose, onNavigate }) => {
  const { searchGlobal } = useMockStore();
  const { language } = useLanguage();
  const [query, setQuery] = useState<string>('');
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  useEffect(() => {
    if (isOpen) {
      setSelectedIndex(0);
    }
  }, [isOpen, query]);

  const results = useMemo(() => (isOpen ? searchGlobal(query) : []), [isOpen, query, searchGlobal]);
  const activeResult = results[selectedIndex] || results[0];

  if (!isOpen) return null;

  const grouped = results.reduce<Record<string, GlobalSearchResult[]>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  const handleJump = (item: GlobalSearchResult) => {
    onNavigate(item.targetTab);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-14 px-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Search Bar */}
        <div className="p-4 border-b border-slate-200 flex items-center gap-3 bg-slate-50/70">
          <Search className="w-5 h-5 text-ocean-600 flex-shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((prev) => Math.min(results.length - 1, prev + 1));
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((prev) => Math.max(0, prev - 1));
              }
              if (e.key === 'Enter' && activeResult) {
                e.preventDefault();
                handleJump(activeResult);
              }
            }}
            placeholder={
              language === 'en'
                ? 'Search animal ID, ring colour (No 0019), tank (BM_1.4, EL_05), pond (G08A), batch, lot, FAC-...'
                : 'Rechercher géniteur, bague (No 0019), bac (BM_1.4, EL_05), bassin (G08A), lot, FAC-...'
            }
            className="flex-1 bg-transparent text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono font-bold text-slate-500 bg-white border border-slate-200 rounded">
            ESC
          </kbd>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Filter Chips */}
        <div className="px-4 py-2 border-b border-slate-100 bg-white flex items-center gap-2 overflow-x-auto text-[11px]">
          <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">
            {language === 'en' ? 'Quick Jump:' : 'Raccourcis :'}
          </span>
          {['BM_1.4', 'No', 'EL_05', 'G08A', 'MIFOKO_2026', '2027/08', 'FAC-2611'].map((chip) => (
            <button
              key={chip}
              onClick={() => setQuery(chip)}
              className="px-2.5 py-0.5 rounded-full bg-slate-100 hover:bg-ocean-50 text-slate-700 hover:text-ocean-700 font-mono font-semibold border border-slate-200 transition-colors"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Two-Pane Results + Preview */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 min-h-[340px] overflow-hidden">
          {/* Left Result List */}
          <div className="md:col-span-7 border-r border-slate-200 overflow-y-auto p-3 space-y-4">
            {results.length === 0 ? (
              <div className="py-16 text-center text-slate-400 text-xs">
                {language === 'en' ? 'No matching records across MIFOKO or Mahajamba.' : 'Aucun résultat trouvé sur MIFOKO ou Mahajamba.'}
              </div>
            ) : (
              Object.entries(grouped).map(([catKey, items]) => {
                const cat = catKey as GlobalSearchResult['category'];
                const meta = CATEGORY_META[cat];
                const Icon = meta.icon;
                return (
                  <div key={catKey} className="space-y-1">
                    <div className="px-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5 text-ocean-600" />
                      <span>{language === 'en' ? meta.labelEn : meta.labelFr}</span>
                    </div>
                    {items.map((item) => {
                      const idx = results.indexOf(item);
                      const isSel = activeResult?.id === item.id && activeResult?.category === item.category;
                      return (
                        <button
                          key={`${item.category}-${item.id}`}
                          onMouseEnter={() => setSelectedIndex(idx)}
                          onClick={() => handleJump(item)}
                          className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 transition-all ${
                            isSel ? 'bg-ocean-50 border border-ocean-200 shadow-2xs' : 'hover:bg-slate-50 border border-transparent'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-mono font-bold text-xs text-slate-900 truncate">{item.title}</div>
                            <div className="text-[11px] text-slate-500 truncate">{item.subtitle}</div>
                          </div>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white border border-slate-200 text-slate-700 whitespace-nowrap flex-shrink-0">
                            {item.badge}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })
            )}
          </div>

          {/* Right Live Preview & Quick Actions */}
          <div className="hidden md:flex md:col-span-5 bg-slate-50/70 p-5 flex-col justify-between overflow-y-auto">
            {activeResult ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-ocean-700 bg-ocean-100/70 px-2 py-0.5 rounded">
                      {language === 'en'
                        ? CATEGORY_META[activeResult.category].labelEn
                        : CATEGORY_META[activeResult.category].labelFr}
                    </span>
                    <h4 className="font-mono font-black text-lg text-slate-900 mt-2">{activeResult.title}</h4>
                    <p className="text-xs text-slate-600 mt-0.5">{activeResult.subtitle}</p>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {language === 'en' ? 'Live Entity Snapshot' : 'Aperçu Temps Réel'}
                  </div>
                  {Object.entries(activeResult.meta).map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between text-xs border-b border-slate-100 last:border-0 pb-1.5 last:pb-0">
                      <span className="text-slate-500 capitalize">{k}</span>
                      <span className="font-mono font-bold text-slate-800">{String(v ?? '—')}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    onClick={() => handleJump(activeResult)}
                    className="w-full py-2.5 px-4 rounded-xl bg-ocean-600 hover:bg-ocean-700 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>{language === 'en' ? `Open in ${activeResult.targetTab} Module` : `Ouvrir dans ${activeResult.targetTab}`}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      onNavigate('LINEAGE');
                      onClose();
                    }}
                    className="w-full py-2 px-4 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <GitFork className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{language === 'en' ? 'Open End-to-End Trace Network' : 'Ouvrir Réseau de Traçabilité'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="m-auto text-xs text-slate-400 text-center">
                {language === 'en' ? 'Select an item to preview details & actions' : 'Sélectionner un élément pour aperçu'}
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>↑↓ Navigate • ↵ Open</span>
              <span>UNIMA Global Index</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
