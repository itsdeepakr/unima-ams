// UNIMA Madagascar AMS
// End-to-End Aquaculture Production Operations & Live Simulation Console
// Unifies the entire UNIMA Madagascar Aquaculture Lifecycle into a continuous, auditable flow:
// S1: Broodstock Reception ➔ S2: Maturation & Feeding ➔ S3: Spawning Induction ➔ 
// S4: Larval Inception ➔ S5: Larval Daily & Chlorination ➔ S6: Groupment & Nursery ➔ 
// S7: Maritime Expedition & 10h SLA ➔ S8: Batch Lineage & Quality Audit

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { 
  Fish, 
  Activity, 
  Moon, 
  Sparkles, 
  Droplets, 
  GitFork, 
  Ship, 
  Award,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Layers,
  ChevronRight,
  TrendingUp,
  Scale
} from 'lucide-react';

// Sub-components
import { BroodstockContainer } from '../broodstock/BroodstockContainer';
import { FemaleRegistry } from '../broodstock/FemaleRegistry';
import { MaturationDailyMatrix } from '../broodstock/MaturationDailyMatrix';
import { SpawningWizard } from '../broodstock/SpawningWizard';
import { LarvalDailyMatrix } from '../larval/LarvalDailyMatrix';
import { LarvalInceptionModal } from '../larval/LarvalInceptionModal';
import { LarvalTransferModal } from '../larval/LarvalTransferModal';
import { BoatDispatchManager } from '../dispatch/BoatDispatchManager';
import { BatchLineageTree } from '../traceability/BatchLineageTree';
import { FarmContainer } from '../farm/FarmContainer';

export type JourneyStageId = 
  | 'BROODSTOCK_RECEPTION'
  | 'MATURATION_DAILY'
  | 'SPAWNING_INDUCTION'
  | 'LARVAL_INCEPTION'
  | 'LARVAL_DAILY'
  | 'GROUPMENT_NURSERY'
  | 'MARITIME_EXPEDITION'
  | 'FARM_GROWOUT'
  | 'TRACEABILITY_AUDIT';

interface StageMeta {
  id: JourneyStageId;
  stepNumber: number;
  titleEn: string;
  titleFr: string;
  shortCode: string;
  operationalPhase: string;
  icon: React.ElementType;
  qualityStandardEn: string;
  qualityStandardFr: string;
  safeguardRuleEn: string;
  safeguardRuleFr: string;
  targetTanks: string[];
}

const STAGES: StageMeta[] = [
  {
    id: 'BROODSTOCK_RECEPTION',
    stepNumber: 1,
    titleEn: '1. Broodstock Reception & Welfare',
    titleFr: '1. Réception & Bien-être Géniteurs',
    shortCode: 'BS-REC',
    operationalPhase: 'RECEPTION',
    icon: Fish,
    qualityStandardEn: 'Welfare defect rate < 5% • 100% Eyestag tagging',
    qualityStandardFr: 'Taux défauts < 5% • 100% baguage pédonculaire',
    safeguardRuleEn: 'Mandatory storeroom link & standardized clinical codes (N_br, N_pa, N_q, C_pa, Rc, Mo)',
    safeguardRuleFr: 'Lien magasin obligatoire & grille clinique normalisée',
    targetTanks: ['P_1.1', 'P_1.2']
  },
  {
    id: 'MATURATION_DAILY',
    stepNumber: 2,
    titleEn: '2. Maturation & Daily Gonad Staging',
    titleFr: '2. Maturation & Matrice Gonadique',
    shortCode: 'MAT-DAILY',
    operationalPhase: 'MATURATION',
    icon: Activity,
    qualityStandardEn: 'DO > 80% (6.35 mg/L) • Biomass charge < 0.5 kg/m³ • Vibrio Y/G > 10',
    qualityStandardFr: 'O2 > 80% • Charge < 0.5 kg/m³ • Ratio Y/G > 10',
    safeguardRuleEn: 'Automatic fresh squid ration deduction: Biomass * %TN formula',
    safeguardRuleFr: 'Déduction calamar calculée : Biomasse * %TN',
    targetTanks: ['BM_1.1', 'BM_1.2', 'BM_1.3', 'BM_1.4', 'BM_1.5']
  },
  {
    id: 'SPAWNING_INDUCTION',
    stepNumber: 3,
    titleEn: '3. Evening Spawning & Morning Harvest',
    titleFr: '3. Sélection Ponte & Éclosion',
    shortCode: 'SPAWN',
    operationalPhase: 'SPAWNING',
    icon: Moon,
    qualityStandardEn: 'Hatching rate ≥ 80% • Day 0 ➔ Day 1 ➔ Day 2 strict timeline',
    qualityStandardFr: 'Taux éclosion ≥ 80% • Chronologie stricte J0 ➔ J1 ➔ J2',
    safeguardRuleEn: 'Locked origin return tank: female routed strictly back to parent maturation tank',
    safeguardRuleFr: 'Verrouillage bac d\'origine : retour automatique sans contamination croisée',
    targetTanks: ['SP_01..18', 'INC-01']
  },
  {
    id: 'LARVAL_INCEPTION',
    stepNumber: 4,
    titleEn: '4. Larval Inception & Baseline Lock',
    titleFr: '4. Ensemencement & Verrouillage Base',
    shortCode: 'INCEPT',
    operationalPhase: 'INCEPTION',
    icon: Sparkles,
    qualityStandardEn: 'Malformation sum = 100% of defect count • Single-day age validation (J1)',
    qualityStandardFr: 'Somme des malformations = 100% • 1 Seul Jour d\'âge (J1)',
    safeguardRuleEn: 'One-time editable baseline input: permanently locked as survival denominator',
    safeguardRuleFr: 'Comptage initial modifiable une seule fois : dénominateur invariable',
    targetTanks: ['EL_11', 'EL_12', 'EL_13']
  },
  {
    id: 'LARVAL_DAILY',
    stepNumber: 5,
    titleEn: '5. Larval Daily & Biosafety Gate',
    titleFr: '5. Suivi Larvaire & Barrière Sanitaire',
    shortCode: 'LARV-QC',
    operationalPhase: 'REARING',
    icon: Droplets,
    qualityStandardEn: 'Survival rate > 55% • Active motile (AM) > 90% • Gut fullness TD = 4',
    qualityStandardFr: 'Survie > 55% • Actif mobile > 90% • Réplétion TD = 4',
    safeguardRuleEn: 'Emergency Chlorination Protocol: mandatory root cause locks tank permanently',
    safeguardRuleFr: 'Protocole chloration d\'urgence : clôture irréversible et ticket qualité incident',
    targetTanks: ['EL_11', 'EL_12', 'EL_13']
  },
  {
    id: 'GROUPMENT_NURSERY',
    stepNumber: 6,
    titleEn: '6. Groupment & Nursery Transition',
    titleFr: '6. Regroupement & Transition Nurserie',
    shortCode: 'GROUP',
    operationalPhase: 'TRANSFER',
    icon: GitFork,
    qualityStandardEn: 'Accurate baseline summation • G-flag code compliance • Age delta ≤ 2 days',
    qualityStandardFr: 'Sommation des bases initiales • Balise G officielle • Écart d\'âge ≤ 2 jours',
    safeguardRuleEn: 'Automatic code generation: YYYY_MM/QUALITY/G/XXXX with summed parent baselines',
    safeguardRuleFr: 'Code fusionné automatique YYYY_MM/QUALITY/G/XXXX avec bases cumulées',
    targetTanks: ['NU_01..08']
  },
  {
    id: 'MARITIME_EXPEDITION',
    stepNumber: 7,
    titleEn: '7. Maritime Expedition & 10h SLA',
    titleFr: '7. Expédition Maritime & SLA 10h',
    shortCode: 'DISPATCH',
    operationalPhase: 'EXPEDITION',
    icon: Ship,
    qualityStandardEn: 'Packing duration ≤ 2.5h • Cold-chain transit ≤ 10h SLA • 100×150mm Thermal Sticker',
    qualityStandardFr: 'Emballage ≤ 2.5h • SLA transport ≤ 10h • Étiquette Thermique 100×150mm',
    safeguardRuleEn: 'Label Rouge packing density < 10 g/L (20L boxes) & multi-tank dock reconciliation',
    safeguardRuleFr: 'Densité < 10 g/L (boîtes 20L) & réconciliation multi-bacs à quai',
    targetTanks: ['MIFOKO ➔ MAHAJAMBA']
  },
  {
    id: 'FARM_GROWOUT',
    stepNumber: 8,
    titleEn: '8. Mahajamba Grow-Out & Harvest',
    titleFr: '8. Ferme Mahajamba & Pêche Usine',
    shortCode: 'FARM',
    operationalPhase: 'GROWOUT',
    icon: Scale,
    qualityStandardEn: '35-section Pond Prep • PG→G transfer • Weekly trimmed bag mean & HO% intervals',
    qualityStandardFr: 'Prép. 35 zones • Transfert PG→G • Moyenne élaguée hebdo & intervalles HO%',
    safeguardRuleEn: 'Supervisor sign-off required for AI count adjustments > 5% vs book count',
    safeguardRuleFr: 'Validation superviseur requise pour tout écart IA > 5%',
    targetTanks: ['PG_101, G08A → FAC']
  },
  {
    id: 'TRACEABILITY_AUDIT',
    stepNumber: 9,
    titleEn: '9. 9-Link Trace Hub & Network Maps',
    titleFr: '9. Hub Traçabilité 9 Liens & Cartes',
    shortCode: 'AUDIT',
    operationalPhase: 'AUDIT',
    icon: Award,
    qualityStandardEn: '9-Link completeness • 6 SVG Network Maps • Label Rouge & BIO audit passport',
    qualityStandardFr: 'Complétude 9 maillons • 6 Cartes Réseau SVG • Passeport Audit BIO & Label Rouge',
    safeguardRuleEn: 'Complete gene-to-factory traceability connecting parent genitor to BX & FAC lot',
    safeguardRuleFr: 'Arbre généalogique complet du géniteur jusqu\'aux lots BX et FAC',
    targetTanks: ['ALL COMPLEX']
  }
];

export const ProcessJourneyWorkflow: React.FC = () => {
  const { language } = useLanguage();
  const [activeStageId, setActiveStageId] = useState<JourneyStageId>('BROODSTOCK_RECEPTION');
  const [showInceptionModal, setShowInceptionModal] = useState<boolean>(false);
  const [showTransferModal, setShowTransferModal] = useState<boolean>(false);

  const activeStageIndex = STAGES.findIndex(s => s.id === activeStageId);
  const activeStage = STAGES[activeStageIndex] || STAGES[0];

  const handleNextStage = () => {
    if (activeStageIndex < STAGES.length - 1) {
      setActiveStageId(STAGES[activeStageIndex + 1].id);
    }
  };

  const handlePrevStage = () => {
    if (activeStageIndex > 0) {
      setActiveStageId(STAGES[activeStageIndex - 1].id);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* 1. MASTER JOURNEY CONTROL BANNER */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-5">
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-black uppercase tracking-wider text-emerald-700">
                {language === 'en' ? "Continuous Aquaculture Production Stream" : "Chaîne de Production Aquacole Continue"}
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 mt-1">
              {language === 'en' ? "UNIMA Aquaculture Production Operations" : "Parcours Opérationnel d'Élevage UNIMA"}
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              {language === 'en'
                ? "Unified end-to-end user journey: From Wild Genitor arrival to Maturation, Spawning, Larval Inception, Daily QC, Groupment, and Maritime Cold-Chain Dispatch."
                : "Parcours utilisateur unifié : De la réception des géniteurs sauvages jusqu'à l'expédition en mer vers les bassins Aqualma."}
            </p>
          </div>

          {/* Prev / Next Stage Controls */}
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrevStage}
              disabled={activeStageIndex === 0}
              className={`p-2.5 rounded-2xl border text-xs font-bold transition-all flex items-center space-x-1.5 ${
                activeStageIndex === 0
                  ? 'border-slate-200 text-slate-300 cursor-not-allowed bg-slate-50'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-100 bg-white shadow-xs'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{language === 'en' ? "Previous Stage" : "Étape Précédente"}</span>
            </button>

            <button
              onClick={handleNextStage}
              disabled={activeStageIndex === STAGES.length - 1}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center space-x-2 ${
                activeStageIndex === STAGES.length - 1
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-ocean-600 to-cyan-600 text-white shadow-md hover:from-ocean-700 hover:to-cyan-700'
              }`}
            >
              <span>{language === 'en' ? "Next Stage" : "Étape Suivante"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2. INTERACTIVE PROCESS STEPPER (8 STAGES) */}
        <div className="overflow-x-auto pb-2 -mx-2 px-2">
          <div className="flex items-center min-w-[760px] gap-2">
            {STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isCurrent = activeStageId === stage.id;
              const isPast = idx < activeStageIndex;

              return (
                <button
                  key={stage.id}
                  onClick={() => setActiveStageId(stage.id)}
                  className={`flex-1 p-3 rounded-2xl border text-left transition-all relative flex flex-col justify-between min-h-[90px] ${
                    isCurrent
                      ? 'bg-gradient-to-br from-ocean-50 to-cyan-50/40 border-ocean-500 shadow-md ring-2 ring-ocean-200'
                      : isPast
                      ? 'bg-slate-50/80 border-slate-200 text-slate-700 hover:bg-slate-100/80'
                      : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className={`w-6 h-6 rounded-xl flex items-center justify-center text-xs font-black ${
                      isCurrent
                        ? 'bg-ocean-600 text-white'
                        : isPast
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}>
                      {isPast ? '✓' : stage.stepNumber}
                    </span>

                    <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-white/80 border border-slate-200 text-slate-600">
                      {stage.operationalPhase}
                    </span>
                  </div>

                  <div className="mt-2 truncate w-full">
                    <span className={`font-bold text-xs block truncate ${isCurrent ? 'text-ocean-950 font-black' : 'text-slate-800'}`}>
                      {language === 'en' ? stage.titleEn : stage.titleFr}
                    </span>
                    <span className="text-[10px] text-slate-400 block truncate">
                      {stage.targetTanks.join(', ')}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. CONTEXTUAL OPERATIONAL STANDARDS (CLEAN LIGHT ERP CARD) */}
        <div className="bg-slate-50/80 border border-slate-200/90 rounded-2xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-slate-800">
          <div className="flex items-start md:items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-100/80 border border-emerald-200 flex items-center justify-center shrink-0 text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200/60 px-1.5 py-0.5 rounded">
                  {language === 'en' ? "Operational Standard" : "Norme Opérationnelle"}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">({activeStage.operationalPhase})</span>
              </div>
              <p className="text-xs font-medium text-slate-700 mt-0.5">
                {language === 'en' ? activeStage.qualityStandardEn : activeStage.qualityStandardFr}
              </p>
            </div>
          </div>

          <div className="flex items-start md:items-center gap-2.5 md:border-l md:border-slate-200 md:pl-4 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200/60">
            <div className="w-7 h-7 rounded-lg bg-ocean-100/80 border border-ocean-200 flex items-center justify-center shrink-0 text-ocean-700">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-ocean-800 bg-ocean-50 border border-ocean-200/60 px-1.5 py-0.5 rounded">
                {language === 'en' ? "System Validation" : "Contrôle Système"}
              </span>
              <p className="text-xs font-medium text-slate-700 mt-0.5">
                {language === 'en' ? activeStage.safeguardRuleEn : activeStage.safeguardRuleFr}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. ACTIVE STAGE COMPONENT INJECTION */}
      <div className="transition-all duration-300">
        {activeStageId === 'BROODSTOCK_RECEPTION' && (
          <div className="space-y-4">
            <BroodstockContainer />
          </div>
        )}

        {activeStageId === 'MATURATION_DAILY' && (
          <MaturationDailyMatrix onSelectForSpawning={() => setActiveStageId('SPAWNING_INDUCTION')} />
        )}

        {activeStageId === 'SPAWNING_INDUCTION' && (
          <SpawningWizard />
        )}

        {activeStageId === 'LARVAL_INCEPTION' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs flex justify-between items-center">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  {language === 'en' ? "Day 2 J1 Nauplii Inception Console" : "Console d'Ensemencement Nauplii J1"}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'en' ? "Lock the immutable baseline input count for survival tracking." : "Verrouillez le dénominateur de survie invariable."}
                </p>
              </div>
              <button
                onClick={() => setShowInceptionModal(true)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-xs shadow-md"
              >
                {language === 'en' ? "+ Open Inception Form" : "+ Formulaire d'Ensemencement"}
              </button>
            </div>
            <LarvalDailyMatrix initialSubTab="RECEPTION" />
          </div>
        )}

        {activeStageId === 'LARVAL_DAILY' && (
          <LarvalDailyMatrix initialSubTab="DAILY" />
        )}

        {activeStageId === 'GROUPMENT_NURSERY' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs flex justify-between items-center">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  {language === 'en' ? "Groupment & Nursery Transfer Wizard" : "Assistant Regroupement & Transfert Nurserie"}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'en' ? "Generates YYYY_MM/QUALITY/G/XXXX merged batch code with summed parent inputs." : "Génère le code officiel avec balise G et bases cumulées."}
                </p>
              </div>
              <button
                onClick={() => setShowTransferModal(true)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-ocean-600 to-cyan-600 text-white font-bold text-xs shadow-md"
              >
                {language === 'en' ? "+ Launch Groupment Wizard" : "+ Lancer Regroupement"}
              </button>
            </div>
            <LarvalDailyMatrix initialSubTab="TRANSFERS" />
          </div>
        )}

        {activeStageId === 'MARITIME_EXPEDITION' && (
          <BoatDispatchManager />
        )}

        {activeStageId === 'FARM_GROWOUT' && (
          <FarmContainer />
        )}

        {activeStageId === 'TRACEABILITY_AUDIT' && (
          <BatchLineageTree />
        )}
      </div>

      {/* Inception Modal */}
      <LarvalInceptionModal
        isOpen={showInceptionModal}
        onClose={() => setShowInceptionModal(false)}
        onSuccess={() => setActiveStageId('LARVAL_DAILY')}
      />

      {/* Transfer Modal */}
      <LarvalTransferModal
        isOpen={showTransferModal}
        onClose={() => setShowTransferModal(false)}
        onSuccess={() => setActiveStageId('MARITIME_EXPEDITION')}
      />
    </div>
  );
};