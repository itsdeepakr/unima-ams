// UNIMA Madagascar Aquaculture Management System (AMS)
// Reactive Hook for Mock Database, Offline Transactions, and Operational Lifecycle

import { useState, useEffect } from 'react';
import { mockStore } from './mockStore';

export function useMockStore() {
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsubscribe = mockStore.subscribe(() => {
      setTick(t => t + 1);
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
    isOnline: mockStore.getIsOnline(),
    queuedTransactions: mockStore.getQueuedTransactions(),
    currentPersona: mockStore.getCurrentPersona(),
    selectedSite: mockStore.getSelectedSite(),
    selectedDateStr: mockStore.getSelectedDateStr(),
    deviceViewMode: mockStore.getDeviceViewMode(),

    // UI & Session Actions
    setOnline: (status: boolean) => mockStore.setOnline(status),
    setPersona: (p: any) => mockStore.setPersona(p),
    setSelectedSite: (s: any) => mockStore.setSelectedSite(s),
    setSelectedDateStr: (d: string) => mockStore.setSelectedDateStr(d),
    setDeviceViewMode: (m: any) => mockStore.setDeviceViewMode(m),
    resetToDefaults: () => mockStore.resetToDefaults(),

    // Core Aquaculture Field Operations
    registerBroodstockIndividual: (data: any) => mockStore.registerBroodstockIndividual(data),
    recordMaturationDaily: (data: any) => mockStore.recordMaturationDaily(data),
    recordSpawningSelection: (femaleId: string, spawningTankId: string, operator: string) =>
      mockStore.recordSpawningSelection(femaleId, spawningTankId, operator),
    completeSpawningOutcome: (id: string, outcome: any, weight: number, eggs: number, returnTankId: string) =>
      mockStore.completeSpawningOutcome(id, outcome, weight, eggs, returnTankId),
    recordLarvalReception: (data: any) => mockStore.recordLarvalReception(data),
    addLarvalDailyRecord: (data: any) => mockStore.addLarvalDailyRecord(data),
    triggerTankChlorination: (tankId: string, reason: string, operator: string) =>
      mockStore.triggerTankChlorination(tankId, reason, operator),
    recordTransferOrGroupment: (data: any) => mockStore.recordTransferOrGroupment(data),
    recordMaritimeExpedition: (data: any) => mockStore.recordMaritimeExpedition(data),
    reconcileDispatch: (id: string, action: any, count: number, reason?: string) =>
      mockStore.reconcileDispatch(id, action, count, reason),

    // Standard Actions
    addWaterReading: (data: any) => mockStore.addWaterReading(data),
    addFeedingEvent: (data: any) => mockStore.addFeedingEvent(data),
    completeJobCard: (cardId: string) => mockStore.completeJobCard(cardId),
    syncQueuedTransactions: () => mockStore.syncQueuedTransactions(),
    deductInventoryLot: (lotCode: string, quantity: number) => mockStore.deductInventoryLot(lotCode, quantity),
    addInventoryLot: (itemId: string, lot: any, itemName?: string) => mockStore.addInventoryLot(itemId, lot, itemName),
  };
}