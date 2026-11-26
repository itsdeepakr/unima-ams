// UNIMA Madagascar AMS
// Interactive End-to-End Demo & Executive Presentation Guide
// Step-by-step walkthrough covering the entire aquaculture pipeline

import React, { useState } from 'react';
import { useLanguage } from '../../utils/LanguageContext';
import { 
  Building2, 
  ClipboardList, 
  Fish, 
  Calculator, 
  GitFork, 
  Ship, 
  Tv, 
  FlaskConical,
  CheckCircle2, 
  ArrowRight, 
  X, 
  Sparkles, 
  BookOpen, 
  Layers, 
  Clock, 
  ShieldCheck,
  ChevronRight,
  Play
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToTab: (tabId: string) => void;
  activeTab: string;
}

export const DemoGuideModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onNavigateToTab,
  activeTab
}) => {
  const { language } = useLanguage();
  const [selectedStep, setSelectedStep] = useState<number>(0);

  if (!isOpen) return null;

  const demoSteps = [
    {
      stepNumber: 1,
      tabId: 'JOURNEY',
      icon: Sparkles,
      titleEn: "1. Operational Lifecycle & End-to-End Production Journey",
      titleFr: "1. Chaîne Opérationnelle & Parcours Métier Complet",
      categoryEn: "AQUACULTURE PRODUCTION LIFECYCLE",
      categoryFr: "CYCLE DE PRODUCTION CONTINUE",
      objectiveEn: "Demonstrate the unified end-to-end aquaculture lifecycle connecting Broodstock, Larval, and Maritime Expedition.",
      objectiveFr: "Démontrer le cycle biologique complet reliant les géniteurs jusqu'à l'expédition en mer.",
      talkingPointsEn: [
        "Explain the 8-stage operational production workflow synthesized from the UNIMA Field Excel.",
        "Demonstrate automated quality safeguards: one-time editable locked survival baseline, locked origin return tank, and emergency biosafety quarantine.",
        "Use the top process stepper to jump through Broodstock Reception, Maturation %TN feeding, Spawning Induction, Larval Inception, Daily QC, Groupment, and Maritime Cold-Chain Dispatch.",
        "Show real-time propagation of biomass, counts, and genetic codes across all 13 facility tanks."
      ],
      talkingPointsFr: [
        "Présenter le cycle opérationnel en 8 étapes issu du fichier Excel métier UNIMA.",
        "Montrer les verrous de sécurité qualité : dénominateur invariable de survie, retour sécurisé au bac d'origine et protocole de biosécurité.",
        "Utiliser le bandeau supérieur pour naviguer entre Réception, Maturation %TN, Ponte, Ensemencement, Suivi, Regroupement et Expédition.",
        "Démontrer la propagation en temps réel des données biométriques sur l'ensemble des 13 bacs."
      ]
    },
    {
      stepNumber: 2,
      tabId: 'BROODSTOCK',
      icon: Fish,
      titleEn: "2. Broodstock Reception, Welfare Codes & Daily Maturation",
      titleFr: "2. Réception Géniteurs, Bien-être Animal & Maturation",
      categoryEn: "GENITOR REPRODUCTION",
      categoryFr: "REPRODUCTION & MATURATION",
      objectiveEn: "Demonstrate individual tagging, clinical welfare scoring (N_br, N_pa, N_q, C_pa, Rc, Mo), and %TN squid rations.",
      objectiveFr: "Présenter le baguage individuel, la grille bien-être animal et les rations de calamar %TN.",
      talkingPointsEn: [
        "Individual Identification: Show male (M_MG25.05_0001) and female (F_SG26.01_No_0001) eyetag tagging with silicone rings.",
        "Standardized Clinical Welfare Codes: Track gill necrosis (N_br), leg necrosis (N_pa), tail necrosis (N_q), broken legs (C_pa), broken rostrum (Rc), and soft shell (Mo).",
        "Mandatory Storeroom Link: Every reception transaction is cryptographically linked to fresh squid (INV-CALAMAR) inventory lots.",
        "Maturation Daily Matrix: Shows biometric charge density (kg/m³), %TN feeding rate, and daily gonad vitellogenesis distribution (Stages 1..4)."
      ],
      talkingPointsFr: [
        "Identification individuelle : Mâles et femelles bagués avec anneaux pédonculaires silicone de couleur.",
        "Grille clinique de bien-être : Nécrose branchie (N_br), patte (N_pa), queue (N_q), pattes cassées (C_pa), rostre (Rc), molle (Mo).",
        "Lien magasin obligatoire : Chaque transaction est liée au lot d'aliments Calamar frais.",
        "Matrice quotidienne de maturation : Charge biométrique, ration calculée %TN et répartition des stades gonadiques 1 à 4."
      ]
    },
    {
      stepNumber: 3,
      tabId: 'BROODSTOCK',
      icon: Fish,
      titleEn: "3. Master Female Broodstock Registry & Eyestalk Rings",
      titleFr: "3. Registre des Génitrices & Bagues Pédonculaires",
      categoryEn: "BIOLOGICAL ASSETS",
      categoryFr: "ACTIFS BIOLOGIQUES",
      objectiveEn: "Showcase individual shrimp identification, molt tracking, and lifetime spawning lineage.",
      objectiveFr: "Présenter l'identification individuelle par bague et l'historique des pontes.",
      talkingPointsEn: [
        "Explain individual identification: Each female has a coloured, numbered silicone ring on her eyestalk (e.g., Black-0001, Blue-0002).",
        "Highlight UNIMA Biological Mandate: No automatic retirement strictly based on spawn count; retention is governed by physical vitality under biologist authority.",
        "Filter by Stage 4 (spawning-ready females with full ovarian lobes).",
        "Click on any female to view her complete lifecycle: reception date, family pedigree, molt intervals, and cumulative eggs collected."
      ],
      talkingPointsFr: [
        "Identification individuelle : Chaque femelle porte une bague pédonculaire numérotée et colorée.",
        "Mandat biologique UNIMA : Pas de réforme automatique basée uniquement sur le nombre de pontes ; évaluation de la vitalité.",
        "Filtrer les femelles au Stade 4 prêtes pour la ponte ce soir.",
        "Cliquer sur une génitrice pour consulter son historique complet (mues, poids, pontes, pedigree)."
      ]
    },
    {
      stepNumber: 4,
      tabId: 'BROODSTOCK',
      icon: Sparkles,
      titleEn: "4. Evening Spawning Induction Wizard",
      titleFr: "4. Assistant de Déclenchement Nocturne des Pontes",
      categoryEn: "REPRODUCTIVE PROTOCOL",
      categoryFr: "PROTOCOLE REPRODUCTION",
      objectiveEn: "Walk through the 3-step sequential protocol from 19:00 selection to 05:00 morning outcome.",
      objectiveFr: "Parcourir le protocole séquentiel en 3 étapes de 19h00 à 05h00.",
      talkingPointsEn: [
        "Step 1 (19:00 Selection): Biologist selects a Stage 4 female and assigns her to an individual spawning tank (SP-01..04).",
        "Origin Tank Lock: The system locks the female's original maturation tank (e.g. BM1.1) as the mandatory return destination to avoid tank cross-contamination.",
        "Step 2 (Overnight Monitoring): Non-blocking inspection logs every 30-60 min (swimming behavior, spermatophore adherence, water aeration).",
        "Step 3 (05:00 Morning Outcome): Record Total Spawn (PT), Partial Spawn (PP), or No Spawn (NP). Enter post-spawn weight and use the built-in Volumetric Sampling Calculator to estimate collected eggs."
      ],
      talkingPointsFr: [
        "Étape 1 (Sélection 19h) : Choix d'une femelle Stade 4 et affectation au bac de ponte individuel.",
        "Verrouillage du bac d'origine : Le bac de maturation initial est verrouillé pour le retour afin d'éviter les contaminations.",
        "Étape 2 (Suivi nocturne) : Contrôles visuels toutes les 30-60 min (comportement, spermatophore).",
        "Étape 3 (Bilan matinal 05h) : Enregistrement PT, PP ou NP, pesée post-ponte et calcul volumétrique des œufs."
      ]
    },
    {
      stepNumber: 5,
      tabId: 'CALCULATORS',
      icon: Calculator,
      titleEn: "5. Scientific Feed Calculators (Algae, Artemia, BOM)",
      titleFr: "5. Calculateurs Scientifiques (Algues, Artemia, Rations BOM)",
      categoryEn: "NUTRITION & INVENTORY",
      categoryFr: "NUTRITION & STOCKS",
      objectiveEn: "Demonstrate precision dosage mathematics and automated inventory stock deductions.",
      objectiveFr: "Démontrer les calculs de dosage précis et la déduction automatique des stocks.",
      talkingPointsEn: [
        "Microalgae Calculator: Uses UNIMA standard formula Litres = (Target - Current) × Volume(m³) × 1000 / Culture Density to dose live Chaetoceros culture.",
        "Artemia Hatching Manager: Tracks 16h vs 20h decapsulation batches and monitors executive KPI: grams of dry cysts per million post-larvae produced (< 500g/M target for Label Rouge).",
        "Micropellet BOM Mixer: Custom formulate size-graded rations (S1 < 150µm, S2 150-250µm, S3 250-400µm), blends commercial feeds (Frippak, Gemma, Spiruline), and deducts stock via FIFO."
      ],
      talkingPointsFr: [
        "Calculateur Microalgues : Formule standard UNIMA pour doser le volume exact de culture vivante de Chaetoceros.",
        "Gestionnaire Artemia : Suivi des éclosions 16h/20h et de l'indicateur clé Label Rouge (< 500g kystes / million PL).",
        "Atelier Rations BOM : Formulation sur mesure par calibre larvaire avec déduction automatique FIFO."
      ]
    },
    {
      stepNumber: 6,
      tabId: 'LINEAGE',
      icon: GitFork,
      titleEn: "6. End-to-End Batch Lineage & Pedigree Traceability",
      titleFr: "6. Lignée & Traçabilité Complète des Lots",
      categoryEn: "COMPLIANCE & AUDIT",
      categoryFr: "CONFORMITÉ & AUDIT",
      objectiveEn: "Demonstrate full backwards and forwards traceability required by French Label Rouge certification.",
      objectiveFr: "Démontrer la traçabilité amont/aval complète exigée par le Label Rouge.",
      talkingPointsEn: [
        "Show the graphical ancestry chain: Wild Spawners ➔ Spawning Record ➔ Egg Batch ➔ Zoea/Mysis/PL stages ➔ Boat Dispatch.",
        "Click on any node in the lineage tree to view feed lots consumed, water quality averages, and parent genetic families.",
        "Explain that in case of any pond issue at Aqualma, auditors can trace any post-larvae back to the exact mother female and feed lot in under 30 seconds."
      ],
      talkingPointsFr: [
        "Arbre généalogique visuel : Géniteurs sauvages ➔ Ponte ➔ Oeufs ➔ Stades larvaires ➔ Expédition bateau.",
        "Cliquer sur un noeud pour inspecter les lots d'aliments consommés et les paramètres d'eau associés.",
        "Conformité Label Rouge : Possibilité de remonter d'un bassin de grossissement à la femelle mère en 30 secondes."
      ]
    },
    {
      stepNumber: 7,
      tabId: 'DISPATCH',
      icon: Ship,
      titleEn: "7. Maritime Boat Dispatch & Strict 10-Hour SLA",
      titleFr: "7. Expédition Bateau & Suivi SLA 10 Heures",
      categoryEn: "LOGISTICS & COLD CHAIN",
      categoryFr: "LOGISTIQUE & CHAÎNE DU FROID",
      objectiveEn: "Present sea transport monitoring, density compliance (< 10g/L), and receiver count reconciliation.",
      objectiveFr: "Présenter le suivi en mer, la densité d'emballage (< 10g/L) et la réconciliation.",
      talkingPointsEn: [
        "Pre-Dawn Harvesting & mg Weighing: Show individual Post-Larvae average weight recorded in milligrams (8.5 mg/PL).",
        "Cold-Chain Packing Chronometer: Tracks packing start (03:30), packing end (05:00), and calculates packing duration (1.5 hours).",
        "10-Hour SLA Countdown: Packing-to-stocking deadline is strictly enforced with live countdown and breach alerts to maintain post-larvae survival.",
        "Packaging Density: Enforces < 10 g/L (current seed shows compliant 7.8 g/L with 840,000 PL across 84 oxygenated boxes).",
        "Handover Reconciliation: Allows the farm manager at the arrival dock to either 'Accept' the dispatched count or log a variance 'Dispute'."
      ],
      talkingPointsFr: [
        "Récolte matinale & pesée en mg : Poids individuel moyen enregistré en milligrammes (8.5 mg/PL).",
        "Chronomètre de conditionnement : Suivi début (03h30), fin (05h00) et calcul de durée (1.5h).",
        "Compte à rebours SLA 10h : Alerte en cas de dépassement pour garantir le taux de survie des post-larves.",
        "Densité de transport : Respect du seuil < 10 g/L (7.8 g/L actuel pour 840 000 PL en 84 caisses oxygénées).",
        "Réconciliation à quai : Validation du comptage par le responsable de ferme ou déclaration de litige avec justificatif."
      ]
    },
    {
      stepNumber: 8,
      tabId: 'CONTROL_TOWER',
      icon: Tv,
      titleEn: "8. Operations Control Tower & Governed AI Assistant",
      titleFr: "8. Tour de Contrôle TV & Assistant IA Gouverné",
      categoryEn: "EXECUTIVE OVERSIGHT",
      categoryFr: "SUPERVISION DE DIRECTION",
      objectiveEn: "Showcase the facility wallboard display and natural-language telemetry intelligence.",
      objectiveFr: "Présenter le tableau de bord mural et l'assistant IA en langage naturel.",
      talkingPointsEn: [
        "Designed for large wall screens in the Director's office or Control Room.",
        "Aggregates live biomass across all tanks, critical active alarms, and field tablet fleet connection status.",
        "Governed AI Assistant (Azure Claude / OpenAI): Biologists and managers can query system data in plain English or French (e.g., 'Summarize water quality anomalies today', 'Which females are ready to spawn tonight?')."
      ],
      talkingPointsFr: [
        "Affichage conçu pour écran TV mural dans le bureau de direction ou la salle de contrôle.",
        "Agrégation de la biomasse totale, alertes actives et état de la flotte de tablettes terrain.",
        "Assistant IA gouverné : Requêtes en langage naturel (anglais/français) sur les paramètres et l'état des géniteurs."
      ]
    }
  ];

  const currentStepData = demoSteps[selectedStep];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-ocean-700 via-ocean-800 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white border border-white/20">
              <BookOpen className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-cyan-400 text-slate-900">
                  {language === 'en' ? "EXECUTIVE DEMO SCRIPT" : "GUIDE DE DÉMONSTRATION"}
                </span>
                <span className="text-xs text-ocean-200">
                  UNIMA Madagascar AMS
                </span>
              </div>
              <h2 className="text-lg font-bold text-white mt-0.5">
                {language === 'en' ? "Complete End-to-End Application Workflow" : "Workflow Applicatif Complet de Bout en Bout"}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body: Left Step Navigation + Right Step Detail */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
          {/* Left Step Roster */}
          <div className="w-full md:w-80 border-r border-slate-200 bg-slate-50/60 p-3 overflow-y-auto space-y-1.5 flex-shrink-0">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 px-3 py-1 block">
              {language === 'en' ? "DEMO STAGES (8 STEPS)" : "ÉTAPES DU SCÉNARIO (8)"}
            </span>

            {demoSteps.map((step, idx) => {
              const StepIcon = step.icon;
              const isSelected = selectedStep === idx;
              const isCurrentTab = activeTab === step.tabId;

              return (
                <button
                  key={step.stepNumber}
                  onClick={() => setSelectedStep(idx)}
                  className={`w-full text-left p-3 rounded-2xl transition-all border flex items-start space-x-3 ${
                    isSelected
                      ? 'bg-white border-ocean-400 shadow-md ring-1 ring-ocean-200'
                      : 'border-transparent hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 font-bold text-xs ${
                    isSelected ? 'bg-ocean-600 text-white' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {step.stepNumber}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-ocean-600 block">
                        {language === 'en' ? step.categoryEn : step.categoryFr}
                      </span>
                      {isCurrentTab && (
                        <span className="text-[9px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded-full">
                          {language === 'en' ? "On Screen" : "À l'écran"}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-slate-900 block truncate mt-0.5">
                      {language === 'en' ? step.titleEn : step.titleFr}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Step Presentation Details */}
          <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-ocean-600 px-2 py-0.5 bg-ocean-50 rounded-md border border-ocean-200">
                  {language === 'en' ? currentStepData.categoryEn : currentStepData.categoryFr} • Stage {currentStepData.stepNumber} / 8
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-1">
                  {language === 'en' ? currentStepData.titleEn : currentStepData.titleFr}
                </h3>
              </div>

              {/* Jump to Screen Button */}
              <button
                onClick={() => {
                  onNavigateToTab(currentStepData.tabId);
                  onClose();
                }}
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-ocean-600 hover:bg-ocean-700 text-white shadow-md shadow-ocean-600/20 transition-all self-start sm:self-auto"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>
                  {language === 'en' ? "Jump to This Screen in App" : "Ouvrir Cet Écran"}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Objective Box */}
            <div className="p-4 bg-ocean-50/60 rounded-2xl border border-ocean-100 text-xs text-ocean-950 flex items-start space-x-3">
              <Sparkles className="w-4 h-4 text-ocean-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block uppercase text-[10px] tracking-wider text-ocean-700 mb-0.5">
                  {language === 'en' ? "Executive Demo Objective" : "Objectif de Démonstration"}
                </span>
                <span>
                  {language === 'en' ? currentStepData.objectiveEn : currentStepData.objectiveFr}
                </span>
              </div>
            </div>

            {/* Step-by-Step Talking Points & Instructions */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {language === 'en' ? "What to Explain & Click During the Demo:" : "Ce qu'il faut expliquer et cliquer :"}
              </h4>

              <div className="space-y-2.5">
                {(language === 'en' ? currentStepData.talkingPointsEn : currentStepData.talkingPointsFr).map((pt, pIdx) => (
                  <div key={pIdx} className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-start space-x-3 text-xs text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{pt}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Navigation within Modal */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                disabled={selectedStep === 0}
                onClick={() => setSelectedStep(s => Math.max(0, s - 1))}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {language === 'en' ? "← Previous Stage" : "← Étape Précédente"}
              </button>

              <span className="text-xs font-mono font-bold text-slate-400">
                {selectedStep + 1} / {demoSteps.length}
              </span>

              <button
                disabled={selectedStep === demoSteps.length - 1}
                onClick={() => setSelectedStep(s => Math.min(demoSteps.length - 1, s + 1))}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-ocean-700 bg-ocean-50 hover:bg-ocean-100 border border-ocean-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {language === 'en' ? "Next Stage →" : "Étape Suivante →"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
