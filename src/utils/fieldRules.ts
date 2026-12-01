// UNIMA Madagascar AMS
// Shared Deterministic Calculation & Validation Rules (Hatchery + Farm + Rugged Tablet)
// Enforces FRD §2.5, §7.6, §14.1, §14A.6, §14A.11, §18.6, §18.10

import {
  DepartmentId,
  FiveBandRange,
  InventoryItem,
  InventoryLot,
  LatLng,
  ParameterThresholdRule,
  WaterParameterKey,
} from '../types/aquaculture';

export type ParameterBandStatus =
  | 'CRITICAL_LOW'
  | 'WARN_LOW'
  | 'OPTIMAL'
  | 'WARN_HIGH'
  | 'CRITICAL_HIGH';

/**
 * Resolve the most specific active ParameterThresholdRule using the 4-level cascade:
 * TANK -> STAGE -> DEPARTMENT -> DEFAULT
 */
export function resolveThresholdRule(
  rules: ParameterThresholdRule[],
  parameter: WaterParameterKey,
  context: { departmentId?: DepartmentId; stageCode?: string; tankId?: string }
): ParameterThresholdRule | undefined {
  const active = rules.filter((r) => r.active && r.parameter === parameter);
  if (active.length === 0) return undefined;

  if (context.tankId) {
    const tankRule = active.find((r) => r.scopeLevel === 'TANK' && r.tankId === context.tankId);
    if (tankRule) return tankRule;
  }
  if (context.stageCode) {
    const stageRule = active.find(
      (r) =>
        r.scopeLevel === 'STAGE' &&
        r.stageCode === context.stageCode &&
        (!r.departmentId || r.departmentId === context.departmentId)
    );
    if (stageRule) return stageRule;
  }
  if (context.departmentId) {
    const deptRule = active.find(
      (r) => r.scopeLevel === 'DEPARTMENT' && r.departmentId === context.departmentId
    );
    if (deptRule) return deptRule;
  }
  return active.find((r) => r.scopeLevel === 'DEFAULT') || active[0];
}

/**
 * Evaluate a numeric reading against 5-band thresholds (criticalLow, warnLow, optimalMin..optimalMax, warnHigh, criticalHigh).
 */
export function evaluateParameterBand(
  value: number,
  bands?: FiveBandRange
): { status: ParameterBandStatus; severity: 'ok' | 'warn' | 'crit' } {
  if (!bands || Number.isNaN(value)) {
    return { status: 'OPTIMAL', severity: 'ok' };
  }
  if (bands.criticalLow !== undefined && value < bands.criticalLow) {
    return { status: 'CRITICAL_LOW', severity: 'crit' };
  }
  if (bands.criticalHigh !== undefined && value > bands.criticalHigh) {
    return { status: 'CRITICAL_HIGH', severity: 'crit' };
  }
  if (bands.warnLow !== undefined && value < bands.warnLow) {
    return { status: 'WARN_LOW', severity: 'warn' };
  }
  if (bands.warnHigh !== undefined && value > bands.warnHigh) {
    return { status: 'WARN_HIGH', severity: 'warn' };
  }
  if (value < bands.optimalMin) {
    return { status: 'WARN_LOW', severity: 'warn' };
  }
  if (value > bands.optimalMax) {
    return { status: 'WARN_HIGH', severity: 'warn' };
  }
  return { status: 'OPTIMAL', severity: 'ok' };
}

/**
 * Seawater oxygen solubility & DO (mg/L) derivation from Temp (°C), Salinity (PSU), and DO % sat.
 */
export function calculateDoMgL(tempC: number, salinityPsu: number, doPercentSat: number): number {
  const solubility = (14.6 - 0.38 * tempC + 0.005 * tempC * tempC) * (1 - 0.005 * salinityPsu);
  return Math.round((doPercentSat / 100) * Math.max(5.0, solubility) * 100) / 100;
}

/**
 * FEFO Lot Sorter (FRD §14.2): Filters out QUARANTINE / HOLD / EXPIRED lots and empty lots,
 * returning available lots ordered by earliest expiryDate first.
 */
export function getFefoAvailableLots(item: InventoryItem, referenceDate?: string): InventoryLot[] {
  const ref = referenceDate || '2026-11-26';
  return [...item.lots]
    .filter((l) => {
      const status = l.status || 'AVAILABLE';
      if (status === 'QUARANTINE' || status === 'HOLD' || status === 'EXPIRED') return false;
      if (l.remainingQuantity <= 0) return false;
      if (l.expiryDate && l.expiryDate < ref) return false;
      return true;
    })
    .sort((a, b) => (a.expiryDate || '9999').localeCompare(b.expiryDate || '9999'));
}

/**
 * 3-Bag × 3-Count Trimmed Mean Formula (FRD §14A.6):
 * Drops the single lowest and single highest count across 9 observations, returning the arithmetic mean of the 7 remaining counts.
 */
export function calculateTrimmedBagMean(counts: number[]): {
  mean: number;
  droppedMin: number;
  droppedMax: number;
  usedCount: number;
} {
  if (!counts || counts.length === 0) {
    return { mean: 0, droppedMin: 0, droppedMax: 0, usedCount: 0 };
  }
  const sorted = [...counts].sort((a, b) => a - b);
  if (sorted.length < 3) {
    const avg = sorted.reduce((acc, v) => acc + v, 0) / sorted.length;
    return {
      mean: Math.round(avg * 10) / 10,
      droppedMin: sorted[0],
      droppedMax: sorted[sorted.length - 1],
      usedCount: sorted.length,
    };
  }
  const droppedMin = sorted[0];
  const droppedMax = sorted[sorted.length - 1];
  const middle = sorted.slice(1, sorted.length - 1);
  const sum = middle.reduce((acc, v) => acc + v, 0);
  return {
    mean: Math.round((sum / middle.length) * 10) / 10,
    droppedMin,
    droppedMax,
    usedCount: middle.length,
  };
}

/**
 * Harvest 200kg %HO Quality Formula (FRD §14A.11):
 * %HO = Hard % - Defects % ; Flag alert if < 95%
 */
export function calculateHoPct(hardPct: number, defectsPct: number): { hoPct: number; belowThreshold: boolean } {
  const hoPct = Math.round(Math.max(0, hardPct - defectsPct) * 10) / 10;
  return { hoPct, belowThreshold: hoPct < 95 };
}

/**
 * Haversine distance in metres between two WGS84 coordinates (FRD §2.5).
 */
export function haversineDistanceMeters(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Math.round(2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)));
}

/**
 * Check 1-hour self-edit window (FRD §18.6): Author may edit within 60 minutes with a reason.
 */
export function canSelfEditEntry(recordedAtIso?: string, nowMs: number = Date.now()): {
  editable: boolean;
  minutesRemaining: number;
} {
  if (!recordedAtIso) return { editable: false, minutesRemaining: 0 };
  const parsed = Date.parse(recordedAtIso);
  if (Number.isNaN(parsed)) return { editable: true, minutesRemaining: 45 };
  const elapsedMins = (nowMs - parsed) / 60000;
  if (elapsedMins < 0) return { editable: true, minutesRemaining: 60 };
  const remaining = Math.max(0, Math.floor(60 - elapsedMins));
  return { editable: elapsedMins <= 60, minutesRemaining: remaining };
}
