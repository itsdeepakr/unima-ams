// UNIMA Madagascar Aquaculture Management System (AMS)
// Domain Types & Data Contracts synthesized from UNIMA Field Excel & Consolidated Nov 28-30 FRD
// Fully aligned with Quality Operational Workflows, Mahajamba Farm, Tablet Sync & Traceability standards

export type WaterSystemType = 'OPEN_FLOW' | 'RAS';
export type TankStatus = 'ACTIVE' | 'DRY_OUT' | 'CLEANING' | 'MAINTENANCE' | 'CLOSED';

export type LocationId = 'MIFOKO' | 'MAHAJAMBA';
export type DepartmentId = 'BROODSTOCK' | 'LARVAE' | 'FARM' | 'OPERATIONS';
export type GeofenceMode = 'Off' | 'Warn' | 'Enforce';

export type BiologicalStage =
  | 'BROODSTOCK_PREP'    // Préparation / Acclimatation (P_1.1, P_1.2)
  | 'MATURATION'         // Maturation (BM_1.1..2.8)
  | 'SPAWNING'           // Ponte individuelle (ST_01..40)
  | 'INCUBATION'         // Incubation œufs (HT_01..40)
  | 'NAUPLII'            // Nauplii (NT_01..40, T1..T4, J1-J2)
  | 'ZOEA_1' | 'ZOEA_2' | 'ZOEA_3' // Zoea (Z1-Z3)
  | 'MYSIS_1' | 'MYSIS_2' | 'MYSIS_3' // Mysis (M1-M3)
  | 'PL_1_6'             // Post-Larves 1 à 6+ (EL_01..24)
  | 'NURSERY'            // Nurserie (NU_01..08)
  | 'DISPATCHED';        // Expédié Mahajamba / AQUALMA

export type CertificationStream = 'BIO' | 'LABEL_ROUGE' | 'CONVENTIONAL';

// Standardized Animal Welfare Clinical Observation Codes from UNIMA Excel + Nov 28 FRD
export type AnimalWelfareCode = 'N_br' | 'N_pa' | 'N_q' | 'C_pa' | 'Rc' | 'Mo' | 'Bg';

export const ANIMAL_WELFARE_CATALOG: Record<
  AnimalWelfareCode,
  { code: AnimalWelfareCode; labelFr: string; labelEn: string; severity: 'LOW' | 'MEDIUM' | 'HIGH' }
> = {
  N_br: { code: 'N_br', labelFr: 'Nécrose branchie', labelEn: 'Gill necrosis', severity: 'HIGH' },
  N_pa: { code: 'N_pa', labelFr: 'Nécrose patte', labelEn: 'Leg necrosis', severity: 'MEDIUM' },
  N_q: { code: 'N_q', labelFr: 'Nécrose queue', labelEn: 'Tail necrosis', severity: 'HIGH' },
  C_pa: { code: 'C_pa', labelFr: 'Pattes cassées', labelEn: 'Broken walking legs', severity: 'LOW' },
  Rc: { code: 'Rc', labelFr: 'Rostre cassé', labelEn: 'Broken rostrum', severity: 'LOW' },
  Mo: { code: 'Mo', labelFr: 'Molle (Exosquelette)', labelEn: 'Soft shell', severity: 'MEDIUM' },
  Bg: { code: 'Bg', labelFr: 'Branchies noires / encrassées', labelEn: 'Black / Fouled gills', severity: 'HIGH' },
};

// Eyestalk Ring Color Codes (Master data configurable, supports legacy uppercase & 2-char FRD codes)
export type EyestalkRingColor = 'NO' | 'BL' | 'BR' | 'VE' | 'RO' | 'JA' | 'No' | 'Ro' | 'Ja' | 'Bl' | 'Ve' | 'Br';

// Mandatory Temporal & Device Audit Fields (FRD §2.2, §18.7)
export interface TemporalAuditFields {
  businessDate?: string;       // Operational/shift date YYYY-MM-DD (separate from clock timestamp)
  recordedAt?: string;         // Device ISO timestamp
  syncedAt?: string;           // Server UTC ISO timestamp
  deviceId?: string;           // e.g. BS-01, LV-02, FM-01, WEB
  editedAt?: string;           // Set if edited within 1-hour window
  editReason?: string;
  editedBy?: string;
  photoAttached?: boolean;
  photoLabel?: string;
}

export interface LatLng {
  lat: number;
  lng: number;
}

export interface GeofenceConfig {
  mode: GeofenceMode;
  radiusMeters: number;        // 10m circle hatchery / 15m pond polygon buffer
  minAccuracyMeters: number;   // Default ±8m GPS accuracy gate
  latitude: number;
  longitude: number;
}

export interface SiteLocation {
  id: LocationId;
  code: string;
  nameEn: string;
  nameFr: string;
  geofence: GeofenceConfig;
}

export interface Tank {
  id: string;             // e.g. "BM_1.1", "P_1.1", "EL_12", "NU_01"
  name: string;
  shortCode: string;
  siteId: 'BROODSTOCK_FACILITY' | 'LARVAL_FACILITY';
  locationId?: LocationId;
  departmentId?: DepartmentId;
  greenhouse?: string;    // e.g. "STORAGE", "MATURATION_1", "MATURATION_2", "GH1".."GH4", "NURSERY", "ARTEMIA_GH1", "ARTEMIA_GH2", "ALGAE"
  areaId: 'PREPARATION' | 'MATURATION' | 'SPAWNING' | 'INCUBATION' | 'LARVAL' | 'NURSERY' | 'ALGAE' | 'ARTEMIA';
  volumeM3: number;
  surfaceAreaM2?: number; // For kg/m² stocking density in storage/maturation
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
  coordinates?: LatLng;
  snakeOrder?: number;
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
  isUntagged?: boolean;        // True when in Lost-Tag Pool
  inferredOriginTag?: string;  // Possible previous tag matched by weight/family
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
  ablationOperator?: string;
  healthCertRef?: string;
  welfareObservations: AnimalWelfareCode[];
  lastMoltDate?: string;
  moltCount: number;
  spawningCount: number;
  cumulativeEggs: number;
  certification: CertificationStream;
  status: 'ACTIVE' | 'SPAWNING' | 'RESTING' | 'CULLED' | 'MORTALITY';
  discardReason?: string;
  discardedAt?: string;
  discardedBy?: string;
  comments?: string;
  // Backward compatibility convenience fields
  ringColor?: EyestalkRingColor;
  ringNumber?: string;
  displayName?: string;
  weightGrams?: number;
  spawningHistoryCount?: number;
  originSource?: string;
}

export type BroodstockFemale = BroodstockIndividual;

// Maturation Daily Tank Summary & Gonad Distribution
export interface MaturationDailyRecord extends TemporalAuditFields {
  id: string;
  tankId: string;              // e.g. "BM_1.1"
  date: string;
  batchCode: string;           // "2026_02"
  broodstockOrigin: 'RW' | 'DOMESTIC';
  maleCount: number;
  maleAvgWeightGrams: number;
  femaleCount: number;
  femaleAvgWeightGrams: number;
  totalShrimp: number;
  survivalMalePct: number;
  survivalFemalePct: number;
  totalWeightKg: number;
  chargeKgPerM3: number;
  chargeKgPerM2?: number;
  tnPercent: number;           // Legacy/derived telemetry only (no auto-ration in Phase 1)
  squidRationKg: number;       // Derived from actual Phase 1 FEFO feedings
  expectedNauplii: number;
  spawningFemalesCount: number;
  totalNaupliiProduced: number;
  photoperiod: string;
  waterTemperatureC: number;
  incomeWaterTemperatureC: number;
  doPercentSat: number;
  doMgL: number;
  salinityPsu: number;
  ph?: number;
  waterSystem: WaterSystemType;
  stage1Count: number;
  stage2Count: number;
  stage3Count: number;
  stage4Count: number;
  nbGreenColonies: number;
  nbYellowColonies: number;
  ratioYellowGreen: number;
  activities: string[];
  mortalityMales?: number;
  mortalityFemales?: number;
  moltsObserved?: number;
  spermatophoreLost?: number;
}

// 4 FRD Nii Outcomes (§9.5) + Tub Chain ST -> HT -> NT -> Container
export type NiiProductionOutcome = 'SPAWNED_NII' | 'SPAWNED_NO_NII' | 'NOT_SPAWNED' | 'ABSORBED' | 'PENDING';

// 3-Day Sequential Spawning & Nauplii (Nii) Production Ledger
export interface SpawningRecord extends TemporalAuditFields {
  id: string;
  dateOfSelection: string;
  dateOfHarvest: string;
  dateOfShipment: string;
  maturationTankId: string;
  femaleId: string;
  spawningTankId: string;      // ST_01..40
  hatchingTubId?: string;      // HT_01..40 (matched number to ST)
  niiTubId?: string;           // NT_01..40
  containerId?: 'T1' | 'T2' | 'T3' | 'T4';
  containerBatchRef?: string;  // YYYY_MM_DD/N/Tx
  femaleWeightGrams: number;
  hourOfSpawn: string;
  typeOfSpawn: 'PT' | 'PP' | 'NP' | 'PENDING';
  niiOutcome?: NiiProductionOutcome;
  pickupCount?: number;
  spawnCount?: number;
  selectionRecurrence: number;
  lifetimeSpawnsCount: number;
  eggsHarvestedCount: number;
  naupliiEstimatedCount: number;
  fertilityRatePct: number;
  naupliiCollectedCount: number;
  hatchingRatePct: number;
  naupliiTransferredCount: number;
  destinationLarvalTankId: string;
  quality: CertificationStream;
  ageAtShipment: string;
  biologicalStage: 'Nii';
  gutFullness?: 0 | 1 | 2 | 3 | 4;
  returnTankId: string;
  operator: string;
  notes?: string;
  syncStatus: 'SYNCED' | 'QUEUED_OFFLINE';
  outcome?: 'TOTAL_SPAWN' | 'PARTIAL_SPAWN' | 'NO_SPAWN' | 'PENDING';
  postSpawnWeightGrams?: number;
  eggsCollectedEstimate?: number;
  selectionTimestamp?: string;
  outcomeTimestamp?: string;
  originalMaturationTankId?: string;
}

export type SpawningOutcome = 'TOTAL_SPAWN' | 'PARTIAL_SPAWN' | 'NO_SPAWN' | 'PENDING';

export interface NaupliiContainer {
  id: 'T1' | 'T2' | 'T3' | 'T4';
  batchRef: string;            // e.g. "2026_11_26/N/T1"
  sourceNiiTubs: string[];     // e.g. ["NT_03", "NT_07"]
  motherFemaleIds: string[];
  families: string[];
  quality: CertificationStream;
  totalNauplii: number;
  remainingNauplii: number;
  collectedDate: string;
  status: 'FILLING' | 'READY_FOR_LARVAE' | 'DISPATCHED';
}

export interface BatchCorrectionRequest {
  id: string;
  receptionId: string;
  batchCode: string;
  tankId: string;
  previousValue: number;
  requestedValue: number;
  reason: string;
  requestedBy: string;
  requestedAt: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface LarvalReceptionRecord extends TemporalAuditFields {
  id: string;
  date: string;
  sourceSpawningRecordId?: string;
  sourceContainerId?: 'T1' | 'T2' | 'T3' | 'T4';
  sourceContainerRef?: string; // YYYY_MM_DD/N/Tx
  sourceTankId: string;
  destinationTankId: string;
  splitSuffix?: string;        // "-S1", "-S2" when splitting 1 container over multiple EL tanks
  naupliiSentCount: number;
  ageDays: number;
  productionStage: 'Nii' | 'Larvaire' | 'Nurserie';
  stade: 'Z1' | 'Nii';
  quality: CertificationStream;
  traceabilityCode: string;    // YYYY_MM/QUALITY/XXXX(-S1)
  totalMalformationPct: number;
  malformationTypes: {
    typeName: string;
    percentage: number;
  }[];
  lockedBaselineNaupliiInput: number;
  isBaselineLocked: boolean;
  observations?: string;
  receivedBy: string;
}

export interface ProductionBatch {
  id: string;
  code: string;
  isGroupment?: boolean;
  isSplit?: boolean;
  parentBatchCode?: string;
  groupmentCode?: string;
  sourceContainerRef?: string;
  parentFemaleIds: string[];
  parentTankIds: string[];
  stage: BiologicalStage;
  currentStadeMajoritaire: string;
  stageMix?: { stage: string; pct: number }[];
  siteId: 'BROODSTOCK_FACILITY' | 'LARVAL_FACILITY';
  currentTankId: string;
  hatchDate: string;
  ageDays: number;
  lockedBaselineInput: number;
  currentEstimatedStock: number;
  lastSampleMeanCount?: number;
  survivalRatePct: number;
  densityPerM3: number;
  certification: CertificationStream;
  createdAt: string;
  authoritativeStockedNauplii?: number;
}

export interface LarvalStageMixEntry {
  stage: string;               // Nii, Z1..Z3, M1..M3, PL1..PL25
  pct: number;                 // Sum must equal 100
  estimatedCount?: number;
}

export interface LarvalDailyRecord extends TemporalAuditFields {
  id: string;
  tankId: string;
  batchCode: string;
  date: string;
  time: string;
  quality: CertificationStream;
  productionStage: 'Nii' | 'Larvaire' | 'Nurserie';
  daysInTank: number;
  stadeMajoritaire: string;
  stageMix?: LarvalStageMixEntry[]; // Observed % mix
  lockedNbInput: number;
  nbEstimated: number;
  survivalPct: number;
  densityPerLiter: number;
  sampleVolumeMl: number;
  sampleActiveMotileCount: number;
  sampleMoribundWeakCount: number;
  sampleDeadCount: number;
  abnormalTypes?: string[];    // Weak, Dead, Malformed, Bolitas
  gutFullnessGrade: 0 | 1 | 2 | 3 | 4;
  temperatureC: number;        // Primary / latest temp
  temp0630?: number;
  temp1330?: number;
  temp1830?: number;
  salinityPsu: number;
  ph: number;
  doPercentSat: number;
  waterRenewalPct: number;
  // Feed Distribution (Phase 1: Algae calc removed from larvae tank view, direct feed logs kept)
  algaeTargetCellsPerMl: number;
  algaeLarvalTankCellsPerMl: number;
  algaeBioreactorCellsPerMl: number;
  algaeLitersAdded: number;
  artemiaBrand: string;
  artemiaConeId: string;
  artemiaIncubationHours: 16 | 20 | 24;
  artemiaLitersAdded: number;
  dryFeedLotCode?: string;
  dryFeedGrams?: number;
  chemicalsApplied?: string;
  microbioYellowColonies?: number;
  microbioGreenColonies?: number;
  observations?: string;
  technician: string;
}

export interface TransferRecord extends TemporalAuditFields {
  id: string;
  date: string;
  typeOfTransfer: 'Whole' | 'Split' | 'Regroupement' | 'Mise en nurserie' | 'Transfert standard';
  tankOfOrigin: string;
  additionalOriginTanks?: string[];
  tankOfDestination: string;
  additionalDestinationTanks?: { tankId: string; count: number; batchCode: string }[];
  productionStage: 'Larvaire' | 'Nurserie';
  stade: string;
  nbTransferred: number;
  closeOriginTank: boolean;
  qualityMixWarning?: string;
  generatedGroupmentBatchCode?: string;
  summedBaselineInput?: number;
  observations?: string;
  operator: string;
}

export interface DispatchTankLine {
  sourceTankId: string;
  batchCode: string;
  boxColour: 'Red' | 'Black' | 'Blue' | 'Green' | 'Yellow' | 'White';
  boxCount: number;
  boxVolumeLiters: number;     // 20 L standard
  nbHarvested: number;
  nbShipped: number;
  animalsPerBox: number;
  animalsPerLiter: number;
  closeTank: boolean;
}

export interface StickerPrintAudit {
  id: string;
  dispatchId: string;
  batchCode: string;
  template: 'FARM' | 'AUDITOR' | 'BUYER';
  printedBy: string;
  printedAt: string;
  isReprintCopy: boolean;
  sectionsIncluded: string[];
}

export interface DispatchRecord extends TemporalAuditFields {
  id: string;                  // MIFOKO_2026_0042 (or legacy EXP_2026_0088)
  date: string;
  site: string;
  batchCode: string;
  sourceTankId: string;
  tankLines?: DispatchTankLine[]; // Multi-tank & box-colour support
  closeTank: boolean;
  stadeAtExpedition: string;
  destinationFarm: 'AQUALMA_POND_A' | 'AQUALMA_POND_B' | 'BESALAMPY' | 'MAHAJAMBA_NORD' | 'MAHAJAMBA_SUD';
  destinationPondId?: string;
  nbHarvested: number;
  nbShipped: number;
  averageWeightMg: number;
  packingStartTime: string;
  packingEndTime: string;
  timeSpentPackingHours: number;
  numberBoxes: number;
  boxCount: number;
  boxVolumeLiters?: number;    // 20L per FRD §13.2
  estimatedPlPerBox: number;
  animalsPerLiter?: number;
  totalDispatchedPl: number;
  averageBoxTemperatureC: number;
  averageBoxPh: number;
  packingDensityGPerL: number;
  transportVehicleType: string;
  driverTransportRef: string;
  transportDepartureDate?: string;
  transportDepartureHour?: string;
  boatArrivalTimestamp?: string;
  totalTimePackingAndTransportHours?: number;
  maxSlaDeadlineTime?: string;
  status: 'PACKED' | 'IN_TRANSIT_BOAT' | 'DELIVERED_PENDING_RECON' | 'ACCEPTED' | 'DISPUTED';
  farmReceivedPl?: number;
  disputeReason?: string;
  responsibleOperator?: string;
  observations?: string;
  batchId?: string;
  departureTime?: string;
  departureTimestamp?: string;
  arrivalSlaHours?: number;
  slaDeadlineTimestamp?: string;
  temperatureC?: number;
  salinityPsu?: number;
  doMgL?: number;
}

// Operations: Storerooms, Lots, Goods Receipt, Stock Count & Aerators (FRD §14–§16)
export type StoreroomId = 'COLD_ROOM' | 'DRY_STORE' | 'CHEMICAL_STORE' | 'LARVAE_STORE' | 'FARM_STORE';
export type InventoryLotStatus = 'AVAILABLE' | 'QUARANTINE' | 'HOLD' | 'EXPIRED';

export interface InventoryItem {
  id: string;
  code: string;
  name: string;
  category: 'FEED' | 'LIVE_FEED_INPUT' | 'CHEMICAL' | 'PROBIOTIC' | 'INTRANT';
  storeroomId?: StoreroomId;
  unit: string;
  availableQuantity: number;
  minThreshold: number;
  costPerUnit: number;
  currency: 'MGA' | 'EUR' | 'USD';
  isAntibiotic?: boolean;      // Blocked in BIO ponds
  lots: InventoryLot[];
}

export interface InventoryLot {
  lotCode: string;
  supplier: string;
  receivedDate: string;
  expiryDate: string;
  initialQuantity: number;
  remainingQuantity: number;
  unit: string;
  storeroomId?: StoreroomId;
  status?: InventoryLotStatus; // FEFO skips QUARANTINE/HOLD/EXPIRED
  quarantineReason?: string;
  qrCodeRef?: string;
}

export interface GoodsReceiptRecord extends TemporalAuditFields {
  id: string;
  itemId: string;
  itemName: string;
  lotCode: string;
  supplier: string;
  storeroomId: StoreroomId;
  quantityReceived: number;
  unit: string;
  expiryDate: string;
  quarantinedOnArrival: boolean;
  receivedBy: string;
  qrLabelPrinted: boolean;
}

export interface StockCountRecord {
  id: string;
  date: string;
  storeroomId: StoreroomId;
  itemId: string;
  lotCode: string;
  systemQty: number;
  countedQty: number;
  varianceQty: number;
  reason?: string;
  countedBy: string;
}

export interface AeratorUnit {
  id: string;
  serialNumber: string;
  model: string;
  powerHp: number;
  assignedPondId?: string;
  positionLabel?: string;      // e.g. "North-East Bank", "Outlet Corner"
  svgX?: number;               // Relative % inside pond SVG
  svgY?: number;
  status: 'RUNNING' | 'STANDBY' | 'MAINTENANCE' | 'STOREROOM';
  runtimeHours: number;
  lastServiceDate: string;
}

export interface AlgaeCultureReading {
  id: string;
  tankId: string;              // "AT-1" (Phase 1 scope)
  date: string;
  time: string;
  species: string;             // e.g. "Chaetoceros / Thalassiosira"
  cellsPerMl: number;          // Ready >= 1,000,000 cells/mL
  opticalDensity?: number;
  salinityPsu: number;
  temperatureC: number;
  readyForHarvest: boolean;
  operator: string;
}

export interface CleaningTask {
  id: string;
  locationId: LocationId;
  departmentId: DepartmentId;
  areaOrUnit: string;
  taskEn: string;
  taskFr: string;
  frequency: 'DAILY' | 'SHIFT' | 'WEEKLY' | 'CYCLE_END';
  dueTime: string;
  status: 'DUE' | 'COMPLETED' | 'OVERDUE';
  completedBy?: string;
  completedAt?: string;
}

export interface EquipmentIncident {
  id: string;
  locationId: LocationId;
  departmentId: DepartmentId;
  equipmentName: string;
  unitId?: string;
  severity: 'LOW' | 'MEDIUM' | 'CRITICAL';
  description: string;
  reportedBy: string;
  reportedAt: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  resolvedBy?: string;
}

export interface ShiftHandoverNote {
  id: string;
  date: string;
  shift: 'MORNING' | 'AFTERNOON' | 'NIGHT';
  departmentId: DepartmentId;
  fromUser: string;
  toUser?: string;
  summary: string;
  openAlertsCount: number;
  signedOff: boolean;
}

export interface WaterQualityReading extends TemporalAuditFields {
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
  meterId?: string;            // Calibrated meter ID e.g. "YSI-01"
  roundId?: string;
  samplerName: string;
  isAlert: boolean;
  alertReason?: string;
  syncStatus: 'SYNCED' | 'QUEUED_OFFLINE';
}

export interface FeedingEvent extends TemporalAuditFields {
  id: string;
  tankId: string;
  batchId?: string;
  timestamp: string;
  feedType: 'MICROALGAE' | 'ARTEMIA' | 'MICROPELLET' | 'PASTE_MARINE' | 'SQUID' | 'TREATMENT';
  itemName: string;
  inventoryLotCode: string;
  quantity: number;
  unit: 'L' | 'g' | 'kg' | 'M_cysts';
  operator: string;
  notes?: string;
  syncStatus: 'SYNCED' | 'QUEUED_OFFLINE';
}

export interface JobCard {
  id: string;
  title: string;
  titleFr: string;
  siteId: 'BROODSTOCK_FACILITY' | 'LARVAL_FACILITY' | 'MAHAJAMBA_FARM';
  areaId: string;
  tankId: string;
  activityType: 'WATER_QUALITY' | 'FEEDING' | 'MOLT_COUNT' | 'GONAD_INSPECT' | 'TANK_CLEANING' | 'MORTALITY_LOG' | 'FARM_PREP' | 'CHECK_TRAY';
  dueTime: string;
  status: 'DUE' | 'COMPLETED' | 'OVERDUE';
  assignedRole: string;
  scheduledTimeStr: string;
}

export interface LabSample extends TemporalAuditFields {
  id: string;
  sampleTimestamp: string;
  resultTimestamp?: string;
  tankId: string;
  batchId?: string;
  sampleType: 'WATER' | 'LARVAE' | 'SWAB' | 'ALGAE';
  plateType: 'TCBS_AGAR' | 'MARINE_AGAR';
  greenColonies?: number;
  yellowColonies?: number;
  ratioYG?: number;            // yellow / green
  colonyIds?: string[];        // Repeatable colony IDs
  totalCfuMl?: number;
  status: 'INCUBATING' | 'COMPLETED';
  technician: string;
  evaluation: 'OPTIMAL' | 'ACCEPTABLE' | 'PATHOGEN_WARNING';
}

// ================= MAHAJAMBA FARM MODULE (FRD §14A) =================
export type FarmSectorId = 'FERME_NORD_1' | 'FERME_NORD_2' | 'FERME_NORD_3' | 'FERME_SUD_5';
export type BiosecurityZone = 'RED' | 'BUFFER_BV' | 'GREEN';
export type PondLifecycleStage = 'PREPARATION' | 'FILLING' | 'PG_REARING' | 'TRANSFER_READY' | 'G_REARING' | 'HARVESTING' | 'CLOSED';

export interface FarmPond {
  id: string;                  // e.g. "PG01A", "PG22A", "G07B", "G08A", "G15A"
  code: string;
  sectorId: FarmSectorId;
  pondType: 'PG' | 'G';        // PG = Pre-grow-out (11k-16k m²), G = Grow-out (16k-78k m²)
  areaM2: number;
  bioZone: BiosecurityZone;
  lifecycleStage: PondLifecycleStage;
  activeCycleId?: string;
  coordinates: LatLng;
  polygon: LatLng[];           // Vertex ring for calibrated SVG map & 15m buffer geofence
  svgPoints: string;           // Display SVG polygon points (metres scale)
  geofenceBufferM: number;     // 15m default
  topologyVersion: number;
  mergedFromIds?: string[];
  certification?: CertificationStream;
}

export interface PondPrepRecord {
  id: string;
  pondId: string;
  cycleCode: string;
  // Step 1: Condition after draining
  unwantedAnimalsObserved: boolean;
  animalHealthFlag: boolean;
  puddlesPct: number;
  blackBottomPct: number;
  drainNotes: string;
  // Step 2: 35-Section Soil Quality
  soilSections: {
    code: string;              // P01..P35
    zone: 'BANK' | 'DRAINAGE' | 'PLATFORM_ENTRY' | 'CENTRE' | 'EXIT';
    reducedLayerCm: number;
    soilPh: number;
    organicMatterPct: number;
    status: 'OK' | 'LIME_NEEDED' | 'HIGH_SLUDGE';
  }[];
  // Step 3: Dependency-ordered activities (representative core of 30)
  activities: {
    id: string;
    order: number;
    title: string;
    team: 'Farming' | 'Maintenance' | 'Biosecurity' | 'Logistics' | 'Water mgmt';
    dependsOnIds: string[];
    done: boolean;
    completedBy?: string;
    completedAt?: string;
    filtersNetsOk?: boolean;
  }[];
  // Step 4: 5-manager acceptance round loop
  acceptanceRound: number;
  signoffs: {
    role: 'Farming' | 'Maintenance' | 'Biosecurity' | 'Logistics' | 'Water Mgmt';
    managerName: string;
    decision: 'APPROVED' | 'REDO' | 'PENDING';
    comment?: string;
  }[];
  isFillingActive: boolean;    // Passive indicator from inlet logs
  inletStartTimestamp?: string;
}

export interface FarmCycle {
  id: string;
  cycleCode: string;           // e.g. "2026_N2_G08A_01"
  pondId: string;
  sectorId: FarmSectorId;
  batchCode: string;           // Origin MIFOKO / EXT batch
  certification: CertificationStream;
  receivedAs: string;          // e.g. "LF" / "BIO"
  procedurePath: string;       // e.g. "ASC + LR + BIO"
  harvestedAs: string;         // e.g. "ALPHA"
  stockingDate: string;
  stockedCount: number;
  currentEstimatedCount: number;
  docDays: number;
  avgBodyWeightG: number;
  survivalPct: number;
  biomassKg: number;
  status: 'ACTIVE' | 'HARVESTED' | 'CLOSED';
}

export interface ExternalExpeditionReceipt {
  id: string;                  // e.g. "EXT_2026_0007"
  sourceHatcheryName: string;
  date: string;
  batchCode: string;
  certification: CertificationStream;
  healthCertRef: string;
  complianceAuditRef: string;
  nbShipped: number;
  destinationPondId: string;
  status: 'VERIFIED' | 'PENDING_CERTS';
}

export interface PondReceptionAcclimation {
  id: string;
  expeditionId: string;
  pondId: string;
  date: string;
  boxColour: 'Red' | 'Black' | 'Blue' | 'Green';
  boxCount: number;
  // 3 bags × 3 counts trimmed mean (drop single min & max of 9 readings)
  rawBagCounts: number[];      // 9 readings
  trimmedMeanPerBag: number;
  calculatedTotalStocked: number;
  cage24hSurvivalPct: number;
  cage72hSurvivalPct?: number;
  acclimationDurationMins: number;
  boxAcclimLogs: { boxNo: string; tempC: number; salinityPsu: number; ph: number; releasedAt: string }[];
}

export interface PgToGTransferRecord {
  id: string;
  date: string;
  sourcePgPondId: string;
  destGPondId: string;
  preCheckD1PlusD2Pct: number; // Must be >= 90%
  sendingTrips: { tripNo: number; time: string; bucketCount: number; liveWeightKg: number; estimatedCount: number }[];
  receivingDeadKg: number;
  mortalityPct: number;
  highMortalityAlert: boolean; // True if > 5% from trip 2+
  totalTransferredCount: number;
  operatorSending: string;
  operatorReceiving: string;
}

export interface FarmDailyEntry {
  id: string;
  pondId: string;
  date: string;
  timestamp: string;
  source: 'TABLET' | 'WEB';    // Tablet rows read-only on web
  tempMorningC: number;
  tempAfternoonC: number;
  doMorningMgL: number;
  doAfternoonMgL: number;
  salinityPsu: number;
  ph: number;
  secchiCm: number;
  heWaterExchangePct: number;
  lablabCoveragePct: number;
  feedKgToday: number;
  checkTrays: { trayNo: 1 | 2 | 3 | 4 | 5; leftoverPct: number; mortalityCount: number }[];
  intrantLotCode?: string;
  intrantQty?: number;
  expertiseMoultPct?: number;
  expertiseGillsStatus?: 'CLEAN' | 'FOULED';
  expertiseAbdomenStatus?: 'FULL' | 'SOFT';
}

export interface WeeklySamplingProjection {
  id: string;
  pondId: string;
  samplingDate: string;        // Sunday
  sampleSizeCount: number;
  avgWeightG: number;
  projectedNextSundayWeightG: number;
  moonPhase: 'NEW_MOON' | 'WAXING' | 'FULL_MOON' | 'WANING';
  avg7dTempC: number;
  estimatedBiomassKg: number;
}

export interface AiCountAdjustment {
  id: string;
  pondId: string;
  cycleCode: string;
  proposedDate: string;
  triggerReason: 'WEIGHT_VARIANCE_15PCT' | 'SURVIVAL_OVER_100PCT';
  currentEstimate: number;
  proposedCount: number;
  variancePct: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewedBy?: string;
}

export interface PondHarvestRecord {
  id: string;
  date: string;
  pondId: string;
  cycleCode: string;
  harvestType: 'PARTIAL' | 'FINAL_DRAIN';
  bxTankCode: string;          // e.g. "BX-04"
  bucketWeighingsKg: number[];
  totalHarvestedKg: number;
  assessment200kgIntervals: { intervalKg: number; hardPct: number; defectsPct: number; hoPct: number; below95Alert: boolean }[];
  tractorTripRef: string;
  factoryLotCode: string;      // "FAC-yymm-nnn"
  factoryReceivedKg: number;
  pondClosedOnDrainDown: boolean;
}

// ================= GOVERNANCE, MASTER DATA, RBAC, THRESHOLDS, ROUNDS, SYNC =================
export type MasterDataCategory =
  | 'EYETAG_COLOR'
  | 'WELFARE_CODE'
  | 'DISCARD_REASON'
  | 'LARVAL_STAGE'
  | 'MALFORMATION_TYPE'
  | 'INTRANT_TYPE'
  | 'SKIP_REASON';

export interface MasterDataItem {
  id: string;
  category: MasterDataCategory;
  code: string;
  descEn: string;
  descFr: string;
  active: boolean;             // Soft-disable only (never deleted)
  sortOrder: number;
  hexColor?: string;
  severity?: 'LOW' | 'MEDIUM' | 'HIGH';
}

export type WaterParameterKey =
  | 'TEMP_C'
  | 'PH'
  | 'DO_PCT'
  | 'DO_MGL'
  | 'SALINITY_PSU'
  | 'NH3_MGL'
  | 'NO2_MGL'
  | 'VIBRIO_YG_RATIO'
  | 'SECCHI_CM';

export type ThresholdScopeLevel = 'DEFAULT' | 'DEPARTMENT' | 'STAGE' | 'TANK';

export interface FiveBandRange {
  criticalLow?: number;
  warnLow?: number;
  optimalMin: number;
  optimalMax: number;
  warnHigh?: number;
  criticalHigh?: number;
  unit: string;
}

export interface ParameterThresholdRule {
  id: string;
  parameter: WaterParameterKey;
  scopeLevel: ThresholdScopeLevel;
  departmentId?: DepartmentId;
  stageCode?: string;
  tankId?: string;
  bands: FiveBandRange;
  version: number;
  effectiveFrom: string;
  updatedBy: string;
  active: boolean;
}

export type SensitivePermission =
  | 'CHLORINATE_TANK'
  | 'LOCK_LARVAL_BASELINE'
  | 'APPROVE_CORRECTION'
  | 'OVERRIDE_GEOFENCE'
  | 'RESOLVE_SYNC_CONFLICT'
  | 'EDIT_MASTER_DATA'
  | 'EDIT_THRESHOLDS'
  | 'EDIT_GEOFENCE'
  | 'MANAGE_USERS'
  | 'EDIT_FARM_MAP'
  | 'RECONCILE_DISPATCH';

export interface UserPersona {
  id: string;
  name: string;
  role: 'SUPER_USER' | 'DEPARTMENT_HEAD' | 'BIOLOGIST' | 'TECHNICIAN' | 'LAB_SPECIALIST' | 'FARM_MANAGER' | 'ADMIN';
  roleDisplayFr: string;
  roleDisplayEn: string;
  assignedSite: 'BROODSTOCK_FACILITY' | 'LARVAL_FACILITY' | 'MAHAJAMBA_FARM' | 'ALL';
  allowedLocations?: LocationId[];
  allowedDepartments?: DepartmentId[];
  permissions?: SensitivePermission[];
  pin?: string;                // 4-digit tablet PIN
  isSupervisor?: boolean;      // Allowed to approve Geofence overrides
  validFrom?: string;
  expiresAt?: string;          // Time-limited access control
  active?: boolean;
  avatarInitials: string;
}

export interface FieldDevice {
  id: string;                  // BS-01, BS-02, LV-01, LV-02, FM-01
  code: string;
  name: string;
  model: string;               // "Blackview Active 8 Pro IP68"
  locationId: LocationId;
  departmentId: DepartmentId;
  assignedOperator: string;
  status: 'ONLINE' | 'OFFLINE' | 'SYNC_CONFLICT' | 'MAINTENANCE';
  batteryPct: number;
  lastSyncAt: string;
  appVersion: string;
  queuedCount: number;
  conflictCount: number;
}

export interface SyncConflict {
  id: string;
  deviceId: string;
  entityType: string;
  entityId: string;
  businessDate: string;
  deviceTimestamp: string;
  serverTimestamp: string;
  operatorName: string;
  localSummary: string;
  serverSummary: string;
  localPayload: Record<string, unknown>;
  serverPayload: Record<string, unknown>;
  reasonEn: string;
  reasonFr: string;
  status: 'PENDING' | 'RESOLVED_LOCAL' | 'RESOLVED_SERVER' | 'MERGED';
  resolvedBy?: string;
  resolvedAt?: string;
}

export interface RoundTemplate {
  id: string;
  nameEn: string;
  nameFr: string;
  departmentId: DepartmentId;
  parameter: WaterParameterKey;
  meterId: string;
  tankIds: string[];           // In snake order
  isAdminSaved: boolean;
}

export interface ActiveRoundSession {
  id: string;
  templateId?: string;
  name: string;
  departmentId: DepartmentId;
  parameter: WaterParameterKey;
  meterId: string;
  tankIds: string[];
  currentIndex: number;
  startedAt: string;
  operatorId: string;
  entries: Record<
    string,
    {
      value?: number;
      skipped?: boolean;
      skipReason?: string;
      comment?: string;
      yesterdayValue?: number;
      recordedAt: string;
    }
  >;
}

export interface QueuedOfflineTransaction {
  id: string;
  type:
    | 'WATER_QUALITY'
    | 'FEEDING'
    | 'SPAWNING_SELECTION'
    | 'SPAWNING_OUTCOME'
    | 'JOB_CARD'
    | 'DISPATCH_RECON'
    | 'TRANSFER'
    | 'CHLORINATION'
    | 'FARM_ENTRY'
    | 'ROUND_COMMIT';
  operationalTimestamp: string;
  systemSyncTimestamp?: string;
  payload: any;
  status: 'QUEUED' | 'SYNCED' | 'ERROR';
}
