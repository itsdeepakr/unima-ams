// UNIMA Madagascar Aquaculture Management System (AMS)
// Reactive Mock Database & Offline Transaction Store
// Fully synthesized with UNIMA Field Excel & Enterprise Production Architecture

import { 
  Tank, 
  BroodstockIndividual, 
  BroodstockFemale, 
  ProductionBatch, 
  WaterQualityReading, 
  FeedingEvent, 
  InventoryItem, 
  InventoryLot,
  JobCard, 
  LabSample, 
  DispatchRecord, 
  UserPersona, 
  SpawningRecord,
  MaturationDailyRecord,
  LarvalReceptionRecord,
  LarvalDailyRecord,
  TransferRecord,
  AnimalWelfareCode
} from '../types/aquaculture';

import {
  INITIAL_TANKS,
  INITIAL_BROODSTOCK_INDIVIDUALS,
  INITIAL_FEMALES,
  INITIAL_BATCHES,
  INITIAL_READINGS,
  INITIAL_INVENTORY,
  INITIAL_JOB_CARDS,
  INITIAL_LAB_SAMPLES,
  INITIAL_DISPATCHES,
  INITIAL_SPAWNING_RECORDS,
  INITIAL_MATURATION_DAILY_RECORDS,
  INITIAL_LARVAL_RECEPTIONS,
  INITIAL_LARVAL_DAILY_RECORDS,
  INITIAL_TRANSFERS,
  PERSONAS
} from './seedData';

export interface QueuedOfflineTransaction {
  id: string;
  type: 'WATER_READING' | 'FEEDING' | 'SPAWNING' | 'MORTALITY' | 'TRANSFER' | 'DISPATCH_RECON' | 'CHLORINATION' | 'BROODSTOCK_RECEPTION' | 'MATURATION_DAILY' | 'LARVAL_RECEPTION' | 'LARVAL_DAILY';
  title: string;
  payload: any;
  queuedAt: string;
}

class MockStore {
  private tanks: Tank[] = [];
  private females: BroodstockIndividual[] = [];
  private batches: ProductionBatch[] = [];
  private readings: WaterQualityReading[] = [];
  private feedingEvents: FeedingEvent[] = [];
  private inventory: InventoryItem[] = [];
  private jobCards: JobCard[] = [];
  private labSamples: LabSample[] = [];
  private dispatches: DispatchRecord[] = [];
  private spawningRecords: SpawningRecord[] = [];
  private maturationDailyRecords: MaturationDailyRecord[] = [];
  private larvalReceptions: LarvalReceptionRecord[] = [];
  private larvalDailyRecords: LarvalDailyRecord[] = [];
  private transfers: TransferRecord[] = [];
  
  // Offline simulation & active session state
  private isOnline: boolean = true;
  private queuedTransactions: QueuedOfflineTransaction[] = [];
  private currentPersona: UserPersona = PERSONAS[0];
  private selectedSite: 'ALL' | 'BROODSTOCK_FACILITY' | 'LARVAL_FACILITY' = 'ALL';
  private selectedDateStr: string = '2026-11-25';
  private deviceViewMode: 'AUTO' | 'TABLET' | 'DESKTOP' | 'TV_CONTROL_TOWER' = 'AUTO';

  private listeners: Set<() => void> = new Set();

  constructor() {
    this.loadState();
  }

  private loadState() {
    try {
      // Purge any legacy states that may have cached old French strings or obsolete schema versions
      try {
        localStorage.removeItem('unima_ams_state_v1');
        localStorage.removeItem('unima_ams_state_v2');
        localStorage.removeItem('unima_ams_state_v3');
      } catch {
        // ignore
      }

      const saved = localStorage.getItem('unima_ams_state_v4');
      if (saved) {
        const parsed = JSON.parse(saved);
        this.tanks = parsed.tanks || INITIAL_TANKS;
        this.females = parsed.females || INITIAL_BROODSTOCK_INDIVIDUALS;
        this.batches = parsed.batches || INITIAL_BATCHES;
        this.readings = parsed.readings || INITIAL_READINGS;
        this.feedingEvents = parsed.feedingEvents || [];
        this.inventory = parsed.inventory || INITIAL_INVENTORY;
        this.jobCards = parsed.jobCards || INITIAL_JOB_CARDS;
        this.labSamples = parsed.labSamples || INITIAL_LAB_SAMPLES;
        this.dispatches = parsed.dispatches || INITIAL_DISPATCHES;
        this.spawningRecords = parsed.spawningRecords || INITIAL_SPAWNING_RECORDS;
        this.maturationDailyRecords = parsed.maturationDailyRecords || INITIAL_MATURATION_DAILY_RECORDS;
        this.larvalReceptions = parsed.larvalReceptions || INITIAL_LARVAL_RECEPTIONS;
        this.larvalDailyRecords = parsed.larvalDailyRecords || INITIAL_LARVAL_DAILY_RECORDS;
        this.transfers = parsed.transfers || INITIAL_TRANSFERS;
        this.queuedTransactions = parsed.queuedTransactions || [];
        return;
      }
    } catch (e) {
      console.warn('Error reading from localStorage, using initial seed', e);
    }
    this.resetToDefaults();
  }

  public saveState() {
    try {
      const state = {
        tanks: this.tanks,
        females: this.females,
        batches: this.batches,
        readings: this.readings,
        feedingEvents: this.feedingEvents,
        inventory: this.inventory,
        jobCards: this.jobCards,
        labSamples: this.labSamples,
        dispatches: this.dispatches,
        spawningRecords: this.spawningRecords,
        maturationDailyRecords: this.maturationDailyRecords,
        larvalReceptions: this.larvalReceptions,
        larvalDailyRecords: this.larvalDailyRecords,
        transfers: this.transfers,
        queuedTransactions: this.queuedTransactions
      };
      localStorage.setItem('unima_ams_state_v4', JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
    this.notify();
  }

  public resetToDefaults() {
    this.tanks = JSON.parse(JSON.stringify(INITIAL_TANKS));
    this.females = JSON.parse(JSON.stringify(INITIAL_BROODSTOCK_INDIVIDUALS));
    this.batches = JSON.parse(JSON.stringify(INITIAL_BATCHES));
    this.readings = JSON.parse(JSON.stringify(INITIAL_READINGS));
    this.feedingEvents = [];
    this.inventory = JSON.parse(JSON.stringify(INITIAL_INVENTORY));
    this.jobCards = JSON.parse(JSON.stringify(INITIAL_JOB_CARDS));
    this.labSamples = JSON.parse(JSON.stringify(INITIAL_LAB_SAMPLES));
    this.dispatches = JSON.parse(JSON.stringify(INITIAL_DISPATCHES));
    this.spawningRecords = JSON.parse(JSON.stringify(INITIAL_SPAWNING_RECORDS));
    this.maturationDailyRecords = JSON.parse(JSON.stringify(INITIAL_MATURATION_DAILY_RECORDS));
    this.larvalReceptions = JSON.parse(JSON.stringify(INITIAL_LARVAL_RECEPTIONS));
    this.larvalDailyRecords = JSON.parse(JSON.stringify(INITIAL_LARVAL_DAILY_RECORDS));
    this.transfers = JSON.parse(JSON.stringify(INITIAL_TRANSFERS));
    this.queuedTransactions = [];
    this.saveState();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  // --- Getters ---
  public getTanks() { return this.tanks; }
  public getFemales() { return this.females; }
  public getBatches() { return this.batches; }
  public getReadings() { return this.readings; }
  public getFeedingEvents() { return this.feedingEvents; }
  public getInventory() { return this.inventory; }
  public getJobCards() { return this.jobCards; }
  public getLabSamples() { return this.labSamples; }
  public getDispatches() { return this.dispatches; }
  public getSpawningRecords() { return this.spawningRecords; }
  public getMaturationDailyRecords() { return this.maturationDailyRecords; }
  public getLarvalReceptions() { return this.larvalReceptions; }
  public getLarvalDailyRecords() { return this.larvalDailyRecords; }
  public getTransfers() { return this.transfers; }
  
  public getIsOnline() { return this.isOnline; }
  public getQueuedTransactions() { return this.queuedTransactions; }
  public getCurrentPersona() { return this.currentPersona; }
  public getSelectedSite() { return this.selectedSite; }
  public getSelectedDateStr() { return this.selectedDateStr; }
  public getDeviceViewMode() { return this.deviceViewMode; }

  // --- Setters / UI State ---
  public setOnline(isOnline: boolean) {
    this.isOnline = isOnline;
    if (isOnline && this.queuedTransactions.length > 0) {
      this.syncQueuedTransactions();
    }
    this.notify();
  }

  public setPersona(persona: UserPersona) {
    this.currentPersona = persona;
    if (persona.assignedSite !== 'ALL') {
      this.selectedSite = persona.assignedSite;
    }
    this.notify();
  }

  public setSelectedSite(site: 'ALL' | 'BROODSTOCK_FACILITY' | 'LARVAL_FACILITY') {
    this.selectedSite = site;
    this.notify();
  }

  public setSelectedDateStr(dateStr: string) {
    this.selectedDateStr = dateStr;
    this.notify();
  }

  public setDeviceViewMode(mode: 'AUTO' | 'TABLET' | 'DESKTOP' | 'TV_CONTROL_TOWER') {
    this.deviceViewMode = mode;
    this.notify();
  }

  // --- Aquaculture End-to-End Business Operations ---

  // 1. Broodstock Individual Registration (Male/Female, Eyestag, Welfare, Storeroom Link)
  public registerBroodstockIndividual(data: {
    sex: 'M' | 'F';
    family: string;
    averageWeightGrams: number;
    ageDays?: number;
    eyetagColor?: 'NO' | 'BL' | 'BR' | 'VE' | 'RO';
    eyetagNumber?: string;
    batchCode: string;
    receptionDate: string;
    storeroomId: string;
    siteOfOrigin: string;
    tankOfOrigin: string;
    currentTankId: string;
    gonadStage?: 1 | 2 | 3 | 4;
    isAblated?: boolean;
    ablationDate?: string;
    welfareObservations: AnimalWelfareCode[];
    certification: 'BIO' | 'LABEL_ROUGE' | 'CONVENTIONAL';
    comments?: string;
  }): BroodstockIndividual {
    const isFemale = data.sex === 'F';
    const tagNum = data.eyetagNumber || String(Math.floor(1000 + Math.random() * 9000));
    const tagColor = data.eyetagColor || 'NO';
    const id = isFemale 
      ? `F_${data.family}_${tagColor}_${tagNum}`
      : `M_${data.family}_${tagNum}`;

    const individual: BroodstockIndividual = {
      id,
      sex: data.sex,
      family: data.family,
      averageWeightGrams: data.averageWeightGrams,
      ageDays: data.ageDays || 90,
      eyetagColor: isFemale ? tagColor : undefined,
      eyetagNumber: isFemale ? tagNum : undefined,
      batchCode: data.batchCode || '2027_01',
      receptionDate: data.receptionDate,
      storeroomId: data.storeroomId,
      siteOfOrigin: data.siteOfOrigin,
      tankOfOrigin: data.tankOfOrigin,
      currentTankId: data.currentTankId,
      originalMaturationTankId: data.currentTankId,
      gonadStage: isFemale ? (data.gonadStage || 1) : undefined,
      isAblated: data.isAblated || false,
      ablationDate: data.ablationDate,
      welfareObservations: data.welfareObservations || [],
      moltCount: 0,
      spawningCount: 0,
      cumulativeEggs: 0,
      certification: data.certification,
      status: 'ACTIVE',
      comments: data.comments
    };

    this.females.unshift(individual);

    // Update target tank count
    const tank = this.tanks.find(t => t.id === data.currentTankId);
    if (tank) {
      tank.stockCount += 1;
      tank.biomassKg = Math.round(((tank.stockCount * data.averageWeightGrams) / 1000) * 100) / 100;
    }

    if (!this.isOnline) {
      this.queuedTransactions.push({
        id: 'TX-BS-' + Date.now(),
        type: 'BROODSTOCK_RECEPTION',
        title: `Broodstock Reception ${id} (${data.sex === 'F' ? 'Female' : 'Male'}) -> ${data.currentTankId}`,
        payload: individual,
        queuedAt: new Date().toISOString()
      });
    }

    this.saveState();
    return individual;
  }

  // 2. Maturation Daily Record (Feeding Rate %TN, Squid Rations, Gonad Staging Distribution)
  public recordMaturationDaily(data: Omit<MaturationDailyRecord, 'id' | 'totalShrimp' | 'totalWeightKg' | 'chargeKgPerM3' | 'squidRationKg' | 'ratioYellowGreen'>): MaturationDailyRecord {
    const totalShrimp = data.maleCount + data.femaleCount;
    const totalWeightKg = Math.round(((data.maleCount * data.maleAvgWeightGrams + data.femaleCount * data.femaleAvgWeightGrams) / 1000) * 1000) / 1000;
    
    const tank = this.tanks.find(t => t.id === data.tankId);
    const volumeM3 = tank ? tank.volumeM3 : 15;
    const chargeKgPerM3 = Math.round((totalWeightKg / volumeM3) * 1000) / 1000;
    
    // Exact UNIMA Excel formula: Daily Squid Ration (kg) = totalWeightKg * (tnPercent / 100)
    const squidRationKg = Math.round((totalWeightKg * (data.tnPercent / 100)) * 1000) / 1000;
    
    // Yellow to Green TCBS ratio
    const ratioYellowGreen = data.nbGreenColonies > 0 
      ? Math.round((data.nbYellowColonies / data.nbGreenColonies) * 10) / 10 
      : data.nbYellowColonies;

    const id = `MAT-DAILY-${data.tankId}-${data.date.replace(/-/g, '')}`;
    
    const record: MaturationDailyRecord = {
      ...data,
      id,
      totalShrimp,
      totalWeightKg,
      chargeKgPerM3,
      squidRationKg,
      ratioYellowGreen
    };

    // Remove previous entry for same tank and date if exists
    this.maturationDailyRecords = this.maturationDailyRecords.filter(r => !(r.tankId === data.tankId && r.date === data.date));
    this.maturationDailyRecords.unshift(record);

    // Update tank live telemetry
    if (tank) {
      tank.stockCount = totalShrimp;
      tank.biomassKg = totalWeightKg;
      tank.lastReadingTime = `${data.date} 08:00`;
      tank.hasAlert = data.doPercentSat < 80;
      if (data.doPercentSat < 80) tank.alertType = 'DO_CRITICAL';
    }

    // Automatically deduct fresh squid ration from storeroom inventory lot
    this.deductInventoryLot('2027/08', squidRationKg);

    if (!this.isOnline) {
      this.queuedTransactions.push({
        id: 'TX-MAT-' + Date.now(),
        type: 'MATURATION_DAILY',
        title: `Maturation Daily Record ${data.tankId} (${squidRationKg}kg Calamar)`,
        payload: record,
        queuedAt: new Date().toISOString()
      });
    }

    this.saveState();
    return record;
  }

  // 3. Spawning Selection (~19:00 Evening Protocol)
  public recordSpawningSelection(femaleId: string, spawningTankId: string, operator: string): SpawningRecord | null {
    const female = this.females.find(f => f.id === femaleId);
    if (!female) return null;

    const id = 'SPN-' + Date.now();
    const today = this.selectedDateStr;
    const nowHour = new Date().toTimeString().split(' ')[0];

    const record: SpawningRecord = {
      id,
      dateOfSelection: today,
      dateOfHarvest: today,
      dateOfShipment: today,
      maturationTankId: female.currentTankId,
      femaleId: female.id,
      spawningTankId,
      femaleWeightGrams: female.averageWeightGrams,
      hourOfSpawn: nowHour,
      typeOfSpawn: 'PENDING',
      selectionRecurrence: (female.spawningCount || 0) + 1,
      lifetimeSpawnsCount: female.spawningCount || 0,
      eggsHarvestedCount: 0,
      naupliiEstimatedCount: 0,
      fertilityRatePct: 0,
      naupliiCollectedCount: 0,
      hatchingRatePct: 0,
      naupliiTransferredCount: 0,
      destinationLarvalTankId: 'EL_12',
      quality: female.certification,
      ageAtShipment: 'J1',
      biologicalStage: 'Nii',
      returnTankId: female.originalMaturationTankId || female.currentTankId, // Locked origin tank
      operator,
      syncStatus: this.isOnline ? 'SYNCED' : 'QUEUED_OFFLINE'
    };

    female.status = 'SPAWNING';
    female.currentTankId = spawningTankId;

    this.spawningRecords.unshift(record);
    this.saveState();
    return record;
  }

  // 4. Complete Spawning Morning Outcome (~05:00 Harvest)
  public completeSpawningOutcome(
    recordId: string,
    outcome: 'TOTAL_SPAWN' | 'PARTIAL_SPAWN' | 'NO_SPAWN',
    postSpawnWeightGrams: number,
    eggsEstimate: number,
    returnTankId: string
  ): SpawningRecord | null {
    const record = this.spawningRecords.find(r => r.id === recordId);
    if (!record) return null;

    const female = this.females.find(f => f.id === record.femaleId);
    const nowHour = new Date().toTimeString().split(' ')[0];

    const typeCode = outcome === 'TOTAL_SPAWN' ? 'PT' : outcome === 'PARTIAL_SPAWN' ? 'PP' : 'NP';
    const naupliiEst = outcome !== 'NO_SPAWN' ? Math.round(eggsEstimate * 0.80) : 0;
    const naupliiColl = outcome !== 'NO_SPAWN' ? Math.round(naupliiEst * 0.95) : 0;
    const fertilityRate = eggsEstimate > 0 ? Math.round((naupliiEst / eggsEstimate) * 10000) / 100 : 0;
    const hatchingRate = naupliiEst > 0 ? Math.round((naupliiColl / naupliiEst) * 10000) / 100 : 0;

    record.typeOfSpawn = typeCode;
    record.femaleWeightGrams = postSpawnWeightGrams;
    record.eggsHarvestedCount = eggsEstimate;
    record.naupliiEstimatedCount = naupliiEst;
    record.naupliiCollectedCount = naupliiColl;
    record.naupliiTransferredCount = naupliiColl;
    record.fertilityRatePct = fertilityRate;
    record.hatchingRatePct = hatchingRate;
    record.returnTankId = returnTankId || record.maturationTankId;
    record.hourOfSpawn = nowHour;

    if (female) {
      female.status = 'ACTIVE';
      female.currentTankId = record.returnTankId; // Safely returned to origin maturation tank
      female.averageWeightGrams = postSpawnWeightGrams;
      if (outcome !== 'NO_SPAWN') {
        female.spawningCount = (female.spawningCount || 0) + 1;
        female.cumulativeEggs = (female.cumulativeEggs || 0) + eggsEstimate;
        female.gonadStage = 1; // Resets to Stage 1 post ovulation
      }
    }

    // Transfer eggs to incubation tank INC-01
    if (eggsEstimate > 0) {
      const incTank = this.tanks.find(t => t.id === 'INC-01');
      if (incTank) {
        incTank.stockCount += eggsEstimate;
      }
    }

    this.saveState();
    return record;
  }

  // 5. Larval Inception / Reception (Survival Baseline Lock)
  public recordLarvalReception(data: {
    sourceSpawningRecordId?: string;
    sourceTankId: string;
    destinationTankId: string;
    naupliiSentCount: number;
    ageDays: number;
    productionStage: 'Nii' | 'Larvaire' | 'Nurserie';
    stade: 'Z1' | 'Nii';
    quality: 'BIO' | 'LABEL_ROUGE' | 'CONVENTIONAL';
    malformationTypes: { typeName: string; percentage: number }[];
    lockedBaselineNaupliiInput: number; // Invariable denominator
    observations?: string;
    receivedBy: string;
  }): LarvalReceptionRecord {
    const yearMonth = this.selectedDateStr.substring(0, 7).replace('-', '_');
    const seqNum = String(this.larvalReceptions.length + 2).padStart(4, '0');
    const qualityAbbr = data.quality === 'LABEL_ROUGE' ? 'LR' : data.quality === 'BIO' ? 'BIO' : 'CONV';
    const traceabilityCode = `${yearMonth}/${qualityAbbr}/${seqNum}`;
    const id = `REC-${yearMonth}-${qualityAbbr}-${seqNum}`;

    const totalMalformationPct = Math.round(data.malformationTypes.reduce((acc, m) => acc + m.percentage, 0) * 100) / 100;

    const record: LarvalReceptionRecord = {
      id,
      date: this.selectedDateStr,
      sourceSpawningRecordId: data.sourceSpawningRecordId,
      sourceTankId: data.sourceTankId,
      destinationTankId: data.destinationTankId,
      naupliiSentCount: data.naupliiSentCount,
      ageDays: data.ageDays,
      productionStage: data.productionStage,
      stade: data.stade,
      quality: data.quality,
      traceabilityCode,
      totalMalformationPct,
      malformationTypes: data.malformationTypes,
      lockedBaselineNaupliiInput: data.lockedBaselineNaupliiInput,
      isBaselineLocked: true, // Baseline locked!
      observations: data.observations,
      receivedBy: data.receivedBy
    };

    this.larvalReceptions.unshift(record);

    // Update target larval tank
    const tank = this.tanks.find(t => t.id === data.destinationTankId);
    if (tank) {
      tank.stockCount = data.lockedBaselineNaupliiInput;
      tank.currentBatchId = `BATCH-${traceabilityCode.replace(/\//g, '-')}`;
      tank.currentStage = 'ZOEA_1';
      tank.daysInTank = 1;
    }

    // Create or update active production batch with locked survival baseline
    const batchId = `BATCH-${traceabilityCode.replace(/\//g, '-')}`;
    const newBatch: ProductionBatch = {
      id: batchId,
      code: traceabilityCode,
      parentFemaleIds: [],
      parentTankIds: [data.sourceTankId],
      stage: 'ZOEA_1',
      currentStadeMajoritaire: 'Z1',
      siteId: 'LARVAL_FACILITY',
      currentTankId: data.destinationTankId,
      hatchDate: this.selectedDateStr,
      ageDays: data.ageDays,
      lockedBaselineInput: data.lockedBaselineNaupliiInput,
      currentEstimatedStock: data.lockedBaselineNaupliiInput,
      survivalRatePct: 100.0,
      densityPerM3: tank ? Math.round(data.lockedBaselineNaupliiInput / tank.volumeM3) : 190000,
      certification: data.quality,
      createdAt: this.selectedDateStr
    };
    this.batches.unshift(newBatch);

    if (!this.isOnline) {
      this.queuedTransactions.push({
        id: 'TX-LARV-REC-' + Date.now(),
        type: 'LARVAL_RECEPTION',
        title: `Larval Reception ${traceabilityCode} -> ${data.destinationTankId} (${data.lockedBaselineNaupliiInput} Nii)`,
        payload: record,
        queuedAt: new Date().toISOString()
      });
    }

    this.saveState();
    return record;
  }

  // 6. Larval Daily Monitoring (AM/M/F Sampling, Gut Fullness, Algae/Artemia Dosing)
  public addLarvalDailyRecord(data: Omit<LarvalDailyRecord, 'id' | 'survivalPct' | 'densityPerLiter' | 'algaeLitersAdded'>): LarvalDailyRecord {
    const id = `LARV-DAILY-${data.tankId}-${Date.now()}`;
    const tank = this.tanks.find(t => t.id === data.tankId);
    const volumeLiters = (tank?.volumeM3 || 15) * 1000;
    
    // Survival % against immutable locked baseline input
    const survivalPct = data.lockedNbInput > 0
      ? Math.round((data.nbEstimated / data.lockedNbInput) * 10000) / 100
      : 100;

    const densityPerLiter = Math.round((data.nbEstimated / volumeLiters) * 10) / 10;

    // Live Algae Formula from UNIMA Excel: Deficit * TankVolume / BioreactorDensity
    const concentrationDeficit = Math.max(0, data.algaeTargetCellsPerMl - data.algaeLarvalTankCellsPerMl);
    const algaeLitersAdded = data.algaeBioreactorCellsPerMl > 0
      ? Math.round(((concentrationDeficit * volumeLiters) / data.algaeBioreactorCellsPerMl) * 10) / 10
      : 0;

    const record: LarvalDailyRecord = {
      ...data,
      id,
      survivalPct,
      densityPerLiter,
      algaeLitersAdded
    };

    this.larvalDailyRecords.unshift(record);

    // Update tank live parameters
    if (tank) {
      tank.stockCount = data.nbEstimated;
      tank.lastReadingTime = `${data.date} ${data.time}`;
      tank.hasAlert = data.doPercentSat < 80 || data.ph < 7.8 || data.ph > 8.4;
      if (tank.hasAlert) {
        tank.alertType = data.doPercentSat < 80 ? 'DO_CRITICAL' : 'PH_WARNING';
      }
    }

    // Update batch current estimated stock and survival rate
    const batch = this.batches.find(b => b.code === data.batchCode);
    if (batch) {
      batch.currentEstimatedStock = data.nbEstimated;
      batch.survivalRatePct = survivalPct;
      batch.currentStadeMajoritaire = data.stadeMajoritaire;
    }

    if (!this.isOnline) {
      this.queuedTransactions.push({
        id: 'TX-LARV-DAILY-' + Date.now(),
        type: 'LARVAL_DAILY',
        title: `Larval Daily Record ${data.tankId} (${data.stadeMajoritaire}, ${survivalPct}% Survival)`,
        payload: record,
        queuedAt: new Date().toISOString()
      });
    }

    this.saveState();
    return record;
  }

  // 7. Emergency Tank Chlorination (Biosafety Quarantine Lockout)
  public triggerTankChlorination(tankId: string, reason: string, operator: string): boolean {
    const tank = this.tanks.find(t => t.id === tankId);
    if (!tank) return false;

    tank.isChlorinated = true;
    tank.status = 'CLOSED';
    tank.chlorinationReason = reason;
    tank.stockCount = 0;
    tank.biomassKg = 0;
    tank.hasAlert = true;
    tank.alertType = 'PATHOGEN_WARNING';

    // Close any associated batch
    if (tank.currentBatchId) {
      const batch = this.batches.find(b => b.id === tank.currentBatchId);
      if (batch) {
        batch.currentEstimatedStock = 0;
        batch.survivalRatePct = 0;
      }
    }

    // Create immediate audit incident job card
    const cardId = 'JOB-CHLOR-' + Date.now();
    this.jobCards.unshift({
      id: cardId,
      title: `EMERGENCY CHLORINATION AUDIT: ${tankId}`,
      titleFr: `CHLORATION D'URGENCE ET QUARANTAINE: ${tankId}`,
      siteId: tank.siteId,
      areaId: tank.areaId,
      tankId: tank.id,
      activityType: 'WATER_QUALITY',
      dueTime: 'IMMEDIATE',
      status: 'OVERDUE',
      assignedRole: 'QA Manager / Biologist Lead',
      scheduledTimeStr: 'Emergency Protocol'
    });

    if (!this.isOnline) {
      this.queuedTransactions.push({
        id: 'TX-CHLOR-' + Date.now(),
        type: 'CHLORINATION',
        title: `EMERGENCY CHLORINATION: ${tankId} by ${operator} (${reason})`,
        payload: { tankId, reason, operator },
        queuedAt: new Date().toISOString()
      });
    }

    this.saveState();
    return true;
  }

  // 8. Tank Transfer & Regroupement (Automatic G-Flag Code & Summed Baseline)
  public recordTransferOrGroupment(data: {
    typeOfTransfer: 'Regroupement' | 'Mise en nurserie' | 'Transfert standard';
    tankOfOrigin: string;
    tankOfDestination: string;
    productionStage: 'Larvaire' | 'Nurserie';
    stade: string;
    nbTransferred: number;
    closeOriginTank: boolean;
    quality: 'BIO' | 'LABEL_ROUGE' | 'CONVENTIONAL';
    observations?: string;
    operator: string;
  }): TransferRecord {
    const id = 'TRF-' + Date.now();
    const isGroupment = data.typeOfTransfer === 'Regroupement';
    const yearMonth = this.selectedDateStr.substring(0, 7).replace('-', '_');
    const qualityAbbr = data.quality === 'LABEL_ROUGE' ? 'LR' : data.quality === 'BIO' ? 'BIO' : 'CONV';
    
    // Auto-generate code: YYYY_MM/QUALITY/G/XXXX for groupment
    const seqNum = String(this.transfers.length + 1).padStart(4, '0');
    const generatedGroupmentBatchCode = isGroupment 
      ? `${yearMonth}/${qualityAbbr}/G/${seqNum}`
      : `${yearMonth}/${qualityAbbr}/${seqNum}`;

    // Calculate summed baseline input from source tanks
    const originTank = this.tanks.find(t => t.id === data.tankOfOrigin);
    const originBatch = originTank?.currentBatchId ? this.batches.find(b => b.id === originTank.currentBatchId) : null;
    const summedBaselineInput = originBatch?.lockedBaselineInput || data.nbTransferred;

    const record: TransferRecord = {
      id,
      date: this.selectedDateStr,
      typeOfTransfer: data.typeOfTransfer,
      tankOfOrigin: data.tankOfOrigin,
      tankOfDestination: data.tankOfDestination,
      productionStage: data.productionStage,
      stade: data.stade,
      nbTransferred: data.nbTransferred,
      closeOriginTank: data.closeOriginTank,
      generatedGroupmentBatchCode,
      summedBaselineInput,
      observations: data.observations,
      operator: data.operator
    };

    this.transfers.unshift(record);

    // Update destination tank
    const destTank = this.tanks.find(t => t.id === data.tankOfDestination);
    if (destTank) {
      destTank.stockCount += data.nbTransferred;
      destTank.currentBatchId = `BATCH-${generatedGroupmentBatchCode.replace(/\//g, '-')}`;
      destTank.currentStage = data.productionStage === 'Nurserie' ? 'NURSERY' : 'PL_1_6';
    }

    // Update or close origin tank
    if (originTank) {
      originTank.stockCount = Math.max(0, originTank.stockCount - data.nbTransferred);
      if (data.closeOriginTank || originTank.stockCount === 0) {
        originTank.status = 'DRY_OUT';
        originTank.currentBatchId = undefined;
      }
    }

    // Create new groupment batch
    if (isGroupment) {
      this.batches.unshift({
        id: `BATCH-${generatedGroupmentBatchCode.replace(/\//g, '-')}`,
        code: generatedGroupmentBatchCode,
        isGroupment: true,
        groupmentCode: generatedGroupmentBatchCode,
        parentFemaleIds: originBatch?.parentFemaleIds || [],
        parentTankIds: [data.tankOfOrigin],
        stage: data.productionStage === 'Nurserie' ? 'NURSERY' : 'PL_1_6',
        currentStadeMajoritaire: data.stade,
        siteId: 'LARVAL_FACILITY',
        currentTankId: data.tankOfDestination,
        hatchDate: originBatch?.hatchDate || this.selectedDateStr,
        ageDays: originBatch ? originBatch.ageDays + 1 : 15,
        lockedBaselineInput: summedBaselineInput,
        currentEstimatedStock: data.nbTransferred,
        survivalRatePct: summedBaselineInput > 0 ? Math.round((data.nbTransferred / summedBaselineInput) * 10000) / 100 : 85.0,
        densityPerM3: destTank ? Math.round(data.nbTransferred / destTank.volumeM3) : 21000,
        certification: data.quality,
        createdAt: this.selectedDateStr
      });
    }

    this.saveState();
    return record;
  }

  // 9. Maritime Cold-Chain Expedition (mg Weights, Packing Chronometer, 10h SLA)
  public recordMaritimeExpedition(data: {
    sourceTankId: string;
    closeTank: boolean;
    batchCode: string;
    destinationFarm: 'AQUALMA_POND_A' | 'AQUALMA_POND_B' | 'BESALAMPY';
    nbHarvested: number;
    nbShipped: number;
    averageWeightMg: number; // In Milligrams (e.g. 8.5 mg)
    stadeAtExpedition: string;
    packingStartTime: string;
    packingEndTime: string;
    numberBoxes: number;
    averageBoxTemperatureC: number;
    averageBoxPh: number;
    packingDensityGPerL: number;
    transportVehicleType: string;
    driverTransportRef: string;
  }): DispatchRecord {
    const id = `EXP_${this.selectedDateStr.substring(0, 4)}_${String(this.dispatches.length + 89).padStart(4, '0')}`;
    
    // Compute packing time delta
    const [startH, startM] = data.packingStartTime.split(':').map(Number);
    const [endH, endM] = data.packingEndTime.split(':').map(Number);
    const startMins = (startH || 3) * 60 + (startM || 30);
    const endMins = (endH || 5) * 60 + (endM || 0);
    const timeSpentPackingHours = Math.round(((endMins - startMins) / 60) * 10) / 10;

    const estimatedPlPerBox = data.numberBoxes > 0 ? Math.round(data.nbShipped / data.numberBoxes) : 10000;

    const record: DispatchRecord = {
      id,
      date: this.selectedDateStr,
      site: 'Hatchery Maritime Dock',
      batchCode: data.batchCode,
      sourceTankId: data.sourceTankId,
      closeTank: data.closeTank,
      stadeAtExpedition: data.stadeAtExpedition,
      destinationFarm: data.destinationFarm,
      nbHarvested: data.nbHarvested,
      nbShipped: data.nbShipped,
      averageWeightMg: data.averageWeightMg,
      packingStartTime: data.packingStartTime,
      packingEndTime: data.packingEndTime,
      timeSpentPackingHours: timeSpentPackingHours > 0 ? timeSpentPackingHours : 1.5,
      numberBoxes: data.numberBoxes,
      boxCount: data.numberBoxes,
      estimatedPlPerBox,
      totalDispatchedPl: data.nbShipped,
      averageBoxTemperatureC: data.averageBoxTemperatureC,
      averageBoxPh: data.averageBoxPh,
      packingDensityGPerL: data.packingDensityGPerL,
      transportVehicleType: data.transportVehicleType,
      driverTransportRef: data.driverTransportRef,
      departureTimestamp: `${this.selectedDateStr} ${data.packingEndTime}`,
      arrivalSlaHours: 10.0,
      slaDeadlineTimestamp: `${this.selectedDateStr} 15:00`,
      status: 'IN_TRANSIT_BOAT'
    };

    this.dispatches.unshift(record);

    // Update source nursery tank
    const sourceTank = this.tanks.find(t => t.id === data.sourceTankId);
    if (sourceTank) {
      sourceTank.stockCount = Math.max(0, sourceTank.stockCount - data.nbShipped);
      if (data.closeTank || sourceTank.stockCount === 0) {
        sourceTank.status = 'CLOSED';
        sourceTank.currentBatchId = undefined;
      }
    }

    this.saveState();
    return record;
  }

  // 10. Water Quality Log
  public addWaterReading(readingData: Omit<WaterQualityReading, 'id' | 'systemSyncTimestamp' | 'syncStatus'>) {
    const isOffline = !this.isOnline;
    const nowSystem = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const id = 'WQ-' + Date.now();

    const reading: WaterQualityReading = {
      ...readingData,
      id,
      systemSyncTimestamp: isOffline ? undefined : nowSystem,
      syncStatus: isOffline ? 'QUEUED_OFFLINE' : 'SYNCED'
    };

    if (isOffline) {
      this.queuedTransactions.push({
        id,
        type: 'WATER_READING',
        title: `Water Reading ${reading.tankId} (${reading.doPercentSat}% Sat)`,
        payload: reading,
        queuedAt: reading.timestamp
      });
    }

    this.readings.unshift(reading);

    const tank = this.tanks.find(t => t.id === reading.tankId);
    if (tank) {
      tank.lastReadingTime = reading.timestamp;
      tank.hasAlert = reading.isAlert;
      if (reading.isAlert) {
        tank.alertType = reading.doPercentSat < 80 ? 'DO_CRITICAL' : 'PH_WARNING';
      } else {
        tank.alertType = undefined;
      }
    }

    this.saveState();
    return reading;
  }

  // 11. Feeding Event with FIFO Deduction
  public addFeedingEvent(eventData: Omit<FeedingEvent, 'id' | 'syncStatus'>) {
    const isOffline = !this.isOnline;
    const id = 'FED-' + Date.now();
    const event: FeedingEvent = {
      ...eventData,
      id,
      syncStatus: isOffline ? 'QUEUED_OFFLINE' : 'SYNCED'
    };

    this.deductInventoryLot(event.inventoryLotCode, event.quantity);

    if (isOffline) {
      this.queuedTransactions.push({
        id,
        type: 'FEEDING',
        title: `Feed Event ${event.tankId} - ${event.itemName} (${event.quantity}${event.unit})`,
        payload: event,
        queuedAt: event.timestamp
      });
    }

    this.feedingEvents.unshift(event);

    const tank = this.tanks.find(t => t.id === event.tankId);
    if (tank) {
      tank.lastFeedingTime = event.timestamp;
    }

    this.saveState();
    return event;
  }

  // 12. Complete Job Card
  public completeJobCard(cardId: string) {
    const card = this.jobCards.find(c => c.id === cardId);
    if (card) {
      card.status = 'COMPLETED';
      this.saveState();
    }
  }

  // 13. Inter-Site Dispatch Reconciliation (Farm Accept / Dispute)
  public reconcileDispatch(dispatchId: string, action: 'ACCEPT' | 'DISPUTE', actualCount: number, disputeReason?: string) {
    const d = this.dispatches.find(item => item.id === dispatchId);
    if (d) {
      d.farmReceivedPl = actualCount;
      if (action === 'ACCEPT') {
        d.status = 'ACCEPTED';
      } else {
        d.status = 'DISPUTED';
        d.disputeReason = disputeReason || 'Count variance discovered on arrival at grow-out dock';
      }
      this.saveState();
    }
  }

  // 14. Sync Queued Offline Transactions
  public syncQueuedTransactions() {
    const nowSync = new Date().toISOString().replace('T', ' ').substring(0, 16);
    this.queuedTransactions.forEach(tx => {
      if (tx.type === 'WATER_READING') {
        const item = this.readings.find(r => r.id === tx.id);
        if (item) {
          item.syncStatus = 'SYNCED';
          item.systemSyncTimestamp = nowSync;
        }
      } else if (tx.type === 'FEEDING') {
        const item = this.feedingEvents.find(f => f.id === tx.id);
        if (item) {
          item.syncStatus = 'SYNCED';
        }
      }
    });

    this.queuedTransactions = [];
    this.saveState();
  }

  // 15. Inventory Lot Management
  public deductInventoryLot(lotCode: string, quantity: number): boolean {
    for (const item of this.inventory) {
      const targetLot = item.lots.find(l => l.lotCode === lotCode);
      if (targetLot) {
        targetLot.remainingQuantity = Math.max(0, Math.round((targetLot.remainingQuantity - quantity) * 1000) / 1000);
        item.availableQuantity = Math.round(item.lots.reduce((acc, l) => acc + l.remainingQuantity, 0) * 1000) / 1000;
        this.saveState();
        return true;
      }
    }
    return false;
  }

  public addInventoryLot(itemId: string, lot: InventoryLot, itemName?: string) {
    let item = this.inventory.find(i => i.id === itemId);
    if (!item) {
      item = {
        id: itemId,
        code: itemId.substring(0, 3).toUpperCase(),
        name: itemName || 'In-House Feed Mixes',
        category: 'FEED',
        unit: lot.unit,
        availableQuantity: lot.remainingQuantity,
        minThreshold: 5.0,
        costPerUnit: 50,
        currency: 'EUR',
        lots: [lot]
      };
      this.inventory.push(item);
    } else {
      item.lots.unshift(lot);
      item.availableQuantity = Math.round(item.lots.reduce((acc, l) => acc + l.remainingQuantity, 0) * 1000) / 1000;
    }
    this.saveState();
  }
}

export const mockStore = new MockStore();