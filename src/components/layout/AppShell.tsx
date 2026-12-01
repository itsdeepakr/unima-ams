// UNIMA Madagascar AMS
// Unified Enterprise ERP Shell — Adaptive Sidebar Primary Navigation (ui-ux-pro-max) + Top Utility Bar,
// Location/Dept Scope, Ctrl+K Global Search, Rugged Tablet Switcher, and 6SEN AI Branding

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
  Waves,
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

interface SubNavLink {
  labelEn: string;
  labelFr: string;
  tabId: string;
  subTab?: string;
}

interface RibbonModule {
  id: string;
  labelEn: string;
  labelFr: string;
  icon: React.ComponentType<{ className?: string }>;
  defaultTab: string;
  subItems: SubNavLink[];
}

interface SidebarItemConfig {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  subItems?: { labelEn: string; labelFr: string; subTab: string }[];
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

  // Ctrl+K / Cmd+K global search shortcut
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
  const adminBadgeCount = pendingConflicts + pendingCorrections;

  // Option A Top Icon Ribbon Modules (available on optional toggle)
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

  // Primary Enterprise Left Sidebar Navigation Groups (with indented contextual sub-views)
  const sidebarGroups: { group: string; items: SidebarItemConfig[] }[] = [
    {
      group: t.navGroups.lifecycle,
      items: [
        { id: 'FACILITY', label: t.nav.facility, icon: Building2 },
        {
          id: 'CONTROL_TOWER',
          label: t.nav.controlTower,
          icon: Tv,
          subItems: [
            { labelEn: 'Rotation TV (6 Slides)', labelFr: 'TV Rotation (6 Vues)', subTab: 'ROTATION' },
            { labelEn: 'Interactive Diagrams (4)', labelFr: 'Schémas Interactifs', subTab: 'DIAGRAMS' },
          ],
        },
        { id: 'JOURNEY', label: t.nav.journey, icon: Sparkles },
      ],
    },
    {
      group: 'MIFOKO HATCHERY',
      items: [
        {
          id: 'BROODSTOCK',
          label: t.nav.broodstock,
          icon: Fish,
          subItems: [
            { labelEn: '3-Pane Tank Board', labelFr: 'Tableau Bacs & Transferts', subTab: 'REGISTRY' },
            { labelEn: 'Reception Grid (700+)', labelFr: 'Grille Réception', subTab: 'RECEPTION' },
            { labelEn: 'Daily Reg & Gonads', labelFr: 'Saisie Jour & Gonades', subTab: 'MATURATION' },
            { labelEn: 'Nii Prod & Tubs (ST→T4)', labelFr: 'Prod Nii & Cuves', subTab: 'SPAWNING' },
          ],
        },
        {
          id: 'LARVAL',
          label: t.nav.larval,
          icon: Droplets,
          subItems: [
            { labelEn: '24 EL & 8 NU Daily', labelFr: '24 EL & 8 NU Suivi', subTab: 'DAILY' },
            { labelEn: 'Recep. Containers T1–T4', labelFr: 'Réception Conteneurs', subTab: 'RECEPTION' },
            { labelEn: 'Transfers (Whole/Split/G)', labelFr: 'Transferts & Regroup.', subTab: 'TRANSFERS' },
          ],
        },
        { id: 'DISPATCH', label: t.nav.dispatch, icon: Ship },
      ],
    },
    {
      group: 'MAHAJAMBA FARM & OPS',
      items: [
        {
          id: 'FARM',
          label: t.nav.farm,
          icon: MapPin,
          subItems: [
            { labelEn: 'Overview & Cycle', labelFr: 'Vue Globale & Cycle', subTab: 'OVERVIEW' },
            { labelEn: 'Pond Prep (4 Steps)', labelFr: 'Prép. Bassin (4 Étapes)', subTab: 'PREP' },
            { labelEn: 'Receipts & PG→G', labelFr: 'Réceptions & PG→G', subTab: 'RECEPTION' },
            { labelEn: 'Daily, Weekly & AI Adj.', labelFr: 'Jour, Hebdo & Ajust. IA', subTab: 'DAILY' },
            { labelEn: 'Harvest & Factory', labelFr: 'Pêche & Usine FAC', subTab: 'HARVEST' },
            { labelEn: 'Pond Map Editor', labelFr: 'Éditeur Carte Bassins', subTab: 'MAP' },
          ],
        },
        {
          id: 'INVENTORY',
          label: t.nav.inventory,
          icon: Boxes,
          subItems: [
            { labelEn: 'Inventory & FEFO', labelFr: 'Stocks & FEFO', subTab: 'STORES' },
            { labelEn: 'Aerators & Equipment', labelFr: 'Aérateurs & Équipements', subTab: 'AERATORS' },
          ],
        },
        { id: 'CALCULATORS', label: t.nav.calculators, icon: Calculator },
        { id: 'LAB', label: t.nav.lab, icon: FlaskConical },
        {
          id: 'JOBS',
          label: t.nav.jobs,
          icon: ClipboardList,
          badge: queuedTransactions.length > 0 ? `${queuedTransactions.length}` : undefined,
        },
        { id: 'FORMULAS', label: t.nav.formulas, icon: FileSpreadsheet },
      ],
    },
    {
      group: t.navGroups.analytics,
      items: [
        {
          id: 'LINEAGE',
          label: t.nav.lineage,
          icon: GitBranch,
          subItems: [
            { labelEn: 'Trace Hub (9-Link)', labelFr: 'Hub Traçabilité (9 liens)', subTab: 'HUB' },
            { labelEn: '6 Network Maps (SVG)', labelFr: '6 Cartes Réseau (SVG)', subTab: 'NETWORKS' },
            { labelEn: 'Batch Passport Audit', labelFr: 'Passeport Lot Audit', subTab: 'PASSPORT' },
          ],
        },
        {
          id: 'REPORTS',
          label: t.nav.reports,
          icon: BarChart3,
          subItems: [
            { labelEn: 'Dynamic Report Builder', labelFr: 'Générateur Rapports', subTab: 'BUILDER' },
            { labelEn: 'Governed AI & Phase 2', labelFr: 'IA Gouvernée & Phase 2', subTab: 'AI' },
          ],
        },
        {
          id: 'ADMIN',
          label: t.nav.admin,
          icon: Settings,
          badge: adminBadgeCount > 0 ? `${adminBadgeCount}` : undefined,
          subItems: [
            { labelEn: 'Master Data', labelFr: 'Données Maîtres', subTab: 'MASTER' },
            { labelEn: '5-Band Thresholds', labelFr: 'Seuils 5 Bandes', subTab: 'THRESHOLDS' },
            { labelEn: 'Users & RBAC', labelFr: 'Utilisateurs & RBAC', subTab: 'USERS' },
            { labelEn: 'Sites & Geofence', labelFr: 'Sites & Géofence', subTab: 'GEOFENCE' },
            {
              labelEn: `Devices & Sync${pendingConflicts > 0 ? ` (${pendingConflicts})` : ''}`,
              labelFr: `Tablettes & Sync${pendingConflicts > 0 ? ` (${pendingConflicts})` : ''}`,
              subTab: 'SYNC',
            },
          ],
        },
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
      {/* PRIMARY ENTERPRISE LEFT SIDEBAR NAVIGATION */}
      {navLayoutMode === 'SIDEBAR' && (
        <aside
          aria-label={language === 'en' ? 'Primary Workspace Navigation' : 'Navigation Principale'}
          className={`hidden md:flex flex-col bg-white border-r border-slate-200/90 shadow-2xs transition-all duration-200 z-30 sticky top-0 h-screen shrink-0 ${
            sidebarCollapsed ? 'w-[76px]' : 'w-[272px]'
          }`}
        >
          {/* Brand Header */}
          <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100 shrink-0">
            {!sidebarCollapsed ? (
              <div className="flex items-center space-x-2.5 overflow-hidden">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-ocean-600 to-cyan-500 flex items-center justify-center text-white shadow-sm shadow-ocean-600/25 shrink-0">
                  <Waves className="w-5 h-5 stroke-[2.2]" aria-hidden="true" />
                </div>
                <div className="truncate">
                  <span className="font-black text-slate-900 tracking-tight text-base block leading-none">
                    UNIMA <span className="text-ocean-600 font-bold text-xs">AMS</span>
                  </span>
                  <span className="text-[10px] font-semibold text-slate-500 block tracking-wider uppercase truncate mt-0.5">
                    MIFOKO &amp; Mahajamba
                  </span>
                </div>
              </div>
            ) : (
              <div className="w-9 h-9 mx-auto rounded-xl bg-gradient-to-tr from-ocean-600 to-cyan-500 flex items-center justify-center text-white shadow-sm">
                <Waves className="w-5 h-5 stroke-[2.2]" aria-hidden="true" />
              </div>
            )}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Consolidated Live Facility Status Pill */}
          {!sidebarCollapsed && (
            <div className="px-3.5 py-2.5 border-b border-slate-100 shrink-0">
              <div className="bg-gradient-to-br from-ocean-50/90 to-slate-50 px-3 py-2 rounded-xl border border-ocean-200/70 flex items-center space-x-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
                <div className="truncate">
                  <span className="font-bold text-[11px] text-slate-900 block leading-tight truncate">
                    {language === 'en' ? 'Consolidated Operations' : 'Opérations Unifiées'}
                  </span>
                  <span className="text-[11px] font-semibold text-ocean-700 block truncate">{activeUnitSummary}</span>
                </div>
              </div>
            </div>
          )}

          {/* Scrollable Grouped Menu + Contextual Sub-Nav */}
          <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
            {sidebarGroups.map((group, gIdx) => (
              <div key={gIdx} className="space-y-1">
                {!sidebarCollapsed && (
                  <div className="px-3 text-[10px] font-extrabold uppercase tracking-widest text-slate-500 mb-1.5">
                    {group.group}
                  </div>
                )}
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isSelected = activeTab === item.id;
                  return (
                    <div key={item.id} className="space-y-1">
                      <button
                        onClick={() => onSelectTab(item.id, item.subItems?.[0]?.subTab)}
                        aria-current={isSelected ? 'page' : undefined}
                        aria-label={item.label}
                        title={sidebarCollapsed ? item.label : undefined}
                        className={`w-full flex items-center rounded-xl text-[12.5px] font-semibold transition-colors duration-150 cursor-pointer ${
                          sidebarCollapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2'
                        } ${
                          isSelected
                            ? 'bg-ocean-600 text-white shadow-xs shadow-ocean-600/20'
                            : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100/90'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 truncate">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${isSelected ? 'text-white' : 'text-slate-500'}`}
                            aria-hidden="true"
                          />
                          {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                        </div>
                        {!sidebarCollapsed && item.badge && (
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-[10px] font-black leading-none ${
                              isSelected ? 'bg-amber-300 text-slate-950' : 'bg-amber-400 text-amber-950'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>

                      {/* Contextual Indented Sub-Views when parent module is active */}
                      {!sidebarCollapsed && isSelected && item.subItems && item.subItems.length > 0 && (
                        <div className="ml-5 pl-2.5 border-l-2 border-ocean-200 space-y-0.5 py-0.5">
                          {item.subItems.map((sub) => {
                            const isSubActive =
                              activeSubTab === sub.subTab ||
                              (!activeSubTab && item.subItems![0].subTab === sub.subTab);
                            return (
                              <button
                                key={`${item.id}-${sub.subTab}`}
                                onClick={() => onSelectTab(item.id, sub.subTab)}
                                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11.5px] transition-colors cursor-pointer truncate ${
                                  isSubActive
                                    ? 'bg-ocean-50 text-ocean-800 font-bold'
                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 font-medium'
                                }`}
                              >
                                {language === 'en' ? sub.labelEn : sub.labelFr}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* Bottom User Card & 6SEN AI Attribution */}
          <div className="p-3 border-t border-slate-100 bg-slate-50/70 space-y-2 shrink-0">
            {!sidebarCollapsed ? (
              <>
                <button
                  onClick={() => setShowUserModal(true)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-left flex items-center justify-between transition-colors shadow-2xs cursor-pointer"
                >
                  <div className="flex items-center space-x-2.5 truncate">
                    <div className="w-8 h-8 rounded-full bg-ocean-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {currentPersona.avatarInitials}
                    </div>
                    <div className="truncate">
                      <span className="block font-bold text-xs text-slate-900 truncate">{currentPersona.name}</span>
                      <span className="block text-[10.5px] text-slate-500 truncate">
                        {language === 'en' ? currentPersona.roleDisplayEn : currentPersona.roleDisplayFr}
                      </span>
                    </div>
                  </div>
                  <Users className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                </button>
                <div className="px-3 py-2 rounded-xl bg-white border border-slate-200/90 flex items-center justify-between gap-2">
                  <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-500">
                    {language === 'en' ? 'Delivered by' : 'Livré par'}
                  </span>
                  <img
                    src="/6sen-ai-logo.png"
                    alt="6SEN AI"
                    width={48}
                    height={20}
                    decoding="async"
                    className="h-5 w-[48px] object-contain shrink-0"
                  />
                </div>
              </>
            ) : (
              <button
                onClick={() => setShowUserModal(true)}
                aria-label={`Switch user (${currentPersona.name})`}
                title={`${currentPersona.name} (${currentPersona.roleDisplayEn})`}
                className="w-10 h-10 mx-auto rounded-full bg-ocean-600 text-white font-bold text-xs flex items-center justify-center cursor-pointer"
              >
                {currentPersona.avatarInitials}
              </button>
            )}
          </div>
        </aside>
      )}

      {/* MAIN WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HEADER BAR */}
        <header className="bg-white border-b border-slate-200/90 sticky top-0 z-20 shadow-2xs">
          <div className="px-2.5 sm:px-5 h-16 flex items-center justify-between gap-1.5 sm:gap-2">
            {/* Left: Mobile Drawer Trigger, Brand (when Ribbon mode), Scope & Date */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="md:hidden p-1.5 sm:p-2 text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer shrink-0"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              {navLayoutMode === 'TOP_RIBBON' && (
                <div className="flex items-center space-x-2 pr-2 border-r border-slate-200 shrink-0">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-ocean-600 to-cyan-500 flex items-center justify-center text-white shadow-sm">
                    <Waves className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
                  </div>
                  <div className="hidden sm:block leading-none">
                    <span className="font-black text-slate-900 text-sm block">
                      UNIMA <span className="text-ocean-600 text-[11px]">AMS</span>
                    </span>
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                      {activeUnitSummary}
                    </span>
                  </div>
                </div>
              )}

              {/* Mobile Compact Brand (shown when Sidebar hidden below md) */}
              {navLayoutMode === 'SIDEBAR' && (
                <div className="flex md:hidden items-center space-x-1.5 shrink-0">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-ocean-600 to-cyan-500 flex items-center justify-center text-white shadow-2xs">
                    <Waves className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
                  </div>
                  <span className="font-black text-slate-900 text-sm whitespace-nowrap">
                    UNIMA <span className="hidden sm:inline text-ocean-600 text-[11px]">AMS</span>
                  </span>
                </div>
              )}

              {/* Location & Department Scope Selector (Desktop / Tablet Header) */}
              <div className="hidden md:flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs">
                <span className="text-[10px] font-bold uppercase text-slate-500 hidden lg:inline">
                  {language === 'en' ? 'Loc' : 'Site'}
                </span>
                <select
                  aria-label="Filter Location"
                  value={selectedLocation}
                  onChange={(e) => setSelectedScope(e.target.value as 'ALL' | LocationId, selectedDepartment)}
                  className="bg-transparent font-bold text-slate-800 focus:outline-none text-xs cursor-pointer"
                >
                  <option value="ALL">{language === 'en' ? 'All Locations' : 'Tous Sites'}</option>
                  <option value="MIFOKO">MIFOKO (Nosy Be)</option>
                  <option value="MAHAJAMBA">Mahajamba (Farm)</option>
                </select>
                <span className="text-slate-300" aria-hidden="true">|</span>
                <select
                  aria-label="Filter Department"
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

              {/* Operational Business Date */}
              <input
                type="date"
                aria-label="Operational Business Date"
                value={selectedDateStr}
                onChange={(e) => setSelectedDateStr(e.target.value)}
                title={language === 'en' ? 'Operational Business Date' : 'Date Opérationnelle'}
                className="hidden xl:block bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-xs font-mono font-bold text-slate-700 cursor-pointer"
              />
            </div>

            {/* Right: Search, Web/Tablet Switch, Video/Guide, Sidebar/Ribbon Toggle, EN/FR, Network, User */}
            <div className="flex items-center gap-1 sm:gap-2 justify-end shrink-0">
              <button
                onClick={() => setShowSearchPalette(true)}
                aria-label="Open Global Search"
                className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-ocean-50 border border-slate-200 hover:border-ocean-300 text-xs text-slate-700 hover:text-ocean-800 transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-ocean-600" aria-hidden="true" />
                <span className="hidden 2xl:inline font-medium">
                  {language === 'en' ? 'Search animal, tank, pond, lot...' : 'Chercher animal, bac, bassin...'}
                </span>
                <span className="hidden md:inline 2xl:hidden font-medium">
                  {language === 'en' ? 'Search...' : 'Chercher...'}
                </span>
                <kbd className="hidden sm:inline px-1.5 py-0.5 text-[10px] font-mono font-bold bg-white border border-slate-200 rounded text-slate-600">
                  ⌘K
                </kbd>
              </button>

              {/* Web ERP / Rugged Tablet Mode */}
              <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-[11px] font-bold">
                <button
                  onClick={() => setDeviceViewMode('DESKTOP')}
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                    deviceViewMode !== 'TABLET' ? 'bg-white text-ocean-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Web Workstation Mode"
                >
                  <Laptop className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Web</span>
                </button>
                <button
                  onClick={() => setDeviceViewMode('TABLET')}
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                    deviceViewMode === 'TABLET' ? 'bg-ocean-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Switch to Rugged Field Tablet (Blackview Active 8 Pro)"
                >
                  <Tablet className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{language === 'en' ? 'Tablet' : 'Tablette'}</span>
                </button>
              </div>

              <button
                onClick={() => setShowDemoVideo(true)}
                aria-label="Watch Demo Video"
                className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-2xs hover:from-emerald-700 hover:to-teal-700 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden lg:inline">{language === 'en' ? 'Demo Video' : 'Vidéo'}</span>
              </button>

              <button
                onClick={() => setShowDemoGuide(true)}
                aria-label="Open Demo Guide"
                className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-ocean-600 hover:bg-ocean-700 text-white shadow-2xs cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden xl:inline">{language === 'en' ? 'Guide' : 'Guide'}</span>
              </button>

              {/* Nav Layout Switch (Sidebar <-> Top Ribbon) */}
              <button
                onClick={() => setNavLayoutMode(navLayoutMode === 'TOP_RIBBON' ? 'SIDEBAR' : 'TOP_RIBBON')}
                aria-label={navLayoutMode === 'SIDEBAR' ? 'Switch to Top Ribbon Navigation' : 'Switch to Sidebar Navigation'}
                className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-bold cursor-pointer"
                title={navLayoutMode === 'SIDEBAR' ? 'Switch to Top Ribbon' : 'Switch to Left Sidebar'}
              >
                {navLayoutMode === 'SIDEBAR' ? (
                  <>
                    <PanelTop className="w-3.5 h-3.5 text-ocean-600" aria-hidden="true" />
                    <span className="hidden 2xl:inline">Ribbon</span>
                  </>
                ) : (
                  <>
                    <PanelLeft className="w-3.5 h-3.5 text-ocean-600" aria-hidden="true" />
                    <span className="hidden xl:inline">Sidebar</span>
                  </>
                )}
              </button>

              {/* EN / FR Switcher */}
              <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-[11px] font-bold">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-1.5 sm:px-2 py-1 rounded-lg cursor-pointer ${
                    language === 'en' ? 'bg-white text-ocean-700 shadow-2xs font-black' : 'text-slate-600'
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('fr')}
                  className={`px-1.5 sm:px-2 py-1 rounded-lg cursor-pointer ${
                    language === 'fr' ? 'bg-white text-ocean-700 shadow-2xs font-black' : 'text-slate-600'
                  }`}
                >
                  FR
                </button>
              </div>

              {/* Online/Offline */}
              <button
                onClick={() => setOnline(!isOnline)}
                aria-label="Toggle Network Online/Offline Simulation"
                className={`hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  isOnline
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-100 text-amber-900 border-amber-300 animate-pulse'
                }`}
              >
                {isOnline ? (
                  <Wifi className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <WifiOff className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                )}
                <span className="hidden lg:inline">{isOnline ? t.common.online : `${t.common.offline} (${queuedTransactions.length})`}</span>
              </button>

              {/* User Avatar */}
              <button
                onClick={() => setShowUserModal(true)}
                aria-label={`Current user: ${currentPersona.name}`}
                className="w-8 h-8 rounded-full bg-ocean-600 hover:bg-ocean-700 text-white font-bold text-xs flex items-center justify-center shadow-2xs cursor-pointer"
                title={`${currentPersona.name} (${currentPersona.roleDisplayEn})`}
              >
                {currentPersona.avatarInitials}
              </button>

              <button
                onClick={resetToDefaults}
                aria-label="Reset demo data"
                className="hidden sm:inline-flex p-1.5 text-slate-500 hover:text-ocean-600 hover:bg-ocean-50 rounded-xl cursor-pointer"
                title={t.common.resetData}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Optional Option A Top Icon Ribbon (when user toggles to TOP_RIBBON) */}
          {navLayoutMode === 'TOP_RIBBON' && deviceViewMode !== 'TABLET' && (
            <div className="hidden md:block border-t border-slate-100">
              <div className="px-4 py-1.5 flex items-center justify-between bg-gradient-to-r from-slate-50/90 via-white to-ocean-50/40 overflow-x-auto gap-2">
                <div className="flex items-center gap-1">
                  {ribbonModules.map((mod) => {
                    const Icon = mod.icon;
                    const isAct = activeModule.id === mod.id;
                    return (
                      <button
                        key={mod.id}
                        onClick={() => onSelectTab(mod.defaultTab, mod.subItems[0]?.subTab)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          isAct
                            ? 'bg-ocean-600 text-white shadow-sm shadow-ocean-600/20'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className={`w-3.5 h-3.5 ${isAct ? 'text-white' : 'text-ocean-600'}`} />
                        <span>{language === 'en' ? mod.labelEn : mod.labelFr}</span>
                        {mod.id === 'MOD_ADM' && adminBadgeCount > 0 && (
                          <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-amber-950 text-[10px] font-black">
                            {adminBadgeCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="hidden xl:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-white border border-slate-200/80 shadow-2xs shrink-0">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    {language === 'en' ? 'Delivered by' : 'Livré par'}
                  </span>
                  <img
                    src="/6sen-ai-logo.png"
                    alt="6SEN AI"
                    width={39}
                    height={16}
                    decoding="async"
                    className="h-4 w-[39px] object-contain shrink-0"
                  />
                </div>
              </div>

              <div className="px-4 py-1.5 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto">
                {activeModule.subItems.map((sub) => {
                  const isSubActive =
                    activeTab === sub.tabId && (!sub.subTab || !activeSubTab || activeSubTab === sub.subTab);
                  return (
                    <button
                      key={`${sub.tabId}-${sub.subTab || 'base'}`}
                      onClick={() => onSelectTab(sub.tabId, sub.subTab)}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                        isSubActive
                          ? 'bg-ocean-50 text-ocean-700 border border-ocean-200'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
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

        {/* Mobile Grouped Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 p-4 space-y-4 shadow-xl z-20 max-h-[78vh] overflow-y-auto">
            {/* Mobile Scope & Quick Utilities */}
            <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <select
                aria-label="Mobile Filter Location"
                value={selectedLocation}
                onChange={(e) => setSelectedScope(e.target.value as 'ALL' | LocationId, selectedDepartment)}
                className="bg-white border border-slate-200 rounded-lg px-2 py-1.5 font-bold text-slate-800"
              >
                <option value="ALL">{language === 'en' ? 'All Locations' : 'Tous Sites'}</option>
                <option value="MIFOKO">MIFOKO</option>
                <option value="MAHAJAMBA">Mahajamba</option>
              </select>
              <select
                aria-label="Mobile Filter Department"
                value={selectedDepartment}
                onChange={(e) => setSelectedScope(selectedLocation, e.target.value as 'ALL' | DepartmentId)}
                className="bg-white border border-slate-200 rounded-lg px-2 py-1.5 font-bold text-ocean-700"
              >
                <option value="ALL">{language === 'en' ? 'All Depts' : 'Tous Dépts'}</option>
                <option value="BROODSTOCK">{language === 'en' ? 'Broodstock' : 'Géniteurs'}</option>
                <option value="LARVAE">{language === 'en' ? 'Larvae & NU' : 'Larvaire'}</option>
                <option value="FARM">{language === 'en' ? 'Farm Ops' : 'Ferme'}</option>
                <option value="OPERATIONS">{language === 'en' ? 'Operations' : 'Opérations'}</option>
              </select>
              <button
                onClick={() => {
                  setShowDemoVideo(true);
                  setMobileMenuOpen(false);
                }}
                className="px-2.5 py-2 rounded-lg bg-emerald-600 text-white font-bold flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" /> Demo Video
              </button>
              <button
                onClick={() => {
                  setOnline(!isOnline);
                }}
                className="px-2.5 py-2 rounded-lg bg-white border border-slate-200 font-bold text-slate-700 flex items-center justify-center gap-1.5"
              >
                {isOnline ? <Wifi className="w-3.5 h-3.5 text-emerald-600" /> : <WifiOff className="w-3.5 h-3.5 text-amber-600" />}
                {isOnline ? t.common.online : t.common.offline}
              </button>
            </div>
            {sidebarGroups.map((grp, gIdx) => (
              <div key={gIdx} className="space-y-1.5">
                <div className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 px-1">
                  {grp.group}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {grp.items.map((item) => {
                    const Icon = item.icon;
                    const isSel = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          onSelectTab(item.id, item.subItems?.[0]?.subTab);
                          setMobileMenuOpen(false);
                        }}
                        className={`p-2.5 rounded-xl border text-left text-xs font-bold flex items-center gap-2 ${
                          isSel
                            ? 'bg-ocean-600 text-white border-ocean-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Main Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-[1440px] w-full mx-auto pb-12 flex flex-col justify-between">
          <div>{children}</div>

          {/* Persistent 6SEN AI Delivery Footer */}
          <footer className="mt-10 pt-5 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-slate-800">UNIMA Madagascar AMS</span>
              <span className="text-slate-300" aria-hidden="true">•</span>
              <span>
                {language === 'en'
                  ? 'MIFOKO Hatchery & Mahajamba Grow-Out Traceability Platform'
                  : 'Plateforme Unifiée Écloserie MIFOKO & Ferme Mahajamba'}
              </span>
            </div>
            <div className="flex items-center space-x-2.5 bg-white px-3.5 py-1.5 rounded-xl border border-slate-200/90 shadow-2xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {language === 'en' ? 'Product Engineered & Delivered by' : 'Produit conçu et livré par'}
              </span>
              <img
                src="/6sen-ai-logo.png"
                alt="6SEN AI"
                width={48}
                height={20}
                decoding="async"
                className="h-5 w-[48px] object-contain shrink-0"
              />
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
