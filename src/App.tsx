// UNIMA Madagascar AMS
// Main App Root Component with Option A / Classic Sidebar Switcher, Multi-Site Routing, and Rugged Tablet Workspace Mode

import React, { useState } from 'react';
import { LanguageProvider } from './utils/LanguageContext';
import { useMockStore } from './mock/useMockStore';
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
import { FormulaMaster } from './components/calculators/FormulaMaster';
import { InventoryStoreroomsView } from './components/operations/InventoryStoreroomsView';
import { FarmContainer } from './components/farm/FarmContainer';
import { ReportsAndAiBuilder } from './components/controltower/ReportsAndAiBuilder';
import { AdminContainer } from './components/admin/AdminContainer';
import { TabletWorkspace } from './components/tablet/TabletWorkspace';

function AppContent() {
  const { deviceViewMode } = useMockStore();

  const getInitialTab = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam) return tabParam.toUpperCase();
    } catch {
      // ignore
    }
    return 'FACILITY';
  };

  const getInitialSubTab = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const subParam = params.get('subtab');
      if (subParam) return subParam.toUpperCase();
    } catch {
      // ignore
    }
    return undefined;
  };

  const [activeTab, setActiveTab] = useState<string>(getInitialTab);
  const [activeSubTab, setActiveSubTab] = useState<string | undefined>(getInitialSubTab);

  const handleSelectTab = (tabId: string, subTab?: string) => {
    setActiveTab(tabId);
    setActiveSubTab(subTab);
  };

  if (deviceViewMode === 'TABLET') {
    return <TabletWorkspace />;
  }

  const renderActiveView = () => {
    switch (activeTab) {
      case 'JOURNEY':
        return <ProcessJourneyWorkflow />;
      case 'FACILITY':
        return <FacilityOverview />;
      case 'JOBS':
        return <JobCardList />;
      case 'BROODSTOCK':
        return <BroodstockContainer initialSubTab={activeSubTab} />;
      case 'LARVAL':
        return <LarvalDailyMatrix initialSubTab={activeSubTab} />;
      case 'INVENTORY':
        return <InventoryStoreroomsView initialSubTab={activeSubTab} />;
      case 'FARM':
        return <FarmContainer initialSubTab={activeSubTab} />;
      case 'CALCULATORS':
        return <CalculatorsContainer />;
      case 'FORMULAS':
        return <FormulaMaster />;
      case 'LINEAGE':
        return <BatchLineageTree initialSubTab={activeSubTab} />;
      case 'DISPATCH':
        return <BoatDispatchManager />;
      case 'LAB':
        return <MicrobiologyLabView />;
      case 'CONTROL_TOWER':
        return <ControlTowerView initialSubTab={activeSubTab} />;
      case 'REPORTS':
        return <ReportsAndAiBuilder initialSubTab={activeSubTab} />;
      case 'ADMIN':
        return <AdminContainer initialSubTab={activeSubTab} />;
      default:
        return <FacilityOverview />;
    }
  };

  return (
    <AppShell activeTab={activeTab} activeSubTab={activeSubTab} onSelectTab={handleSelectTab}>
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
