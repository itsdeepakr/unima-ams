// UNIMA Madagascar Aquaculture Management System (AMS)
// Unified Reactive Store (MIFOKO Broodstock + Larvae + Mahajamba Farm + Operations + Tablet + Governance)
// Synthesized from UNIMA Field Excel & Consolidated Nov 28-30 FRD

import {
  AeratorUnit,
  AiCountAdjustment,
  AlgaeCultureReading,
  AnimalWelfareCode,
  BatchCorrectionRequest,
  BroodstockFemale,
  BroodstockIndividual,
  CleaningTask,
  DepartmentId,
  DispatchRecord,
  DispatchTankLine,
  EquipmentIncident,
  ExternalExpeditionReceipt,
  FarmCycle,
  FarmDailyEntry,
  FarmPond,
  FeedingEvent,
  FieldDevice,
  GeofenceConfig,
  GoodsReceiptRecord,
  InventoryItem,
  InventoryLot,
  JobCard,
  LabSample,
  LarvalDailyRecord,
  LarvalReceptionRecord,
  LarvalStageMixEntry,
  LocationId,
  MasterDataCategory,
  MasterDataItem,
  MaturationDailyRecord,
  NaupliiContainer,
  NiiProductionOutcome,
  ParameterThresholdRule,
  PgToGTransferRecord,
  PondHarvestRecord,
  PondPrepRecord,
  PondReceptionAcclimation,
  ProductionBatch,
  RoundTemplate,
  SensitivePermission,
  ShiftHandoverNote,
  SiteLocation,
  SpawningRecord,
  StickerPrintAudit,
  StockCountRecord,
  StoreroomId,
  SyncConflict,
  Tank,
  TransferRecord,
  UserPersona,
  WaterParameterKey,
  WaterQualityReading,
  ActiveRoundSession,
} from '../types/aquaculture';
import {
  INITIAL_BATCHES,
  INITIAL_BROODSTOCK_INDIVIDUALS,
  INITIAL_DISPATCHES,
  INITIAL_JOB_CARDS,
  INITIAL_LAB_SAMPLES,
  INITIAL_LARVAL_DAILY_RECORDS,
  INITIAL_LARVAL_RECEPTIONS,
  INITIAL_MATURATION_DAILY_RECORDS,
  INITIAL_READINGS,
  INITIAL_SPAWNING_RECORDS,
  INITIAL_TANKS,
  INITIAL_TRANSFERS,
  INITIAL_INVENTORY,
  PERSONAS,
} from './seedData';
import {
  INITIAL_AERATORS,
  INITIAL_AI_ADJUSTMENTS,
  INITIAL_ALGAE_READINGS,
  INITIAL_CLEANING_TASKS,
  INITIAL_DEVICES,
  INITIAL_EQUIPMENT_INCIDENTS,
  INITIAL_EXTERNAL_EXPEDITIONS,
  INITIAL_FARM_CYCLES,
  INITIAL_FARM_DAILY_ENTRIES,
  INITIAL_FARM_PONDS,
  INITIAL_GOODS_RECEIPTS,
  INITIAL_HARVESTS,
  INITIAL_LOCATIONS,
  INITIAL_MASTER_DATA,
  INITIAL_NAUPLII_CONTAINERS,
  INITIAL_PG_TRANSFERS,
  INITIAL_POND_PREPS,
  INITIAL_POND_RECEPTIONS,
  INITIAL_ROUND_TEMPLATES,
  INITIAL_SHIFT_HANDOVERS,
  INITIAL_STOCK_COUNTS,
  INITIAL_SYNC_CONFLICTS,
  INITIAL_THRESHOLDS,
} from './extendedSeedData';
import {
  calculateDoMgL,
  calculateHoPct,
  calculateTrimmedBagMean,
  canSelfEditEntry,
  evaluateParameterBand,
  getFefoAvailableLots,
  resolveThresholdRule,
} from '../utils/fieldRules';

export interface QueuedOfflineTransaction {
  id: string;
  type:
    | 'WATER_READING'
    | 'FEEDING'
    | 'SPAWNING'
    | 'MORTALITY'
    | 'TRANSFER'
    | 'DISPATCH_RECON'
    | 'CHLORINATION'
    | 'BROODSTOCK_RECEPTION'
    | 'MATURATION_DAILY'
    | 'LARVAL_RECEPTION'
    | 'LARVAL_DAILY'
    | 'FARM_ENTRY'
    | 'ROUND_COMMIT';
  title: string;
  payload: any;
  queuedAt: string;
}

export interface GlobalSearchResult {
  category:
    | 'ANIMALS'
    | 'TANKS'
    | 'PONDS'
    | 'BATCHES'
    | 'CONTAINERS_LOTS'
    | 'EXPEDITIONS'
    | 'ENTRIES'
    | 'USERS';
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  targetTab: string;
  meta: Record<string, string | number | undefined>;
}

const STORAGE_KEY = 'unima_ams_state_v6';

class MockStore {
  // Hatchery Core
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
  private naupliiContainers: NaupliiContainer[] = [];
  private correctionRequests: BatchCorrectionRequest[] = [];
  private stickerAudits: StickerPrintAudit[] = [];

  // Operations & Lab Extended
  private goodsReceipts: GoodsReceiptRecord[] = [];
  private stockCounts: StockCountRecord[] = [];
  private aerators: AeratorUnit[] = [];
  private algaeReadings: AlgaeCultureReading[] = [];
  private cleaningTasks: CleaningTask[] = [];
  private equipmentIncidents: EquipmentIncident[] = [];
  private shiftHandovers: ShiftHandoverNote[] = [];

  // Mahajamba Farm
  private farmPonds: FarmPond[] = [];
  private farmCycles: FarmCycle[] = [];
  private pondPreps: PondPrepRecord[] = [];
  private externalExpeditions: ExternalExpeditionReceipt[] = [];
  private pondReceptions: PondReceptionAcclimation[] = [];
  private pgTransfers: PgToGTransferRecord[] = [];
  private farmDailyEntries: FarmDailyEntry[] = [];
  private aiAdjustments: AiCountAdjustment[] = [];
  private harvests: PondHarvestRecord[] = [];

  // Governance, Admin, Devices & Rounds
  private locations: SiteLocation[] = [];
  private masterData: MasterDataItem[] = [];
  private thresholds: ParameterThresholdRule[] = [];
  private users: UserPersona[] = [];
  private devices: FieldDevice[] = [];
  private syncConflicts: SyncConflict[] = [];
  private roundTemplates: RoundTemplate[] = [];
  private activeRound: ActiveRoundSession | null = null;

  // Offline & Active Session State
  private isOnline: boolean = true;
  private queuedTransactions: QueuedOfflineTransaction[] = [];
  private currentPersona: UserPersona = PERSONAS[0];
  private selectedSite: 'ALL' | 'BROODSTOCK_FACILITY' | 'LARVAL_FACILITY' | 'MAHAJAMBA_FARM' = 'ALL';
  private selectedLocation: 'ALL' | LocationId = 'ALL';
  private selectedDepartment: 'ALL' | DepartmentId = 'ALL';
  private selectedDateStr: string = '2026-11-26';
  private deviceViewMode: 'AUTO' | 'TABLET' | 'DESKTOP' | 'TV_CONTROL_TOWER' = 'DESKTOP';
  private navLayoutMode: 'TOP_RIBBON' | 'SIDEBAR' = 'SIDEBAR';

  private listeners: Set<() => void> = new Set();

  constructor() {
    this.loadState();
  }

  private loadState() {
    try {
      ['unima_ams_state_v1', 'unima_ams_state_v2', 'unima_ams_state_v3', 'unima_ams_state_v4', 'unima_ams_state_v5'].forEach((k) => {
        try {
          localStorage.removeItem(k);
        } catch {
          // ignore
        }
      });

      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const p = JSON.parse(saved);
        this.tanks = p.tanks || INITIAL_TANKS;
        this.females = p.females || INITIAL_BROODSTOCK_INDIVIDUALS;
        this.batches = p.batches || INITIAL_BATCHES;
        this.readings = p.readings || INITIAL_READINGS;
        this.feedingEvents = p.feedingEvents || [];
        this.inventory = p.inventory || INITIAL_INVENTORY;
        this.jobCards = p.jobCards || INITIAL_JOB_CARDS;
        this.labSamples = p.labSamples || INITIAL_LAB_SAMPLES;
        this.dispatches = p.dispatches || INITIAL_DISPATCHES;
        this.spawningRecords = p.spawningRecords || INITIAL_SPAWNING_RECORDS;
        this.maturationDailyRecords = p.maturationDailyRecords || INITIAL_MATURATION_DAILY_RECORDS;
        this.larvalReceptions = p.larvalReceptions || INITIAL_LARVAL_RECEPTIONS;
        this.larvalDailyRecords = p.larvalDailyRecords || INITIAL_LARVAL_DAILY_RECORDS;
        this.transfers = p.transfers || INITIAL_TRANSFERS;
        this.naupliiContainers = p.naupliiContainers || INITIAL_NAUPLII_CONTAINERS;
        this.correctionRequests = p.correctionRequests || [];
        this.stickerAudits = p.stickerAudits || [];
        this.goodsReceipts = p.goodsReceipts || INITIAL_GOODS_RECEIPTS;
        this.stockCounts = p.stockCounts || INITIAL_STOCK_COUNTS;
        this.aerators = p.aerators || INITIAL_AERATORS;
        this.algaeReadings = p.algaeReadings || INITIAL_ALGAE_READINGS;
        this.cleaningTasks = p.cleaningTasks || INITIAL_CLEANING_TASKS;
        this.equipmentIncidents = p.equipmentIncidents || INITIAL_EQUIPMENT_INCIDENTS;
        this.shiftHandovers = p.shiftHandovers || INITIAL_SHIFT_HANDOVERS;
        this.farmPonds = p.farmPonds || INITIAL_FARM_PONDS;
        this.farmCycles = p.farmCycles || INITIAL_FARM_CYCLES;
        this.pondPreps = p.pondPreps || INITIAL_POND_PREPS;
        this.externalExpeditions = p.externalExpeditions || INITIAL_EXTERNAL_EXPEDITIONS;
        this.pondReceptions = p.pondReceptions || INITIAL_POND_RECEPTIONS;
        this.pgTransfers = p.pgTransfers || INITIAL_PG_TRANSFERS;
        this.farmDailyEntries = p.farmDailyEntries || INITIAL_FARM_DAILY_ENTRIES;
        this.aiAdjustments = p.aiAdjustments || INITIAL_AI_ADJUSTMENTS;
        this.harvests = p.harvests || INITIAL_HARVESTS;
        this.locations = p.locations || INITIAL_LOCATIONS;
        this.masterData = p.masterData || INITIAL_MASTER_DATA;
        this.thresholds = p.thresholds || INITIAL_THRESHOLDS;
        this.users = p.users || PERSONAS;
        this.devices = p.devices || INITIAL_DEVICES;
        this.syncConflicts = p.syncConflicts || INITIAL_SYNC_CONFLICTS;
        this.roundTemplates = p.roundTemplates || INITIAL_ROUND_TEMPLATES;
        this.activeRound = p.activeRound || null;
        this.queuedTransactions = p.queuedTransactions || [];
        this.selectedLocation = p.selectedLocation || 'ALL';
        this.selectedDepartment = p.selectedDepartment || 'ALL';
        this.selectedDateStr = p.selectedDateStr || '2026-11-26';
        this.deviceViewMode = p.deviceViewMode || 'DESKTOP';
        this.navLayoutMode = p.navLayoutMode || 'SIDEBAR';
        if (p.currentPersonaId) {
          this.currentPersona = this.users.find((u) => u.id === p.currentPersonaId) || this.users[0];
        }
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
        naupliiContainers: this.naupliiContainers,
        correctionRequests: this.correctionRequests,
        stickerAudits: this.stickerAudits,
        goodsReceipts: this.goodsReceipts,
        stockCounts: this.stockCounts,
        aerators: this.aerators,
        algaeReadings: this.algaeReadings,
        cleaningTasks: this.cleaningTasks,
        equipmentIncidents: this.equipmentIncidents,
        shiftHandovers: this.shiftHandovers,
        farmPonds: this.farmPonds,
        farmCycles: this.farmCycles,
        pondPreps: this.pondPreps,
        externalExpeditions: this.externalExpeditions,
        pondReceptions: this.pondReceptions,
        pgTransfers: this.pgTransfers,
        farmDailyEntries: this.farmDailyEntries,
        aiAdjustments: this.aiAdjustments,
        harvests: this.harvests,
        locations: this.locations,
        masterData: this.masterData,
        thresholds: this.thresholds,
        users: this.users,
        devices: this.devices,
        syncConflicts: this.syncConflicts,
        roundTemplates: this.roundTemplates,
        activeRound: this.activeRound,
        queuedTransactions: this.queuedTransactions,
        currentPersonaId: this.currentPersona.id,
        selectedLocation: this.selectedLocation,
        selectedDepartment: this.selectedDepartment,
        selectedDateStr: this.selectedDateStr,
        deviceViewMode: this.deviceViewMode,
        navLayoutMode: this.navLayoutMode,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
    this.notify();
  }

  public resetToDefaults() {
    const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));
    this.tanks = clone(INITIAL_TANKS);
    this.females = clone(INITIAL_BROODSTOCK_INDIVIDUALS);
    this.batches = clone(INITIAL_BATCHES);
    this.readings = clone(INITIAL_READINGS);
    this.feedingEvents = [
      {
        id: 'FED-SEED-01',
        tankId: 'BM_1.4',
        timestamp: '2026-11-26 08:05',
        feedType: 'SQUID',
        itemName: 'Calamar Frais (Fresh Squid Rations)',
        inventoryLotCode: '2027/08',
        quantity: 0.42,
        unit: 'kg',
        operator: 'Rivo R.',
        notes: 'Phase 1 direct FEFO allocation (morning slot)',
        syncStatus: 'SYNCED',
        businessDate: '2026-11-26',
        recordedAt: new Date(Date.now() - 25 * 60000).toISOString(),
        deviceId: 'BS-02',
      },
    ];
    this.inventory = clone(INITIAL_INVENTORY);
    this.jobCards = clone(INITIAL_JOB_CARDS);
    this.labSamples = clone(INITIAL_LAB_SAMPLES).map((s) => ({
      ...s,
      ratioYG: s.greenColonies && s.greenColonies > 0 && s.yellowColonies !== undefined ? Math.round((s.yellowColonies / s.greenColonies) * 10) / 10 : undefined,
      colonyIds: ['COL-01', 'COL-02'],
    }));
    this.dispatches = clone(INITIAL_DISPATCHES);
    this.spawningRecords = clone(INITIAL_SPAWNING_RECORDS);
    this.maturationDailyRecords = clone(INITIAL_MATURATION_DAILY_RECORDS);
    this.larvalReceptions = clone(INITIAL_LARVAL_RECEPTIONS);
    this.larvalDailyRecords = clone(INITIAL_LARVAL_DAILY_RECORDS);
    this.transfers = clone(INITIAL_TRANSFERS);
    this.naupliiContainers = clone(INITIAL_NAUPLII_CONTAINERS);
    this.correctionRequests = [];
    this.stickerAudits = [];
    this.goodsReceipts = clone(INITIAL_GOODS_RECEIPTS);
    this.stockCounts = clone(INITIAL_STOCK_COUNTS);
    this.aerators = clone(INITIAL_AERATORS);
    this.algaeReadings = clone(INITIAL_ALGAE_READINGS);
    this.cleaningTasks = clone(INITIAL_CLEANING_TASKS);
    this.equipmentIncidents = clone(INITIAL_EQUIPMENT_INCIDENTS);
    this.shiftHandovers = clone(INITIAL_SHIFT_HANDOVERS);
    this.farmPonds = clone(INITIAL_FARM_PONDS);
    this.farmCycles = clone(INITIAL_FARM_CYCLES);
    this.pondPreps = clone(INITIAL_POND_PREPS);
    this.externalExpeditions = clone(INITIAL_EXTERNAL_EXPEDITIONS);
    this.pondReceptions = clone(INITIAL_POND_RECEPTIONS);
    this.pgTransfers = clone(INITIAL_PG_TRANSFERS);
    this.farmDailyEntries = clone(INITIAL_FARM_DAILY_ENTRIES);
    this.aiAdjustments = clone(INITIAL_AI_ADJUSTMENTS);
    this.harvests = clone(INITIAL_HARVESTS);
    this.locations = clone(INITIAL_LOCATIONS);
    this.masterData = clone(INITIAL_MASTER_DATA);
    this.thresholds = clone(INITIAL_THRESHOLDS);
    this.users = clone(PERSONAS);
    this.devices = clone(INITIAL_DEVICES);
    this.syncConflicts = clone(INITIAL_SYNC_CONFLICTS);
    this.roundTemplates = clone(INITIAL_ROUND_TEMPLATES);
    this.activeRound = null;
    this.queuedTransactions = [];
    this.currentPersona = this.users[0];
    this.selectedLocation = 'ALL';
    this.selectedDepartment = 'ALL';
    this.selectedSite = 'ALL';
    this.selectedDateStr = '2026-11-26';
    this.navLayoutMode = 'SIDEBAR';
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
  public getNaupliiContainers() { return this.naupliiContainers; }
  public getCorrectionRequests() { return this.correctionRequests; }
  public getStickerAudits() { return this.stickerAudits; }
  public getGoodsReceipts() { return this.goodsReceipts; }
  public getStockCounts() { return this.stockCounts; }
  public getAerators() { return this.aerators; }
  public getAlgaeReadings() { return this.algaeReadings; }
  public getCleaningTasks() { return this.cleaningTasks; }
  public getEquipmentIncidents() { return this.equipmentIncidents; }
  public getShiftHandovers() { return this.shiftHandovers; }
  public getFarmPonds() { return this.farmPonds; }
  public getFarmCycles() { return this.farmCycles; }
  public getPondPreps() { return this.pondPreps; }
  public getExternalExpeditions() { return this.externalExpeditions; }
  public getPondReceptions() { return this.pondReceptions; }
  public getPgTransfers() { return this.pgTransfers; }
  public getFarmDailyEntries() { return this.farmDailyEntries; }
  public getAiAdjustments() { return this.aiAdjustments; }
  public getHarvests() { return this.harvests; }
  public getLocations() { return this.locations; }
  public getMasterData() { return this.masterData; }
  public getThresholds() { return this.thresholds; }
  public getUsers() { return this.users; }
  public getDevices() { return this.devices; }
  public getSyncConflicts() { return this.syncConflicts; }
  public getRoundTemplates() { return this.roundTemplates; }
  public getActiveRound() { return this.activeRound; }

  public getIsOnline() { return this.isOnline; }
  public getQueuedTransactions() { return this.queuedTransactions; }
  public getCurrentPersona() { return this.currentPersona; }
  public getSelectedSite() { return this.selectedSite; }
  public getSelectedLocation() { return this.selectedLocation; }
  public getSelectedDepartment() { return this.selectedDepartment; }
  public getSelectedDateStr() { return this.selectedDateStr; }
  public getDeviceViewMode() { return this.deviceViewMode; }
  public getNavLayoutMode() { return this.navLayoutMode; }

  // --- Session & Scope Setters ---
  public setOnline(isOnline: boolean) {
    this.isOnline = isOnline;
    if (isOnline && this.queuedTransactions.length > 0) {
      this.syncQueuedTransactions();
    } else {
      this.notify();
    }
  }

  public setPersona(persona: UserPersona) {
    this.currentPersona = persona;
    if (persona.assignedSite !== 'ALL') {
      this.selectedSite = persona.assignedSite;
    }
    this.saveState();
  }

  public setSelectedSite(site: 'ALL' | 'BROODSTOCK_FACILITY' | 'LARVAL_FACILITY' | 'MAHAJAMBA_FARM') {
    this.selectedSite = site;
    this.saveState();
  }

  public setSelectedScope(location: 'ALL' | LocationId, department: 'ALL' | DepartmentId) {
    this.selectedLocation = location;
    this.selectedDepartment = department;
    if (location === 'MAHAJAMBA' || department === 'FARM') {
      this.selectedSite = 'MAHAJAMBA_FARM';
    } else if (department === 'BROODSTOCK') {
      this.selectedSite = 'BROODSTOCK_FACILITY';
    } else if (department === 'LARVAE') {
      this.selectedSite = 'LARVAL_FACILITY';
    } else {
      this.selectedSite = 'ALL';
    }
    this.saveState();
  }

  public setSelectedDateStr(dateStr: string) {
    this.selectedDateStr = dateStr;
    this.saveState();
  }

  public setDeviceViewMode(mode: 'AUTO' | 'TABLET' | 'DESKTOP' | 'TV_CONTROL_TOWER') {
    this.deviceViewMode = mode;
    this.saveState();
  }

  public setNavLayoutMode(mode: 'TOP_RIBBON' | 'SIDEBAR') {
    this.navLayoutMode = mode;
    this.saveState();
  }

  // --- Governance Helpers ---
  public hasPermission(perm: SensitivePermission): boolean {
    if (this.currentPersona.role === 'SUPER_USER' || this.currentPersona.role === 'ADMIN') return true;
    return (this.currentPersona.permissions || []).includes(perm);
  }

  public resolveThreshold(parameter: WaterParameterKey, context: { departmentId?: DepartmentId; stageCode?: string; tankId?: string }) {
    return resolveThresholdRule(this.thresholds, parameter, context);
  }

  public evaluateParameterBand(parameter: WaterParameterKey, value: number, context: { departmentId?: DepartmentId; stageCode?: string; tankId?: string }) {
    const rule = this.resolveThreshold(parameter, context);
    return evaluateParameterBand(value, rule?.bands);
  }

  public upsertMasterDataItem(item: Omit<MasterDataItem, 'id'> & { id?: string }) {
    const id = item.id || `MD-${item.category}-${Date.now()}`;
    const idx = this.masterData.findIndex((m) => m.id === id);
    const fullItem: MasterDataItem = { ...item, id };
    if (idx >= 0) {
      this.masterData[idx] = fullItem;
    } else {
      this.masterData.push(fullItem);
    }
    this.saveState();
    return fullItem;
  }

  public toggleMasterDataActive(id: string) {
    const target = this.masterData.find((m) => m.id === id);
    if (target) {
      target.active = !target.active;
      this.saveState();
    }
  }

  public publishThresholdRule(rule: Omit<ParameterThresholdRule, 'id' | 'version'> & { id?: string }) {
    const existingSame = this.thresholds.filter(
      (t) =>
        t.parameter === rule.parameter &&
        t.scopeLevel === rule.scopeLevel &&
        t.departmentId === rule.departmentId &&
        t.stageCode === rule.stageCode &&
        t.tankId === rule.tankId
    );
    const maxVersion = existingSame.reduce((m, r) => Math.max(m, r.version), 0);
    existingSame.forEach((r) => {
      r.active = false;
    });
    const nextRule: ParameterThresholdRule = {
      ...rule,
      id: rule.id && existingSame.length === 0 ? rule.id : `THR-${rule.parameter}-${Date.now()}`,
      version: maxVersion + 1,
      active: true,
    };
    this.thresholds.unshift(nextRule);
    this.saveState();
    return nextRule;
  }

  public updateSiteGeofence(locationId: LocationId, patch: Partial<GeofenceConfig>) {
    const loc = this.locations.find((l) => l.id === locationId);
    if (loc) {
      loc.geofence = { ...loc.geofence, ...patch };
      this.saveState();
    }
  }

  public upsertUserAccount(user: UserPersona) {
    const idx = this.users.findIndex((u) => u.id === user.id);
    if (idx >= 0) {
      this.users[idx] = user;
    } else {
      this.users.push(user);
    }
    if (this.currentPersona.id === user.id) {
      this.currentPersona = user;
    }
    this.saveState();
  }

  public resolveSyncConflict(conflictId: string, resolution: 'RESOLVED_LOCAL' | 'RESOLVED_SERVER' | 'MERGED') {
    const c = this.syncConflicts.find((x) => x.id === conflictId);
    if (!c) return;
    c.status = resolution;
    c.resolvedBy = this.currentPersona.name;
    c.resolvedAt = new Date().toISOString().replace('T', ' ').substring(0, 16);

    const dev = this.devices.find((d) => d.id === c.deviceId);
    if (dev) {
      dev.conflictCount = this.syncConflicts.filter((x) => x.deviceId === dev.id && x.status === 'PENDING').length;
      if (dev.conflictCount === 0 && dev.status === 'SYNC_CONFLICT') {
        dev.status = 'ONLINE';
      }
    }
    this.saveState();
  }

  // ================= 1. BROODSTOCK OPERATIONS (§4–§9) =================
  public registerBroodstockIndividual(data: {
    sex: 'M' | 'F';
    family: string;
    averageWeightGrams: number;
    ageDays?: number;
    eyetagColor?: string;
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
    healthCertRef?: string;
    welfareObservations: AnimalWelfareCode[];
    certification: 'BIO' | 'LABEL_ROUGE' | 'CONVENTIONAL';
    comments?: string;
  }): BroodstockIndividual {
    const isFemale = data.sex === 'F';
    let id = '';
    let tagColor = (data.eyetagColor || 'No') as any;
    let tagNum = data.eyetagNumber;

    if (isFemale) {
      tagNum = tagNum || String(Math.floor(1000 + Math.random() * 9000)).padStart(4, '0');
      id = `F_${data.family}_${tagColor}_${tagNum}`;
    } else {
      const existingMalesInFam = this.females.filter((f) => f.sex === 'M' && f.family === data.family).length;
      const seq = String(existingMalesInFam + 1).padStart(4, '0');
      id = `M_${data.family}_${seq}`;
      tagColor = undefined;
      tagNum = undefined;
    }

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
      healthCertRef: data.healthCertRef,
      welfareObservations: data.welfareObservations || [],
      moltCount: 0,
      spawningCount: 0,
      cumulativeEggs: 0,
      certification: data.certification,
      status: 'ACTIVE',
      comments: data.comments,
    };

    this.females.unshift(individual);
    const tank = this.tanks.find((t) => t.id === data.currentTankId);
    if (tank) {
      tank.stockCount += 1;
      tank.biomassKg = Math.round(((tank.stockCount * data.averageWeightGrams) / 1000) * 100) / 100;
    }

    if (!this.isOnline) {
      this.queuedTransactions.push({
        id: 'TX-BS-' + Date.now(),
        type: 'BROODSTOCK_RECEPTION',
        title: `Broodstock Reception ${id} -> ${data.currentTankId}`,
        payload: individual,
        queuedAt: new Date().toISOString(),
      });
    }

    this.saveState();
    return individual;
  }

  public bulkRegisterBroodstock(rows: Parameters<MockStore['registerBroodstockIndividual']>[0][]): { created: number; errors: string[] } {
    const errors: string[] = [];
    let created = 0;
    for (const row of rows) {
      if (row.sex === 'F' && row.eyetagColor && row.eyetagNumber) {
        const clash = this.females.find(
          (f) =>
            f.status !== 'CULLED' &&
            f.status !== 'MORTALITY' &&
            !f.isUntagged &&
            (f.eyetagColor || '').toUpperCase() === row.eyetagColor!.toUpperCase() &&
            f.eyetagNumber === row.eyetagNumber
        );
        if (clash) {
          errors.push(`Tag ${row.eyetagColor}-${row.eyetagNumber} already assigned to ${clash.id}`);
          continue;
        }
      }
      this.registerBroodstockIndividual(row);
      created++;
    }
    return { created, errors };
  }

  public discardFemaleWithReason(femaleId: string, reason: string) {
    const target = this.females.find((f) => f.id === femaleId);
    if (!target) return;
    const tank = this.tanks.find((t) => t.id === target.currentTankId);
    if (tank) {
      tank.stockCount = Math.max(0, tank.stockCount - 1);
      tank.biomassKg = Math.max(0, Math.round(((tank.biomassKg || 0) - target.averageWeightGrams / 1000) * 100) / 100);
    }
    target.status = 'CULLED';
    target.discardReason = reason;
    target.discardedAt = new Date().toISOString().replace('T', ' ').substring(0, 16);
    target.discardedBy = this.currentPersona.name;
    // Eyetag freed back to pool by marking status CULLED (pool filter allows re-use of CULLED tags)
    this.saveState();
  }

  public retagUntaggedFemale(femaleId: string, eyetagColor: string, eyetagNumber: string) {
    const target = this.females.find((f) => f.id === femaleId);
    if (!target) return;
    target.eyetagColor = eyetagColor as any;
    target.eyetagNumber = eyetagNumber;
    target.isUntagged = false;
    target.id = `F_${target.family}_${eyetagColor}_${eyetagNumber}`;
    this.saveState();
  }

  public bulkEditWelfareObservations(femaleIds: string[], mode: 'ADD' | 'REPLACE' | 'REMOVE', codes: AnimalWelfareCode[]) {
    this.females.forEach((f) => {
      if (!femaleIds.includes(f.id)) return;
      if (mode === 'REPLACE') {
        f.welfareObservations = [...codes];
      } else if (mode === 'ADD') {
        f.welfareObservations = Array.from(new Set([...f.welfareObservations, ...codes]));
      } else {
        f.welfareObservations = f.welfareObservations.filter((c) => !codes.includes(c));
      }
    });
    this.saveState();
  }

  public transferBroodstockIndividuals(femaleIds: string[], destinationTankId: string) {
    const destTank = this.tanks.find((t) => t.id === destinationTankId);
    if (!destTank) return;
    femaleIds.forEach((fid) => {
      const f = this.females.find((x) => x.id === fid);
      if (!f) return;
      const src = this.tanks.find((t) => t.id === f.currentTankId);
      if (src) {
        src.stockCount = Math.max(0, src.stockCount - 1);
      }
      f.currentTankId = destinationTankId;
      if (destTank.areaId === 'MATURATION') {
        f.originalMaturationTankId = destinationTankId;
      }
      destTank.stockCount += 1;
    });
    this.saveState();
  }

  public setTankStatusWithGuard(tankId: string, status: Tank['status'], reason?: string) {
    const t = this.tanks.find((x) => x.id === tankId);
    if (!t) return;
    t.status = status;
    if (reason) t.chlorinationReason = reason;
    if (status === 'DRY_OUT' || status === 'CLOSED') {
      t.stockCount = 0;
      t.biomassKg = 0;
      t.currentBatchId = undefined;
    }
    this.saveState();
  }

  public ablateIndividuals(ids: string[], date: string) {
    this.females.forEach((f) => {
      if (ids.includes(f.id)) {
        f.isAblated = true;
        f.ablationDate = date;
        f.ablationOperator = this.currentPersona.name;
      }
    });
    this.saveState();
  }

  public sampleIndividualWeight(femaleId: string, newWeightGrams: number, gonadStage?: 1 | 2 | 3 | 4) {
    const f = this.females.find((x) => x.id === femaleId);
    if (!f) return;
    f.averageWeightGrams = newWeightGrams;
    if (gonadStage) f.gonadStage = gonadStage;
    this.saveState();
  }

  // Phase 1 Maturation Daily Registration (NO %TN auto-deduct or leftover score; pure daily snapshot)
  public recordMaturationDaily(
    data: Omit<MaturationDailyRecord, 'id' | 'totalShrimp' | 'totalWeightKg' | 'chargeKgPerM3' | 'squidRationKg' | 'ratioYellowGreen'>
  ): MaturationDailyRecord {
    const totalShrimp = data.maleCount + data.femaleCount;
    const totalWeightKg = Math.round(((data.maleCount * data.maleAvgWeightGrams + data.femaleCount * data.femaleAvgWeightGrams) / 1000) * 1000) / 1000;
    const tank = this.tanks.find((t) => t.id === data.tankId);
    const volumeM3 = tank ? tank.volumeM3 : 15;
    const areaM2 = tank?.surfaceAreaM2 || 12;
    const chargeKgPerM3 = Math.round((totalWeightKg / volumeM3) * 1000) / 1000;
    const chargeKgPerM2 = Math.round((totalWeightKg / areaM2) * 100) / 100;

    // Derive total squid fed today from actual FEFO FeedingEvents (Phase 1 compliant)
    const todayFeedKg = this.feedingEvents
      .filter((e) => e.tankId === data.tankId && e.timestamp.startsWith(data.date) && e.feedType !== 'TREATMENT')
      .reduce((acc, e) => acc + (e.unit === 'kg' ? e.quantity : e.quantity / 1000), 0);

    const ratioYellowGreen = data.nbGreenColonies > 0 ? Math.round((data.nbYellowColonies / data.nbGreenColonies) * 10) / 10 : data.nbYellowColonies;
    const id = `MAT-DAILY-${data.tankId}-${data.date.replace(/-/g, '')}`;

    const record: MaturationDailyRecord = {
      ...data,
      id,
      totalShrimp,
      totalWeightKg,
      chargeKgPerM3,
      chargeKgPerM2,
      squidRationKg: Math.round(todayFeedKg * 100) / 100,
      ratioYellowGreen,
      businessDate: data.date,
      recordedAt: new Date().toISOString(),
    };

    this.maturationDailyRecords = this.maturationDailyRecords.filter((r) => !(r.tankId === data.tankId && r.date === data.date));
    this.maturationDailyRecords.unshift(record);

    if (tank) {
      tank.stockCount = totalShrimp;
      tank.biomassKg = totalWeightKg;
      tank.lastReadingTime = `${data.date} 08:00`;
      tank.hasAlert = data.doPercentSat < 85 || data.waterTemperatureC > 27.5;
      if (tank.hasAlert) tank.alertType = data.doPercentSat < 85 ? 'DO_CRITICAL' : 'TEMP_SPIKE';
    }

    if (!this.isOnline) {
      this.queuedTransactions.push({
        id: 'TX-MAT-' + Date.now(),
        type: 'MATURATION_DAILY',
        title: `Maturation Daily ${data.tankId} (${data.date})`,
        payload: record,
        queuedAt: new Date().toISOString(),
      });
    }

    this.saveState();
    return record;
  }

  public recordSpawningSelection(femaleId: string, spawningTankId: string, operator: string): SpawningRecord | null {
    const female = this.females.find((f) => f.id === femaleId);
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
      hatchingTubId: spawningTankId.replace('ST_', 'HT_').replace('SP_', 'HT_').replace('SP-', 'HT_'),
      femaleWeightGrams: female.averageWeightGrams,
      hourOfSpawn: nowHour,
      typeOfSpawn: 'PENDING',
      niiOutcome: 'PENDING',
      pickupCount: (female.spawningCount || 0) + 1,
      spawnCount: female.spawningCount || 0,
      selectionRecurrence: (female.spawningCount || 0) + 1,
      lifetimeSpawnsCount: female.spawningCount || 0,
      eggsHarvestedCount: 0,
      naupliiEstimatedCount: 0,
      fertilityRatePct: 0,
      naupliiCollectedCount: 0,
      hatchingRatePct: 0,
      naupliiTransferredCount: 0,
      destinationLarvalTankId: 'EL_05',
      quality: female.certification,
      ageAtShipment: 'J1',
      biologicalStage: 'Nii',
      returnTankId: female.originalMaturationTankId || female.currentTankId,
      operator,
      syncStatus: this.isOnline ? 'SYNCED' : 'QUEUED_OFFLINE',
      businessDate: today,
      recordedAt: new Date().toISOString(),
    };

    female.status = 'SPAWNING';
    female.currentTankId = spawningTankId;
    this.spawningRecords.unshift(record);
    this.saveState();
    return record;
  }

  public completeSpawningOutcome(
    recordId: string,
    outcome: 'TOTAL_SPAWN' | 'PARTIAL_SPAWN' | 'NO_SPAWN' | NiiProductionOutcome,
    postSpawnWeightGrams: number,
    eggsEstimate: number,
    returnTankId: string,
    options?: { niiTubId?: string; containerId?: 'T1' | 'T2' | 'T3' | 'T4'; naupliiCollected?: number }
  ): SpawningRecord | null {
    const record = this.spawningRecords.find((r) => r.id === recordId);
    if (!record) return null;

    const female = this.females.find((f) => f.id === record.femaleId);
    const nowHour = new Date().toTimeString().split(' ')[0];

    let mappedNiiOutcome: NiiProductionOutcome = 'NOT_SPAWNED';
    if (outcome === 'TOTAL_SPAWN' || outcome === 'PARTIAL_SPAWN' || outcome === 'SPAWNED_NII') {
      mappedNiiOutcome = 'SPAWNED_NII';
    } else if (outcome === 'SPAWNED_NO_NII') {
      mappedNiiOutcome = 'SPAWNED_NO_NII';
    } else if (outcome === 'ABSORBED') {
      mappedNiiOutcome = 'ABSORBED';
    } else {
      mappedNiiOutcome = 'NOT_SPAWNED';
    }

    const typeCode: 'PT' | 'PP' | 'NP' =
      outcome === 'TOTAL_SPAWN' || mappedNiiOutcome === 'SPAWNED_NII'
        ? 'PT'
        : outcome === 'PARTIAL_SPAWN' || mappedNiiOutcome === 'SPAWNED_NO_NII'
        ? 'PP'
        : 'NP';

    const hasEggs = mappedNiiOutcome === 'SPAWNED_NII' || mappedNiiOutcome === 'SPAWNED_NO_NII';
    const naupliiEst = mappedNiiOutcome === 'SPAWNED_NII' ? Math.round(eggsEstimate * 0.82) : 0;
    const naupliiColl = options?.naupliiCollected ?? (mappedNiiOutcome === 'SPAWNED_NII' ? Math.round(naupliiEst * 0.95) : 0);

    record.typeOfSpawn = typeCode;
    record.niiOutcome = mappedNiiOutcome;
    record.femaleWeightGrams = postSpawnWeightGrams;
    record.eggsHarvestedCount = hasEggs ? eggsEstimate : 0;
    record.naupliiEstimatedCount = naupliiEst;
    record.naupliiCollectedCount = naupliiColl;
    record.naupliiTransferredCount = naupliiColl;
    record.fertilityRatePct = hasEggs && eggsEstimate > 0 ? Math.round((naupliiEst / eggsEstimate) * 1000) / 10 : 0;
    record.hatchingRatePct = naupliiEst > 0 ? Math.round((naupliiColl / naupliiEst) * 1000) / 10 : 0;
    record.returnTankId = returnTankId || record.maturationTankId;
    record.hourOfSpawn = nowHour;
    record.hatchingTubId = record.spawningTankId.replace('ST_', 'HT_').replace('SP_', 'HT_');

    if (mappedNiiOutcome === 'SPAWNED_NII') {
      record.niiTubId = options?.niiTubId || record.spawningTankId.replace('ST_', 'NT_').replace('SP_', 'NT_');
      record.containerId = options?.containerId || 'T1';
      record.containerBatchRef = `${this.selectedDateStr.replace(/-/g, '_')}/N/${record.containerId}`;
      record.spawnCount = (record.spawnCount || 0) + 1;

      const c = this.naupliiContainers.find((x) => x.id === record.containerId);
      if (c) {
        c.totalNauplii += naupliiColl;
        c.remainingNauplii += naupliiColl;
        if (!c.motherFemaleIds.includes(record.femaleId)) c.motherFemaleIds.push(record.femaleId);
        if (record.niiTubId && !c.sourceNiiTubs.includes(record.niiTubId)) c.sourceNiiTubs.push(record.niiTubId);
        c.status = 'READY_FOR_LARVAE';
      }
    }

    if (female) {
      female.status = 'ACTIVE';
      female.currentTankId = record.returnTankId;
      female.averageWeightGrams = postSpawnWeightGrams;
      if (hasEggs) {
        female.spawningCount = (female.spawningCount || 0) + 1;
        female.cumulativeEggs = (female.cumulativeEggs || 0) + eggsEstimate;
        female.gonadStage = 1;
      }
    }

    // Fixed seed lookup bug: 'INC_01'
    if (eggsEstimate > 0) {
      const incTank = this.tanks.find((t) => t.id === 'INC_01');
      if (incTank) {
        incTank.stockCount += eggsEstimate;
      }
    }

    this.saveState();
    return record;
  }

  // ================= 2. LARVAE, NURSERY & MULTI-TANK EXPEDITION (§10–§13) =================
  public recordLarvalReception(data: {
    sourceSpawningRecordId?: string;
    sourceContainerId?: 'T1' | 'T2' | 'T3' | 'T4';
    sourceContainerRef?: string;
    sourceTankId: string;
    destinationTankId: string;
    splitSuffix?: string;
    naupliiSentCount: number;
    ageDays: number;
    productionStage: 'Nii' | 'Larvaire' | 'Nurserie';
    stade: 'Z1' | 'Nii';
    quality: 'BIO' | 'LABEL_ROUGE' | 'CONVENTIONAL';
    malformationTypes: { typeName: string; percentage: number }[];
    lockedBaselineNaupliiInput: number;
    observations?: string;
    receivedBy: string;
  }): LarvalReceptionRecord {
    const yearMonth = this.selectedDateStr.substring(0, 7).replace('-', '_');
    const seqNum = String(this.larvalReceptions.length + 2).padStart(4, '0');
    const qualityAbbr = data.quality === 'LABEL_ROUGE' ? 'LR' : data.quality === 'BIO' ? 'BIO' : 'CONV';
    const baseCode = `${yearMonth}/${qualityAbbr}/${seqNum}`;
    const traceabilityCode = data.splitSuffix ? `${baseCode}${data.splitSuffix}` : baseCode;
    const id = `REC-${traceabilityCode.replace(/\//g, '-')}-${Date.now()}`;

    const totalMalformationPct = Math.round(data.malformationTypes.reduce((acc, m) => acc + m.percentage, 0) * 100) / 100;

    const record: LarvalReceptionRecord = {
      id,
      date: this.selectedDateStr,
      sourceSpawningRecordId: data.sourceSpawningRecordId,
      sourceContainerId: data.sourceContainerId,
      sourceContainerRef: data.sourceContainerRef,
      sourceTankId: data.sourceTankId,
      destinationTankId: data.destinationTankId,
      splitSuffix: data.splitSuffix,
      naupliiSentCount: data.naupliiSentCount,
      ageDays: data.ageDays,
      productionStage: data.productionStage,
      stade: data.stade,
      quality: data.quality,
      traceabilityCode,
      totalMalformationPct,
      malformationTypes: data.malformationTypes,
      lockedBaselineNaupliiInput: data.lockedBaselineNaupliiInput,
      isBaselineLocked: true,
      observations: data.observations,
      receivedBy: data.receivedBy,
      businessDate: this.selectedDateStr,
      recordedAt: new Date().toISOString(),
    };

    this.larvalReceptions.unshift(record);

    if (data.sourceContainerId) {
      const container = this.naupliiContainers.find((c) => c.id === data.sourceContainerId);
      if (container) {
        container.remainingNauplii = Math.max(0, container.remainingNauplii - data.lockedBaselineNaupliiInput);
        if (container.remainingNauplii === 0) container.status = 'DISPATCHED';
      }
    }

    const tank = this.tanks.find((t) => t.id === data.destinationTankId);
    if (tank) {
      tank.status = 'ACTIVE';
      tank.stockCount = data.lockedBaselineNaupliiInput;
      tank.currentBatchId = `BATCH-${traceabilityCode.replace(/\//g, '-')}`;
      tank.currentStage = data.stade === 'Nii' ? 'NAUPLII' : 'ZOEA_1';
      tank.daysInTank = 1;
    }

    const motherIds = data.sourceContainerId
      ? this.naupliiContainers.find((c) => c.id === data.sourceContainerId)?.motherFemaleIds || []
      : [];

    this.batches.unshift({
      id: `BATCH-${traceabilityCode.replace(/\//g, '-')}`,
      code: traceabilityCode,
      isSplit: Boolean(data.splitSuffix),
      sourceContainerRef: data.sourceContainerRef,
      parentFemaleIds: motherIds,
      parentTankIds: [data.sourceTankId],
      stage: data.stade === 'Nii' ? 'NAUPLII' : 'ZOEA_1',
      currentStadeMajoritaire: data.stade,
      stageMix: [{ stage: data.stade, pct: 100 }],
      siteId: 'LARVAL_FACILITY',
      currentTankId: data.destinationTankId,
      hatchDate: this.selectedDateStr,
      ageDays: data.ageDays,
      lockedBaselineInput: data.lockedBaselineNaupliiInput,
      currentEstimatedStock: data.lockedBaselineNaupliiInput,
      survivalRatePct: 100.0,
      densityPerM3: tank ? Math.round(data.lockedBaselineNaupliiInput / tank.volumeM3) : 190000,
      certification: data.quality,
      createdAt: this.selectedDateStr,
    });

    this.saveState();
    return record;
  }

  public submitCorrectionRequest(req: Omit<BatchCorrectionRequest, 'id' | 'requestedAt' | 'status'>) {
    const entry: BatchCorrectionRequest = {
      ...req,
      id: 'CORR-' + Date.now(),
      requestedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'PENDING',
    };
    this.correctionRequests.unshift(entry);
    this.saveState();
    return entry;
  }

  public reviewCorrectionRequest(id: string, approve: boolean) {
    const req = this.correctionRequests.find((r) => r.id === id);
    if (!req) return;
    req.status = approve ? 'APPROVED' : 'REJECTED';
    req.reviewedBy = this.currentPersona.name;
    req.reviewedAt = new Date().toISOString().replace('T', ' ').substring(0, 16);
    if (approve) {
      const rec = this.larvalReceptions.find((r) => r.id === req.receptionId);
      if (rec) rec.lockedBaselineNaupliiInput = req.requestedValue;
      const batch = this.batches.find((b) => b.code === req.batchCode);
      if (batch) {
        batch.lockedBaselineInput = req.requestedValue;
        batch.survivalRatePct = req.requestedValue > 0 ? Math.round((batch.currentEstimatedStock / req.requestedValue) * 10000) / 100 : 100;
      }
    }
    this.saveState();
  }

  public addLarvalDailyRecord(
    data: Omit<LarvalDailyRecord, 'id' | 'survivalPct' | 'densityPerLiter' | 'algaeLitersAdded'> & { stageMix?: LarvalStageMixEntry[] }
  ): LarvalDailyRecord {
    const id = `LARV-DAILY-${data.tankId}-${Date.now()}`;
    const tank = this.tanks.find((t) => t.id === data.tankId);
    const volumeLiters = (tank?.volumeM3 || 8) * 1000;
    const survivalPct = data.lockedNbInput > 0 ? Math.round((data.nbEstimated / data.lockedNbInput) * 10000) / 100 : 100;
    const densityPerLiter = Math.round((data.nbEstimated / volumeLiters) * 10) / 10;

    const record: LarvalDailyRecord = {
      ...data,
      id,
      survivalPct,
      densityPerLiter,
      algaeLitersAdded: 0, // Algae dosing calc removed from larvae tank view on 28 Nov
      businessDate: data.date,
      recordedAt: new Date().toISOString(),
    };

    this.larvalDailyRecords.unshift(record);

    if (tank) {
      tank.stockCount = data.nbEstimated;
      tank.lastReadingTime = `${data.date} ${data.time}`;
      tank.hasAlert = data.doPercentSat < 80 || data.ph < 7.8 || data.ph > 8.4;
      if (tank.hasAlert) tank.alertType = data.doPercentSat < 80 ? 'DO_CRITICAL' : 'PH_WARNING';
    }

    const batch = this.batches.find((b) => b.code === data.batchCode);
    if (batch) {
      batch.currentEstimatedStock = data.nbEstimated;
      batch.survivalRatePct = survivalPct;
      batch.currentStadeMajoritaire = data.stadeMajoritaire;
      if (data.stageMix) batch.stageMix = data.stageMix.map((s) => ({ stage: s.stage, pct: s.pct }));
    }

    if (!this.isOnline) {
      this.queuedTransactions.push({
        id: 'TX-LARV-DAILY-' + Date.now(),
        type: 'LARVAL_DAILY',
        title: `Larval Daily ${data.tankId} (${data.stadeMajoritaire}, ${survivalPct}%)`,
        payload: record,
        queuedAt: new Date().toISOString(),
      });
    }

    this.saveState();
    return record;
  }

  public triggerTankChlorination(tankId: string, reason: string, operator: string): boolean {
    const tank = this.tanks.find((t) => t.id === tankId);
    if (!tank) return false;
    tank.isChlorinated = true;
    tank.status = 'CLOSED';
    tank.chlorinationReason = reason;
    tank.stockCount = 0;
    tank.biomassKg = 0;
    tank.hasAlert = true;
    tank.alertType = 'PATHOGEN_WARNING';

    if (tank.currentBatchId) {
      const batch = this.batches.find((b) => b.id === tank.currentBatchId);
      if (batch) {
        batch.currentEstimatedStock = 0;
        batch.survivalRatePct = 0;
      }
    }

    this.jobCards.unshift({
      id: 'JOB-CHLOR-' + Date.now(),
      title: `BIOSAFETY CLOSURE AUDIT: ${tankId}`,
      titleFr: `AUDIT FERMETURE BIOSÉCURITÉ : ${tankId}`,
      siteId: tank.siteId,
      areaId: tank.areaId,
      tankId: tank.id,
      activityType: 'WATER_QUALITY',
      dueTime: 'IMMEDIATE',
      status: 'OVERDUE',
      assignedRole: 'QA Manager / Biologist Lead',
      scheduledTimeStr: 'Biosafety Lockout',
    });

    if (!this.isOnline) {
      this.queuedTransactions.push({
        id: 'TX-CHLOR-' + Date.now(),
        type: 'CHLORINATION',
        title: `BIOSAFETY LOCKOUT: ${tankId} by ${operator}`,
        payload: { tankId, reason, operator },
        queuedAt: new Date().toISOString(),
      });
    }

    this.saveState();
    return true;
  }

  // Transfers: Whole keeps exact code, Split adds -S1/-S2, Regroup creates G code
  public recordTransferOrGroupment(data: {
    typeOfTransfer: 'Whole' | 'Split' | 'Regroupement' | 'Mise en nurserie' | 'Transfert standard';
    tankOfOrigin: string;
    additionalOriginTanks?: string[];
    tankOfDestination: string;
    additionalDestinationTanks?: { tankId: string; count: number }[];
    productionStage: 'Larvaire' | 'Nurserie';
    stade: string;
    nbTransferred: number;
    closeOriginTank: boolean;
    quality: 'BIO' | 'LABEL_ROUGE' | 'CONVENTIONAL';
    qualityMixWarning?: string;
    observations?: string;
    operator: string;
  }): TransferRecord {
    const id = 'TRF-' + Date.now();
    const yearMonth = this.selectedDateStr.substring(0, 7).replace('-', '_');
    const qualityAbbr = data.quality === 'LABEL_ROUGE' ? 'LR' : data.quality === 'BIO' ? 'BIO' : 'CONV';

    const originTank = this.tanks.find((t) => t.id === data.tankOfOrigin);
    const originBatch = originTank?.currentBatchId ? this.batches.find((b) => b.id === originTank.currentBatchId) : null;
    const seqNum = String(this.transfers.length + 1).padStart(4, '0');

    let resultingBatchCode = originBatch?.code || `${yearMonth}/${qualityAbbr}/${seqNum}`;
    if (data.typeOfTransfer === 'Regroupement') {
      resultingBatchCode = `${yearMonth}/${qualityAbbr}/G/${seqNum}`;
    } else if (data.typeOfTransfer === 'Split') {
      resultingBatchCode = `${originBatch?.code || `${yearMonth}/${qualityAbbr}/${seqNum}`}-S1`;
    }

    const extraOrigins = (data.additionalOriginTanks || []).map((tid) => {
      const ot = this.tanks.find((t) => t.id === tid);
      return ot?.currentBatchId ? this.batches.find((b) => b.id === ot.currentBatchId)?.lockedBaselineInput || ot.stockCount : ot?.stockCount || 0;
    });
    const summedBaselineInput = (originBatch?.lockedBaselineInput || data.nbTransferred) + extraOrigins.reduce((a, b) => a + b, 0);

    const splitDests = (data.additionalDestinationTanks || []).map((d, idx) => ({
      tankId: d.tankId,
      count: d.count,
      batchCode: `${originBatch?.code || `${yearMonth}/${qualityAbbr}/${seqNum}`}-S${idx + 2}`,
    }));

    const record: TransferRecord = {
      id,
      date: this.selectedDateStr,
      typeOfTransfer: data.typeOfTransfer,
      tankOfOrigin: data.tankOfOrigin,
      additionalOriginTanks: data.additionalOriginTanks,
      tankOfDestination: data.tankOfDestination,
      additionalDestinationTanks: splitDests.length > 0 ? splitDests : undefined,
      productionStage: data.productionStage,
      stade: data.stade,
      nbTransferred: data.nbTransferred,
      closeOriginTank: data.closeOriginTank,
      qualityMixWarning: data.qualityMixWarning,
      generatedGroupmentBatchCode: resultingBatchCode,
      summedBaselineInput,
      observations: data.observations,
      operator: data.operator,
      businessDate: this.selectedDateStr,
      recordedAt: new Date().toISOString(),
    };

    this.transfers.unshift(record);

    const destTank = this.tanks.find((t) => t.id === data.tankOfDestination);
    if (destTank) {
      destTank.status = 'ACTIVE';
      destTank.stockCount += data.nbTransferred;
      destTank.currentBatchId = `BATCH-${resultingBatchCode.replace(/\//g, '-')}`;
      destTank.currentStage = data.productionStage === 'Nurserie' ? 'NURSERY' : 'PL_1_6';
    }

    if (originTank) {
      originTank.stockCount = Math.max(0, originTank.stockCount - data.nbTransferred);
      if (data.closeOriginTank || originTank.stockCount === 0) {
        originTank.status = 'DRY_OUT';
        originTank.currentBatchId = undefined;
      }
    }

    splitDests.forEach((sd) => {
      const dt = this.tanks.find((t) => t.id === sd.tankId);
      if (dt) {
        dt.status = 'ACTIVE';
        dt.stockCount += sd.count;
        dt.currentBatchId = `BATCH-${sd.batchCode.replace(/\//g, '-')}`;
        dt.currentStage = data.productionStage === 'Nurserie' ? 'NURSERY' : 'PL_1_6';
      }
    });

    if (data.typeOfTransfer === 'Regroupement' || data.typeOfTransfer === 'Split') {
      this.batches.unshift({
        id: `BATCH-${resultingBatchCode.replace(/\//g, '-')}`,
        code: resultingBatchCode,
        isGroupment: data.typeOfTransfer === 'Regroupement',
        isSplit: data.typeOfTransfer === 'Split',
        groupmentCode: data.typeOfTransfer === 'Regroupement' ? resultingBatchCode : undefined,
        parentFemaleIds: originBatch?.parentFemaleIds || [],
        parentTankIds: [data.tankOfOrigin, ...(data.additionalOriginTanks || [])],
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
        createdAt: this.selectedDateStr,
      });
    }

    this.saveState();
    return record;
  }

  public recordMaritimeExpedition(data: {
    sourceTankId: string;
    tankLines?: DispatchTankLine[];
    closeTank: boolean;
    batchCode: string;
    destinationFarm: DispatchRecord['destinationFarm'];
    destinationPondId?: string;
    nbHarvested: number;
    nbShipped: number;
    averageWeightMg: number;
    stadeAtExpedition: string;
    packingStartTime: string;
    packingEndTime: string;
    numberBoxes: number;
    boxVolumeLiters?: number;
    averageBoxTemperatureC: number;
    averageBoxPh: number;
    packingDensityGPerL: number;
    transportVehicleType: string;
    driverTransportRef: string;
  }): DispatchRecord {
    const year = this.selectedDateStr.substring(0, 4);
    const id = `MIFOKO_${year}_${String(this.dispatches.length + 43).padStart(4, '0')}`;
    const [startH, startM] = data.packingStartTime.split(':').map(Number);
    const [endH, endM] = data.packingEndTime.split(':').map(Number);
    const timeSpentPackingHours = Math.round((((endH || 5) * 60 + (endM || 0) - ((startH || 3) * 60 + (startM || 30))) / 60) * 10) / 10;

    const boxVol = data.boxVolumeLiters || 20;
    const estimatedPlPerBox = data.numberBoxes > 0 ? Math.round(data.nbShipped / data.numberBoxes) : 14000;
    const animalsPerLiter = Math.round(estimatedPlPerBox / boxVol);

    const record: DispatchRecord = {
      id,
      date: this.selectedDateStr,
      site: 'MIFOKO Hatchery Maritime Dock',
      batchCode: data.batchCode,
      sourceTankId: data.sourceTankId,
      tankLines: data.tankLines,
      closeTank: data.closeTank,
      stadeAtExpedition: data.stadeAtExpedition,
      destinationFarm: data.destinationFarm,
      destinationPondId: data.destinationPondId,
      nbHarvested: data.nbHarvested,
      nbShipped: data.nbShipped,
      averageWeightMg: data.averageWeightMg,
      packingStartTime: data.packingStartTime,
      packingEndTime: data.packingEndTime,
      timeSpentPackingHours: timeSpentPackingHours > 0 ? timeSpentPackingHours : 1.5,
      numberBoxes: data.numberBoxes,
      boxCount: data.numberBoxes,
      boxVolumeLiters: boxVol,
      estimatedPlPerBox,
      animalsPerLiter,
      totalDispatchedPl: data.nbShipped,
      averageBoxTemperatureC: data.averageBoxTemperatureC,
      averageBoxPh: data.averageBoxPh,
      packingDensityGPerL: data.packingDensityGPerL,
      transportVehicleType: data.transportVehicleType,
      driverTransportRef: data.driverTransportRef,
      departureTimestamp: `${this.selectedDateStr} ${data.packingEndTime}`,
      arrivalSlaHours: 10.0,
      slaDeadlineTimestamp: `${this.selectedDateStr} 13:30`,
      status: 'IN_TRANSIT_BOAT',
      businessDate: this.selectedDateStr,
      recordedAt: new Date().toISOString(),
    };

    this.dispatches.unshift(record);

    const linesToUpdate = data.tankLines && data.tankLines.length > 0 ? data.tankLines : [{ sourceTankId: data.sourceTankId, nbShipped: data.nbShipped, closeTank: data.closeTank }];
    linesToUpdate.forEach((line) => {
      const t = this.tanks.find((x) => x.id === line.sourceTankId);
      if (t) {
        t.stockCount = Math.max(0, t.stockCount - line.nbShipped);
        if (line.closeTank || t.stockCount === 0) {
          t.status = 'DRY_OUT';
          t.currentBatchId = undefined;
        }
      }
    });

    this.saveState();
    return record;
  }

  public logBoatArrival(dispatchId: string, arrivalTimeStr: string) {
    const d = this.dispatches.find((x) => x.id === dispatchId);
    if (!d) return;
    d.boatArrivalTimestamp = arrivalTimeStr;
    if (d.status === 'IN_TRANSIT_BOAT') {
      d.status = 'DELIVERED_PENDING_RECON';
    }
    this.saveState();
  }

  public logStickerPrint(audit: Omit<StickerPrintAudit, 'id' | 'printedAt'>) {
    const entry: StickerPrintAudit = {
      ...audit,
      id: 'STK-' + Date.now(),
      printedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };
    this.stickerAudits.unshift(entry);
    this.saveState();
    return entry;
  }

  public reconcileDispatch(dispatchId: string, action: 'ACCEPT' | 'DISPUTE', actualCount: number, disputeReason?: string) {
    const d = this.dispatches.find((item) => item.id === dispatchId);
    if (d) {
      d.farmReceivedPl = actualCount;
      d.status = action === 'ACCEPT' ? 'ACCEPTED' : 'DISPUTED';
      if (action === 'DISPUTE') d.disputeReason = disputeReason || 'Count variance discovered on arrival at Mahajamba dock';
      this.saveState();
    }
  }

  // ================= 3. WATER QUALITY, FEFO FEEDING, LAB & OPERATIONS =================
  public addWaterReading(readingData: Omit<WaterQualityReading, 'id' | 'systemSyncTimestamp' | 'syncStatus'>) {
    const isOffline = !this.isOnline;
    const nowSystem = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const id = 'WQ-' + Date.now();
    const reading: WaterQualityReading = {
      ...readingData,
      id,
      systemSyncTimestamp: isOffline ? undefined : nowSystem,
      syncStatus: isOffline ? 'QUEUED_OFFLINE' : 'SYNCED',
      businessDate: this.selectedDateStr,
      recordedAt: new Date().toISOString(),
    };

    if (isOffline) {
      this.queuedTransactions.push({
        id,
        type: 'WATER_READING',
        title: `Water Reading ${reading.tankId} (${reading.doPercentSat}% Sat)`,
        payload: reading,
        queuedAt: reading.timestamp,
      });
    }

    this.readings.unshift(reading);
    const tank = this.tanks.find((t) => t.id === reading.tankId);
    if (tank) {
      tank.lastReadingTime = reading.timestamp;
      tank.hasAlert = reading.isAlert;
      tank.alertType = reading.isAlert ? (reading.doPercentSat < 80 ? 'DO_CRITICAL' : 'PH_WARNING') : undefined;
    }

    this.saveState();
    return reading;
  }

  public addFeedingEvent(eventData: Omit<FeedingEvent, 'id' | 'syncStatus'>) {
    const isOffline = !this.isOnline;
    const id = 'FED-' + Date.now();
    const event: FeedingEvent = {
      ...eventData,
      id,
      syncStatus: isOffline ? 'QUEUED_OFFLINE' : 'SYNCED',
      businessDate: this.selectedDateStr,
      recordedAt: new Date().toISOString(),
    };

    this.deductInventoryLot(event.inventoryLotCode, event.quantity);

    if (isOffline) {
      this.queuedTransactions.push({
        id,
        type: 'FEEDING',
        title: `Feed/Treat ${event.tankId} - ${event.itemName} (${event.quantity}${event.unit})`,
        payload: event,
        queuedAt: event.timestamp,
      });
    }

    this.feedingEvents.unshift(event);
    const tank = this.tanks.find((t) => t.id === event.tankId);
    if (tank && event.feedType !== 'TREATMENT') tank.lastFeedingTime = event.timestamp;

    this.saveState();
    return event;
  }

  public deductInventoryFefo(itemId: string, quantity: number): { lotCode: string; ok: boolean } {
    const item = this.inventory.find((i) => i.id === itemId);
    if (!item) return { lotCode: '', ok: false };
    const fefoLots = getFefoAvailableLots(item, this.selectedDateStr);
    if (fefoLots.length === 0) return { lotCode: '', ok: false };
    let remainingToTake = quantity;
    const primaryLot = fefoLots[0].lotCode;
    for (const lot of fefoLots) {
      if (remainingToTake <= 0) break;
      const take = Math.min(lot.remainingQuantity, remainingToTake);
      lot.remainingQuantity = Math.round((lot.remainingQuantity - take) * 1000) / 1000;
      remainingToTake = Math.round((remainingToTake - take) * 1000) / 1000;
    }
    item.availableQuantity = Math.round(item.lots.reduce((acc, l) => acc + l.remainingQuantity, 0) * 1000) / 1000;
    this.saveState();
    return { lotCode: primaryLot, ok: true };
  }

  public deductInventoryLot(lotCode: string, quantity: number): boolean {
    for (const item of this.inventory) {
      const targetLot = item.lots.find((l) => l.lotCode === lotCode);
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
    let item = this.inventory.find((i) => i.id === itemId);
    if (!item) {
      item = {
        id: itemId,
        code: itemId.substring(0, 3).toUpperCase(),
        name: itemName || 'In-House Feed Mixes',
        category: 'FEED',
        storeroomId: lot.storeroomId || 'DRY_STORE',
        unit: lot.unit,
        availableQuantity: lot.remainingQuantity,
        minThreshold: 5.0,
        costPerUnit: 50,
        currency: 'EUR',
        lots: [lot],
      };
      this.inventory.push(item);
    } else {
      item.lots.unshift(lot);
      item.availableQuantity = Math.round(item.lots.reduce((acc, l) => acc + l.remainingQuantity, 0) * 1000) / 1000;
    }
    this.saveState();
  }

  public toggleLotQuarantine(itemId: string, lotCode: string, status: InventoryLot['status'], reason?: string) {
    const item = this.inventory.find((i) => i.id === itemId);
    const lot = item?.lots.find((l) => l.lotCode === lotCode);
    if (lot) {
      lot.status = status;
      lot.quarantineReason = reason;
      this.saveState();
    }
  }

  public recordGoodsReceipt(receipt: Omit<GoodsReceiptRecord, 'id' | 'qrLabelPrinted'>) {
    const id = 'GR-' + Date.now();
    const rec: GoodsReceiptRecord = { ...receipt, id, qrLabelPrinted: true, businessDate: this.selectedDateStr };
    this.goodsReceipts.unshift(rec);
    this.addInventoryLot(
      receipt.itemId,
      {
        lotCode: receipt.lotCode,
        supplier: receipt.supplier,
        receivedDate: this.selectedDateStr,
        expiryDate: receipt.expiryDate,
        initialQuantity: receipt.quantityReceived,
        remainingQuantity: receipt.quantityReceived,
        unit: receipt.unit,
        storeroomId: receipt.storeroomId,
        status: receipt.quarantinedOnArrival ? 'QUARANTINE' : 'AVAILABLE',
        qrCodeRef: `QR-${receipt.lotCode}`,
      },
      receipt.itemName
    );
    this.saveState();
    return rec;
  }

  public recordStockCount(itemId: string, lotCode: string, countedQty: number, reason: string, storeroomId: StoreroomId) {
    const item = this.inventory.find((i) => i.id === itemId);
    const lot = item?.lots.find((l) => l.lotCode === lotCode);
    if (!item || !lot) return;
    const varianceQty = Math.round((countedQty - lot.remainingQuantity) * 100) / 100;
    this.stockCounts.unshift({
      id: 'SC-' + Date.now(),
      date: this.selectedDateStr,
      storeroomId,
      itemId,
      lotCode,
      systemQty: lot.remainingQuantity,
      countedQty,
      varianceQty,
      reason,
      countedBy: this.currentPersona.name,
    });
    lot.remainingQuantity = countedQty;
    item.availableQuantity = Math.round(item.lots.reduce((acc, l) => acc + l.remainingQuantity, 0) * 100) / 100;
    this.saveState();
  }

  public addLabSample(sample: Omit<LabSample, 'id'>) {
    const entry: LabSample = { ...sample, id: 'LAB-' + Date.now() };
    this.labSamples.unshift(entry);
    this.saveState();
    return entry;
  }

  public recordLabResult(sampleId: string, greenColonies: number, yellowColonies: number, colonyIds: string[]) {
    const s = this.labSamples.find((x) => x.id === sampleId);
    if (!s) return;
    s.greenColonies = greenColonies;
    s.yellowColonies = yellowColonies;
    s.ratioYG = greenColonies > 0 ? Math.round((yellowColonies / greenColonies) * 10) / 10 : yellowColonies;
    s.colonyIds = colonyIds;
    s.totalCfuMl = greenColonies + yellowColonies;
    s.resultTimestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    s.status = 'COMPLETED';
    s.evaluation = greenColonies > 50 || (s.ratioYG !== undefined && s.ratioYG < 5) ? 'PATHOGEN_WARNING' : greenColonies > 20 ? 'ACCEPTABLE' : 'OPTIMAL';
    this.saveState();
  }

  public addAlgaeReading(cellsPerMl: number, salinityPsu: number, temperatureC: number, species: string) {
    const rec: AlgaeCultureReading = {
      id: 'ALG-R-' + Date.now(),
      tankId: 'AT-1',
      date: this.selectedDateStr,
      time: new Date().toTimeString().substring(0, 5),
      species,
      cellsPerMl,
      salinityPsu,
      temperatureC,
      readyForHarvest: cellsPerMl >= 1000000,
      operator: this.currentPersona.name,
    };
    this.algaeReadings.unshift(rec);
    this.saveState();
    return rec;
  }

  public updateAeratorStatus(aeratorId: string, status: AeratorUnit['status'], assignedPondId?: string) {
    const a = this.aerators.find((x) => x.id === aeratorId);
    if (a) {
      a.status = status;
      if (assignedPondId !== undefined) a.assignedPondId = assignedPondId;
      this.saveState();
    }
  }

  public completeCleaningTask(id: string) {
    const t = this.cleaningTasks.find((x) => x.id === id);
    if (t) {
      t.status = 'COMPLETED';
      t.completedBy = this.currentPersona.name;
      t.completedAt = new Date().toISOString().replace('T', ' ').substring(0, 16);
      this.saveState();
    }
  }

  public addEquipmentIncident(inc: Omit<EquipmentIncident, 'id' | 'reportedAt' | 'status'>) {
    this.equipmentIncidents.unshift({
      ...inc,
      id: 'INC-EQ-' + Date.now(),
      reportedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'OPEN',
    });
    this.saveState();
  }

  public resolveEquipmentIncident(id: string) {
    const inc = this.equipmentIncidents.find((i) => i.id === id);
    if (inc) {
      inc.status = 'RESOLVED';
      inc.resolvedBy = this.currentPersona.name;
      this.saveState();
    }
  }

  public addShiftHandover(note: Omit<ShiftHandoverNote, 'id'>) {
    this.shiftHandovers.unshift({ ...note, id: 'HO-' + Date.now() });
    this.saveState();
  }

  // ================= 4. MAHAJAMBA FARM ACTIONS (§14A) =================
  public updatePondPrepStep(prepId: string, updater: (prep: PondPrepRecord) => void) {
    const prep = this.pondPreps.find((p) => p.id === prepId);
    if (prep) {
      updater(prep);
      this.saveState();
    }
  }

  public submitManagerAcceptance(prepId: string, role: PondPrepRecord['signoffs'][number]['role'], decision: 'APPROVED' | 'REDO', comment?: string) {
    const prep = this.pondPreps.find((p) => p.id === prepId);
    if (!prep) return;
    const row = prep.signoffs.find((s) => s.role === role);
    if (row) {
      row.decision = decision;
      row.comment = comment;
    }
    if (decision === 'REDO') {
      prep.acceptanceRound += 1;
    } else if (prep.signoffs.every((s) => s.decision === 'APPROVED')) {
      prep.isFillingActive = true;
      prep.inletStartTimestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
      const pond = this.farmPonds.find((p) => p.id === prep.pondId);
      if (pond) pond.lifecycleStage = 'FILLING';
    }
    this.saveState();
  }

  public addExternalExpedition(rec: Omit<ExternalExpeditionReceipt, 'id'>) {
    const entry: ExternalExpeditionReceipt = { ...rec, id: `EXT_2026_${String(this.externalExpeditions.length + 8).padStart(4, '0')}` };
    this.externalExpeditions.unshift(entry);
    this.saveState();
    return entry;
  }

  public addPondReception(data: { expeditionId: string; pondId: string; boxColour: PondReceptionAcclimation['boxColour']; boxCount: number; rawBagCounts: number[]; cage24hSurvivalPct: number; acclimationDurationMins: number }) {
    const { mean } = calculateTrimmedBagMean(data.rawBagCounts);
    const total = Math.round(mean * data.boxCount);
    const rec: PondReceptionAcclimation = {
      id: 'PREC-' + Date.now(),
      expeditionId: data.expeditionId,
      pondId: data.pondId,
      date: this.selectedDateStr,
      boxColour: data.boxColour,
      boxCount: data.boxCount,
      rawBagCounts: data.rawBagCounts,
      trimmedMeanPerBag: mean,
      calculatedTotalStocked: total,
      cage24hSurvivalPct: data.cage24hSurvivalPct,
      acclimationDurationMins: data.acclimationDurationMins,
      boxAcclimLogs: [{ boxNo: 'Bx-01', tempC: 25.5, salinityPsu: 32.1, ph: 7.98, releasedAt: new Date().toTimeString().substring(0, 5) }],
    };
    this.pondReceptions.unshift(rec);
    const pond = this.farmPonds.find((p) => p.id === data.pondId);
    if (pond) pond.lifecycleStage = pond.pondType === 'PG' ? 'PG_REARING' : 'G_REARING';
    this.saveState();
    return rec;
  }

  public addPgToGTransferTrip(transferId: string, bucketCount: number, liveWeightKg: number, receivingDeadKg: number) {
    const tr = this.pgTransfers.find((x) => x.id === transferId);
    if (!tr) return;
    const nextTripNo = (tr.sendingTrips[0]?.tripNo || 0) + 1;
    const estimatedCount = Math.round(liveWeightKg * 908);
    tr.sendingTrips.unshift({
      tripNo: nextTripNo,
      time: new Date().toTimeString().substring(0, 5),
      bucketCount,
      liveWeightKg,
      estimatedCount,
    });
    tr.receivingDeadKg = receivingDeadKg;
    tr.mortalityPct = Math.round((receivingDeadKg / Math.max(1, liveWeightKg)) * 1000) / 10;
    tr.highMortalityAlert = nextTripNo >= 2 && tr.mortalityPct > 5;
    tr.totalTransferredCount += estimatedCount;
    this.saveState();
  }

  public addFarmDailyEntry(entry: Omit<FarmDailyEntry, 'id'>) {
    const rec: FarmDailyEntry = { ...entry, id: `FDE-${entry.pondId}-${Date.now()}` };
    this.farmDailyEntries.unshift(rec);
    this.saveState();
    return rec;
  }

  public decideAiCountAdjustment(id: string, approve: boolean) {
    const adj = this.aiAdjustments.find((a) => a.id === id);
    if (!adj) return;
    adj.status = approve ? 'APPROVED' : 'REJECTED';
    adj.reviewedBy = this.currentPersona.name;
    if (approve) {
      const cyc = this.farmCycles.find((c) => c.cycleCode === adj.cycleCode);
      if (cyc) cyc.currentEstimatedCount = adj.proposedCount;
    }
    this.saveState();
  }

  public recordHarvestBatch(data: {
    pondId: string;
    cycleCode: string;
    harvestType: 'PARTIAL' | 'FINAL_DRAIN';
    bxTankCode: string;
    bucketWeighingsKg: number[];
    hardPct: number;
    defectsPct: number;
    tractorTripRef: string;
    factoryReceivedKg: number;
  }) {
    const totalHarvestedKg = Math.round(data.bucketWeighingsKg.reduce((a, b) => a + b, 0) * 100) / 100;
    const { hoPct, belowThreshold } = calculateHoPct(data.hardPct, data.defectsPct);
    const factoryLotCode = `FAC-2611-${String(this.harvests.length + 15).padStart(3, '0')}`;
    const rec: PondHarvestRecord = {
      id: 'HV-' + Date.now(),
      date: this.selectedDateStr,
      pondId: data.pondId,
      cycleCode: data.cycleCode,
      harvestType: data.harvestType,
      bxTankCode: data.bxTankCode,
      bucketWeighingsKg: data.bucketWeighingsKg,
      totalHarvestedKg,
      assessment200kgIntervals: [{ intervalKg: Math.round(totalHarvestedKg), hardPct: data.hardPct, defectsPct: data.defectsPct, hoPct, below95Alert: belowThreshold }],
      tractorTripRef: data.tractorTripRef,
      factoryLotCode,
      factoryReceivedKg: data.factoryReceivedKg,
      pondClosedOnDrainDown: data.harvestType === 'FINAL_DRAIN',
    };
    this.harvests.unshift(rec);

    if (data.harvestType === 'FINAL_DRAIN') {
      const pond = this.farmPonds.find((p) => p.id === data.pondId);
      if (pond) {
        pond.lifecycleStage = 'CLOSED';
        pond.activeCycleId = undefined;
      }
      const cyc = this.farmCycles.find((c) => c.cycleCode === data.cycleCode);
      if (cyc) cyc.status = 'CLOSED';
    }

    this.saveState();
    return rec;
  }

  public mergeFarmPonds(sourceIds: string[], newCode: string): { ok: boolean; error?: string } {
    const targets = this.farmPonds.filter((p) => sourceIds.includes(p.id));
    if (targets.length < 2) return { ok: false, error: 'Select at least 2 ponds to merge' };
    const openCycle = targets.find((p) => Boolean(p.activeCycleId));
    if (openCycle) {
      return { ok: false, error: `Guard blocked: ${openCycle.code} still has an active cycle (${openCycle.activeCycleId})` };
    }
    const mergedArea = targets.reduce((acc, p) => acc + p.areaM2, 0);
    const template = targets[0];
    this.farmPonds = this.farmPonds.filter((p) => !sourceIds.includes(p.id));
    this.farmPonds.push({
      ...template,
      id: newCode,
      code: newCode,
      areaM2: mergedArea,
      topologyVersion: Math.max(...targets.map((t) => t.topologyVersion)) + 1,
      mergedFromIds: sourceIds,
    });
    this.saveState();
    return { ok: true };
  }

  public updatePondAreaAndVersion(pondId: string, newAreaM2: number, bufferM: number) {
    const pond = this.farmPonds.find((p) => p.id === pondId);
    if (pond) {
      pond.areaM2 = newAreaM2;
      pond.geofenceBufferM = bufferM;
      pond.topologyVersion += 1;
      this.saveState();
    }
  }

  // ================= 5. ROUNDS, 1-HOUR SELF-EDIT, SYNC & GLOBAL SEARCH =================
  public startOrResumeRound(template: RoundTemplate) {
    this.activeRound = {
      id: 'RND-LIVE-' + Date.now(),
      templateId: template.id,
      name: template.nameEn,
      departmentId: template.departmentId,
      parameter: template.parameter,
      meterId: template.meterId,
      tankIds: template.tankIds,
      currentIndex: 0,
      startedAt: new Date().toISOString(),
      operatorId: this.currentPersona.id,
      entries: {},
    };
    this.saveState();
    return this.activeRound;
  }

  public updateActiveRound(updater: (rnd: ActiveRoundSession) => void) {
    if (!this.activeRound) return;
    updater(this.activeRound);
    this.saveState();
  }

  public commitActiveRound() {
    if (!this.activeRound) return;
    const rnd = this.activeRound;
    Object.entries(rnd.entries).forEach(([unitId, data]) => {
      if (data.skipped || data.value === undefined) return;
      const tank = this.tanks.find((t) => t.id === unitId);
      if (tank) {
        const temp = rnd.parameter === 'TEMP_C' ? data.value : 27.2;
        const doPct = rnd.parameter === 'DO_PCT' ? data.value : 96.0;
        const ph = rnd.parameter === 'PH' ? data.value : 8.1;
        const sal = rnd.parameter === 'SALINITY_PSU' ? data.value : 34.0;
        const evalRes = this.evaluateParameterBand(rnd.parameter, data.value, { departmentId: rnd.departmentId, tankId: unitId });
        this.addWaterReading({
          tankId: unitId,
          timestamp: `${this.selectedDateStr} ${new Date().toTimeString().substring(0, 5)}`,
          temperatureC: temp,
          ph,
          doPercentSat: doPct,
          doMgL: calculateDoMgL(temp, sal, doPct),
          salinityPsu: sal,
          waterSystem: tank.waterSystem,
          meterId: rnd.meterId,
          roundId: rnd.id,
          samplerName: this.currentPersona.name,
          isAlert: evalRes.severity !== 'ok',
          alertReason: evalRes.severity !== 'ok' ? `${rnd.parameter} out of band: ${data.comment || 'No note'}` : undefined,
        });
      }
    });
    this.activeRound = null;
    this.saveState();
  }

  public editReadingWithinOneHour(readingId: string, newTempC: number, newPh: number, newDoPct: number, reason: string): { ok: boolean; error?: string } {
    const r = this.readings.find((x) => x.id === readingId);
    if (!r) return { ok: false, error: 'Entry not found' };
    const gate = canSelfEditEntry(r.recordedAt);
    if (!gate.editable && !this.hasPermission('MANAGE_USERS')) {
      return { ok: false, error: 'Locked after 1 hour — Admin permission required' };
    }
    r.temperatureC = newTempC;
    r.ph = newPh;
    r.doPercentSat = newDoPct;
    r.doMgL = calculateDoMgL(newTempC, r.salinityPsu, newDoPct);
    r.editedAt = new Date().toISOString();
    r.editReason = reason;
    r.editedBy = this.currentPersona.name;
    this.saveState();
    return { ok: true };
  }

  public completeJobCard(cardId: string) {
    const card = this.jobCards.find((c) => c.id === cardId);
    if (card) {
      card.status = 'COMPLETED';
      this.saveState();
    }
  }

  public syncQueuedTransactions() {
    const nowSync = new Date().toISOString().replace('T', ' ').substring(0, 16);
    this.queuedTransactions.forEach((tx) => {
      if (tx.type === 'WATER_READING') {
        const item = this.readings.find((r) => r.id === tx.id);
        if (item) {
          item.syncStatus = 'SYNCED';
          item.systemSyncTimestamp = nowSync;
        }
      } else if (tx.type === 'FEEDING') {
        const item = this.feedingEvents.find((f) => f.id === tx.id);
        if (item) item.syncStatus = 'SYNCED';
      }
    });
    this.queuedTransactions = [];
    this.saveState();
  }

  public searchGlobal(query: string): GlobalSearchResult[] {
    const q = query.trim().toLowerCase();
    const results: GlobalSearchResult[] = [];

    const match = (s?: string | number) => (s !== undefined ? String(s).toLowerCase().includes(q) : false);

    // 1. Animals (Females/Males)
    this.females
      .filter((f) => !q || match(f.id) || match(f.family) || match(f.eyetagColor) || match(f.eyetagNumber) || match(f.currentTankId))
      .slice(0, 6)
      .forEach((f) =>
        results.push({
          category: 'ANIMALS',
          id: f.id,
          title: f.id,
          subtitle: `${f.sex === 'F' ? 'Female' : 'Male'} • ${f.currentTankId} • ${f.averageWeightGrams}g • ${f.certification}`,
          badge: f.isUntagged ? 'Untagged Pool' : `Stage ${f.gonadStage || '-'}`,
          targetTab: 'BROODSTOCK',
          meta: { tankId: f.currentTankId, spawns: f.spawningCount, status: f.status },
        })
      );

    // 2. Tanks
    this.tanks
      .filter((t) => !q || match(t.id) || match(t.name) || match(t.greenhouse))
      .slice(0, 6)
      .forEach((t) =>
        results.push({
          category: 'TANKS',
          id: t.id,
          title: t.id,
          subtitle: t.name,
          badge: `${t.departmentId || t.areaId} • ${t.status}`,
          targetTab: t.areaId === 'LARVAL' || t.areaId === 'NURSERY' ? 'LARVAL' : t.areaId === 'MATURATION' ? 'BROODSTOCK' : 'FACILITY',
          meta: { stock: t.stockCount, system: t.waterSystem, volumeM3: t.volumeM3 },
        })
      );

    // 3. Farm Ponds
    this.farmPonds
      .filter((p) => !q || match(p.id) || match(p.sectorId) || match(p.activeCycleId))
      .slice(0, 5)
      .forEach((p) =>
        results.push({
          category: 'PONDS',
          id: p.id,
          title: `${p.code} (${p.pondType})`,
          subtitle: `${p.sectorId.replace(/_/g, ' ')} • ${(p.areaM2 / 10000).toFixed(2)} ha • Zone ${p.bioZone}`,
          badge: p.lifecycleStage,
          targetTab: 'FARM',
          meta: { areaM2: p.areaM2, cycle: p.activeCycleId || 'Idle' },
        })
      );

    // 4. Batches
    this.batches
      .filter((b) => !q || match(b.code) || match(b.currentTankId) || match(b.certification))
      .slice(0, 5)
      .forEach((b) =>
        results.push({
          category: 'BATCHES',
          id: b.id,
          title: b.code,
          subtitle: `Tank ${b.currentTankId} • ${b.currentStadeMajoritaire} • Surv ${b.survivalRatePct.toFixed(1)}%`,
          badge: b.certification,
          targetTab: 'LINEAGE',
          meta: { baseline: b.lockedBaselineInput, stock: b.currentEstimatedStock },
        })
      );

    // 5. Containers & Lots
    this.naupliiContainers
      .filter((c) => !q || match(c.id) || match(c.batchRef))
      .forEach((c) =>
        results.push({
          category: 'CONTAINERS_LOTS',
          id: c.id,
          title: `Container ${c.id} · ${c.batchRef}`,
          subtitle: `From ${c.sourceNiiTubs.join(', ')} • ${c.motherFemaleIds.length} mothers`,
          badge: `${(c.remainingNauplii / 1000000).toFixed(2)}M Nii`,
          targetTab: 'LARVAL',
          meta: { status: c.status },
        })
      );

    this.inventory
      .flatMap((i) => i.lots.map((l) => ({ item: i, lot: l })))
      .filter(({ item, lot }) => !q || match(lot.lotCode) || match(item.name) || match(item.code))
      .slice(0, 4)
      .forEach(({ item, lot }) =>
        results.push({
          category: 'CONTAINERS_LOTS',
          id: lot.lotCode,
          title: `${lot.lotCode} (${item.code})`,
          subtitle: `${item.name} • Exp ${lot.expiryDate}`,
          badge: `${lot.remainingQuantity} ${lot.unit}`,
          targetTab: 'INVENTORY',
          meta: { storeroom: lot.storeroomId || item.storeroomId || 'DRY_STORE', status: lot.status || 'AVAILABLE' },
        })
      );

    // 6. Expeditions & Harvests
    this.dispatches
      .filter((d) => !q || match(d.id) || match(d.batchCode) || match(d.destinationPondId))
      .slice(0, 4)
      .forEach((d) =>
        results.push({
          category: 'EXPEDITIONS',
          id: d.id,
          title: d.id,
          subtitle: `Batch ${d.batchCode} → ${d.destinationPondId || d.destinationFarm}`,
          badge: d.status,
          targetTab: 'DISPATCH',
          meta: { boxes: d.numberBoxes, avgWeightMg: d.averageWeightMg },
        })
      );

    this.harvests
      .filter((h) => !q || match(h.factoryLotCode) || match(h.pondId))
      .slice(0, 3)
      .forEach((h) =>
        results.push({
          category: 'EXPEDITIONS',
          id: h.factoryLotCode,
          title: `${h.factoryLotCode} (${h.pondId} → Factory)`,
          subtitle: `Tank ${h.bxTankCode} • ${h.totalHarvestedKg} kg • Tractor ${h.tractorTripRef}`,
          badge: 'Factory Lot',
          targetTab: 'FARM',
          meta: { receivedKg: h.factoryReceivedKg },
        })
      );

    // 7. Users
    this.users
      .filter((u) => !q || match(u.name) || match(u.role) || match(u.roleDisplayEn))
      .slice(0, 4)
      .forEach((u) =>
        results.push({
          category: 'USERS',
          id: u.id,
          title: u.name,
          subtitle: `${u.roleDisplayEn} (${u.assignedSite})`,
          badge: `PIN ${u.pin || '••••'}`,
          targetTab: 'ADMIN',
          meta: { expiresAt: u.expiresAt || 'Unlimited' },
        })
      );

    return results;
  }
}

export const mockStore = new MockStore();
