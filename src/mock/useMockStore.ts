// UNIMA Madagascar Aquaculture Management System (AMS)
// Reactive Hook for Unified Mock Database, Offline Sync, Multi-Site Operations & Governance

import { useState, useEffect } from 'react';
import { mockStore } from './mockStore';
import {
  ActiveRoundSession,
  AnimalWelfareCode,
  DepartmentId,
  LocationId,
  PondPrepRecord,
  SensitivePermission,
  WaterParameterKey,
} from '../types/aquaculture';

export function useMockStore() {
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsubscribe = mockStore.subscribe(() => {
      setTick((t) => t + 1);
    });
    return unsubscribe;
  }, []);

  return {
    tanks: mockStore.getTanks(),
    females: mockStore.getFemales(),
    batches: mockStore.getBatches(),
    readings: mockStore.getReadings(),
    feedingEvents: mockStore.getFeedingEvents(),
    inventory: mockStore.getInventory(),
    jobCards: mockStore.getJobCards(),
    labSamples: mockStore.getLabSamples(),
    dispatches: mockStore.getDispatches(),
    spawningRecords: mockStore.getSpawningRecords(),
    maturationDailyRecords: mockStore.getMaturationDailyRecords(),
    larvalReceptions: mockStore.getLarvalReceptions(),
    larvalDailyRecords: mockStore.getLarvalDailyRecords(),
    transfers: mockStore.getTransfers(),
    naupliiContainers: mockStore.getNaupliiContainers(),
    correctionRequests: mockStore.getCorrectionRequests(),
    stickerAudits: mockStore.getStickerAudits(),
    goodsReceipts: mockStore.getGoodsReceipts(),
    stockCounts: mockStore.getStockCounts(),
    aerators: mockStore.getAerators(),
    algaeReadings: mockStore.getAlgaeReadings(),
    cleaningTasks: mockStore.getCleaningTasks(),
    equipmentIncidents: mockStore.getEquipmentIncidents(),
    shiftHandovers: mockStore.getShiftHandovers(),
    farmPonds: mockStore.getFarmPonds(),
    farmCycles: mockStore.getFarmCycles(),
    pondPreps: mockStore.getPondPreps(),
    externalExpeditions: mockStore.getExternalExpeditions(),
    pondReceptions: mockStore.getPondReceptions(),
    pgTransfers: mockStore.getPgTransfers(),
    farmDailyEntries: mockStore.getFarmDailyEntries(),
    aiAdjustments: mockStore.getAiAdjustments(),
    harvests: mockStore.getHarvests(),
    locations: mockStore.getLocations(),
    masterData: mockStore.getMasterData(),
    thresholds: mockStore.getThresholds(),
    users: mockStore.getUsers(),
    devices: mockStore.getDevices(),
    syncConflicts: mockStore.getSyncConflicts(),
    roundTemplates: mockStore.getRoundTemplates(),
    activeRound: mockStore.getActiveRound(),

    isOnline: mockStore.getIsOnline(),
    queuedTransactions: mockStore.getQueuedTransactions(),
    currentPersona: mockStore.getCurrentPersona(),
    selectedSite: mockStore.getSelectedSite(),
    selectedLocation: mockStore.getSelectedLocation(),
    selectedDepartment: mockStore.getSelectedDepartment(),
    selectedDateStr: mockStore.getSelectedDateStr(),
    deviceViewMode: mockStore.getDeviceViewMode(),
    navLayoutMode: mockStore.getNavLayoutMode(),

    // Session & UI Actions
    setOnline: (status: boolean) => mockStore.setOnline(status),
    setPersona: (p: any) => mockStore.setPersona(p),
    setSelectedSite: (s: any) => mockStore.setSelectedSite(s),
    setSelectedScope: (loc: 'ALL' | LocationId, dept: 'ALL' | DepartmentId) => mockStore.setSelectedScope(loc, dept),
    setSelectedDateStr: (d: string) => mockStore.setSelectedDateStr(d),
    setDeviceViewMode: (m: any) => mockStore.setDeviceViewMode(m),
    setNavLayoutMode: (m: 'TOP_RIBBON' | 'SIDEBAR') => mockStore.setNavLayoutMode(m),
    resetToDefaults: () => mockStore.resetToDefaults(),

    // Governance & Search
    hasPermission: (perm: SensitivePermission) => mockStore.hasPermission(perm),
    resolveThreshold: (p: WaterParameterKey, ctx: any) => mockStore.resolveThreshold(p, ctx),
    evaluateParameterBand: (p: WaterParameterKey, v: number, ctx: any) => mockStore.evaluateParameterBand(p, v, ctx),
    upsertMasterDataItem: (item: any) => mockStore.upsertMasterDataItem(item),
    toggleMasterDataActive: (id: string) => mockStore.toggleMasterDataActive(id),
    publishThresholdRule: (rule: any) => mockStore.publishThresholdRule(rule),
    updateSiteGeofence: (locId: LocationId, patch: any) => mockStore.updateSiteGeofence(locId, patch),
    upsertUserAccount: (u: any) => mockStore.upsertUserAccount(u),
    resolveSyncConflict: (id: string, res: any) => mockStore.resolveSyncConflict(id, res),
    searchGlobal: (q: string) => mockStore.searchGlobal(q),

    // Broodstock
    registerBroodstockIndividual: (data: any) => mockStore.registerBroodstockIndividual(data),
    bulkRegisterBroodstock: (rows: any[]) => mockStore.bulkRegisterBroodstock(rows),
    discardFemaleWithReason: (id: string, reason: string) => mockStore.discardFemaleWithReason(id, reason),
    retagUntaggedFemale: (id: string, col: string, num: string) => mockStore.retagUntaggedFemale(id, col, num),
    bulkEditWelfareObservations: (ids: string[], mode: 'ADD' | 'REPLACE' | 'REMOVE', codes: AnimalWelfareCode[]) =>
      mockStore.bulkEditWelfareObservations(ids, mode, codes),
    transferBroodstockIndividuals: (ids: string[], dest: string) => mockStore.transferBroodstockIndividuals(ids, dest),
    setTankStatusWithGuard: (id: string, st: any, reason?: string) => mockStore.setTankStatusWithGuard(id, st, reason),
    ablateIndividuals: (ids: string[], d: string) => mockStore.ablateIndividuals(ids, d),
    sampleIndividualWeight: (id: string, w: number, gs?: 1 | 2 | 3 | 4) => mockStore.sampleIndividualWeight(id, w, gs),
    recordMaturationDaily: (data: any) => mockStore.recordMaturationDaily(data),
    recordSpawningSelection: (femaleId: string, spawningTankId: string, operator: string) =>
      mockStore.recordSpawningSelection(femaleId, spawningTankId, operator),
    completeSpawningOutcome: (id: string, outcome: any, weight: number, eggs: number, returnTankId: string, opts?: any) =>
      mockStore.completeSpawningOutcome(id, outcome, weight, eggs, returnTankId, opts),

    // Larvae & Dispatch
    recordLarvalReception: (data: any) => mockStore.recordLarvalReception(data),
    submitCorrectionRequest: (req: any) => mockStore.submitCorrectionRequest(req),
    reviewCorrectionRequest: (id: string, approve: boolean) => mockStore.reviewCorrectionRequest(id, approve),
    addLarvalDailyRecord: (data: any) => mockStore.addLarvalDailyRecord(data),
    triggerTankChlorination: (tankId: string, reason: string, operator: string) =>
      mockStore.triggerTankChlorination(tankId, reason, operator),
    recordTransferOrGroupment: (data: any) => mockStore.recordTransferOrGroupment(data),
    recordMaritimeExpedition: (data: any) => mockStore.recordMaritimeExpedition(data),
    logBoatArrival: (id: string, ts: string) => mockStore.logBoatArrival(id, ts),
    logStickerPrint: (a: any) => mockStore.logStickerPrint(a),
    reconcileDispatch: (id: string, action: any, count: number, reason?: string) =>
      mockStore.reconcileDispatch(id, action, count, reason),

    // Operations & Lab
    addWaterReading: (data: any) => mockStore.addWaterReading(data),
    addFeedingEvent: (data: any) => mockStore.addFeedingEvent(data),
    deductInventoryFefo: (itemId: string, qty: number) => mockStore.deductInventoryFefo(itemId, qty),
    deductInventoryLot: (lotCode: string, quantity: number) => mockStore.deductInventoryLot(lotCode, quantity),
    addInventoryLot: (itemId: string, lot: any, itemName?: string) => mockStore.addInventoryLot(itemId, lot, itemName),
    toggleLotQuarantine: (itemId: string, lotCode: string, st: any, reason?: string) => mockStore.toggleLotQuarantine(itemId, lotCode, st, reason),
    recordGoodsReceipt: (rec: any) => mockStore.recordGoodsReceipt(rec),
    recordStockCount: (itemId: string, lotCode: string, counted: number, reason: string, store: any) =>
      mockStore.recordStockCount(itemId, lotCode, counted, reason, store),
    addLabSample: (s: any) => mockStore.addLabSample(s),
    recordLabResult: (id: string, g: number, y: number, cols: string[]) => mockStore.recordLabResult(id, g, y, cols),
    addAlgaeReading: (c: number, sal: number, temp: number, sp: string) => mockStore.addAlgaeReading(c, sal, temp, sp),
    updateAeratorStatus: (id: string, st: any, pondId?: string) => mockStore.updateAeratorStatus(id, st, pondId),
    completeCleaningTask: (id: string) => mockStore.completeCleaningTask(id),
    addEquipmentIncident: (inc: any) => mockStore.addEquipmentIncident(inc),
    resolveEquipmentIncident: (id: string) => mockStore.resolveEquipmentIncident(id),
    addShiftHandover: (n: any) => mockStore.addShiftHandover(n),

    // Mahajamba Farm
    updatePondPrepStep: (prepId: string, fn: (prep: PondPrepRecord) => void) => mockStore.updatePondPrepStep(prepId, fn),
    submitManagerAcceptance: (prepId: string, role: any, dec: 'APPROVED' | 'REDO', cmt?: string) =>
      mockStore.submitManagerAcceptance(prepId, role, dec, cmt),
    addExternalExpedition: (rec: any) => mockStore.addExternalExpedition(rec),
    addPondReception: (data: any) => mockStore.addPondReception(data),
    addPgToGTransferTrip: (id: string, buckets: number, liveKg: number, deadKg: number) =>
      mockStore.addPgToGTransferTrip(id, buckets, liveKg, deadKg),
    addFarmDailyEntry: (entry: any) => mockStore.addFarmDailyEntry(entry),
    decideAiCountAdjustment: (id: string, approve: boolean) => mockStore.decideAiCountAdjustment(id, approve),
    recordHarvestBatch: (data: any) => mockStore.recordHarvestBatch(data),
    mergeFarmPonds: (ids: string[], code: string) => mockStore.mergeFarmPonds(ids, code),
    updatePondAreaAndVersion: (id: string, area: number, buf: number) => mockStore.updatePondAreaAndVersion(id, area, buf),

    // Tablet Rounds & 1h Edit
    startOrResumeRound: (tpl: any) => mockStore.startOrResumeRound(tpl),
    updateActiveRound: (fn: (round: ActiveRoundSession) => void) => mockStore.updateActiveRound(fn),
    commitActiveRound: () => mockStore.commitActiveRound(),
    editReadingWithinOneHour: (id: string, t: number, ph: number, doPct: number, reason: string) =>
      mockStore.editReadingWithinOneHour(id, t, ph, doPct, reason),
    completeJobCard: (cardId: string) => mockStore.completeJobCard(cardId),
    syncQueuedTransactions: () => mockStore.syncQueuedTransactions(),
  };
}
