// UNIMA Madagascar AMS
// Main App Root Component with Modern ERP Layout, Process Journey, and English/French Toggle

import React, { useState } from 'react';
import { LanguageProvider } from './utils/LanguageContext';
import { AppShell } from './components/layout/AppShell';
import { ProcessJourneyWorkflow } from './components/journey/ProcessJourneyWorkflow';
import { FacilityOverview } from './components/facility/FacilityOverview';
import { JobCardList } from './components/field/JobCardList';
import { BroodstockContainer } from './components/broodstock/BroodstockContainer';
import { LarvalDailyMatrix } from './components/larval/LarvalDailyMatrix';
import { CalculatorsContainer } from './components/calculators/CalculatorsContainer';
import { BatchLineageTree } from './components/traceability/BatchLineageTree';
import { BoatDispatchManager } from './components/dispatch/BoatDispatchManager';
import { MicrobiologyLabView } from './components/lab/MicrobiologyLabView';
import { ControlTowerView } from './components/controltower/ControlTowerView';
import { ClaudeScreenGallery } from './components/gallery/ClaudeScreenGallery';
import { FormulaMaster } from './components/calculators/FormulaMaster';

function AppContent() {
  // Check URL query param ?tab=... or default to FACILITY
  const getInitialTab = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam) return tabParam.toUpperCase();
    } catch (e) {
      // ignore
    }
    return 'FACILITY';
  };

  const [activeTab, setActiveTab] = useState<string>(getInitialTab);

  const renderActiveView = () => {
    switch (activeTab) {
      case 'SCREENS_GALLERY':
        return <ClaudeScreenGallery />;
      case 'JOURNEY':
        return <ProcessJourneyWorkflow />;
      case 'FACILITY':
        return <FacilityOverview />;
      case 'JOBS':
        return <JobCardList />;
      case 'BROODSTOCK':
        return <BroodstockContainer />;
      case 'LARVAL':
        return <LarvalDailyMatrix />;
      case 'CALCULATORS':
        return <CalculatorsContainer />;
      case 'FORMULAS':
        return <FormulaMaster />;
      case 'LINEAGE':
        return <BatchLineageTree />;
      case 'DISPATCH':
        return <BoatDispatchManager />;
      case 'LAB':
        return <MicrobiologyLabView />;
      case 'CONTROL_TOWER':
        return <ControlTowerView />;
      default:
        return <ProcessJourneyWorkflow />;
    }
  };

  return (
    <AppShell activeTab={activeTab} onSelectTab={setActiveTab}>
      {renderActiveView()}
    </AppShell>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

export default App;