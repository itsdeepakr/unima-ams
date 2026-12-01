// UNIMA Madagascar AMS
// Broodstock & Maturation Master Container (MIFOKO)
// Unifies: Reception Grid (700+), 3-Pane Tank Board, Master Female Registry, Daily Reg Phase 1, and Nii Production

import React, { useEffect, useState } from 'react';
import {
  FemaleRegistry,
  SpawningWizard,
  MaturationDailyMatrix,
  BroodstockReceptionModal,
  BroodstockTankBoard,
} from './index';
import { useLanguage } from '../../utils/LanguageContext';
import { Activity, Fish, LayoutGrid, Moon, Plus, Table2 } from 'lucide-react';

interface Props {
  initialSubTab?: string;
}

export const BroodstockContainer: React.FC<Props> = ({ initialSubTab }) => {
  const { language } = useLanguage();

  const resolveSubTab = (val?: string): 'RECEPTION' | 'TANK_BOARD' | 'REGISTRY' | 'MATURATION' | 'SPAWNING' => {
    const up = (val || '').toUpperCase();
    if (up === 'RECEPTION') return 'RECEPTION';
    if (up === 'MATURATION') return 'MATURATION';
    if (up === 'SPAWNING') return 'SPAWNING';
    if (up === 'REGISTRY') return 'TANK_BOARD';
    return 'TANK_BOARD';
  };

  const [subTab, setSubTab] = useState<'RECEPTION' | 'TANK_BOARD' | 'REGISTRY' | 'MATURATION' | 'SPAWNING'>(() =>
    resolveSubTab(initialSubTab || new URLSearchParams(window.location.search).get('subtab') || undefined)
  );
  const [showReceptionModal, setShowReceptionModal] = useState<boolean>(false);

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(resolveSubTab(initialSubTab));
    }
  }, [initialSubTab]);

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto">
      {/* Sub-Navigation Pills */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap bg-white p-1.5 rounded-2xl border border-slate-200/90 shadow-2xs w-full sm:w-auto gap-1">
          <button
            onClick={() => setSubTab('RECEPTION')}
            className={`py-2 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              subTab === 'RECEPTION' ? 'bg-ocean-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'Reception Grid' : 'Grille Réception'}</span>
          </button>

          <button
            onClick={() => setSubTab('TANK_BOARD')}
            className={`py-2 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              subTab === 'TANK_BOARD' ? 'bg-ocean-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>{language === 'en' ? '3-Pane Tank Board' : 'Tableau Bacs (3 Volets)'}</span>
          </button>

          <button
            onClick={() => setSubTab('REGISTRY')}
            className={`py-2 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              subTab === 'REGISTRY' ? 'bg-ocean-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Fish className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'Genitor Roster' : 'Registre Génitrices'}</span>
          </button>

          <button
            onClick={() => setSubTab('MATURATION')}
            className={`py-2 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              subTab === 'MATURATION' ? 'bg-ocean-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'Daily Reg & Gonads' : 'Saisie Jour & Gonades'}</span>
          </button>

          <button
            onClick={() => setSubTab('SPAWNING')}
            className={`py-2 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              subTab === 'SPAWNING' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'Nii Production & Tubs' : 'Prod Nii & Cuves'}</span>
          </button>
        </div>

        <button
          onClick={() => setShowReceptionModal(true)}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-ocean-600 hover:bg-ocean-700 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'en' ? 'Quick Reception Modal' : 'Réception Rapide'}</span>
        </button>
      </div>

      {subTab === 'RECEPTION' && <BroodstockReceptionModal inlineMode onSuccess={() => setSubTab('TANK_BOARD')} />}
      {subTab === 'TANK_BOARD' && <BroodstockTankBoard onSelectForSpawning={() => setSubTab('SPAWNING')} />}
      {subTab === 'REGISTRY' && <FemaleRegistry onSelectForSpawning={() => setSubTab('SPAWNING')} />}
      {subTab === 'MATURATION' && <MaturationDailyMatrix onSelectForSpawning={() => setSubTab('SPAWNING')} />}
      {subTab === 'SPAWNING' && <SpawningWizard />}

      <BroodstockReceptionModal isOpen={showReceptionModal} onClose={() => setShowReceptionModal(false)} />
    </div>
  );
};
