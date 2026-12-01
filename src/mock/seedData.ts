// UNIMA Madagascar Aquaculture Management System (AMS)
// Authentic Production Seed Data Synthesized from Official UNIMA Field Excel & FRD v1.0
// Fully aligned with Production Protocols and Label Rouge / Organic standards

import { 
  Tank, 
  BroodstockIndividual, 
  ProductionBatch, 
  WaterQualityReading, 
  FeedingEvent, 
  InventoryItem, 
  JobCard, 
  LabSample, 
  DispatchRecord, 
  UserPersona,
  SpawningRecord,
  MaturationDailyRecord,
  LarvalReceptionRecord,
  LarvalDailyRecord,
  TransferRecord
} from '../types/aquaculture';
import {
  EXTENDED_MIFOKO_TANKS,
  INITIAL_EXTENDED_SPAWNING_RECORDS,
} from './extendedSeedData';

// 1. UNIMA OPERATIONAL TANKS (Preparation, Maturation, Spawning, Larval, Nursery, Feeds)
export const INITIAL_TANKS: Tank[] = [
  // Preparation Tanks (P_1.1, P_1.2)
  {
    id: 'P_1.1',
    name: 'P_1.1 — Broodstock Preparation & Quarantine Tank 1',
    shortCode: 'P_1.1',
    siteId: 'BROODSTOCK_FACILITY',
    areaId: 'PREPARATION',
    volumeM3: 20,
    waterSystem: 'OPEN_FLOW',
    status: 'ACTIVE',
    currentStage: 'BROODSTOCK_PREP',
    stockCount: 140,
    biomassKg: 28.5,
    daysInTank: 18,
    daysInPrep: 18,
    lastReadingTime: '2026-11-25 07:15',
    lastFeedingTime: '2026-11-25 08:00',
    hasAlert: false
  },
  {
    id: 'P_1.2',
    name: 'P_1.2 — Broodstock Preparation & Conditioning Tank 2',
    shortCode: 'P_1.2',
    siteId: 'BROODSTOCK_FACILITY',
    areaId: 'PREPARATION',
    volumeM3: 20,
    waterSystem: 'OPEN_FLOW',
    status: 'ACTIVE',
    currentStage: 'BROODSTOCK_PREP',
    stockCount: 125,
    biomassKg: 25.8,
    daysInTank: 14,
    daysInPrep: 14,
    lastReadingTime: '2026-11-25 07:20',
    lastFeedingTime: '2026-11-25 08:05',
    hasAlert: false
  },

  // Maturation Tanks (BM_1.1 through BM_1.5)
  {
    id: 'BM_1.1',
    name: 'BM_1.1 — Maturation Tank 1 (Males & Females Mixed)',
    shortCode: 'BM_1.1',
    siteId: 'BROODSTOCK_FACILITY',
    areaId: 'MATURATION',
    volumeM3: 15,
    waterSystem: 'OPEN_FLOW',
    status: 'ACTIVE',
    currentStage: 'MATURATION',
    stockCount: 70, // 35 males + 35 females from Excel
    biomassKg: 5.5,
    daysInTank: 22,
    lastReadingTime: '2026-11-25 07:00',
    lastFeedingTime: '2026-11-25 07:30',
    hasAlert: false
  },
  {
    id: 'BM_1.2',
    name: 'BM_1.2 — Maturation Tank 2 (Stage 4 Spawners)',
    shortCode: 'BM_1.2',
    siteId: 'BROODSTOCK_FACILITY',
    areaId: 'MATURATION',
    volumeM3: 15,
    waterSystem: 'RAS',
    status: 'ACTIVE',
    currentStage: 'MATURATION',
    stockCount: 68,
    biomassKg: 5.8,
    daysInTank: 26,
    lastReadingTime: '2026-11-25 07:35',
    lastFeedingTime: '2026-11-25 07:45',
    hasAlert: false
  },
  {
    id: 'BM_1.3',
    name: 'BM_1.3 — Maturation Tank 3 (High-Fecundity Line)',
    shortCode: 'BM_1.3',
    siteId: 'BROODSTOCK_FACILITY',
    areaId: 'MATURATION',
    volumeM3: 15,
    waterSystem: 'RAS',
    status: 'ACTIVE',
    currentStage: 'MATURATION',
    stockCount: 75,
    biomassKg: 6.2,
    daysInTank: 31,
    lastReadingTime: '2026-11-25 07:40',
    lastFeedingTime: '2026-11-25 07:50',
    hasAlert: false
  },
  {
    id: 'BM_1.4',
    name: 'BM_1.4 — Maturation Tank 4 (Origin of F_SG26.01_N_0087)',
    shortCode: 'BM_1.4',
    siteId: 'BROODSTOCK_FACILITY',
    areaId: 'MATURATION',
    volumeM3: 15,
    waterSystem: 'RAS',
    status: 'ACTIVE',
    currentStage: 'MATURATION',
    stockCount: 80,
    biomassKg: 6.9,
    daysInTank: 35,
    lastReadingTime: '2026-11-25 07:45',
    lastFeedingTime: '2026-11-25 08:00',
    hasAlert: true,
    alertType: 'DO_CRITICAL' // Dissolved Oxygen Alert < 80%
  },
  {
    id: 'BM_1.5',
    name: 'BM_1.5 — Maturation Tank 5 (Resting & Post-Spawn)',
    shortCode: 'BM_1.5',
    siteId: 'BROODSTOCK_FACILITY',
    areaId: 'MATURATION',
    volumeM3: 15,
    waterSystem: 'OPEN_FLOW',
    status: 'ACTIVE',
    currentStage: 'MATURATION',
    stockCount: 45,
    biomassKg: 4.1,
    daysInTank: 12,
    lastReadingTime: '2026-11-25 07:50',
    lastFeedingTime: '2026-11-25 08:10',
    hasAlert: false
  },

  // Spawning & Incubation Tanks
  {
    id: 'SP_01',
    name: 'SP_01 — Individual Spawning Tank 1 (0.5 m³)',
    shortCode: 'SP_01',
    siteId: 'BROODSTOCK_FACILITY',
    areaId: 'SPAWNING',
    volumeM3: 0.5,
    waterSystem: 'OPEN_FLOW',
    status: 'ACTIVE',
    currentStage: 'SPAWNING',
    stockCount: 1, // Currently occupied
    lastReadingTime: '2026-11-25 06:30',
    hasAlert: false
  },
  {
    id: 'SP_18',
    name: 'SP_18 — Individual Spawning Tank 18 (Excel Referenced)',
    shortCode: 'SP_18',
    siteId: 'BROODSTOCK_FACILITY',
    areaId: 'SPAWNING',
    volumeM3: 0.5,
    waterSystem: 'OPEN_FLOW',
    status: 'ACTIVE',
    currentStage: 'SPAWNING',
    stockCount: 1,
    lastReadingTime: '2026-11-25 06:45',
    hasAlert: false
  },
  {
    id: 'INC_01',
    name: 'INC_01 — Egg Incubation & Nauplii Hatching Cone',
    shortCode: 'INC_01',
    siteId: 'BROODSTOCK_FACILITY',
    areaId: 'INCUBATION',
    volumeM3: 1.0,
    waterSystem: 'OPEN_FLOW',
    status: 'ACTIVE',
    currentStage: 'INCUBATION',
    stockCount: 450000,
    lastReadingTime: '2026-11-25 06:00',
    hasAlert: false
  },

  // Larval Rearing Tanks (EL_11, EL_12, EL_13)
  {
    id: 'EL_11',
    name: 'EL_11 — Larval Tank 11 (2026_02/LR/0002 • Mysis 1)',
    shortCode: 'EL_11',
    siteId: 'LARVAL_FACILITY',
    areaId: 'LARVAL',
    volumeM3: 15,
    waterSystem: 'RAS',
    status: 'ACTIVE',
    currentStage: 'MYSIS_1',
    currentBatchId: 'BATCH-2026_02-LR-0002',
    stockCount: 2350000,
    daysInTank: 6,
    lastReadingTime: '2026-11-25 07:10',
    lastFeedingTime: '2026-11-25 08:30',
    hasAlert: false
  },
  {
    id: 'EL_12',
    name: 'EL_12 — Larval Tank 12 (2026_02/BIO/0002 • Zoea 1)',
    shortCode: 'EL_12',
    siteId: 'LARVAL_FACILITY',
    areaId: 'LARVAL',
    volumeM3: 15,
    waterSystem: 'RAS',
    status: 'ACTIVE',
    currentStage: 'ZOEA_1',
    currentBatchId: 'BATCH-2026_02-BIO-0002',
    stockCount: 2890000, // Excel locked input
    daysInTank: 2,
    lastReadingTime: '2026-11-25 07:15',
    lastFeedingTime: '2026-11-25 08:15',
    hasAlert: false
  },
  {
    id: 'EL_13',
    name: 'EL_13 — Larval Tank 13 (PL3 Post-Larvae)',
    shortCode: 'EL_13',
    siteId: 'LARVAL_FACILITY',
    areaId: 'LARVAL',
    volumeM3: 15,
    waterSystem: 'RAS',
    status: 'ACTIVE',
    currentStage: 'PL_1_6',
    currentBatchId: 'BATCH-2026_02-BIO-0001',
    stockCount: 1980000,
    daysInTank: 14,
    lastReadingTime: '2026-11-25 07:25',
    lastFeedingTime: '2026-11-25 08:45',
    hasAlert: false
  },

  // Extended MIFOKO Greenhouses: BM_1.6..2.8, EL_01..24, NU_01..08, Art_01..20, AT-1
  ...EXTENDED_MIFOKO_TANKS
];

// 2. AUTHENTIC INDIVIDUAL BROODSTOCK SHRIMP (MALES & FEMALES FROM EXCEL)
export const INITIAL_BROODSTOCK_INDIVIDUALS: BroodstockIndividual[] = [
  // Male Breeder 1 from Excel
  {
    id: 'M_MG25.05_0001',
    sex: 'M',
    family: 'MG25.05',
    averageWeightGrams: 78,
    ageDays: 108,
    batchCode: '2027_01',
    receptionDate: '2026-08-15',
    storeroomId: 'INV-CALAMAR',
    siteOfOrigin: 'Moramba Wild Fishery',
    tankOfOrigin: 'P_1.1',
    currentTankId: 'BM_1.1',
    originalMaturationTankId: 'BM_1.1',
    isAblated: true,
    ablationDate: '2026-08-20',
    welfareObservations: ['N_br', 'Rc'], // Nécrose branchie, Rostre cassé
    moltCount: 3,
    spawningCount: 0,
    cumulativeEggs: 0,
    certification: 'LABEL_ROUGE',
    status: 'ACTIVE',
    comments: 'Male reproducteur vigoureux, rostre cassé cicatrisé.'
  },
  // Female Breeder 1 from Excel (Noir 0001)
  {
    id: 'F_SG26.01_No_0001',
    sex: 'F',
    family: 'SG26.01',
    averageWeightGrams: 102,
    eyetagColor: 'NO',
    eyetagNumber: '0001',
    batchCode: '2027_01',
    receptionDate: '2026-08-15',
    storeroomId: 'INV-CALAMAR',
    siteOfOrigin: 'Moramba GBC',
    tankOfOrigin: 'P_1.1',
    currentTankId: 'BM_1.1',
    originalMaturationTankId: 'BM_1.1',
    gonadStage: 4, // Spawning ready!
    isAblated: true,
    ablationDate: '2026-08-22',
    welfareObservations: ['Mo'], // Molle
    lastMoltDate: '2026-11-20',
    moltCount: 4,
    spawningCount: 2,
    cumulativeEggs: 890000,
    certification: 'LABEL_ROUGE',
    status: 'ACTIVE',
    comments: 'Génitrice d’élite. Stade 4 confirmé ce matin.'
  },
  // Female Breeder Referenced in Excel Spawning Line: F_SG26.01_N_0087
  {
    id: 'F_SG26.01_N_0087',
    sex: 'F',
    family: 'SG26.01',
    averageWeightGrams: 95,
    eyetagColor: 'NO',
    eyetagNumber: '0087',
    batchCode: '2026_02',
    receptionDate: '2026-09-01',
    storeroomId: 'INV-CALAMAR',
    siteOfOrigin: 'MIFOKO Maturation',
    tankOfOrigin: 'P_1.2',
    currentTankId: 'BM_1.4',
    originalMaturationTankId: 'BM_1.4',
    gonadStage: 4, // Spawning ready!
    isAblated: true,
    ablationDate: '2026-09-10',
    welfareObservations: [],
    lastMoltDate: '2026-11-21',
    moltCount: 5,
    spawningCount: 3,
    cumulativeEggs: 1450000,
    certification: 'BIO',
    status: 'ACTIVE',
    comments: 'Selected 5 times, spawned 3 times. Fecundity optimal.'
  },
  // Additional Females from Excel List (0088 to 0092)
  {
    id: 'F_SG26.01_N_0088',
    sex: 'F',
    family: 'SG26.01',
    averageWeightGrams: 98,
    eyetagColor: 'NO',
    eyetagNumber: '0088',
    batchCode: '2026_02',
    receptionDate: '2026-09-01',
    storeroomId: 'INV-CALAMAR',
    siteOfOrigin: 'MIFOKO Maturation',
    tankOfOrigin: 'P_1.2',
    currentTankId: 'BM_1.4',
    originalMaturationTankId: 'BM_1.4',
    gonadStage: 3,
    isAblated: true,
    welfareObservations: ['N_pa'], // Nécrose patte
    lastMoltDate: '2026-11-19',
    moltCount: 4,
    spawningCount: 2,
    cumulativeEggs: 920000,
    certification: 'BIO',
    status: 'ACTIVE'
  },
  {
    id: 'F_SG26.01_N_0089',
    sex: 'F',
    family: 'SG26.01',
    averageWeightGrams: 104,
    eyetagColor: 'NO',
    eyetagNumber: '0089',
    batchCode: '2026_02',
    receptionDate: '2026-09-01',
    storeroomId: 'INV-CALAMAR',
    siteOfOrigin: 'MIFOKO Maturation',
    tankOfOrigin: 'P_1.2',
    currentTankId: 'BM_1.4',
    originalMaturationTankId: 'BM_1.4',
    gonadStage: 4, // Spawning ready!
    isAblated: true,
    welfareObservations: [],
    lastMoltDate: '2026-11-22',
    moltCount: 4,
    spawningCount: 4,
    cumulativeEggs: 1850000,
    certification: 'BIO',
    status: 'ACTIVE'
  },
  {
    id: 'F_SG26.01_BL_0002',
    sex: 'F',
    family: 'SG26.01',
    averageWeightGrams: 92,
    eyetagColor: 'BL',
    eyetagNumber: '0002',
    batchCode: '2027_01',
    receptionDate: '2026-09-15',
    storeroomId: 'INV-CALAMAR',
    siteOfOrigin: 'Moramba GBC',
    tankOfOrigin: 'P_1.1',
    currentTankId: 'BM_1.2',
    originalMaturationTankId: 'BM_1.2',
    gonadStage: 4,
    isAblated: true,
    welfareObservations: ['C_pa'], // Broken legs
    lastMoltDate: '2026-11-23',
    moltCount: 3,
    spawningCount: 2,
    cumulativeEggs: 840000,
    certification: 'LABEL_ROUGE',
    status: 'ACTIVE'
  },
  {
    id: 'F_SG26.01_BR_0003',
    sex: 'F',
    family: 'SG26.01',
    averageWeightGrams: 110,
    eyetagColor: 'BR',
    eyetagNumber: '0003',
    batchCode: '2027_01',
    receptionDate: '2026-09-15',
    storeroomId: 'INV-CALAMAR',
    siteOfOrigin: 'Moramba GBC',
    tankOfOrigin: 'P_1.1',
    currentTankId: 'BM_1.3',
    originalMaturationTankId: 'BM_1.3',
    gonadStage: 2,
    isAblated: true,
    welfareObservations: [],
    lastMoltDate: '2026-11-16',
    moltCount: 2,
    spawningCount: 1,
    cumulativeEggs: 420000,
    certification: 'LABEL_ROUGE',
    status: 'ACTIVE'
  },
  // Lost-tag pool individuals (Untagged in BM_1.4)
  {
    id: 'F_SG26.01_UNTAG_01',
    sex: 'F',
    family: 'SG26.01',
    averageWeightGrams: 102,
    ageDays: 112,
    isUntagged: true,
    inferredOriginTag: 'Ro-0041',
    batchCode: '2027_01',
    receptionDate: '2026-09-12',
    storeroomId: 'COLD_ROOM',
    siteOfOrigin: 'Mahajamba Domestication Pond',
    tankOfOrigin: 'P_1.2',
    currentTankId: 'BM_1.4',
    originalMaturationTankId: 'BM_1.4',
    gonadStage: 3,
    isAblated: true,
    ablationDate: '2026-10-05',
    welfareObservations: [],
    moltCount: 2,
    spawningCount: 1,
    cumulativeEggs: 390000,
    certification: 'BIO',
    status: 'ACTIVE',
    comments: 'Ring slipped after last molt — in BM_1.4 lost-tag pool awaiting re-tag'
  },
  {
    id: 'F_SG26.01_UNTAG_02',
    sex: 'F',
    family: 'SG26.01',
    averageWeightGrams: 98,
    ageDays: 110,
    isUntagged: true,
    inferredOriginTag: 'Ja-0018',
    batchCode: '2027_01',
    receptionDate: '2026-09-12',
    storeroomId: 'COLD_ROOM',
    siteOfOrigin: 'Mahajamba Domestication Pond',
    tankOfOrigin: 'P_1.2',
    currentTankId: 'BM_1.4',
    originalMaturationTankId: 'BM_1.4',
    gonadStage: 2,
    isAblated: true,
    ablationDate: '2026-10-05',
    welfareObservations: ['Mo'],
    moltCount: 3,
    spawningCount: 0,
    cumulativeEggs: 0,
    certification: 'BIO',
    status: 'ACTIVE',
    comments: 'Soft carapace post-molt, missing eyetag'
  }
];

// Alias for backward compatibility
export const INITIAL_FEMALES: any[] = INITIAL_BROODSTOCK_INDIVIDUALS.map(ind => ({
  ...ind,
  ringColor: ind.eyetagColor || 'NO',
  ringNumber: ind.eyetagNumber || '0001',
  displayName: `${ind.eyetagColor || 'NO'}-${ind.eyetagNumber || '0001'}`,
  originSource: ind.siteOfOrigin,
  weightGrams: ind.averageWeightGrams,
  gonadStage: ind.gonadStage || 1,
  spawningHistoryCount: ind.spawningCount
}));

// 3. MATURATION DAILY RECORDS WITH GONAD STAGING DISTRIBUTION (FROM EXCEL)
export const INITIAL_MATURATION_DAILY_RECORDS: MaturationDailyRecord[] = [
  {
    id: 'MAT-DAILY-BM1.1',
    tankId: 'BM_1.1',
    date: '2026-11-25',
    batchCode: '2026_02',
    broodstockOrigin: 'RW',
    maleCount: 35,
    maleAvgWeightGrams: 68,
    femaleCount: 35,
    femaleAvgWeightGrams: 89,
    totalShrimp: 70,
    survivalMalePct: 94.6,
    survivalFemalePct: 92.1,
    totalWeightKg: 5.495,
    chargeKgPerM3: 0.366,
    tnPercent: 8.5, // 8.5% TN
    squidRationKg: 0.467,
    expectedNauplii: 950000,
    spawningFemalesCount: 7,
    totalNaupliiProduced: 880000,
    photoperiod: 'Natural Spectrum 14h Light / 10h Dark',
    waterTemperatureC: 28.5,
    incomeWaterTemperatureC: 28.2,
    doPercentSat: 91.5,
    doMgL: 6.35,
    salinityPsu: 34.0,
    waterSystem: 'OPEN_FLOW',
    // Excel Gonad Staging Matrix: BM_1.1 => Stage 1: 2, Stage 2: 3, Stage 3: 1, Stage 4: 7
    stage1Count: 2,
    stage2Count: 3,
    stage3Count: 1,
    stage4Count: 7,
    nbGreenColonies: 15,
    nbYellowColonies: 180,
    ratioYellowGreen: 12.0,
    activities: ['Vacuuming tank bottom', 'Wall brushing', 'Evening gonad staging']
  },
  {
    id: 'MAT-DAILY-BM1.2',
    tankId: 'BM_1.2',
    date: '2026-11-25',
    batchCode: '2026_02',
    broodstockOrigin: 'DOMESTIC',
    maleCount: 32,
    maleAvgWeightGrams: 72,
    femaleCount: 36,
    femaleAvgWeightGrams: 96,
    totalShrimp: 68,
    survivalMalePct: 96.0,
    survivalFemalePct: 94.7,
    totalWeightKg: 5.760,
    chargeKgPerM3: 0.384,
    tnPercent: 9.0,
    squidRationKg: 0.518,
    expectedNauplii: 350000,
    spawningFemalesCount: 2,
    totalNaupliiProduced: 320000,
    photoperiod: 'RAS Controlled 14h Light / 10h Dark',
    waterTemperatureC: 28.7,
    incomeWaterTemperatureC: 28.4,
    doPercentSat: 88.0,
    doMgL: 6.12,
    salinityPsu: 34.5,
    waterSystem: 'RAS',
    // Excel Gonad Staging Matrix: BM_1.2 => Stage 1: 6, Stage 2: 5, Stage 3: 4, Stage 4: 2
    stage1Count: 6,
    stage2Count: 5,
    stage3Count: 4,
    stage4Count: 2,
    nbGreenColonies: 22,
    nbYellowColonies: 240,
    ratioYellowGreen: 10.9,
    activities: ['Biofilter check', 'Dissolved oxygen calibration']
  }
];

// 4. SEQUENTIAL SPAWNING RECORDS (FROM EXCEL ROW: BM_1.4, F_SG26.01_N_0087, SP_18)
export const INITIAL_SPAWNING_RECORDS: SpawningRecord[] = [
  {
    id: 'SPN-2026-0087',
    dateOfSelection: '2026-11-24', // Day 0 (~19:00)
    dateOfHarvest: '2026-11-25',   // Day 1 (~05:00)
    dateOfShipment: '2026-11-26',  // Day 2 (Shipment J1 to EL_12)
    maturationTankId: 'BM_1.4',
    femaleId: 'F_SG26.01_N_0087',
    spawningTankId: 'SP_18',
    femaleWeightGrams: 95,
    hourOfSpawn: '22:30:00',
    typeOfSpawn: 'PP', // Partial Spawn
    selectionRecurrence: 5,
    lifetimeSpawnsCount: 3,
    eggsHarvestedCount: 560000,
    naupliiEstimatedCount: 450000,
    fertilityRatePct: 80.36, // Auto %
    naupliiCollectedCount: 428500,
    hatchingRatePct: 95.22,  // Auto %
    naupliiTransferredCount: 428500,
    destinationLarvalTankId: 'EL_12',
    quality: 'BIO',
    ageAtShipment: 'J1',
    biologicalStage: 'Nii',
    returnTankId: 'BM_1.4', // Locked origin tank
    operator: 'Jean Biologist',
    notes: 'Excel verified record: F_SG26.01_N_0087 overnight spawn in SP_18.',
    syncStatus: 'SYNCED'
  },
  ...INITIAL_EXTENDED_SPAWNING_RECORDS
];

// 5. PRODUCTION BATCHES & LARVAL RECEPTION RECORDS
export const INITIAL_LARVAL_RECEPTIONS: LarvalReceptionRecord[] = [
  {
    id: 'REC-2026_02-BIO-0002',
    date: '2026-11-25',
    sourceTankId: 'BM_1.4',
    destinationTankId: 'EL_12',
    naupliiSentCount: 2865000, // Excel: 2865000
    ageDays: 1, // J1
    productionStage: 'Larvaire',
    stade: 'Z1',
    quality: 'BIO',
    traceabilityCode: '2026_02/BIO/0002',
    totalMalformationPct: 10.0, // Sum 0.03 + 0.02 + 0.05 = 0.10 (10%)
    malformationTypes: [
      { typeName: 'Rostre courbé (Curved rostrum)', percentage: 3.0 },
      { typeName: 'Soies natatoires asymétriques (Asymmetric setae)', percentage: 2.0 },
      { typeName: 'Nage circulaire faible (Weak swimming)', percentage: 5.0 }
    ],
    lockedBaselineNaupliiInput: 2890000, // Excel locked input baseline
    isBaselineLocked: true,
    observations: 'Stockage J1 Nauplii réussi. Algae Chaetoceros dosée à 25 c/mL.',
    receivedBy: 'Aina Shift Technician'
  }
];

export const INITIAL_BATCHES: ProductionBatch[] = [
  {
    id: 'BATCH-2026_02-BIO-0002',
    code: '2026_02/BIO/0002',
    parentFemaleIds: ['F_SG26.01_N_0087', 'F_SG26.01_N_0089'],
    parentTankIds: ['BM_1.4'],
    stage: 'ZOEA_1',
    currentStadeMajoritaire: 'Z1',
    siteId: 'LARVAL_FACILITY',
    currentTankId: 'EL_12',
    hatchDate: '2026-11-24',
    ageDays: 2,
    lockedBaselineInput: 2890000, // Locked survival baseline
    currentEstimatedStock: 2890000,
    survivalRatePct: 100.0,
    densityPerM3: 192666,
    certification: 'BIO',
    createdAt: '2026-11-24'
  },
  {
    id: 'BATCH-2026_02-LR-0002',
    code: '2026_02/LR/0002',
    parentFemaleIds: ['F_SG26.01_No_0001', 'F_SG26.01_BL_0002'],
    parentTankIds: ['BM_1.1'],
    stage: 'MYSIS_1',
    currentStadeMajoritaire: '(M1)',
    siteId: 'LARVAL_FACILITY',
    currentTankId: 'EL_11',
    hatchDate: '2026-11-19',
    ageDays: 7,
    lockedBaselineInput: 2590000, // Excel locked baseline
    currentEstimatedStock: 2350000,
    survivalRatePct: 90.73, // 2350000 / 2590000
    densityPerM3: 156666,
    certification: 'LABEL_ROUGE',
    createdAt: '2026-11-18'
  },
  {
    id: 'BATCH-2026_02-BIO-G-0001',
    code: '2026_02/BIO/G/0001',
    isGroupment: true,
    groupmentCode: '2026_02/BIO/G/0001',
    parentFemaleIds: ['F_SG26.01_N_0087', 'F_SG26.01_BR_0003'],
    parentTankIds: ['EL_12', 'EL_13'],
    stage: 'NURSERY',
    currentStadeMajoritaire: 'PL6',
    siteId: 'LARVAL_FACILITY',
    currentTankId: 'NU_01',
    hatchDate: '2026-11-06',
    ageDays: 19,
    lockedBaselineInput: 1100000,
    currentEstimatedStock: 840000,
    survivalRatePct: 76.36,
    densityPerM3: 21000,
    certification: 'BIO',
    createdAt: '2026-11-05'
  }
];

// 6. LARVAL DAILY RECORDS (AM/M/F SAMPLING, GUT FULLNESS TD, ALGAE & ARTEMIA)
export const INITIAL_LARVAL_DAILY_RECORDS: LarvalDailyRecord[] = [
  {
    id: 'LARV-DAILY-EL12',
    tankId: 'EL_12',
    batchCode: '2026_02/BIO/0002',
    date: '2026-11-25',
    time: '08:00',
    quality: 'BIO',
    productionStage: 'Larvaire',
    daysInTank: 2,
    stadeMajoritaire: 'Z1',
    lockedNbInput: 2890000,
    nbEstimated: 2890000,
    survivalPct: 100.0,
    densityPerLiter: 192.6,
    sampleVolumeMl: 50,
    sampleActiveMotileCount: 94, // AM
    sampleMoribundWeakCount: 4,  // M
    sampleDeadCount: 2,          // F / Morts
    gutFullnessGrade: 4,         // 100% full
    temperatureC: 29.2,
    salinityPsu: 33.0,
    ph: 8.15,
    doPercentSat: 96.0,
    waterRenewalPct: 30, // 30% renewal
    algaeTargetCellsPerMl: 25,
    algaeLarvalTankCellsPerMl: 0,
    algaeBioreactorCellsPerMl: 1000000,
    algaeLitersAdded: 375, // Litres of live algae
    artemiaBrand: 'INVE Sep-Art',
    artemiaConeId: 'ART_02',
    artemiaIncubationHours: 16,
    artemiaLitersAdded: 15,
    microbioYellowColonies: 110,
    microbioGreenColonies: 12,
    observations: 'Transition carnivore amorcée. Nage vigoureuse.',
    technician: 'Aina Shift Technician'
  }
];

// 6b. TRANSFERS & REGROUPEMENT (MERGED TANKS WITH G-FLAG CODE)
export const INITIAL_TRANSFERS: TransferRecord[] = [
  {
    id: 'TRF-2026-001',
    date: '2026-11-20',
    typeOfTransfer: 'Regroupement',
    tankOfOrigin: 'EL_13',
    tankOfDestination: 'NUR_01',
    productionStage: 'Nurserie',
    stade: 'PL6',
    nbTransferred: 840000,
    closeOriginTank: false,
    generatedGroupmentBatchCode: '2026_02/BIO/G/0001',
    summedBaselineInput: 1100000,
    observations: 'Merged PL5 population from EL_12 and EL_13 into Nursery NUR_01 with G-flag traceability.',
    operator: 'Aina Shift Technician'
  }
];

// 7. STOREROOM INVENTORY (CALAMAR, SEP-ART, FRIPPAK, GEMMA, SPIRULINE)
export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: 'INV-CALAMAR',
    code: 'CLM',
    name: 'Calamar Frais (Fresh Squid Rations)',
    category: 'FEED',
    unit: 'kg',
    availableQuantity: 150.0,
    minThreshold: 40.0,
    costPerUnit: 12,
    currency: 'EUR',
    lots: [
      {
        lotCode: '2027/08',
        supplier: 'UNIMA Pêche Maritime',
        receivedDate: '2026-10-01',
        expiryDate: '2027-08-31',
        initialQuantity: 200.0,
        remainingQuantity: 150.0,
        unit: 'kg'
      }
    ]
  },
  {
    id: 'INV-CYST-01',
    code: 'ART',
    name: 'Cystes Artemia Sep-Art (INVE Aquaculture)',
    category: 'LIVE_FEED_INPUT',
    unit: 'kg',
    availableQuantity: 42.5,
    minThreshold: 15.0,
    costPerUnit: 180,
    currency: 'EUR',
    lots: [
      {
        lotCode: 'LOT-ART-26A',
        supplier: 'INVE Europe',
        receivedDate: '2026-08-15',
        expiryDate: '2027-08-15',
        initialQuantity: 50.0,
        remainingQuantity: 17.5,
        unit: 'kg'
      },
      {
        lotCode: 'LOT-ART-26B',
        supplier: 'INVE Europe',
        receivedDate: '2026-10-10',
        expiryDate: '2027-10-10',
        initialQuantity: 25.0,
        remainingQuantity: 25.0,
        unit: 'kg'
      }
    ]
  },
  {
    id: 'INV-FEED-01',
    code: 'FPK',
    name: 'Frippak PL Feeds (<150µm)',
    category: 'FEED',
    unit: 'kg',
    availableQuantity: 68.0,
    minThreshold: 20.0,
    costPerUnit: 45,
    currency: 'EUR',
    lots: [
      {
        lotCode: 'LOT-FPK-09',
        supplier: 'Skretting Marine',
        receivedDate: '2026-07-20',
        expiryDate: '2027-01-20',
        initialQuantity: 100.0,
        remainingQuantity: 68.0,
        unit: 'kg'
      }
    ]
  },
  {
    id: 'INV-FEED-02',
    code: 'GEM',
    name: 'Gemma Micro 300 (Skretting Organic)',
    category: 'FEED',
    unit: 'kg',
    availableQuantity: 95.0,
    minThreshold: 25.0,
    costPerUnit: 52,
    currency: 'EUR',
    lots: [
      {
        lotCode: 'LOT-GEM-12',
        supplier: 'Skretting France',
        receivedDate: '2026-09-05',
        expiryDate: '2027-06-05',
        initialQuantity: 120.0,
        remainingQuantity: 95.0,
        unit: 'kg'
      }
    ]
  },
  {
    id: 'INV-FEED-03',
    code: 'SPI',
    name: 'Spiruline Pure Bio (Carotenoid Enricher)',
    category: 'FEED',
    unit: 'kg',
    availableQuantity: 28.5,
    minThreshold: 10.0,
    costPerUnit: 65,
    currency: 'EUR',
    lots: [
      {
        lotCode: 'LOT-SPI-01',
        supplier: 'Ecocert Spirulina France',
        receivedDate: '2026-08-10',
        expiryDate: '2027-08-10',
        initialQuantity: 40.0,
        remainingQuantity: 28.5,
        unit: 'kg'
      }
    ]
  }
];

// 8. WATER QUALITY READINGS
export const INITIAL_READINGS: WaterQualityReading[] = [
  {
    id: 'WQ-BM1.1',
    tankId: 'BM_1.1',
    timestamp: '2026-11-25 07:00',
    systemSyncTimestamp: '2026-11-25 07:00',
    temperatureC: 28.5,
    ph: 8.12,
    doPercentSat: 91.5,
    doMgL: 6.35,
    salinityPsu: 34.0,
    waterSystem: 'OPEN_FLOW',
    samplerName: 'Jean Biologist',
    isAlert: false,
    syncStatus: 'SYNCED'
  },
  {
    id: 'WQ-BM1.4',
    tankId: 'BM_1.4',
    timestamp: '2026-11-25 07:45',
    systemSyncTimestamp: '2026-11-25 07:45',
    temperatureC: 29.8,
    ph: 7.75,
    doPercentSat: 74.5, // Critical DO alert < 80%
    doMgL: 4.98,
    salinityPsu: 35.2,
    waterSystem: 'RAS',
    nh3Nh4MgL: 0.28,
    no2MgL: 0.15,
    no3MgL: 12.4,
    samplerName: 'Jean Biologist',
    isAlert: true,
    alertReason: 'Critical Dissolved Oxygen (DO < 80% Sat) — Increase aeration valve',
    syncStatus: 'SYNCED'
  },
  {
    id: 'WQ-EL12',
    tankId: 'EL_12',
    timestamp: '2026-11-25 07:15',
    systemSyncTimestamp: '2026-11-25 07:15',
    temperatureC: 29.2,
    ph: 8.15,
    doPercentSat: 96.0,
    doMgL: 6.65,
    salinityPsu: 33.0,
    waterSystem: 'RAS',
    samplerName: 'Aina Technician',
    isAlert: false,
    syncStatus: 'SYNCED'
  }
];

// 9. MARITIME EXPEDITION TO AQUALMA / MAHAJAMBA (CONSOLIDATED SPEC)
export const INITIAL_DISPATCHES: DispatchRecord[] = [
  {
    id: 'MIFOKO_2026_0042',
    date: '2026-11-25',
    site: 'MIFOKO Hatchery Maritime Dock',
    batchCode: '2026_11/BIO/0042',
    sourceTankId: 'NU_03',
    tankLines: [
      { sourceTankId: 'NU_03', batchCode: '2026_11/BIO/0042', boxColour: 'Red', boxCount: 28, boxVolumeLiters: 20, nbHarvested: 440000, nbShipped: 420000, animalsPerBox: 15000, animalsPerLiter: 750, closeTank: true },
      { sourceTankId: 'NU_06', batchCode: '2026_11/LR/0043', boxColour: 'Black', boxCount: 28, boxVolumeLiters: 20, nbHarvested: 400000, nbShipped: 380000, animalsPerBox: 13571, animalsPerLiter: 679, closeTank: false },
    ],
    closeTank: true,
    stadeAtExpedition: 'PL12',
    destinationFarm: 'MAHAJAMBA_NORD',
    destinationPondId: 'PG01A',
    nbHarvested: 840000,
    nbShipped: 800000,
    averageWeightMg: 8.5,
    packingStartTime: '03:30',
    packingEndTime: '05:00',
    timeSpentPackingHours: 1.5,
    numberBoxes: 56,
    boxCount: 56,
    boxVolumeLiters: 20,
    estimatedPlPerBox: 14286,
    animalsPerLiter: 714,
    totalDispatchedPl: 800000,
    averageBoxTemperatureC: 23.5,
    averageBoxPh: 8.05,
    temperatureC: 23.5,
    salinityPsu: 33.0,
    doMgL: 7.2,
    departureTime: '2026-11-25 04:00',
    batchId: 'BATCH-2026_02-BIO-0008',
    packingDensityGPerL: 7.8,
    transportVehicleType: 'Fast Speed Vessel BATEAU-VEDETTE-UNIMA-03',
    driverTransportRef: 'VESSEL-UNIMA-NAV-03',
    transportDepartureDate: '2026-11-25',
    transportDepartureHour: '05:30',
    totalTimePackingAndTransportHours: 4.5,
    maxSlaDeadlineTime: '2026-11-25 13:30',
    status: 'IN_TRANSIT_BOAT',
    responsibleOperator: 'Manda R.',
    observations: 'Multi-tank expedition: Red boxes (NU_03) + Black boxes (NU_06), 20L oxygenated boxes -> PG01A.'
  }
];

// 10. FIELD JOB CARDS
export const INITIAL_JOB_CARDS: JobCard[] = [
  {
    id: 'JOB-01',
    title: 'Routine Water Quality Monitoring (BM_1.1)',
    titleFr: 'Mesure Paramètres Eau (BM_1.1)',
    siteId: 'BROODSTOCK_FACILITY',
    areaId: 'MATURATION',
    tankId: 'BM_1.1',
    activityType: 'WATER_QUALITY',
    dueTime: '08:00',
    status: 'COMPLETED',
    assignedRole: 'Technician / Biologist',
    scheduledTimeStr: 'Morning 07:00'
  },
  {
    id: 'JOB-02',
    title: 'Critical DO Emergency Follow-up (BM_1.4)',
    titleFr: 'Alerte Contrôle Oxygène Suivi (BM_1.4)',
    siteId: 'BROODSTOCK_FACILITY',
    areaId: 'MATURATION',
    tankId: 'BM_1.4',
    activityType: 'WATER_QUALITY',
    dueTime: '09:00',
    status: 'OVERDUE',
    assignedRole: 'Technician / Biologist',
    scheduledTimeStr: 'Every 30 mins'
  },
  {
    id: 'JOB-03',
    title: 'Live Chaetoceros Algae In-Line Dosage (EL_12)',
    titleFr: 'Dosage Microalgues Bioréacteur (EL_12)',
    siteId: 'LARVAL_FACILITY',
    areaId: 'LARVAL',
    tankId: 'EL_12',
    activityType: 'FEEDING',
    dueTime: '11:00',
    status: 'DUE',
    assignedRole: 'Larval Rearing Team',
    scheduledTimeStr: 'Feeding 11:00'
  },
  {
    id: 'JOB-04',
    title: 'Daily Molting (Mue) Count & Survival Check',
    titleFr: 'Comptage Quotidien Mue (BM_1.1)',
    siteId: 'BROODSTOCK_FACILITY',
    areaId: 'MATURATION',
    tankId: 'BM_1.1',
    activityType: 'MOLT_COUNT',
    dueTime: '10:00',
    status: 'DUE',
    assignedRole: 'Maturation Technician',
    scheduledTimeStr: 'Morning 09:30'
  },
  {
    id: 'JOB-05',
    title: 'Evening Gonad Staging & Spawner Induction (BM_1.4)',
    titleFr: 'Inspection Gonades Stade 4 & Ponte (BM_1.4)',
    siteId: 'BROODSTOCK_FACILITY',
    areaId: 'MATURATION',
    tankId: 'BM_1.4',
    activityType: 'GONAD_INSPECT',
    dueTime: '19:00',
    status: 'DUE',
    assignedRole: 'Biologist',
    scheduledTimeStr: 'Evening 19:00'
  }
];

// 11. LAB MICROBIOLOGY SAMPLES (TCBS AGAR VIBRIO SCREEN)
export const INITIAL_LAB_SAMPLES: LabSample[] = [
  {
    id: 'LAB-2026-11-24-01',
    sampleTimestamp: '2026-11-24 20:00',
    resultTimestamp: '2026-11-25 08:00', // 12-hour deferred result!
    tankId: 'EL_12',
    batchId: 'BATCH-2026_02-BIO-0002',
    sampleType: 'WATER',
    plateType: 'TCBS_AGAR',
    greenColonies: 12,
    yellowColonies: 180,
    totalCfuMl: 192,
    status: 'COMPLETED',
    technician: 'Dr. Jerome Lab Lead',
    evaluation: 'OPTIMAL'
  },
  {
    id: 'LAB-2026-11-25-01',
    sampleTimestamp: '2026-11-25 08:00',
    tankId: 'BM_1.4',
    sampleType: 'WATER',
    plateType: 'TCBS_AGAR',
    greenColonies: 18,
    yellowColonies: 210,
    totalCfuMl: 228,
    status: 'INCUBATING',
    technician: 'Dr. Jerome Lab Lead',
    evaluation: 'ACCEPTABLE'
  }
];

// 12. USER PERSONAS (RBAC Scopes, PINs, Supervisor Flags & Access Expiry)
export const PERSONAS: UserPersona[] = [
  {
    id: 'P-01',
    name: 'Manda R.',
    role: 'SUPER_USER',
    roleDisplayFr: 'Directeur de Site',
    roleDisplayEn: 'Site Operations Manager',
    assignedSite: 'ALL',
    allowedLocations: ['MIFOKO', 'MAHAJAMBA'],
    allowedDepartments: ['BROODSTOCK', 'LARVAE', 'FARM', 'OPERATIONS'],
    permissions: ['CHLORINATE_TANK', 'LOCK_LARVAL_BASELINE', 'APPROVE_CORRECTION', 'OVERRIDE_GEOFENCE', 'RESOLVE_SYNC_CONFLICT', 'EDIT_MASTER_DATA', 'EDIT_THRESHOLDS', 'EDIT_GEOFENCE', 'MANAGE_USERS', 'EDIT_FARM_MAP', 'RECONCILE_DISPATCH'],
    pin: '1111',
    isSupervisor: true,
    validFrom: '2026-01-01',
    expiresAt: '2027-12-31',
    active: true,
    avatarInitials: 'MR'
  },
  {
    id: 'P-02',
    name: 'Richa V.',
    role: 'DEPARTMENT_HEAD',
    roleDisplayFr: 'Responsable Écloserie',
    roleDisplayEn: 'Hatchery Production Head',
    assignedSite: 'BROODSTOCK_FACILITY',
    allowedLocations: ['MIFOKO'],
    allowedDepartments: ['BROODSTOCK', 'LARVAE', 'OPERATIONS'],
    permissions: ['LOCK_LARVAL_BASELINE', 'APPROVE_CORRECTION', 'OVERRIDE_GEOFENCE', 'RESOLVE_SYNC_CONFLICT', 'EDIT_THRESHOLDS', 'RECONCILE_DISPATCH'],
    pin: '2222',
    isSupervisor: true,
    validFrom: '2026-01-01',
    expiresAt: '2027-06-30',
    active: true,
    avatarInitials: 'RV'
  },
  {
    id: 'P-03',
    name: 'Rivo R.',
    role: 'BIOLOGIST',
    roleDisplayFr: 'Biologiste Géniteurs',
    roleDisplayEn: 'Broodstock Biologist',
    assignedSite: 'BROODSTOCK_FACILITY',
    allowedLocations: ['MIFOKO'],
    allowedDepartments: ['BROODSTOCK', 'OPERATIONS'],
    permissions: ['OVERRIDE_GEOFENCE'],
    pin: '1234',
    isSupervisor: false,
    validFrom: '2026-01-01',
    expiresAt: '2027-03-31',
    active: true,
    avatarInitials: 'RR'
  },
  {
    id: 'P-04',
    name: 'Aina T.',
    role: 'TECHNICIAN',
    roleDisplayFr: 'Technicien Larvaire',
    roleDisplayEn: 'Larval Shift Technician',
    assignedSite: 'LARVAL_FACILITY',
    allowedLocations: ['MIFOKO'],
    allowedDepartments: ['LARVAE', 'OPERATIONS'],
    permissions: ['LOCK_LARVAL_BASELINE'],
    pin: '2468',
    isSupervisor: false,
    validFrom: '2026-01-01',
    expiresAt: '2026-12-15', // Near expiry demo alert
    active: true,
    avatarInitials: 'AT'
  },
  {
    id: 'P-05',
    name: 'Dr. Jerome L.',
    role: 'LAB_SPECIALIST',
    roleDisplayFr: 'Responsable Microbiologie',
    roleDisplayEn: 'Microbiology QA Lead',
    assignedSite: 'ALL',
    allowedLocations: ['MIFOKO', 'MAHAJAMBA'],
    allowedDepartments: ['BROODSTOCK', 'LARVAE', 'FARM', 'OPERATIONS'],
    permissions: ['CHLORINATE_TANK', 'APPROVE_CORRECTION', 'EDIT_MASTER_DATA'],
    pin: '3333',
    isSupervisor: true,
    validFrom: '2026-01-01',
    expiresAt: '2027-12-31',
    active: true,
    avatarInitials: 'JL'
  },
  {
    id: 'P-06',
    name: 'Fidy A.',
    role: 'FARM_MANAGER',
    roleDisplayFr: 'Chef de Ferme Mahajamba',
    roleDisplayEn: 'Mahajamba Farm Manager',
    assignedSite: 'MAHAJAMBA_FARM',
    allowedLocations: ['MAHAJAMBA'],
    allowedDepartments: ['FARM', 'OPERATIONS'],
    permissions: ['OVERRIDE_GEOFENCE', 'EDIT_FARM_MAP', 'RECONCILE_DISPATCH', 'RESOLVE_SYNC_CONFLICT'],
    pin: '5555',
    isSupervisor: true,
    validFrom: '2026-01-01',
    expiresAt: '2027-12-31',
    active: true,
    avatarInitials: 'FA'
  },
  {
    id: 'P-07',
    name: 'Miary S.',
    role: 'ADMIN',
    roleDisplayFr: 'Administrateur Système',
    roleDisplayEn: 'System & Governance Admin',
    assignedSite: 'ALL',
    allowedLocations: ['MIFOKO', 'MAHAJAMBA'],
    allowedDepartments: ['BROODSTOCK', 'LARVAE', 'FARM', 'OPERATIONS'],
    permissions: ['CHLORINATE_TANK', 'LOCK_LARVAL_BASELINE', 'APPROVE_CORRECTION', 'OVERRIDE_GEOFENCE', 'RESOLVE_SYNC_CONFLICT', 'EDIT_MASTER_DATA', 'EDIT_THRESHOLDS', 'EDIT_GEOFENCE', 'MANAGE_USERS', 'EDIT_FARM_MAP', 'RECONCILE_DISPATCH'],
    pin: '9999',
    isSupervisor: true,
    validFrom: '2026-01-01',
    expiresAt: '2028-01-01',
    active: true,
    avatarInitials: 'MS'
  }
];
