// UNIMA Madagascar AMS
// Calculators Container Component (Clean English Default + French Toggle)

import React, { useState } from 'react';
import { MicroalgaeCalculator, ArtemiaHatchingManager, MicropelletBOMMixer } from './index';
import { useLanguage } from '../../utils/LanguageContext';
import { Sparkles, Calculator, Droplets, Layers } from 'lucide-react';

export const CalculatorsContainer: React.FC = () => {
  const { language, t } = useLanguage();
  
  const getInitialSubTab = (): 'ALGAE' | 'ARTEMIA' | 'BOM' => {
    try {
      const p = new URLSearchParams(window.location.search).get('subtab')?.toUpperCase();
      if (p === 'ARTEMIA' || p === 'BOM') return p;
    } catch (e) {}
    return 'ALGAE';
  };

  const [subTab, setSubTab] = useState<'ALGAE' | 'ARTEMIA' | 'BOM'>(getInitialSubTab);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Subtab Bar */}
      <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200/90 shadow-2xs max-w-2xl mx-auto">
        <button
          onClick={() => setSubTab('ALGAE')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
            subTab === 'ALGAE'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Droplets className="w-3.5 h-3.5" />
          <span>{language === 'en' ? "Microalgae Dosage" : "Dosage Microalgues"}</span>
        </button>

        <button
          onClick={() => setSubTab('ARTEMIA')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
            subTab === 'ARTEMIA'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{language === 'en' ? "Artemia Hatching & KPI" : "Écloserie Artemia"}</span>
        </button>

        <button
          onClick={() => setSubTab('BOM')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
            subTab === 'BOM'
              ? 'bg-ocean-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>{language === 'en' ? "Pellet Mixing (BOM)" : "Mélange Granulés"}</span>
        </button>
      </div>

      {subTab === 'ALGAE' && <MicroalgaeCalculator />}
      {subTab === 'ARTEMIA' && <ArtemiaHatchingManager />}
      {subTab === 'BOM' && <MicropelletBOMMixer />}
    </div>
  );
};
