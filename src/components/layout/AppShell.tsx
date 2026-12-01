// UNIMA Madagascar AMS
// Unified Enterprise ERP Shell (Option A Top Icon Ribbon + Sidebar Toggle, Location/Dept Scope, Ctrl+K Global Search, Rugged Tablet Switcher, 6SEN AI Branding)

import React, { useEffect, useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { DepartmentId, LocationId } from '../../types/aquaculture';
import {
  Building2,
  ClipboardList,
  Fish,
  Calculator,
  GitFork,
  Ship,
  FlaskConical,
  Tv,
  Wifi,
  WifiOff,
  Users,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Menu,
  X,
  BookOpen,
  Sparkles,
  Droplets,
  FileSpreadsheet,
  Search,
  Tablet,
  Laptop,
  Settings,
  BarChart3,
  Boxes,
  MapPin,
  PanelLeft,
  PanelTop,
  GitBranch,
} from 'lucide-react';
import { SharedTabletUserSwitch } from '../field/SharedTabletUserSwitch';
import { DemoGuideModal } from './DemoGuideModal';
import { DemoVideoModal } from '../demo/DemoVideoModal';
import { GlobalSearchPalette } from './GlobalSearchPalette';

interface Props {
  activeTab: string;
  onSelectTab: (tabId: string, subTab?: string) => void;
  activeSubTab?: string;
  children: React.ReactNode;
}

interface RibbonModule {
  id: string;
  labelEn: string;
  labelFr: string;
  icon: React.ComponentType<{ className?: string }>;
  defaultTab: string;
  subItems: { labelEn: string; labelFr: string; tabId: string; subTab?: string }[];
}

export const AppShell: React.FC<Props> = ({ activeTab, onSelectTab, activeSubTab, children }) => {
  const {
    isOnline,
    setOnline,
    queuedTransactions,
    currentPersona,
    selectedLocation,
    selectedDepartment,
    setSelectedScope,
    selectedDateStr,
    setSelectedDateStr,
    deviceViewMode,
    setDeviceViewMode,
    navLayoutMode,
    setNavLayoutMode,
    tanks,
    farmPonds,
    syncConflicts,
    correctionRequests,
    resetToDefaults,
  } = useMockStore();

  const { language, setLanguage, t } = useLanguage();

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [showUserModal, setShowUserModal] = useState<boolean>(false);
  const [showDemoGuide, setShowDemoGuide] = useState<boolean>(false);
  const [showDemoVideo, setShowDemoVideo] = useState<boolean>(false);
  const [showSearchPalette, setShowSearchPalette] = useState<boolean>(false);

  // Ctrl+K / Cmd+K global shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowSearchPalette((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const pendingConflicts = syncConflicts.filter((c) => c.status === 'PENDING').length;
  const pendingCorrections = correctionRequests.filter((c) => c.status === 'PENDING').length;

  // Option A Top Icon Ribbon Modules (§18.8)
  const ribbonModules: RibbonModule[] = [
    {
      id: 'MOD_CT',
      labelEn: 'Control Tower',
      labelFr: 'Tour de Contrôle',
      icon: Tv,
      defaultTab: 'CONTROL_TOWER',
      subItems: [
        { labelEn: 'Rotation TV (6 Slides)', labelFr: 'TV Rotation (6 Vues)', tabId: 'CONTROL_TOWER', subTab: 'ROTATION' },
        { labelEn: 'Interactive Diagrams (Opt 2)', labelFr: 'Schémas Interactifs', tabId: 'CONTROL_TOWER', subTab: 'DIAGRAMS' },
        { labelEn: 'MIFOKO Tank Matrix', labelFr: 'Matrice Bacs MIFOKO', tabId: 'FACILITY' },
        { labelEn: 'End-to-End Lifecycle', labelFr: 'Chaîne de Valeur', tabId: 'JOURNEY' },
      ],
    },
    {
      id: 'MOD_BS',
      labelEn: 'Broodstock',
      labelFr: 'Géniteurs',
      icon: Fish,
      defaultTab: 'BROODSTOCK',
      subItems: [
        { labelEn: 'Reception Grid (700+)', labelFr: 'Grille Réception', tabId: 'BROODSTOCK', subTab: 'RECEPTION' },
        { labelEn: '3-Pane Tank Board', labelFr: 'Tableau Bacs & Transferts', tabId: 'BROODSTOCK', subTab: 'REGISTRY' },
        { labelEn: 'Daily Reg & Gonads', labelFr: 'Saisie Jour & Gonades', tabId: 'BROODSTOCK', subTab: 'MATURATION' },
        { labelEn: 'Nii Prod & Tubs (ST→T4)', labelFr: 'Prod Nii & Cuves', tabId: 'BROODSTOCK', subTab: 'SPAWNING' },
      ],
    },
    {
      id: 'MOD_LV',
      labelEn: 'Larvae',
      labelFr: 'Larvaire',
      icon: Droplets,
      defaultTab: 'LARVAL',
      subItems: [
        { labelEn: '24 EL & 8 NU Daily', labelFr: '24 EL & 8 NU Suivi', tabId: 'LARVAL', subTab: 'DAILY' },
        { labelEn: 'Recep. Containers T1–T4', labelFr: 'Réception Conteneurs', tabId: 'LARVAL', subTab: 'RECEPTION' },
        { labelEn: 'Transfers (Whole/Split/G)', labelFr: 'Transferts & Regroup.', tabId: 'LARVAL', subTab: 'TRANSFERS' },
        { labelEn: 'Boat Expedition & Sticker', labelFr: 'Expédition & Étiquette', tabId: 'DISPATCH' },
      ],
    },
    {
      id: 'MOD_FM',
      labelEn: 'Farm',
      labelFr: 'Ferme',
      icon: MapPin,
      defaultTab: 'FARM',
      subItems: [
        { labelEn: 'Overview & Cycle', labelFr: 'Vue Globale & Cycle', tabId: 'FARM', subTab: 'OVERVIEW' },
        { labelEn: 'Pond Prep (4 Steps)', labelFr: 'Prép. Bassin (4 Étapes)', tabId: 'FARM', subTab: 'PREP' },
        { labelEn: 'Receipts & PG→G', labelFr: 'Réceptions & PG→G', tabId: 'FARM', subTab: 'RECEPTION' },
        { labelEn: 'Daily, Weekly & AI Adj.', labelFr: 'Jour, Hebdo & Ajust. IA', tabId: 'FARM', subTab: 'DAILY' },
        { labelEn: 'Harvest & Factory', labelFr: 'Pêche & Usine FAC', tabId: 'FARM', subTab: 'HARVEST' },
        { labelEn: 'Pond Map Editor', labelFr: 'Éditeur Carte Bassins', tabId: 'FARM', subTab: 'MAP' },
      ],
    },
    {
      id: 'MOD_OPS',
      labelEn: 'Operations',
      labelFr: 'Opérations',
      icon: Boxes,
      defaultTab: 'INVENTORY',
      subItems: [
        { labelEn: 'Inventory & FEFO', labelFr: 'Stocks & FEFO', tabId: 'INVENTORY', subTab: 'STORES' },
        { labelEn: 'Aerators & Equipment', labelFr: 'Aérateurs & Équipements', tabId: 'INVENTORY', subTab: 'AERATORS' },
        { labelEn: 'Artemia, Algae AT-1 & Mix', labelFr: 'Artemia, Algues & Mix', tabId: 'CALCULATORS' },
        { labelEn: 'Microbiology Lab (Y/G)', labelFr: 'Labo Microbio (Y/G)', tabId: 'LAB' },
        { labelEn: 'Field Job Cards', labelFr: 'Fiches Terrain', tabId: 'JOBS' },
        { labelEn: 'Formula Master', labelFr: 'Formulaire Maître', tabId: 'FORMULAS' },
      ],
    },
    {
      id: 'MOD_TR',
      labelEn: 'Trace',
      labelFr: 'Traçabilité',
      icon: GitBranch,
      defaultTab: 'LINEAGE',
      subItems: [
        { labelEn: 'Trace Hub (9-Link)', labelFr: 'Hub Traçabilité (9 liens)', tabId: 'LINEAGE', subTab: 'HUB' },
        { labelEn: '6 Network Maps (SVG)', labelFr: '6 Cartes Réseau (SVG)', tabId: 'LINEAGE', subTab: 'NETWORKS' },
        { labelEn: 'Batch Passport Audit', labelFr: 'Passeport Lot Audit', tabId: 'LINEAGE', subTab: 'PASSPORT' },
      ],
    },
    {
      id: 'MOD_REP',
      labelEn: 'Reports',
      labelFr: 'Rapports',
      icon: BarChart3,
      defaultTab: 'REPORTS',
      subItems: [
        { labelEn: 'Dynamic Report Builder', labelFr: 'Générateur Rapports', tabId: 'REPORTS', subTab: 'BUILDER' },
        { labelEn: 'Governed AI & Phase 2', labelFr: 'IA Gouvernée & Phase 2', tabId: 'REPORTS', subTab: 'AI' },
      ],
    },
    {
      id: 'MOD_ADM',
      labelEn: 'Admin',
      labelFr: 'Admin',
      icon: Settings,
      defaultTab: 'ADMIN',
      subItems: [
        { labelEn: 'Master Data', labelFr: 'Données Maîtres', tabId: 'ADMIN', subTab: 'MASTER' },
        { labelEn: '5-Band Thresholds', labelFr: 'Seuils 5 Bandes', tabId: 'ADMIN', subTab: 'THRESHOLDS' },
        { labelEn: 'Users & RBAC', labelFr: 'Utilisateurs & RBAC', tabId: 'ADMIN', subTab: 'USERS' },
        { labelEn: 'Sites & Geofence', labelFr: 'Sites & Géofence', tabId: 'ADMIN', subTab: 'GEOFENCE' },
        {
          labelEn: `Devices & Sync${pendingConflicts > 0 ? ` (${pendingConflicts})` : ''}`,
          labelFr: `Tablettes & Sync${pendingConflicts > 0 ? ` (${pendingConflicts})` : ''}`,
          tabId: 'ADMIN',
          subTab: 'SYNC',
        },
      ],
    },
  ];

  const activeModule =
    ribbonModules.find((m) => m.subItems.some((s) => s.tabId === activeTab)) || ribbonModules[0];

  // Classic Sidebar Groups (when layout toggle is switched to SIDEBAR)
  const sidebarGroups = [
    {
      group: t.navGroups.lifecycle,
      items: [
        { id: 'JOURNEY', label: t.nav.journey, icon: Sparkles },
        { id: 'CONTROL_TOWER', label: t.nav.controlTower, icon: Tv },
        { id: 'FACILITY', label: t.nav.facility, icon: Building2 },
      ],
    },
    {
      group: 'MIFOKO HATCHERY',
      items: [
        { id: 'BROODSTOCK', label: t.nav.broodstock, icon: Fish },
        { id: 'LARVAL', label: t.nav.larval, icon: Droplets },
        { id: 'DISPATCH', label: t.nav.dispatch, icon: Ship },
      ],
    },
    {
      group: 'MAHAJAMBA FARM & OPS',
      items: [
        { id: 'FARM', label: t.nav.farm, icon: MapPin },
        { id: 'INVENTORY', label: t.nav.inventory, icon: Boxes },
        { id: 'CALCULATORS', label: t.nav.calculators, icon: Calculator },
        { id: 'LAB', label: t.nav.lab, icon: FlaskConical },
        { id: 'JOBS', label: t.nav.jobs, icon: ClipboardList, badge: queuedTransactions.length > 0 ? `${queuedTransactions.length}` : undefined },
        { id: 'FORMULAS', label: t.nav.formulas, icon: FileSpreadsheet },
      ],
    },
    {
      group: t.navGroups.analytics,
      items: [
        { id: 'LINEAGE', label: t.nav.lineage, icon: GitFork },
        { id: 'REPORTS', label: t.nav.reports, icon: BarChart3 },
        { id: 'ADMIN', label: t.nav.admin, icon: Settings, badge: pendingConflicts + pendingCorrections > 0 ? `${pendingConflicts + pendingCorrections}` : undefined },
      ],
    },
  ];

  const activeUnitSummary =
    selectedLocation === 'MAHAJAMBA'
      ? `${farmPonds.length} ${language === 'en' ? 'Ponds' : 'Bassins'}`
      : selectedLocation === 'MIFOKO'
      ? `${tanks.length} ${language === 'en' ? 'Tanks' : 'Bacs'}`
      : `${tanks.length} ${language === 'en' ? 'Tanks' : 'Bacs'} · ${farmPonds.length} ${language === 'en' ? 'Ponds' : 'Bassins'}`;

  return (
    <div className="min-h-screen bg-slate-50 flex antialiased text-slate-800 font-sans">
      {/* OPTIONAL CLASSIC SIDEBAR MODE */}
      {navLayoutMode === 'SIDEBAR' && (
        <aside
          className={`hidden md:flex flex-col bg-white border-r border-slate-200/90 shadow-sm transition-all duration-300 z-30 sticky top-0 h-screen ${
            sidebarCollapsed ? 'w-20' : 'w-64'
          }`}
        >
          <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100">
            {!sidebarCollapsed ? (
              <div className="flex items-center space-x-2.5 overflow-hidden">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-ocean-600 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-ocean-600/20 flex-shrink-0">
                  <span className="text-lg">🦐</span>
                </div>
                <div className="truncate">
                  <span className="font-black text-slate-900 tracking-tight text-base block leading-none">
                    UNIMA <span className="text-ocean-600 font-bold text-xs">AMS</span>
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 block tracking-wider uppercase truncate">
                    MIFOKO & Mahajamba
                  </span>
                </div>
              </div>
            ) : (
              <div className="w-9 h-9 mx-auto rounded-xl bg-gradient-to-tr from-ocean-600 to-cyan-500 flex items-center justify-center text-white shadow-md">
                <span className="text-lg">🦐</span>
              </div>
            )}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          <div className="p-3 border-b border-slate-100">
            {!sidebarCollapsed && (
              <div className="bg-gradient-to-br from-ocean-50 to-slate-50 p-2.5 rounded-xl border border-ocean-100 flex items-center space-x-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
                <div className="truncate">
                  <span className="font-bold text-[11px] text-ocean-950 block leading-tight truncate">
                    {language === 'en' ? 'Consolidated Operations' : 'Opérations Unifiées'}
                  </span>
                  <span className="text-[10px] font-medium text-ocean-700/80 block truncate">{activeUnitSummary}</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-5">
            {sidebarGroups.map((group, gIdx) => (
              <div key={gIdx} className="space-y-1">
                {!sidebarCollapsed && (
                  <div className="px-3 text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1">
                    {group.group}
                  </div>
                )}
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isSelected = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => onSelectTab(item.id)}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={`w-full flex items-center rounded-xl text-xs font-bold transition-all ${
                        sidebarCollapsed ? 'justify-center p-3' : 'justify-between px-3.5 py-2'
                      } ${
                        isSelected
                          ? 'bg-ocean-600 text-white shadow-sm shadow-ocean-600/25'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center space-x-3 truncate">
                        <Icon className={`w-4 h-4 flex-shrink-0 ${isSelected ? 'text-white' : 'text-slate-500'}`} />
                        {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                      </div>
                      {!sidebarCollapsed && item.badge && (
                        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-amber-950">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="p-3 border-t border-slate-100 bg-slate-50/50 space-y-2">
            {!sidebarCollapsed && (
              <>
                <button
                  onClick={() => setShowUserModal(true)}
                  className="w-full p-2.5 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 text-left flex items-center justify-between transition-colors shadow-2xs"
                >
                  <div className="flex items-center space-x-2.5 truncate">
                    <div className="w-8 h-8 rounded-full bg-ocean-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
                      {currentPersona.avatarInitials}
                    </div>
                    <div className="truncate">
                      <span className="block font-bold text-xs text-slate-900 truncate">{currentPersona.name}</span>
                      <span className="block text-[10px] text-slate-500 truncate">
                        {language === 'en' ? currentPersona.roleDisplayEn : currentPersona.roleDisplayFr}
                      </span>
                    </div>
                  </div>
                  <Users className="w-4 h-4 text-slate-400 flex-shrink-0" />
                </button>
                <div className="px-3 py-2 rounded-xl bg-white border border-slate-200/80 flex items-center justify-between gap-2">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    {language === 'en' ? 'Delivered by' : 'Livré par'}
                  </span>
                  <img src="/6sen-ai-logo.png" alt="6SEN AI" className="h-5 w-auto object-contain" />
                </div>
              </>
            )}
          </div>
        </aside>
      )}

      {/* MAIN WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HEADER BAR (UNIMA Brand + Location/Dept + Option A Ribbon + Search + Controls) */}
        <header className="bg-white border-b border-slate-200/90 sticky top-0 z-30 shadow-2xs">
          {/* Tier 1: Brand, Scope Selectors, Global Search & Utility Bar */}
          <div className="px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2 flex-wrap xl:flex-nowrap">
            {/* Left: Brand & Location/Dept Scope */}
            <div className="flex items-center gap-2.5 min-w-0 flex-wrap sm:flex-nowrap">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              {navLayoutMode === 'TOP_RIBBON' && (
                <div className="flex items-center space-x-2 pr-2 border-r border-slate-200 flex-shrink-0">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-ocean-600 to-cyan-500 flex items-center justify-center text-white shadow-sm">
                    <span className="text-base">🦐</span>
                  </div>
                  <div className="hidden sm:block leading-none">
                    <span className="font-black text-slate-900 text-sm block">
                      UNIMA <span className="text-ocean-600 text-[11px]">AMS</span>
                    </span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                      {activeUnitSummary}
                    </span>
                  </div>
                </div>
              )}

              {/* Location Selector (§18.8) */}
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 text-xs">
                <span className="text-[10px] font-bold uppercase text-slate-400 hidden lg:inline">
                  {language === 'en' ? 'Loc' : 'Site'}
                </span>
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedScope(e.target.value as 'ALL' | LocationId, selectedDepartment)}
                  className="bg-transparent font-bold text-slate-800 focus:outline-none text-xs cursor-pointer"
                >
                  <option value="ALL">{language === 'en' ? 'All Locations' : 'Tous Sites'}</option>
                  <option value="MIFOKO">MIFOKO (Nosy Be)</option>
                  <option value="MAHAJAMBA">Mahajamba (Farm)</option>
                </select>
                <span className="text-slate-300">|</span>
                <select
                  value={selectedDepartment}
                  onChange={(e) => setSelectedScope(selectedLocation, e.target.value as 'ALL' | DepartmentId)}
                  className="bg-transparent font-bold text-ocean-700 focus:outline-none text-xs cursor-pointer"
                >
                  <option value="ALL">{language === 'en' ? 'All Depts' : 'Tous Dépts'}</option>
                  <option value="BROODSTOCK">{language === 'en' ? 'Broodstock' : 'Géniteurs'}</option>
                  <option value="LARVAE">{language === 'en' ? 'Larvae & NU' : 'Larvaire & NU'}</option>
                  <option value="FARM">{language === 'en' ? 'Farm Ops' : 'Ferme'}</option>
                  <option value="OPERATIONS">{language === 'en' ? 'Operations' : 'Opérations'}</option>
                </select>
              </div>

              {/* Business Date Selector */}
              <input
                type="date"
                value={selectedDateStr}
                onChange={(e) => setSelectedDateStr(e.target.value)}
                title={language === 'en' ? 'Operational Business Date' : 'Date Opérationnelle'}
                className="hidden xl:block bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 text-[11px] font-mono font-bold text-slate-700"
              />
            </div>

            {/* Center/Right: Global Ctrl+K Search, Device Switch, Demo Tools, EN/FR, Network, User */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-end">
              {/* Ctrl+K Search Trigger */}
              <button
                onClick={() => setShowSearchPalette(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-ocean-50 border border-slate-200 hover:border-ocean-300 text-xs text-slate-600 hover:text-ocean-800 transition-all"
              >
                <Search className="w-3.5 h-3.5 text-ocean-600" />
                <span className="hidden 2xl:inline font-medium">
                  {language === 'en' ? 'Search animal, tank, pond, lot...' : 'Chercher animal, bac, bassin...'}
                </span>
                <span className="hidden md:inline 2xl:hidden font-medium">
                  {language === 'en' ? 'Search...' : 'Chercher...'}
                </span>
                <kbd className="hidden sm:inline px-1.5 py-0.5 text-[10px] font-mono font-bold bg-white border border-slate-200 rounded text-slate-500">
                  ⌘K
                </kbd>
              </button>

              {/* Device Mode Switch: Web ERP vs Rugged Tablet */}
              <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-[11px] font-bold">
                <button
                  onClick={() => setDeviceViewMode('DESKTOP')}
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg transition-all ${
                    deviceViewMode !== 'TABLET' ? 'bg-white text-ocean-700 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                  title="Web Workstation Mode"
                >
                  <Laptop className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Web</span>
                </button>
                <button
                  onClick={() => setDeviceViewMode('TABLET')}
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg transition-all ${
                    deviceViewMode === 'TABLET' ? 'bg-ocean-600 text-white shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                  title="Switch to Rugged Field Tablet (Blackview Active 8 Pro)"
                >
                  <Tablet className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{language === 'en' ? 'Tablet' : 'Tablette'}</span>
                </button>
              </div>

              {/* Watch Video & Demo Guide */}
              <button
                onClick={() => setShowDemoVideo(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-2xs hover:from-emerald-700 hover:to-teal-700"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">{language === 'en' ? 'Demo Video' : 'Vidéo'}</span>
              </button>

              <button
                onClick={() => setShowDemoGuide(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-ocean-600 hover:bg-ocean-700 text-white shadow-2xs"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">{language === 'en' ? 'Guide' : 'Guide'}</span>
              </button>

              {/* Nav Layout Switch (Option A Top Ribbon <-> Classic Sidebar) */}
              <button
                onClick={() => setNavLayoutMode(navLayoutMode === 'TOP_RIBBON' ? 'SIDEBAR' : 'TOP_RIBBON')}
                className="hidden md:flex items-center gap-1 p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
                title={navLayoutMode === 'TOP_RIBBON' ? 'Switch to Sidebar Navigation' : 'Switch to Option A Top Ribbon'}
              >
                {navLayoutMode === 'TOP_RIBBON' ? <PanelLeft className="w-4 h-4" /> : <PanelTop className="w-4 h-4" />}
              </button>

              {/* EN / FR Switcher */}
              <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-[11px] font-bold">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-2 py-1 rounded-lg ${language === 'en' ? 'bg-white text-ocean-700 shadow-2xs font-black' : 'text-slate-500'}`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('fr')}
                  className={`px-2 py-1 rounded-lg ${language === 'fr' ? 'bg-white text-ocean-700 shadow-2xs font-black' : 'text-slate-500'}`}
                >
                  FR
                </button>
              </div>

              {/* Online/Offline */}
              <button
                onClick={() => setOnline(!isOnline)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border ${
                  isOnline
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-100 text-amber-900 border-amber-300 animate-pulse'
                }`}
              >
                {isOnline ? <Wifi className="w-3.5 h-3.5 text-emerald-600" /> : <WifiOff className="w-3.5 h-3.5 text-amber-700" />}
                <span className="hidden md:inline">{isOnline ? t.common.online : `${t.common.offline} (${queuedTransactions.length})`}</span>
              </button>

              {/* User Avatar */}
              <button
                onClick={() => setShowUserModal(true)}
                className="w-8 h-8 rounded-full bg-ocean-600 hover:bg-ocean-700 text-white font-bold text-xs flex items-center justify-center shadow-2xs"
                title={`${currentPersona.name} (${currentPersona.roleDisplayEn})`}
              >
                {currentPersona.avatarInitials}
              </button>

              <button
                onClick={resetToDefaults}
                className="p-1.5 text-slate-400 hover:text-ocean-600 hover:bg-ocean-50 rounded-xl"
                title={t.common.resetData}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Tier 2 & 3: Option A Top Icon Ribbon + Contextual Sub-Nav Strip */}
          {navLayoutMode === 'TOP_RIBBON' && deviceViewMode !== 'TABLET' && (
            <div className="hidden md:block border-t border-slate-100">
              {/* Primary Module Icon Ribbon */}
              <div className="px-4 py-1.5 flex items-center justify-between bg-gradient-to-r from-slate-50/90 via-white to-ocean-50/40 overflow-x-auto gap-2">
                <div className="flex items-center gap-1">
                  {ribbonModules.map((mod) => {
                    const Icon = mod.icon;
                    const isAct = activeModule.id === mod.id;
                    return (
                      <button
                        key={mod.id}
                        onClick={() => onSelectTab(mod.defaultTab, mod.subItems[0]?.subTab)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                          isAct
                            ? 'bg-ocean-600 text-white shadow-sm shadow-ocean-600/20'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className={`w-3.5 h-3.5 ${isAct ? 'text-white' : 'text-ocean-600'}`} />
                        <span>{language === 'en' ? mod.labelEn : mod.labelFr}</span>
                        {mod.id === 'MOD_ADM' && pendingConflicts + pendingCorrections > 0 && (
                          <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-amber-950 text-[10px] font-black">
                            {pendingConflicts + pendingCorrections}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Delivered by 6SEN AI Compact Pill */}
                <div className="hidden xl:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-white border border-slate-200/80 shadow-2xs flex-shrink-0">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    {language === 'en' ? 'Delivered by' : 'Livré par'}
                  </span>
                  <img src="/6sen-ai-logo.png" alt="6SEN AI" className="h-4 w-auto object-contain" />
                </div>
              </div>

              {/* Contextual Sub-Nav Strip */}
              <div className="px-4 py-1.5 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto">
                {activeModule.subItems.map((sub) => {
                  const isSubActive =
                    activeTab === sub.tabId && (!sub.subTab || !activeSubTab || activeSubTab === sub.subTab);
                  return (
                    <button
                      key={`${sub.tabId}-${sub.subTab || 'base'}`}
                      onClick={() => onSelectTab(sub.tabId, sub.subTab)}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all whitespace-nowrap ${
                        isSubActive
                          ? 'bg-ocean-50 text-ocean-700 border border-ocean-200'
                          : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'
                      }`}
                    >
                      {language === 'en' ? sub.labelEn : sub.labelFr}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </header>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 p-4 space-y-3 shadow-xl z-20">
            <div className="grid grid-cols-2 gap-2">
              {ribbonModules.map((mod) => {
                const Icon = mod.icon;
                return (
                  <button
                    key={mod.id}
                    onClick={() => {
                      onSelectTab(mod.defaultTab, mod.subItems[0]?.subTab);
                      setMobileMenuOpen(false);
                    }}
                    className={`p-2.5 rounded-xl border text-left text-xs font-bold flex items-center gap-2 ${
                      activeModule.id === mod.id
                        ? 'bg-ocean-600 text-white border-ocean-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{language === 'en' ? mod.labelEn : mod.labelFr}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Main Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-[1440px] w-full mx-auto pb-12 flex flex-col justify-between">
          <div>{children}</div>

          {/* Persistent 6SEN AI Delivery Footer */}
          <footer className="mt-10 pt-5 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-slate-700">UNIMA Madagascar AMS</span>
              <span className="text-slate-300">•</span>
              <span>
                {language === 'en'
                  ? 'MIFOKO Hatchery & Mahajamba Grow-Out Traceability Platform'
                  : 'Plateforme Unifiée Écloserie MIFOKO & Ferme Mahajamba'}
              </span>
            </div>
            <div className="flex items-center space-x-2.5 bg-white px-3.5 py-1.5 rounded-xl border border-slate-200/90 shadow-2xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {language === 'en' ? 'Product Engineered & Delivered by' : 'Produit conçu et livré par'}
              </span>
              <img src="/6sen-ai-logo.png" alt="6SEN AI" className="h-5 w-auto object-contain" />
            </div>
          </footer>
        </main>
      </div>

      {/* Shared User Switcher Modal */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fadeIn">
          <SharedTabletUserSwitch onClose={() => setShowUserModal(false)} />
        </div>
      )}

      {/* Global Ctrl+K Search Palette */}
      <GlobalSearchPalette
        isOpen={showSearchPalette}
        onClose={() => setShowSearchPalette(false)}
        onNavigate={(tab, sub) => onSelectTab(tab, sub)}
      />

      {/* Interactive Demo Guide Modal */}
      <DemoGuideModal
        isOpen={showDemoGuide}
        onClose={() => setShowDemoGuide(false)}
        onNavigateToTab={(tabId) => onSelectTab(tabId)}
        activeTab={activeTab}
      />

      {/* Interactive Master Documentary Video Modal */}
      <DemoVideoModal isOpen={showDemoVideo} onClose={() => setShowDemoVideo(false)} />
    </div>
  );
};
