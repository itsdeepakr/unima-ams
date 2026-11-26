// UNIMA Madagascar AMS
// Bilingual Display Helpers (French with English in Brackets)

export const BILINGUAL = {
  appTitle: "UNIMA Madagascar | Gestion Aquacole (Aquaculture Management)",
  sites: {
    BROODSTOCK_FACILITY: "Centre Géniteurs & Écloserie (Broodstock & Hatchery Center)",
    LARVAL_FACILITY: "Centre Élevage Larvaire & Nurserie (Larval & Nursery Facility)",
  },
  areas: {
    PREPARATION: "Stockage & Acclimatation (Storage & Preparation)",
    MATURATION: "Maturation Géniteurs (Broodstock Maturation)",
    SPAWNING: "Ponte Individuelle (Individual Spawning)",
    INCUBATION: "Incubation Œufs (Egg Incubation)",
    LARVAL: "Élevage Larvaire (Larval Rearing)",
    NURSERY: "Nurserie & Sevrage (Nursery & Acclimatisation)",
    ALGAE: "Culture Microalgues (Microalgae Culture)",
    ARTEMIA: "Écloserie Artemia (Artemia Hatchery)",
  },
  stages: {
    BROODSTOCK_PREP: "Préparation (Preparation)",
    MATURATION: "Maturation (Maturation)",
    SPAWNING: "Ponte (Spawning)",
    INCUBATION: "Incubation (Incubation)",
    NAUPLII: "Nauplii N (Nauplii)",
    ZOEA_1: "Zoé 1 (Zoea 1)",
    ZOEA_2: "Zoé 2 (Zoea 2)",
    ZOEA_3: "Zoé 3 (Zoea 3)",
    MYSIS_1: "Mysis 1 (Mysis 1)",
    MYSIS_2: "Mysis 2 (Mysis 2)",
    MYSIS_3: "Mysis 3 (Mysis 3)",
    PL_1_6: "Post-Larves PL1-6 (Post-Larvae)",
    NURSERY: "Nurserie (Nursery)",
    DISPATCHED: "Expédié aux Fermes (Dispatched)",
  },
  status: {
    ACTIVE: "En Service (Active)",
    DRY_OUT: "En Assec (Dry-Out)",
    CLEANING: "Désinfection / Lavage (Cleaning)",
    MAINTENANCE: "Maintenance (Maintenance)",
    CLOSED: "Fermé (Closed)",
  },
  waterSystem: {
    OPEN_FLOW: "Circuit Ouvert (Open-Flow)",
    RAS: "Circuit Recyclé (RAS)",
  },
  tabs: {
    FACILITY: "Bacs & Installations (Facility & Tanks)",
    JOBS: "Fiches de Tâche (Job Cards)",
    BROODSTOCK: "Géniteurs & Ponte (Broodstock & Spawning)",
    LARVAL_CALC: "Calculateurs Élevage (Larval & Feed Calc)",
    LINEAGE: "Traçabilité & Lignée (Batch Lineage)",
    DISPATCH: "Expédition Bateau (Boat Dispatch)",
    LAB: "Labo Microbiologie (Microbiology Lab)",
    CONTROL_TOWER: "Tour de Contrôle TV (Control Tower)",
  },
  certifications: {
    ORGANIC: "Bio / Organique (Organic)",
    LABEL_ROUGE: "Label Rouge (Label Rouge)",
    CONVENTIONAL: "Standard (Conventional)",
  }
};

export function formatDualText(french: string, english: string): string {
  return `${french} (${english})`;
}
