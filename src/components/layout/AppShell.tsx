// UNIMA Madagascar AMS
// Modern Enterprise ERP Shell (Persistent Sidebar, Breadcrumbs, Segmented Language Switcher, Demo Guide, Offline Simulator)

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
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
  Globe, 
  ChevronLeft, 
  ChevronRight, 
  RotateCcw, 
  Menu, 
  X,
  BookOpen,
  Sparkles,
  ShieldCheck,
  Check,
  Droplets,
  LayoutGrid,
  FileSpreadsheet
} from 'lucide-react';
import { SharedTabletUserSwitch } from '../field/SharedTabletUserSwitch';
import { DemoGuideModal } from './DemoGuideModal';
import { DemoVideoModal } from '../demo/DemoVideoModal';

interface Props {
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<Props> = ({ activeTab, onSelectTab, children }) => {
  const { 
    isOnline, 
    setOnline, 
    queuedTransactions, 
    currentPersona, 
    selectedSite, 
    setSelectedSite,
    selectedDateStr,
    resetToDefaults
  } = useMockStore();

  const { language, setLanguage, toggleLanguage, t } = useLanguage();

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [showUserModal, setShowUserModal] = useState<boolean>(false);
  const [showDemoGuide, setShowDemoGuide] = useState<boolean>(false);
  const [showDemoVideo, setShowDemoVideo] = useState<boolean>(false);

  const navigationGroups = [
    {
      group: t.navGroups.operations,
      items: [
        { id: 'FACILITY', label: t.nav.facility, icon: Building2 },
        { 
          id: 'JOBS', 
          label: t.nav.jobs, 
          icon: ClipboardList, 
          badge: queuedTransactions.length > 0 ? `${queuedTransactions.length}` : undefined 
        },
        { id: 'BROODSTOCK', label: t.nav.broodstock, icon: Fish },
        { id: 'LARVAL', label: t.nav.larval, icon: Droplets },
        { id: 'CALCULATORS', label: t.nav.calculators, icon: Calculator },
        { 
          id: 'FORMULAS', 
          label: language === 'en' ? "Formula Master" : "Formulaire Maître", 
          icon: FileSpreadsheet,
          badge: "Math Engine"
        },
      ]
    },
    {
      group: t.navGroups.traceability,
      items: [
        { id: 'LINEAGE', label: t.nav.lineage, icon: GitFork },
        { id: 'DISPATCH', label: t.nav.dispatch, icon: Ship },
        { id: 'LAB', label: t.nav.lab, icon: FlaskConical },
      ]
    },
    {
      group: t.navGroups.analytics,
      items: [
        { id: 'CONTROL_TOWER', label: t.nav.controlTower, icon: Tv },
      ]
    },
    {
      group: language === 'en' ? "PLATFORM SPEC & UI" : "SPÉCIFICATIONS UI",
      items: [
        { 
          id: 'SCREENS_GALLERY', 
          label: language === 'en' ? "33 UI Screens Gallery" : "Galerie 33 Écrans", 
          icon: LayoutGrid, 
          badge: "Claude Spec" 
        }
      ]
    }
  ];

  // Active label for breadcrumb
  const currentItem = navigationGroups
    .flatMap(g => g.items)
    .find(i => i.id === activeTab);

  return (
    <div className="min-h-screen bg-slate-100/70 flex antialiased text-slate-800 font-sans">
      {/* 1. PERSISTENT MODERN ERP SIDEBAR (Desktop / Tablet) */}
      <aside 
        className={`hidden md:flex flex-col bg-white border-r border-slate-200/90 shadow-sm transition-all duration-300 z-30 sticky top-0 h-screen ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Brand Header */}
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
                  Madagascar Aquaculture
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
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Unified Integrated Complex Badge (Eliminated Siloed Site Tabs) */}
        <div className="p-3 border-b border-slate-100">
          {!sidebarCollapsed ? (
            <div className="bg-gradient-to-br from-ocean-50 to-slate-50 p-2.5 rounded-xl border border-ocean-100 flex items-center space-x-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
              <div className="truncate">
                <span className="font-bold text-[11px] text-ocean-950 block leading-tight truncate">
                  {language === 'en' ? "Integrated Complex" : "Complexe Intégré"}
                </span>
                <span className="text-[9px] font-medium text-ocean-700/70 block truncate">
                  {language === 'en' ? "All 13 Tanks • Continuous Chain" : "13 Bacs • Cycle Continu"}
                </span>
              </div>
            </div>
          ) : (
            <div className="w-full py-1.5 bg-ocean-50 text-ocean-700 rounded-lg text-[10px] font-mono font-bold text-center border border-ocean-200" title="Integrated Facility">
              13B
            </div>
          )}
        </div>

        {/* Navigation Menus */}
        <div className="flex-1 overflow-y-auto p-3 space-y-6">
          {navigationGroups.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1">
              {!sidebarCollapsed && (
                <div className="px-3 text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1">
                  {group.group}
                </div>
              )}
              {group.items.map(item => {
                const Icon = item.icon;
                const isSelected = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectTab(item.id)}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={`w-full flex items-center rounded-xl text-xs font-bold transition-all ${
                      sidebarCollapsed 
                        ? 'justify-center p-3' 
                        : 'justify-between px-3.5 py-2.5'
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

        {/* Sidebar Footer User Card & 6SEN AI Delivery Partner */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/50 space-y-2.5">
          {!sidebarCollapsed ? (
            <>
              <button
                onClick={() => setShowUserModal(true)}
                className="w-full p-2.5 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 text-left flex items-center justify-between transition-colors shadow-2xs"
              >
                <div className="flex items-center space-x-2.5 truncate">
                  <div className="w-8 h-8 rounded-full bg-ocean-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0 shadow-xs">
                    {currentPersona.avatarInitials}
                  </div>
                  <div className="truncate">
                    <span className="block font-bold text-xs text-slate-900 truncate">
                      {currentPersona.name}
                    </span>
                    <span className="block text-[10px] text-slate-500 truncate">
                      {language === 'en' ? currentPersona.roleDisplayEn : currentPersona.roleDisplayFr}
                    </span>
                  </div>
                </div>
                <Users className="w-4 h-4 text-slate-400 flex-shrink-0 ml-1" />
              </button>

              {/* 6SEN AI Product Delivery Branding Card */}
              <div className="px-3 py-2 rounded-xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400 leading-none">
                    {language === 'en' ? 'Delivered by' : 'Livré par'}
                  </span>
                  <span className="block text-[10px] font-semibold text-slate-600 truncate mt-0.5">
                    6SEN AI Platform
                  </span>
                </div>
                <img
                  src="/6sen-ai-logo.png"
                  alt="6SEN AI"
                  className="h-6 w-auto object-contain flex-shrink-0"
                />
              </div>
            </>
          ) : (
            <div className="space-y-2 flex flex-col items-center">
              <button
                onClick={() => setShowUserModal(true)}
                className="w-10 h-10 mx-auto rounded-full bg-ocean-600 text-white font-bold text-xs flex items-center justify-center shadow-xs"
                title={`Logged in as ${currentPersona.name}`}
              >
                {currentPersona.avatarInitials}
              </button>
              <div
                className="w-12 py-1 px-1 rounded-lg bg-white border border-slate-200 flex items-center justify-center shadow-2xs"
                title="Delivered by 6SEN AI"
              >
                <img
                  src="/6sen-ai-logo.png"
                  alt="6SEN AI"
                  className="h-4 w-auto object-contain"
                />
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* 2. MAIN APPLICATION WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Modern ERP Top App Bar */}
        <header className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20 shadow-2xs">
          {/* Left: Mobile hamburger & Breadcrumbs */}
          <div className="flex items-center space-x-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Breadcrumb */}
            <div className="hidden sm:flex items-center space-x-2 text-xs">
              <span className="font-semibold text-slate-400">UNIMA AMS</span>
              <span className="text-slate-300">/</span>
              <span className="font-semibold text-ocean-700 bg-ocean-50 px-2 py-0.5 rounded-md border border-ocean-200">
                {language === 'en' ? "Integrated Complex" : "Complexe Intégré"}
              </span>
              <span className="text-slate-300">/</span>
              <span className="font-bold text-slate-800 truncate">
                {currentItem?.label || activeTab}
              </span>
            </div>

            {/* 6SEN AI Delivery Partner Pill */}
            <div
              className="hidden xl:flex items-center space-x-2 pl-3 ml-1 border-l border-slate-200"
              title="Product Engineered & Delivered by 6SEN AI"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {language === 'en' ? 'Delivered by' : 'Livré par'}
              </span>
              <img
                src="/6sen-ai-logo.png"
                alt="6SEN AI"
                className="h-5 w-auto object-contain"
              />
            </div>
          </div>

          {/* Right: Actions, Demo Guide, Clear Segmented Language Switcher, Network Simulator */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Claude 33 UI Screens Gallery Button */}
            <button
              onClick={() => onSelectTab(activeTab === 'SCREENS_GALLERY' ? 'FACILITY' : 'SCREENS_GALLERY')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border shadow-sm ${
                activeTab === 'SCREENS_GALLERY'
                  ? 'bg-[#0e7478] text-white border-[#115e59] shadow-md ring-2 ring-teal-300'
                  : 'bg-teal-50 text-teal-900 border-teal-200 hover:bg-teal-100'
              }`}
              title="Toggle Claude 33 UI Screens Gallery"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-teal-600" />
              <span className="hidden md:inline font-extrabold">
                {activeTab === 'SCREENS_GALLERY' ? "Exit Gallery" : "33 UI Screens"}
              </span>
            </button>

            {/* Watch Master Demo Video Button */}
            <button
              onClick={() => setShowDemoVideo(true)}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm hover:from-emerald-700 hover:to-teal-700 transition-all border border-emerald-500"
              title="Watch In-Depth 10-Minute Storytelling Demo Video"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
              <span className="hidden sm:inline font-extrabold">
                {language === 'en' ? "Watch Demo Video (10m)" : "Vidéo Démo (10m)"}
              </span>
            </button>

            {/* Interactive Demo Guide Button */}
            <button
              onClick={() => setShowDemoGuide(true)}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-ocean-600 to-cyan-600 text-white shadow-sm hover:from-ocean-700 hover:to-cyan-700 transition-all border border-ocean-500"
              title="Open Complete End-to-End Demo Workflow Guide"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {language === 'en' ? "Interactive Demo Guide" : "Guide de Démo"}
              </span>
            </button>

            {/* Segmented Language Selector (Unmistakable English Default + French Toggle) */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
              <button
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 rounded-lg transition-all flex items-center space-x-1 ${
                  language === 'en'
                    ? 'bg-white text-ocean-700 shadow-xs border border-slate-200/80 font-black'
                    : 'text-slate-500 hover:text-slate-800 font-semibold'
                }`}
                title="Switch interface to English (Default)"
              >
                <span>🇬🇧</span>
                <span>EN</span>
              </button>
              <button
                onClick={() => setLanguage('fr')}
                className={`px-2 py-1 rounded-lg transition-all flex items-center space-x-1 ${
                  language === 'fr'
                    ? 'bg-white text-ocean-700 shadow-xs border border-slate-200/80 font-black'
                    : 'text-slate-500 hover:text-slate-800 font-semibold'
                }`}
                title="Traduire l'interface en Français"
              >
                <span>🇫🇷</span>
                <span>FR</span>
              </button>
            </div>

            {/* Offline Simulation Switcher */}
            <button
              onClick={() => setOnline(!isOnline)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border shadow-2xs ${
                isOnline
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                  : 'bg-amber-100 text-amber-900 border-amber-300 ring-2 ring-amber-300 animate-pulse'
              }`}
              title="Click to simulate offline / online network status"
            >
              {isOnline ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden sm:inline">{t.common.online}</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-700" />
                  <span>{t.common.offline} ({queuedTransactions.length})</span>
                </>
              )}
            </button>

            {/* Reset Data Button */}
            <button
              onClick={resetToDefaults}
              className="hidden sm:flex items-center space-x-1 p-2 text-slate-400 hover:text-ocean-600 hover:bg-ocean-50 rounded-xl transition-colors"
              title="Reset Database to Fresh English Seed State"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 p-4 space-y-4 shadow-xl z-20">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <span className="text-lg">🦐</span>
                <div>
                  <span className="font-black text-slate-900 text-sm block leading-none">UNIMA AMS</span>
                  <span className="text-[10px] font-semibold text-slate-400">Madagascar Aquaculture</span>
                </div>
              </div>
              <div className="flex items-center space-x-1.5 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200">
                <span className="text-[9px] font-bold uppercase text-slate-400">
                  {language === 'en' ? 'Delivered by' : 'Livré par'}
                </span>
                <img src="/6sen-ai-logo.png" alt="6SEN AI" className="h-4 w-auto object-contain" />
              </div>
            </div>
            <div className="space-y-1">
              {navigationGroups.flatMap(g => g.items).map(item => {
                const Icon = item.icon;
                const isSelected = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onSelectTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold ${
                      isSelected ? 'bg-ocean-600 text-white' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-amber-950">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Main Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl w-full mx-auto pb-12 flex flex-col justify-between">
          <div>{children}</div>

          {/* Persistent 6SEN AI Delivery Footer */}
          <footer className="mt-10 pt-5 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-slate-700">UNIMA Madagascar AMS</span>
              <span className="text-slate-300">•</span>
              <span>
                {language === 'en'
                  ? 'Integrated Penaeus monodon Hatchery & Traceability Platform'
                  : 'Plateforme Intégrée d’Écloserie & Traçabilité Penaeus monodon'}
              </span>
            </div>
            <div className="flex items-center space-x-2.5 bg-white px-3.5 py-1.5 rounded-xl border border-slate-200/90 shadow-2xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {language === 'en' ? 'Product Engineered & Delivered by' : 'Produit conçu et livré par'}
              </span>
              <img
                src="/6sen-ai-logo.png"
                alt="6SEN AI"
                className="h-5 w-auto object-contain"
              />
            </div>
          </footer>
        </main>
      </div>

      {/* Shared Tablet Switch Modal */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fadeIn">
          <SharedTabletUserSwitch onClose={() => setShowUserModal(false)} />
        </div>
      )}

      {/* Interactive Demo Guide Modal */}
      <DemoGuideModal
        isOpen={showDemoGuide}
        onClose={() => setShowDemoGuide(false)}
        onNavigateToTab={(tabId) => onSelectTab(tabId)}
        activeTab={activeTab}
      />

      {/* Interactive Master Documentary Video Modal */}
      <DemoVideoModal
        isOpen={showDemoVideo}
        onClose={() => setShowDemoVideo(false)}
      />
    </div>
  );
};
