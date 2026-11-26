// UNIMA Madagascar Aquaculture Management System (AMS)
// Domain Types & Data Contracts synthesized from UNIMA Field Excel & FRD v1.0
// Fully aligned with Quality Operational Workflows and Label Rouge / Organic standards

export type WaterSystemType = 'OPEN_FLOW' | 'RAS';
export type TankStatus = 'ACTIVE' | 'DRY_OUT' | 'CLEANING' | 'MAINTENANCE' | 'CLOSED';

export type BiologicalStage = 
  | 'BROODSTOCK_PREP'    // Préparation / Acclimatation (P_1.1, P_1.2)
  | 'MATURATION'         // Maturation (BM_1.1..1.5)
  | 'SPAWNING'           // Ponte individuelle (SP_01..18)
  | 'INCUBATION'         // Incubation œufs
  | 'NAUPLII'            // Nauplii (Nii, J1-J2)
  | 'ZOEA_1' | 'ZOEA_2' | 'ZOEA_3' // Zoea (Z1-Z3)
  | 'MYSIS_1' | 'MYSIS_2' | 'MYSIS_3' // Mysis (M1-M3)
  | 'PL_1_6'             // Post-Larves 1 à 6 (PL1-PL6)
  | 'NURSERY'            // Nurserie (NUR)
  | 'DISPATCHED';        // Expédié AQUALMA

export type CertificationStream = 'BIO' | 'LABEL_ROUGE' | 'CONVENTIONAL';

// Standardized Animal Welfare Clinical Observation Codes from UNIMA Excel
export type AnimalWelfareCode = 'N_br' | 'N_pa' | 'N_q' | 'C_pa' | 'Rc' | 'Mo';

export const ANIMAL_WELFARE_CATALOG: Record<AnimalWelfareCode, { code: AnimalWelfareCode; labelFr: string; labelEn: string; severity: 'LOW' | 'MEDIUM' | 'HIGH' }> = {
  N_br: { code: 'N_br', labelFr: 'Nécrose branchie', labelEn: 'Gill necrosis', severity: 'HIGH' },
  N_pa: { code: 'N_pa', labelFr: 'Nécrose patte', labelEn: 'Leg necrosis', severity: 'MEDIUM' },
  N_q: { code: 'N_q', labelFr: 'Nécrose queue', labelEn: 'Tail necrosis', severity: 'HIGH' },
  C_pa: { code: 'C_pa', labelFr: 'Pattes cassées', labelEn: 'Broken walking legs', severity: 'LOW' },
  Rc: { code: 'Rc', labelFr: 'Rostre cassé', labelEn: 'Broken rostrum', severity: 'LOW' },
  Mo: { code: 'Mo', labelFr: 'Molle (Exosquelette)', labelEn: 'Soft shell', severity: 'MEDIUM' },
};

// Eyestalk Ring Color Codes
export type EyestalkRingColor = 'NO' | 'BL' | 'BR' | 'VE' | 'RO';

export interface Tank {
  id: string;             // e.g. "BM_1.1", "P_1.1", "EL_12", "NUR_01"
  name: string;
  shortCode: string;
  siteId: 'BROODSTOCK_FACILITY' | 'LARVAL_FACILITY';
  areaId: 'PREPARATION' | 'MATURATION' | 'SPAWNING' | 'INCUBATION' | 'LARVAL' | 'NURSERY' | 'ALGAE' | 'ARTEMIA';
  volumeM3: number;
  waterSystem: WaterSystemType;
  status: TankStatus;
  currentStage: BiologicalStage;
  currentBatchId?: string;
  stockCount: number;     // Active population balance
  biomassKg?: number;
  daysInTank?: number;    // Days in current tank
  daysInPrep?: number;    // Days spent in preparation phase
  lastFeedingTime?: string;
  lastReadingTime?: string;
  hasAlert?: boolean;
  alertType?: 'DO_CRITICAL' | 'PH_WARNING' | 'TEMP_SPIKE' | 'OVERDUE_FEED' | 'PATHOGEN_WARNING';
  isChlorinated?: boolean;
  chlorinationReason?: string;
}

// Individual Broodstock Shrimp (Males & Females)
export interface BroodstockIndividual {
  id: string;                  // e.g. "M_MG25.05_0001" or "F_SG26.01_No_0001"
  sex: 'M' | 'F';
  family: string;              // e.g. "MG25.05", "SG26.01"
  averageWeightGrams: number;  // Grams
  ageDays?: number;            // Days
  eyetagColor?: EyestalkRingColor; // For females
  eyetagNumber?: string;       // "0001"
  batchCode: string;           // "2027_01"
  receptionDate: string;
  storeroomId: string;         // Mandatory link to storeroom
  siteOfOrigin: string;        // e.g. "Moramba Wild GBC"
  tankOfOrigin: string;        // e.g. "P_1.1"
  currentTankId: string;       // e.g. "BM_1.1"
  originalMaturationTankId: string;
  gonadStage?: 1 | 2 | 3 | 4;  // Females
  isAblated?: boolean;         // Ligature
  ablationDate?: string;
  welfareObservations: AnimalWelfareCode[];
  lastMoltDate?: string;
  moltCount: number;
  spawningCount: number;
  cumulativeEggs: number;
  certification: CertificationStream;
  status: 'ACTIVE' | 'SPAWNING' | 'RESTING' | 'CULLED';
  comments?: string;
  // Backward compatibility convenience fields
  ringColor?: EyestalkRingColor;
  ringNumber?: string;
  displayName?: string;
  weightGrams?: number;
  spawningHistoryCount?: number;
  originSource?: string;
}

// Backward compatibility alias
export type BroodstockFemale = BroodstockIndividual;

// Maturation Daily Tank Summary & Gonad Distribution
export interface MaturationDailyRecord {
  id: string;
  tankId: string;              // e.g. "BM_1.1"
  date: string;
  batchCode: string;           // "2026_02"
  broodstockOrigin: 'RW' | 'DOMESTIC'; // RW = Real Wild
  maleCount: number;
  maleAvgWeightGrams: number;
  femaleCount: number;
  femaleAvgWeightGrams: number;
  totalShrimp: number;         // Calculated sum
  survivalMalePct: number;     // Calculated
  survivalFemalePct: number;   // Calculated
  totalWeightKg: number;       // Calculated sum
  chargeKgPerM3: number;       // Biomass density
  tnPercent: number;           // % Taux de Nourrissage (Feeding rate % of biomass)
  squidRationKg: number;       // Fresh calamar daily ration
  expectedNauplii: number;
  spawningFemalesCount: number;
  totalNaupliiProduced: number;
  photoperiod: string;         // "14h Light / 10h Dark, 450nm"
  waterTemperatureC: number;
  incomeWaterTemperatureC: number;
  doPercentSat: number;
  doMgL: number;
  salinityPsu: number;
  waterSystem: WaterSystemType; // RAS / OFR
  // Gonad Staging Distribution (per tank)
  stage1Count: number;
  stage2Count: number;
  stage3Count: number;
  stage4Count: number;
  // Microbiology per tank
  nbGreenColonies: number;     // Vibrio screen
  nbYellowColonies: number;
  ratioYellowGreen: number;    // Calculated Y/G ratio
  activities: string[];        // "Cleaning walls, vacuuming"
}

// 3-Day Sequential Spawning & Nauplii (Nii) Production Ledger
export interface SpawningRecord {
  id: string;
  dateOfSelection: string;     // Day 0 (~19:00)
  dateOfHarvest: string;       // Day 1 (~05:00)
  dateOfShipment: string;      // Day 2 (Shipment to Larval Wing, age J1)
  maturationTankId: string;    // e.g. "BM_1.4"
  femaleId: string;            // e.g. "F_SG26.01_N_0087"
  spawningTankId: string;      // e.g. "SP_18"
  femaleWeightGrams: number;   // Updated female weight
  hourOfSpawn: string;         // e.g. "22:30:00"
  typeOfSpawn: 'PT' | 'PP' | 'NP' | 'PENDING'; // PT=Total, PP=Partial, NP=None
  selectionRecurrence: number; // Starting at 0, +1 per selection
  lifetimeSpawnsCount: number; // Starting at 0, +1 per spawn
  eggsHarvestedCount: number;  // e.g. 560,000
  naupliiEstimatedCount: number; // e.g. 450,000
  fertilityRatePct: number;    // Calculated: (Nauplii est / Eggs) * 100
  naupliiCollectedCount: number; // e.g. 428,500
  hatchingRatePct: number;     // Calculated: (Collected / Est) * 100
  naupliiTransferredCount: number;
  destinationLarvalTankId: string; // e.g. "EL_12"
  quality: CertificationStream; // BIO, LABEL_ROUGE, CONVENTIONAL
  ageAtShipment: string;       // "J1" (1 day old)
  biologicalStage: 'Nii';
  returnTankId: string;        // Locked origin tank (e.g. "BM_1.4")
  operator: string;
  notes?: string;
  syncStatus: 'SYNCED' | 'QUEUED_OFFLINE';
  // Backward compatibility fields
  outcome?: 'TOTAL_SPAWN' | 'PARTIAL_SPAWN' | 'NO_SPAWN' | 'PENDING';
  postSpawnWeightGrams?: number;
  eggsCollectedEstimate?: number;
  selectionTimestamp?: string;
  outcomeTimestamp?: string;
  originalMaturationTankId?: string;
}

// Backward compatibility alias for SpawningOutcome
export type SpawningOutcome = 'TOTAL_SPAWN' | 'PARTIAL_SPAWN' | 'NO_SPAWN' | 'PENDING';

// Larval Inception / Reception Record (Survival Baseline Lock)
export interface LarvalReceptionRecord {
  id: string;
  date: string;
  sourceSpawningRecordId?: string;
  sourceTankId: string;        // e.g. "BM_1.4" or Hatchery Spawning
  destinationTankId: string;   // e.g. "EL_12"
  naupliiSentCount: number;    // Raw count from BS, non-editable
  ageDays: number;             // Usually J1
  productionStage: 'Nii' | 'Larvaire' | 'Nurserie';
  stade: 'Z1' | 'Nii';
  quality: CertificationStream;// BIO, LABEL_ROUGE, CONVENTIONAL
  traceabilityCode: string;    // Auto-generated: YYYY_MM/QUALITY/XXXX (e.g. 2026_02/BIO/0002)
  totalMalformationPct: number;// Sum of malformations
  malformationTypes: {
    typeName: string;
    percentage: number;
  }[];
  // System Safeguard: Editable only once, then cryptographically locked as survival baseline!
  lockedBaselineNaupliiInput: number; 
  isBaselineLocked: boolean;
  observations?: string;
  receivedBy: string;
}

// Production Batch Model
export interface ProductionBatch {
  id: string;                  // e.g. "BATCH-2026_02-BIO-0002"
  code: string;                // "2026_02/BIO/0002"
  isGroupment?: boolean;       // Set true if created by Regroupement
  groupmentCode?: string;      // "YYYY_MM/QUALITY/G/XXXX"
  parentFemaleIds: string[];
  parentTankIds: string[];
  stage: BiologicalStage;
  currentStadeMajoritaire: string; // e.g. "Z1", "(M1)", "PL2"
  siteId: 'BROODSTOCK_FACILITY' | 'LARVAL_FACILITY';
  currentTankId: string;
  hatchDate: string;
  ageDays: number;
  lockedBaselineInput: number; // Sum of origin inputs
  currentEstimatedStock: number;
  lastSampleMeanCount?: number;
  survivalRatePct: number;     // (currentEstimatedStock / lockedBaselineInput) * 100
  densityPerM3: number;
  certification: CertificationStream;
  createdAt: string;
  // Backward compatibility alias
  authoritativeStockedNauplii?: number;
}

// Larval Rearing Daily Registration
export interface LarvalDailyRecord {
  id: string;
  tankId: string;              // e.g. "EL_12"
  batchCode: string;           // "2026_02/BIO/0002"
  date: string;
  time: string;
  quality: CertificationStream;
  productionStage: 'Nii' | 'Larvaire' | 'Nurserie';
  daysInTank: number;
  stadeMajoritaire: string;    // e.g. "Z1", "Z2", "M1", "PL1"
  lockedNbInput: number;       // Invariable baseline
  nbEstimated: number;         // Current population estimate
  survivalPct: number;         // Auto-calculated
  densityPerLiter: number;     // Animals/L
  // Volumetric Sample Triplet Breakdown
  sampleVolumeMl: number;
  sampleActiveMotileCount: number; // AM
  sampleMoribundWeakCount: number; // M
  sampleDeadCount: number;         // F / Morts
  // Digestive Tract Fullness
  gutFullnessGrade: 0 | 1 | 2 | 3 | 4; // 0=Empty, 4=100% full
  // Water & Environment
  temperatureC: number;
  salinityPsu: number;
  ph: number;
  doPercentSat: number;
  waterRenewalPct: number;     // 1% to 100% (e.g. 30%, 50%, 75%)
  // Feed Distribution
  algaeTargetCellsPerMl: number;   // e.g. 25 cells/mL
  algaeLarvalTankCellsPerMl: number;
  algaeBioreactorCellsPerMl: number; // e.g. 10^6
  algaeLitersAdded: number;        // Calculated volume to add
  artemiaBrand: string;
  artemiaConeId: string;
  artemiaIncubationHours: 16 | 20 | 24;
  artemiaLitersAdded: number;
  chemicalsApplied?: string;
  // Microbiology
  microbioYellowColonies?: number;
  microbioGreenColonies?: number;
  observations?: string;
  technician: string;
}

// Transfer & Regroupment Record
export interface TransferRecord {
  id: string;
  date: string;
  typeOfTransfer: 'Regroupement' | 'Mise en nurserie' | 'Transfert standard';
  tankOfOrigin: string;
  tankOfDestination: string;
  productionStage: 'Larvaire' | 'Nurserie';
  stade: string;
  nbTransferred: number;
  closeOriginTank: boolean;
  generatedGroupmentBatchCode?: string; // YYYY_MM/QUALITY/G/XXXX
  summedBaselineInput?: number;
  observations?: string;
  operator: string;
}

// Maritime Expedition to AQUALMA Grow-out Farms
export interface DispatchRecord {
  id: string;                  // e.g. "EXP_2026_0088" or "DSP-2026-088"
  date: string;
  site: string;                // "Hatchery Maritime Dock"
  batchCode: string;           // "2026_02/BIO/0008"
  sourceTankId: string;        // Nursery tank (e.g. "NUR_01")
  closeTank: boolean;          // If YES, automatically close tank
  stadeAtExpedition: string;   // e.g. "PL5", "PL6"
  destinationFarm: 'AQUALMA_POND_A' | 'AQUALMA_POND_B' | 'BESALAMPY';
  nbHarvested: number;         // Exact count for biological survival audit
  nbShipped: number;           // Net shipped count (adjusted for security margin)
  averageWeightMg: number;     // IN MILLIGRAMS (e.g. 8.5 mg)
  // Cold Chain & Packing Chronometer
  packingStartTime: string;    // hh:mm (e.g. "03:30")
  packingEndTime: string;      // hh:mm (e.g. "05:00")
  timeSpentPackingHours: number; // Calculated delta (e.g. 1.5h)
  numberBoxes: number;         // Number of oxygenated transport boxes
  boxCount: number;            // Alias
  estimatedPlPerBox: number;
  totalDispatchedPl: number;   // Alias for nbShipped
  averageBoxTemperatureC: number; // e.g. 23.5°C
  averageBoxPh: number;        // e.g. 8.05
  packingDensityGPerL: number; // Must be < 10.0 g/L for Label Rouge
  transportVehicleType: string;// "Fast Vessel UNIMA-NAV-03"
  driverTransportRef: string;
  transportDepartureDate?: string;
  transportDepartureHour?: string; // hh:mm (e.g. "05:30")
  totalTimePackingAndTransportHours?: number; // Chronometer towards 10h SLA
  maxSlaDeadlineTime?: string;  // 10 hours from packing start
  status: 'PACKED' | 'IN_TRANSIT_BOAT' | 'DELIVERED_PENDING_RECON' | 'ACCEPTED' | 'DISPUTED';
  farmReceivedPl?: number;
  disputeReason?: string;
  responsibleOperator?: string;
  observations?: string;
  // Backward compatibility aliases
  batchId?: string;
  departureTime?: string;
  departureTimestamp?: string;
  arrivalSlaHours?: number;
  slaDeadlineTimestamp?: string;
  temperatureC?: number;
  salinityPsu?: number;
  doMgL?: number;
}

// Storeroom Inventory Item linked to Transactions
export interface InventoryItem {
  id: string;                  // e.g. "INV-CALAMAR", "INV-CYST-01"
  code: string;                // e.g. "CLM", "ART", "FPK", "GEM", "SPI"
  name: string;                // e.g. "Calamar Frais (Squid)", "Cystes Artemia Sep-Art"
  category: 'FEED' | 'LIVE_FEED_INPUT' | 'CHEMICAL' | 'PROBIOTIC';
  unit: string;                // "kg", "g", "L"
  availableQuantity: number;
  minThreshold: number;
  costPerUnit: number;
  currency: 'MGA' | 'EUR' | 'USD';
  lots: InventoryLot[];
}

export interface InventoryLot {
  lotCode: string;             // e.g. "2027/08", "LOT-ART-26A"
  supplier: string;
  receivedDate: string;
  expiryDate: string;
  initialQuantity: number;
  remainingQuantity: number;
  unit: string;
}

export interface WaterQualityReading {
  id: string;
  tankId: string;
  timestamp: string;
  systemSyncTimestamp?: string;
  temperatureC: number;
  ph: number;
  doPercentSat: number;
  doMgL: number;
  salinityPsu: number;
  waterSystem: WaterSystemType;
  nh3Nh4MgL?: number;
  no2MgL?: number;
  no3MgL?: number;
  alkalinityMgL?: number;
  samplerName: string;
  isAlert: boolean;
  alertReason?: string;
  syncStatus: 'SYNCED' | 'QUEUED_OFFLINE';
}

export interface FeedingEvent {
  id: string;
  tankId: string;
  batchId?: string;
  timestamp: string;
  feedType: 'MICROALGAE' | 'ARTEMIA' | 'MICROPELLET' | 'PASTE_MARINE' | 'SQUID';
  itemName: string;
  inventoryLotCode: string;
  quantity: number;
  unit: 'L' | 'g' | 'kg' | 'M_cysts';
  operator: string;
  leftoverObservation?: 'NONE' | 'LIGHT' | 'MODERATE' | 'HEAVY';
  notes?: string;
  syncStatus: 'SYNCED' | 'QUEUED_OFFLINE';
}

export interface JobCard {
  id: string;
  title: string;
  titleFr: string;
  siteId: 'BROODSTOCK_FACILITY' | 'LARVAL_FACILITY';
  areaId: string;
  tankId: string;
  activityType: 'WATER_QUALITY' | 'FEEDING' | 'MOLT_COUNT' | 'GONAD_INSPECT' | 'TANK_CLEANING' | 'MORTALITY_LOG';
  dueTime: string;
  status: 'DUE' | 'COMPLETED' | 'OVERDUE';
  assignedRole: string;
  scheduledTimeStr: string;
}

export interface LabSample {
  id: string;
  sampleTimestamp: string;
  resultTimestamp?: string;
  tankId: string;
  batchId?: string;
  sampleType: 'WATER' | 'LARVAE' | 'SWAB' | 'ALGAE';
  plateType: 'TCBS_AGAR' | 'MARINE_AGAR';
  greenColonies?: number;
  yellowColonies?: number;
  totalCfuMl?: number;
  status: 'INCUBATING' | 'COMPLETED';
  technician: string;
  evaluation: 'OPTIMAL' | 'ACCEPTABLE' | 'PATHOGEN_WARNING';
}

export interface UserPersona {
  id: string;
  name: string;
  role: 'SUPER_USER' | 'DEPARTMENT_HEAD' | 'BIOLOGIST' | 'TECHNICIAN' | 'LAB_SPECIALIST';
  roleDisplayFr: string;
  roleDisplayEn: string;
  assignedSite: 'BROODSTOCK_FACILITY' | 'LARVAL_FACILITY' | 'ALL';
  avatarInitials: string;
}

export interface QueuedOfflineTransaction {
  id: string;
  type: 'WATER_QUALITY' | 'FEEDING' | 'SPAWNING_SELECTION' | 'SPAWNING_OUTCOME' | 'JOB_CARD' | 'DISPATCH_RECON' | 'TRANSFER' | 'CHLORINATION';
  operationalTimestamp: string;
  systemSyncTimestamp?: string;
  payload: any;
  status: 'QUEUED' | 'SYNCED' | 'ERROR';
}
