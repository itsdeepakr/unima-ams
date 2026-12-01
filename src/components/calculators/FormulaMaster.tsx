// UNIMA Madagascar AMS
// Formula Master Module — Complete Directory of Operational Mathematics, Algorithms, and Biometric Formulas
// Covers all mathematical engines across Broodstock, Larval Rearing, Live Feeds, Logistics, and Quality Control

import React, { useState } from 'react';
import { useLanguage } from '../../utils/LanguageContext';
import { 
  Calculator, 
  Fish, 
  Droplets, 
  Scale, 
  Activity, 
  FlaskConical, 
  Ship, 
  Sparkles, 
  Search, 
  Filter, 
  CheckCircle2, 
  AlertTriangle, 
  BookOpen, 
  Code2, 
  Layers, 
  Lock, 
  ShieldCheck, 
  ArrowRight,
  TrendingUp,
  Percent,
  Compass
} from 'lucide-react';

export interface AquacultureFormula {
  id: string;
  category: 'BROODSTOCK' | 'LARVAL' | 'FEEDS' | 'LOGISTICS' | 'BIOSECURITY';
  name: string;
  nameFr: string;
  formulaLatex: string;
  formulaCode: string;
  variables: { symbol: string; name: string; unit: string; description: string }[];
  useCase: string;
  useCaseFr: string;
  operationalTolerances: string;
  safeguard: string;
  moduleLink: string;
  interactiveDemo?: {
    inputs: { key: string; label: string; defaultValue: number; unit: string; step?: number }[];
    calculate: (inputs: Record<string, number>) => { value: string | number; unit: string; interpretation: string };
  };
}

export const FORMULA_CATALOG: AquacultureFormula[] = [
  // 1. BROODSTOCK & MATURATION
  {
    id: 'form-biomass-charge',
    category: 'BROODSTOCK',
    name: 'Broodstock Biomass Stocking Density',
    nameFr: 'Charge de Densité Biomasse Géniteurs',
    formulaLatex: 'C = \\frac{N_m \\cdot \\bar{W}_m + N_f \\cdot \\bar{W}_f}{1000 \\cdot V_{tank}}',
    formulaCode: 'Biomass_Charge (kg/m³) = ((Males * W_m + Females * W_f) / 1000) / Tank_Volume_m3',
    variables: [
      { symbol: 'N_m, N_f', name: 'Male & Female Population', unit: 'individuals', description: 'Headcount of active genitors in the tank' },
      { symbol: 'W_m, W_f', name: 'Average Body Weight', unit: 'grams (g)', description: 'Biometric weighed average per sex' },
      { symbol: 'V_tank', name: 'Tank Water Volume', unit: 'm³', description: 'Effective operational volume (e.g. 50 m³)' }
    ],
    useCase: 'Prevents spatial crowding, stress, aggression, and physical damage among Penaeus monodon genitors during conditioning.',
    useCaseFr: 'Empêche la promiscuité, le stress, l\'agressivité et l\'abrasion physique des géniteurs Penaeus monodon en maturation.',
    operationalTolerances: 'Strict threshold: Must remain < 0.50 kg/m³ for adult broodstock.',
    safeguard: 'System blocks genitor transfer if calculated destination biomass exceeds 0.50 kg/m³.',
    moduleLink: 'BROODSTOCK (Maturation Matrix & Tank Board)',
    interactiveDemo: {
      inputs: [
        { key: 'males', label: 'Male Genitors (#)', defaultValue: 30, unit: 'males' },
        { key: 'wm', label: 'Male Avg Weight', defaultValue: 95, unit: 'g', step: 1 },
        { key: 'females', label: 'Female Genitors (#)', defaultValue: 35, unit: 'females' },
        { key: 'wf', label: 'Female Avg Weight', defaultValue: 135, unit: 'g', step: 1 },
        { key: 'volume', label: 'Tank Volume', defaultValue: 50, unit: 'm³', step: 1 }
      ],
      calculate: (inputs) => {
        const totalKg = (inputs.males * inputs.wm + inputs.females * inputs.wf) / 1000;
        const charge = totalKg / inputs.volume;
        const valid = charge <= 0.50;
        return {
          value: charge.toFixed(3),
          unit: 'kg/m³',
          interpretation: valid ? 'Compliant (< 0.50 kg/m³)' : 'EXCEEDED THRESHOLD (> 0.50 kg/m³)'
        };
      }
    }
  },
  {
    id: 'form-squid-ration',
    category: 'BROODSTOCK',
    name: '[Phase 2 / Reference] Fresh Food Ration (%TN)',
    nameFr: '[Phase 2 / Référence] Ration Alimentaire (%TN)',
    formulaLatex: 'R_{feed} = B_{total} \\cdot \\left(\\frac{\\%TN}{100}\\right) \\cdot M_{leftover}',
    formulaCode: 'Ration_kg = Total_Biomass_kg * (%TN / 100) * Leftover_Multiplier',
    variables: [
      { symbol: 'B_total', name: 'Tank Total Biomass', unit: 'kg', description: 'Calculated living shrimp mass in tank' },
      { symbol: '%TN', name: 'Target Nutrition Percentage', unit: '% / day', description: 'Prescribed feeding rate (typically 8.0% to 12.0%)' },
      { symbol: 'M_leftover', name: 'Leftover Multiplier', unit: 'ratio', description: 'Score 0 (1.25x), Score 1 (1.0x), Score 2 (0.75x), Score 3 (0.50x)' }
    ],
    useCase: 'Calculates the exact daily fresh food ration (frozen squid / polychaete worms) divided across the 4-hour feeding schedule.',
    useCaseFr: 'Détermine la ration quotidienne d\'aliment frais (calamar / vers polychètes) répartie sur les créneaux de 4 heures.',
    operationalTolerances: 'Nominal 10.0% to 12.0% biomass daily; auto-adjusted based on bottom leftovers.',
    safeguard: 'Prevents excess feed accumulation that degrades water quality and causes Vibrio proliferation.',
    moduleLink: 'BROODSTOCK & TABLET (4-Hour Feeding Schedule)',
    interactiveDemo: {
      inputs: [
        { key: 'biomass', label: 'Total Biomass', defaultValue: 7.575, unit: 'kg', step: 0.1 },
        { key: 'tn', label: 'Prescribed %TN', defaultValue: 10.5, unit: '%', step: 0.5 },
        { key: 'score', label: 'Prior Leftover Score (0-3)', defaultValue: 0, unit: 'score', step: 1 }
      ],
      calculate: (inputs) => {
        let mult = 1.0;
        if (inputs.score === 0) mult = 1.25;
        else if (inputs.score === 1) mult = 1.0;
        else if (inputs.score === 2) mult = 0.75;
        else mult = 0.5;
        const ration = (inputs.biomass * (inputs.tn / 100)) * mult;
        return {
          value: ration.toFixed(3),
          unit: 'kg / day',
          interpretation: `Multiplier ×${mult} (${(ration / 6).toFixed(3)} kg per 4h slot)`
        };
      }
    }
  },
  {
    id: 'form-volumetric-egg-harvest',
    category: 'BROODSTOCK',
    name: 'Volumetric Egg Spawning Harvest Count',
    nameFr: 'Évaluation Volumétrique de Récolte des Œufs',
    formulaLatex: 'E_{total} = \\left(\\frac{1}{n} \\sum_{i=1}^n c_i\\right) \\cdot V_{harvest}',
    formulaCode: 'Total_Eggs = (Sum(Sample_Counts) / n_samples) * (Harvest_Volume_L * 1000)',
    variables: [
      { symbol: 'c_i', name: 'Subsample Egg Count', unit: 'eggs / mL', description: 'Microscopic counter count in 1 mL aliquot' },
      { symbol: 'n', name: 'Number of Replicates', unit: 'count', description: 'Triplicate sampling (n = 3 or 5)' },
      { symbol: 'V_harvest', name: 'Collector Total Volume', unit: 'liters (L)', description: 'Calibrated hatching/egg tub volume' }
    ],
    useCase: 'Accurately estimates egg yield per individual spawning tub without subjecting delicate embryos to mechanical stress.',
    useCaseFr: 'Estime avec précision la ponte dans chaque bac individuel sans stress mécanique pour les embryons.',
    operationalTolerances: 'Co-efficient of variation between triplicate samples must be < 10%.',
    safeguard: 'Detects partial spawns vs complete vitelline releases; triggers spawner recovery routing.',
    moduleLink: 'BROODSTOCK (Spawning Protocol & Wizard)',
    interactiveDemo: {
      inputs: [
        { key: 's1', label: 'Aliquot 1 (1 mL)', defaultValue: 520, unit: 'eggs' },
        { key: 's2', label: 'Aliquot 2 (1 mL)', defaultValue: 560, unit: 'eggs' },
        { key: 's3', label: 'Aliquot 3 (1 mL)', defaultValue: 540, unit: 'eggs' },
        { key: 'volume', label: 'Collection Water Volume', defaultValue: 1000, unit: 'liters' }
      ],
      calculate: (inputs) => {
        const avg = (inputs.s1 + inputs.s2 + inputs.s3) / 3;
        const total = Math.round(avg * inputs.volume);
        return {
          value: total.toLocaleString('fr-FR'),
          unit: 'eggs',
          interpretation: `Mean: ${Math.round(avg)} eggs/mL in ${inputs.volume} L`
        };
      }
    }
  },

  // 2. LARVAL REARING & METAMORPHOSIS
  {
    id: 'form-locked-survival-baseline',
    category: 'LARVAL',
    name: 'Immutable Survival Rate Baseline Engine',
    nameFr: 'Taux de Survie à Dénominateur Fixe Invariable',
    formulaLatex: 'S_t (\\%) = \\frac{N_t}{D_0} \\cdot 100 \\quad \\text{where } D_0 = \\text{const}',
    formulaCode: 'Survival_Pct = (Current_Estimated_Stock / Locked_Day2_Baseline) * 100',
    variables: [
      { symbol: 'N_t', name: 'Estimated Larval Population on Day t', unit: 'larvae', description: 'Volumetric droplet count extrapolation' },
      { symbol: 'D_0', name: 'Locked Day 2 Inception Denominator', unit: 'larvae', description: 'Initial J1 stocking count (immutable)' }
    ],
    useCase: 'Ensures absolute biological integrity in survival tracking by eliminating denominator inflation or arbitrary resetting across Zoea, Mysis, and PL stages.',
    useCaseFr: 'Garantit l\'intégrité biologique en interdisant le gonflement artificiel ou la réinitialisation du dénominateur.',
    operationalTolerances: 'Expected survival: Zoea to Mysis > 85%; Zoea to PL > 65%.',
    safeguard: 'Denominator is locked permanently upon inception and can never be modified by operators.',
    moduleLink: 'LARVAL (Larval Daily Matrix & Inception Console)',
    interactiveDemo: {
      inputs: [
        { key: 'baseline', label: 'Locked Inception Count (D0)', defaultValue: 1850000, unit: 'larvae', step: 50000 },
        { key: 'current', label: 'Current Estimated Count (Nt)', defaultValue: 1420000, unit: 'larvae', step: 10000 }
      ],
      calculate: (inputs) => {
        const pct = (inputs.current / inputs.baseline) * 100;
        return {
          value: pct.toFixed(2),
          unit: '%',
          interpretation: pct >= 70 ? 'Normal High Survival' : pct >= 50 ? 'Moderate Depletion' : 'ALERT: Survival Below Threshold'
        };
      }
    }
  },
  {
    id: 'form-volumetric-droplet-ammf',
    category: 'LARVAL',
    name: 'Microscopic AM/M/F Motility & Health Score',
    nameFr: 'Score Microscopique de Motilité AM/M/F',
    formulaLatex: 'H_{score} = \\frac{AM}{AM + M + F} \\cdot 100',
    formulaCode: 'Health_Score (%) = (Active_Motile / (Active_Motile + Moribund + Fixed_Dead)) * 100',
    variables: [
      { symbol: 'AM', name: 'Active Motile Larvae', unit: 'count', description: 'Vigorous swimming, strong setae motion, positive phototaxis' },
      { symbol: 'M', name: 'Moribund Larvae', unit: 'count', description: 'Weak circular movement, passive sinking, no evasive response' },
      { symbol: 'F', name: 'Fixed / Dead Larvae', unit: 'count', description: 'Opaque, non-moving, benthic precipitate' }
    ],
    useCase: 'Rapid morning microscope droplet check to assess cohort physiological vitality before daily feeding or water renewal.',
    useCaseFr: 'Contrôle matinal au microscope pour vérifier la vitalité physiologique avant nourrissage ou renouvellement.',
    operationalTolerances: 'Health score must be > 90%. Scores < 80% trigger immediate water renewal and veterinary inspection.',
    safeguard: 'Automated notification to quality manager when moribund fraction exceeds 10%.',
    moduleLink: 'LARVAL & TABLET (Volumetric Droplet Sampling)',
    interactiveDemo: {
      inputs: [
        { key: 'am', label: 'Active Motile (AM)', defaultValue: 94, unit: 'larvae' },
        { key: 'm', label: 'Moribund (M)', defaultValue: 4, unit: 'larvae' },
        { key: 'f', label: 'Fixed / Dead (F)', defaultValue: 2, unit: 'larvae' }
      ],
      calculate: (inputs) => {
        const total = inputs.am + inputs.m + inputs.f;
        const score = total > 0 ? (inputs.am / total) * 100 : 100;
        return {
          value: score.toFixed(1),
          unit: '%',
          interpretation: score >= 90 ? 'Grade A Vigorous Cohort' : 'Biosecurity Warning: Check Water & Pathogens'
        };
      }
    }
  },
  {
    id: 'form-nursery-groupment-baseline',
    category: 'LARVAL',
    name: 'Nursery Groupment Summed Baseline & Age Delta',
    nameFr: 'Dénominateur Cumulé et Écart d\'Âge de Groupement',
    formulaLatex: '\\Delta_{age} = |A_1 - A_2| \\le 2 \\quad \\text{and} \\quad D_{nursery} = \\sum_{k=1}^m D_{0,k}',
    formulaCode: 'Age_Delta = Abs(Age_1 - Age_2) <= 2 days; Grouped_Baseline = Sum(Locked_D0_k)',
    variables: [
      { symbol: 'A_1, A_2', name: 'Cohort Chronological Ages', unit: 'days (d)', description: 'Days post-spawning of tanks to merge' },
      { symbol: 'D_0,k', name: 'Source Tank Locked Baselines', unit: 'larvae', description: 'Locked inception denominators of grouped tanks' }
    ],
    useCase: 'Validates that post-larvae tanks grouped into nursery batteries are biologically compatible and recalculates the combined survival denominator.',
    useCaseFr: 'Valide la compatibilité d\'âge des bacs groupés en nurserie et recalcule le dénominateur de survie combiné.',
    operationalTolerances: 'Age delta must strictly be <= 2 days to prevent cannibalism by older PL cohorts.',
    safeguard: 'System enforces G-flag batch tag minting (YYYY_MM/QUALITY/G/XXXX) and preserves maternal lineage links.',
    moduleLink: 'LARVAL (Nursery Groupment Wizard & G-Flag Transfer)',
    interactiveDemo: {
      inputs: [
        { key: 'age1', label: 'Tank EL_01 Age', defaultValue: 12, unit: 'days' },
        { key: 'base1', label: 'EL_01 Locked Baseline', defaultValue: 1850000, unit: 'larvae', step: 50000 },
        { key: 'age2', label: 'Tank EL_02 Age', defaultValue: 13, unit: 'days' },
        { key: 'base2', label: 'EL_02 Locked Baseline', defaultValue: 1900000, unit: 'larvae', step: 50000 }
      ],
      calculate: (inputs) => {
        const delta = Math.abs(inputs.age1 - inputs.age2);
        const valid = delta <= 2;
        const sumBase = inputs.base1 + inputs.base2;
        return {
          value: sumBase.toLocaleString('fr-FR'),
          unit: 'larvae (D_nursery)',
          interpretation: valid ? `Age delta ${delta}d is Conform (<= 2d). Valid for groupment.` : `REJECTED: Age delta ${delta}d exceeds 2-day limit!`
        };
      }
    }
  },

  // 3. LIVE FEED CALCULATORS
  {
    id: 'form-microalgae-dosage',
    category: 'FEEDS',
    name: 'Microalgae Photobioreactor Harvest Dosage',
    nameFr: 'Dosage de Récolte Microalgues Photobioréacteur',
    formulaLatex: 'V_{algae} = \\frac{\\max(0, C_{target} - C_{tank}) \\cdot V_{tank} \\cdot 1000}{C_{bioreactor}}',
    formulaCode: 'Litres_Algae = ((Target_c_ml - Current_c_ml) * Tank_m3 * 1000) / Bioreactor_c_ml',
    variables: [
      { symbol: 'C_target', name: 'Target Microalgae Concentration', unit: 'cells / mL', description: 'Optimal diet density (e.g. 80 000 c/mL for Zoea)' },
      { symbol: 'C_tank', name: 'Current Residual Concentration', unit: 'cells / mL', description: 'Microscope hemocytometer cell count in tank' },
      { symbol: 'V_tank', name: 'Larval Tank Volume', unit: 'm³', description: 'Water volume in rearing tank (e.g. 12 m³)' },
      { symbol: 'C_bioreactor', name: 'Culture Drum Density', unit: 'cells / mL', description: 'Concentration in pure algae photobioreactor (e.g. 2.5M c/mL)' }
    ],
    useCase: 'Calculates the exact liters of concentrated live Chaetoceros muelleri culture to pump into larval rearing tanks.',
    useCaseFr: 'Calcule les litres exacts de culture concentrée de Chaetoceros muelleri à injecter dans les bacs larvaires.',
    operationalTolerances: 'Maintain rearing tanks at 70 000 – 90 000 cells/mL during Zoea stages.',
    safeguard: 'Prevents larval starvation while avoiding water fouling from over-dosing live microalgae.',
    moduleLink: 'CALCULATORS (Microalgae Dosage Calculator)',
    interactiveDemo: {
      inputs: [
        { key: 'target', label: 'Target Cell Count', defaultValue: 80000, unit: 'cells/mL', step: 5000 },
        { key: 'current', label: 'Current Tank Reading', defaultValue: 25000, unit: 'cells/mL', step: 5000 },
        { key: 'vol', label: 'Tank Volume', defaultValue: 12, unit: 'm³', step: 1 },
        { key: 'density', label: 'Bioreactor Density', defaultValue: 2500000, unit: 'cells/mL', step: 100000 }
      ],
      calculate: (inputs) => {
        const deficit = Math.max(0, inputs.target - inputs.current);
        const liters = (deficit * inputs.vol * 1000) / inputs.density;
        return {
          value: liters.toFixed(1),
          unit: 'Liters',
          interpretation: `Deficit: ${deficit.toLocaleString()} c/mL across ${inputs.vol} m³`
        };
      }
    }
  },
  {
    id: 'form-artemia-hatching-yield',
    category: 'FEEDS',
    name: 'Artemia Hatching Yield & Nauplii Biomass',
    nameFr: 'Rendement d\'Éclosion Artemia et Biomasse Nauplii',
    formulaLatex: 'N_{nauplii} = W_{cysts} \\cdot 1000 \\cdot Y_{grade} \\cdot \\left(\\frac{H_{\\%}}{100}\\right)',
    formulaCode: 'Total_Nauplii = Cysts_kg * 1000 * Cysts_Per_Gram * (Hatch_Pct / 100)',
    variables: [
      { symbol: 'W_cysts', name: 'Cyst Dry Weight', unit: 'kg', description: 'Input quantity of dry cysts incubated' },
      { symbol: 'Y_grade', name: 'Cyst Specific Grade', unit: 'cysts / g', description: 'Standard (240 000 / g) vs Sep-Art (280 000 / g)' },
      { symbol: 'H_%', name: 'Hatching Percentage', unit: '%', description: '24-hour incubation hatching rate (e.g. 85%)' }
    ],
    useCase: 'Calculates live Artemia nauplii yield from incubation cones to meet larval demand from Mysis 2 through PL6.',
    useCaseFr: 'Estime le nombre de nauplii vivants obtenus en cônes d\'incubation pour couvrir les besoins des stades Mysis 2 à PL6.',
    operationalTolerances: 'Sep-Art cysts require 24h incubation at 28-30°C and 25-30 PSU salinity.',
    safeguard: 'Magnetic separation efficiency must exceed 98% to prevent empty cyst shell ingestion and intestinal blockages.',
    moduleLink: 'CALCULATORS (Artemia Hatching Manager)',
    interactiveDemo: {
      inputs: [
        { key: 'weight', label: 'Cysts Weight', defaultValue: 2.5, unit: 'kg', step: 0.5 },
        { key: 'cpg', label: 'Cyst Count per Gram', defaultValue: 280000, unit: 'cysts/g', step: 10000 },
        { key: 'hatch', label: 'Hatching Rate', defaultValue: 88, unit: '%', step: 1 }
      ],
      calculate: (inputs) => {
        const total = inputs.weight * 1000 * inputs.cpg * (inputs.hatch / 100);
        const millions = total / 1000000;
        return {
          value: `${millions.toFixed(2)} M`,
          unit: 'nauplii',
          interpretation: `Sep-Art magnetic harvest: ${Math.round(total).toLocaleString('fr-FR')} nauplii`
        };
      }
    }
  },
  {
    id: 'form-micropellet-bom-fifo',
    category: 'FEEDS',
    name: 'Micropellet Bill of Materials (BOM) & FIFO Deduction',
    nameFr: 'Nomenclature Granulés (BOM) et Déduction FIFO',
    formulaLatex: 'W_{ingredient, i} = W_{batch} \\cdot \\left(\\frac{P_i}{100}\\right) \\quad \\text{where } \\sum P_i = 100\\%',
    formulaCode: 'Ingredient_Weight_kg = Total_Batch_kg * (Ingredient_Percentage / 100)',
    variables: [
      { symbol: 'W_batch', name: 'Target Batch Weight', unit: 'kg', description: 'Total quantity of mixed custom feed to formulate' },
      { symbol: 'P_i', name: 'Recipe Fraction', unit: '%', description: 'Proportion of Frippak, Gemma Micro, and Spirulina powder' }
    ],
    useCase: 'Formulates stage-tailored micro-encapsulated diets by particle size (S1 <150µm, S2 150-250µm, S3 250-400µm) and deducts raw stock via FIFO.',
    useCaseFr: 'Formule des mélanges sur mesure par calibre (S1, S2, S3) avec déduction FIFO des lots d\'ingrédients en stock.',
    operationalTolerances: 'Batch mix accuracy must be within +/- 0.01 kg on precision digital scales.',
    safeguard: 'Prevents expired ingredient usage and generates traceable custom mixed feed lot codes.',
    moduleLink: 'CALCULATORS (Micropellet Custom Mixing BOM)',
    interactiveDemo: {
      inputs: [
        { key: 'batchKg', label: 'Batch Output Goal', defaultValue: 10.0, unit: 'kg', step: 1 },
        { key: 'frippak', label: 'Frippak %', defaultValue: 50, unit: '%' },
        { key: 'gemma', label: 'Gemma %', defaultValue: 30, unit: '%' },
        { key: 'spirulina', label: 'Spirulina %', defaultValue: 20, unit: '%' }
      ],
      calculate: (inputs) => {
        const fKg = inputs.batchKg * (inputs.frippak / 100);
        const gKg = inputs.batchKg * (inputs.gemma / 100);
        const sKg = inputs.batchKg * (inputs.spirulina / 100);
        return {
          value: `${inputs.batchKg} kg Mix`,
          unit: 'lot',
          interpretation: `Frippak: ${fKg}kg • Gemma: ${gKg}kg • Spirulina: ${sKg}kg`
        };
      }
    }
  },

  // 4. BIOSECURITY & LAB
  {
    id: 'form-microbiology-yg-ratio',
    category: 'BIOSECURITY',
    name: 'TCBS Agar Vibrio Colony Safety Ratio (Y/G)',
    nameFr: 'Ratio de Sécurité Colonies Vibrio TCBS (Y/G)',
    formulaLatex: 'R_{Y/G} = \\frac{CFU_{Yellow}}{CFU_{Green}} \\quad \\text{Threshold: } R_{Y/G} > 10.0',
    formulaCode: 'Ratio_YG = Yellow_Colonies / Green_Colonies; Is_Safe = Ratio_YG > 10.0',
    variables: [
      { symbol: 'CFU_Yellow', name: 'Yellow Colonies (V. alginolyticus)', unit: 'CFU / mL', description: 'Sucrose-fermenting, beneficial/benign marine Vibrio' },
      { symbol: 'CFU_Green', name: 'Green Colonies (V. parahaemolyticus)', unit: 'CFU / mL', description: 'Opportunistic pathogen associated with early mortality' }
    ],
    useCase: 'Evaluates sanitary safety of rearing water and larval tissue before authorizing tank transfers or maritime dispatch.',
    useCaseFr: 'Évalue la conformité sanitaire de l\'eau et des larves avant tout transfert ou expédition bateau.',
    operationalTolerances: 'Mandatory standard: Y/G ratio must strictly be > 10.0. If green colonies > 50 CFU/mL, alert is triggered.',
    safeguard: 'System locks tank transfers automatically if green colonies breach threshold or Y/G ratio falls below 10.',
    moduleLink: 'LAB (Microbiology Lab & TCBS Screening)',
    interactiveDemo: {
      inputs: [
        { key: 'yellow', label: 'Yellow Colonies (CFU/mL)', defaultValue: 1200, unit: 'CFU/mL', step: 50 },
        { key: 'green', label: 'Green Colonies (CFU/mL)', defaultValue: 35, unit: 'CFU/mL', step: 5 }
      ],
      calculate: (inputs) => {
        const ratio = inputs.green > 0 ? inputs.yellow / inputs.green : 999;
        const safe = ratio >= 10.0 && inputs.green <= 50;
        return {
          value: `${ratio.toFixed(1)} : 1`,
          unit: 'Y/G Ratio',
          interpretation: safe ? 'SAFE: Sanitary Gate Passed (Y/G > 10)' : 'CRITICAL ALERT: Pathogen Gate Failed! Tank Locked.'
        };
      }
    }
  },

  // 5. LOGISTICS & MARITIME TRANSIT
  {
    id: 'form-cold-chain-sla-chronometer',
    category: 'LOGISTICS',
    name: 'Maritime Transport 10-Hour SLA & Density',
    nameFr: 'SLA Transit Maritime 10 Heures & Densité d\'Emballage',
    formulaLatex: 'T_{rem} = 10.0 - \\left(\\frac{t_{now} - t_{depart}}{3600}\\right) \\quad \\text{and} \\quad D_{pack} = \\frac{N_{PL} \\cdot \\bar{W}_{PL}}{1000 \\cdot V_{water}}',
    formulaCode: 'Hours_Remaining = 10.0 - (Elapsed_Seconds / 3600); Packing_Density = (Total_PL * W_mg / 1000000) / Water_L',
    variables: [
      { symbol: 'T_rem', name: 'SLA Countdown Remaining', unit: 'hours', description: 'Time remaining before cold-chain SLA breach' },
      { symbol: 'N_PL', name: 'Total Post-Larvae Shipped', unit: 'individuals', description: 'Count verified at harvest' },
      { symbol: 'W_PL', name: 'Individual Weight', unit: 'milligrams (mg)', description: 'Precision micro-weighing (e.g. 11.8 mg at PL6)' },
      { symbol: 'V_water', name: 'Transport Water Volume', unit: 'liters (L)', description: 'Total seawater across oxygenated transport boxes' }
    ],
    useCase: 'Monitors vessel transit across the Mozambique Channel to Aqualma grow-out ponds, ensuring post-larvae arrival within vitality limits.',
    useCaseFr: 'Suit le transit maritime vers les bassins d\'Aqualma, garantissant l\'arrivée des post-larves dans les limites physiologiques.',
    operationalTolerances: 'Maximum dock-to-dock transit duration: 10.0 hours. Packing biomass density: strictly < 10.0 g/L.',
    safeguard: 'Active color-coded countdown warning in logistics console; triggers dock emergency crew standby if transit approaches 8 hours.',
    moduleLink: 'DISPATCH (Maritime Dispatch & 10h SLA Chronometer)',
    interactiveDemo: {
      inputs: [
        { key: 'elapsed', label: 'Transit Hours Elapsed', defaultValue: 6.5, unit: 'hours', step: 0.5 },
        { key: 'plCount', label: 'PL Shipped Count', defaultValue: 840000, unit: 'PL', step: 20000 },
        { key: 'avgMg', label: 'PL Individual Weight', defaultValue: 11.8, unit: 'mg', step: 0.2 },
        { key: 'liters', label: 'Transport Water Volume', defaultValue: 1260, unit: 'liters', step: 50 }
      ],
      calculate: (inputs) => {
        const remaining = Math.max(0, 10.0 - inputs.elapsed);
        const totalGrams = (inputs.plCount * inputs.avgMg) / 1000;
        const densityGPerL = totalGrams / inputs.liters;
        const conform = remaining > 0 && densityGPerL < 10.0;
        return {
          value: `${remaining.toFixed(1)} h remaining`,
          unit: 'SLA Clock',
          interpretation: conform ? `Conform: Density ${densityGPerL.toFixed(1)} g/L (< 10 g/L)` : 'SLA OR DENSITY VIOLATION'
        };
      }
    }
  }
];

export const FormulaMaster: React.FC = () => {
  const { language } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFormulaId, setActiveFormulaId] = useState<string>(FORMULA_CATALOG[0].id);

  // Filter formulas
  const filteredFormulas = FORMULA_CATALOG.filter(f => {
    const matchesCategory = selectedCategory === 'ALL' || f.category === selectedCategory;
    const matchesSearch = 
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.nameFr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.formulaCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.useCase.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const activeFormula = FORMULA_CATALOG.find(f => f.id === activeFormulaId) || FORMULA_CATALOG[0];

  // Interactive demo state for active formula
  const [demoInputValues, setDemoInputValues] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    if (activeFormula.interactiveDemo) {
      activeFormula.interactiveDemo.inputs.forEach(inp => {
        initial[inp.key] = inp.defaultValue;
      });
    }
    return initial;
  });

  const handleFormulaSelect = (formula: AquacultureFormula) => {
    setActiveFormulaId(formula.id);
    if (formula.interactiveDemo) {
      const initial: Record<string, number> = {};
      formula.interactiveDemo.inputs.forEach(inp => {
        initial[inp.key] = inp.defaultValue;
      });
      setDemoInputValues(initial);
    }
  };

  const handleInputChange = (key: string, val: number) => {
    setDemoInputValues(prev => ({ ...prev, [key]: val }));
  };

  const demoResult = activeFormula.interactiveDemo 
    ? activeFormula.interactiveDemo.calculate(demoInputValues)
    : null;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-fadeIn">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-ocean-900 via-teal-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-teal-800/50">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-3">
          <div className="flex items-center space-x-2">
            <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-teal-400 text-slate-950 font-mono shadow-sm">
              UNIMA Mathematical Standard
            </span>
            <span className="text-teal-200 text-xs font-mono">
              {FORMULA_CATALOG.length} Certified Operational Algorithms
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            {language === 'en' ? "Formula Master & Operational Algorithms" : "Formulaire Maître & Algorithmes Métier"}
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm max-w-3xl leading-relaxed">
            {language === 'en' 
              ? "Comprehensive directory of biometrical formulas, chemical dosages, stocking density guards, and survival denominator equations implemented across the UNIMA Madagascar AMS platform."
              : "Répertoire exhaustif des équations biométriques, dosages de laboratoire, règles de densité et calculs de survie intégrés dans l'application UNIMA AMS."}
          </p>
        </div>
      </div>

      {/* 2. Filter Pills & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Category Filters */}
        <div className="flex items-center space-x-1.5 overflow-x-auto w-full sm:w-auto p-1.5 bg-slate-100 rounded-2xl border border-slate-200/80">
          {[
            { id: 'ALL', labelEn: 'All Formulas', labelFr: 'Toutes' },
            { id: 'BROODSTOCK', labelEn: 'Broodstock', labelFr: 'Géniteurs' },
            { id: 'LARVAL', labelEn: 'Larval Rearing', labelFr: 'Élevage Larvaire' },
            { id: 'FEEDS', labelEn: 'Live Feeds & BOM', labelFr: 'Aliment Vivant' },
            { id: 'BIOSECURITY', labelEn: 'Microbiology', labelFr: 'Microbiologie' },
            { id: 'LOGISTICS', labelEn: 'Cold-Chain SLA', labelFr: 'Logistique SLA' },
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedCategory === cat.id
                  ? 'bg-white text-ocean-700 shadow-sm border border-slate-200/80 font-black'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {language === 'en' ? cat.labelEn : cat.labelFr}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'en' ? "Search formulas, symbols, use cases..." : "Rechercher une formule..."}
            className="w-full pl-9 pr-4 py-2 bg-white rounded-xl border border-slate-200 text-xs font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
          />
        </div>
      </div>

      {/* 3. Main Workspace: Split Catalog List & Formula Detail Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: List of Formulas */}
        <div className="lg:col-span-5 space-y-2.5">
          {filteredFormulas.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
              No formulas match your search criteria.
            </div>
          ) : (
            filteredFormulas.map(formula => {
              const isSelected = formula.id === activeFormula.id;
              return (
                <div
                  key={formula.id}
                  onClick={() => handleFormulaSelect(formula)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-gradient-to-r from-ocean-50/80 to-teal-50/80 border-teal-500 shadow-md ring-2 ring-teal-400/20'
                      : 'bg-white border-slate-200/90 hover:border-slate-300 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded font-mono ${
                      formula.category === 'BROODSTOCK' ? 'bg-pink-100 text-pink-700' :
                      formula.category === 'LARVAL' ? 'bg-blue-100 text-blue-700' :
                      formula.category === 'FEEDS' ? 'bg-amber-100 text-amber-700' :
                      formula.category === 'BIOSECURITY' ? 'bg-purple-100 text-purple-700' :
                      'bg-emerald-100 text-emerald-700'
                    }`}>
                      {formula.category}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {formula.moduleLink.split(' ')[0]}
                    </span>
                  </div>

                  <h3 className={`text-sm font-bold mt-2 ${isSelected ? 'text-ocean-950 font-black' : 'text-slate-800'}`}>
                    {language === 'en' ? formula.name : formula.nameFr}
                  </h3>

                  <div className="mt-2 font-mono text-xs bg-slate-900 text-teal-300 p-2 rounded-lg truncate border border-slate-800">
                    {formula.formulaCode}
                  </div>

                  <p className="mt-2 text-xs text-slate-500 line-clamp-2">
                    {language === 'en' ? formula.useCase : formula.useCaseFr}
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Deep Formula Workbench & Interactive Simulator */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-7 space-y-6 sticky top-24">
          {/* Header of Active Formula */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
            <div>
              <div className="flex items-center space-x-2 text-xs font-mono text-teal-600 mb-1">
                <span className="font-bold">{activeFormula.category}</span>
                <span>•</span>
                <span>Implemented in {activeFormula.moduleLink}</span>
              </div>
              <h2 className="text-xl font-black text-slate-900">
                {language === 'en' ? activeFormula.name : activeFormula.nameFr}
              </h2>
            </div>
            <div className="flex items-center space-x-1.5 text-xs text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 font-bold self-start sm:self-auto">
              <ShieldCheck className="w-4 h-4" />
              <span>Label Rouge & Organic Certified</span>
            </div>
          </div>

          {/* Mathematical Representation Box */}
          <div className="bg-[#0b1322] rounded-2xl p-5 text-slate-100 border border-slate-800 shadow-inner space-y-3">
            <span className="text-[10px] font-mono uppercase tracking-widest text-teal-400 font-black block">
              Standard Equation & Implementation Code
            </span>
            <div className="text-lg font-mono font-bold text-white tracking-wide overflow-x-auto py-1">
              {activeFormula.formulaLatex}
            </div>
            <div className="pt-2 border-t border-slate-800 text-xs font-mono text-slate-400 flex items-center justify-between">
              <span className="text-teal-300">{activeFormula.formulaCode}</span>
            </div>
          </div>

          {/* Variables & Dimensions Table */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
              <Code2 className="w-4 h-4 text-slate-500" />
              <span>{language === 'en' ? "Variables & Dimensions" : "Variables & Grandeurs Physiques"}</span>
            </h4>
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 text-[10px]">
                  <tr>
                    <th className="p-2.5">SYMBOL</th>
                    <th className="p-2.5">VARIABLE NAME</th>
                    <th className="p-2.5">DIMENSION / UNIT</th>
                    <th className="p-2.5">BIOLOGICAL MEANING</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 font-sans">
                  {activeFormula.variables.map((v, i) => (
                    <tr key={i} className="hover:bg-slate-50/60 text-xs">
                      <td className="p-2.5 font-mono font-bold text-teal-700">{v.symbol}</td>
                      <td className="p-2.5 font-medium text-slate-900">{v.name}</td>
                      <td className="p-2.5 font-mono text-slate-500">{v.unit}</td>
                      <td className="p-2.5 text-slate-600 text-[11px]">{v.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Operational Use Case & Biological Safeguard */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <span className="font-bold text-ocean-900 block flex items-center space-x-1">
                <BookOpen className="w-3.5 h-3.5 text-ocean-600" />
                <span>Operational Use Case</span>
              </span>
              <p className="text-slate-600 leading-relaxed text-[11px]">
                {language === 'en' ? activeFormula.useCase : activeFormula.useCaseFr}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-1.5">
              <span className="font-bold text-amber-950 block flex items-center space-x-1">
                <Lock className="w-3.5 h-3.5 text-amber-600" />
                <span>Safeguard &amp; Tolerance Limit</span>
              </span>
              <p className="text-amber-900 leading-relaxed text-[11px]">
                {activeFormula.operationalTolerances} {activeFormula.safeguard}
              </p>
            </div>
          </div>

          {/* Interactive Live Formula Simulator */}
          {activeFormula.interactiveDemo && (
            <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-teal-50/40 border border-teal-200/80 space-y-4">
              <div className="flex items-center justify-between border-b border-teal-200/60 pb-2">
                <div className="flex items-center space-x-2">
                  <Calculator className="w-4 h-4 text-teal-600" />
                  <span className="text-xs font-black uppercase text-ocean-950 tracking-wider">
                    {language === 'en' ? "Interactive Sandbox Simulator" : "Simulateur Interactif en Temps Réel"}
                  </span>
                </div>
                <span className="text-[10px] text-teal-700 font-mono font-bold">Live Execution Engine</span>
              </div>

              {/* Input Sliders & Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {activeFormula.interactiveDemo.inputs.map(inp => (
                  <div key={inp.key} className="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-1">
                    <div className="flex justify-between text-slate-600 text-[11px]">
                      <span>{inp.label}</span>
                      <span className="font-mono font-bold text-slate-900">
                        {demoInputValues[inp.key]} {inp.unit}
                      </span>
                    </div>
                    <input
                      type="number"
                      step={inp.step || 1}
                      value={demoInputValues[inp.key]}
                      onChange={(e) => handleInputChange(inp.key, parseFloat(e.target.value) || 0)}
                      className="w-full p-1.5 bg-slate-50 border border-slate-200 rounded font-mono text-xs text-slate-900 font-bold focus:outline-none focus:ring-1 focus:ring-teal-500"
                    />
                  </div>
                ))}
              </div>

              {/* Calculated Output Result */}
              {demoResult && (
                <div className="p-4 bg-white rounded-xl border border-teal-300 shadow-xs flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">
                      Calculated Formula Output
                    </span>
                    <div className="flex items-baseline space-x-2 mt-0.5">
                      <span className="text-2xl font-black text-teal-700 font-mono">
                        {demoResult.value}
                      </span>
                      <span className="text-xs font-bold text-slate-600 font-mono">
                        {demoResult.unit}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-900 border border-teal-200">
                      {demoResult.interpretation}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
