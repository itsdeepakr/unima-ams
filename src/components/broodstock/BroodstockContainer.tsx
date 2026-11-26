// UNIMA Madagascar AMS
// Broodstock & Maturation Master Container (Clean English Default + French Toggle)
// Unifies: Genitor Registry, Broodstock Reception, Maturation Daily Matrix, and Spawning Induction

import React, { useState } from 'react';
import { FemaleRegistry, SpawningWizard, MaturationDailyMatrix, BroodstockReceptionModal } from './index';
import { useLanguage } from '../../utils/LanguageContext';
import { Fish, Moon, Activity, Plus } from 'lucide-react';

export const BroodstockContainer: React.FC = () => {
  const { language } = useLanguage();
  
  const getInitialSubTab = (): 'REGISTRY' | 'MATURATION' | 'SPAWNING' => {
    try {
      const p = new URLSearchParams(window.location.search).get('subtab')?.toUpperCase();
      if (p === 'MATURATION' || p === 'SPAWNING') return p;
    } catch (e) {}
    return 'REGISTRY';
  };

  const [subTab, setSubTab] = useState<'REGISTRY' | 'MATURATION' | 'SPAWNING'>(getInitialSubTab);
  const [showReceptionModal, setShowReceptionModal] = useState<boolean>(false);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Bar with Subtabs & New Genitor Arrival Action */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Navigation Tabs */}
        <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200/90 shadow-2xs w-full sm:w-auto">
          <button
            onClick={() => setSubTab('REGISTRY')}
            className={`flex-1 sm:flex-none py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
              subTab === 'REGISTRY'
                ? 'bg-ocean-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Fish className="w-3.5 h-3.5" />
            <span>{language === 'en' ? "Genitor Registry (M/F)" : "Registre Géniteurs (M/F)"}</span>
          </button>

          <button
            onClick={() => setSubTab('MATURATION')}
            className={`flex-1 sm:flex-none py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
              subTab === 'MATURATION'
                ? 'bg-ocean-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>{language === 'en' ? "Maturation & Gonad Matrix" : "Matrice Maturation & Gonades"}</span>
          </button>

          <button
            onClick={() => setSubTab('SPAWNING')}
            className={`flex-1 sm:flex-none py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
              subTab === 'SPAWNING'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>{language === 'en' ? "Spawning Protocol & Wizard" : "Protocole de Ponte"}</span>
          </button>
        </div>

        {/* Action Button: Register New Genitor */}
        <button
          onClick={() => setShowReceptionModal(true)}
          className="w-full sm:w-auto px-4 py-2.5 rounded-2xl bg-gradient-to-r from-ocean-600 to-cyan-600 text-white font-bold text-xs shadow-md hover:from-ocean-700 hover:to-cyan-700 transition-all flex items-center justify-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'en' ? "+ Receive New Genitor" : "+ Réceptionner un Géniteur"}</span>
        </button>
      </div>

      {/* Active Tab View */}
      {subTab === 'REGISTRY' && <FemaleRegistry onSelectForSpawning={() => setSubTab('SPAWNING')} />}
      {subTab === 'MATURATION' && <MaturationDailyMatrix onSelectForSpawning={() => setSubTab('SPAWNING')} />}
      {subTab === 'SPAWNING' && <SpawningWizard />}

      {/* Genitor Reception Modal */}
      <BroodstockReceptionModal
        isOpen={showReceptionModal}
        onClose={() => setShowReceptionModal(false)}
      />
    </div>
  );
};