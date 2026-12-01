// UNIMA Madagascar AMS
// Admin & Governance Suite (FRD §2.4, §2.5, §7.6, §17, §18.7)
// Subtabs: Master Data (Soft-Disable Only), 5-Band Thresholds (4-Tier Cascade), Users & RBAC, Sites & Geofencing, Devices & Sync Conflicts

import React, { useEffect, useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { DepartmentId, LocationId, MasterDataCategory, WaterParameterKey } from '../../types/aquaculture';
import { Check, MapPin, Plus, RefreshCw, Settings, ShieldCheck, Sliders, Tablet, Users } from 'lucide-react';

interface Props {
  initialSubTab?: string;
}

export const AdminContainer: React.FC<Props> = ({ initialSubTab }) => {
  const {
    masterData,
    thresholds,
    users,
    locations,
    devices,
    syncConflicts,
    toggleMasterDataActive,
    upsertMasterDataItem,
    publishThresholdRule,
    updateSiteGeofence,
    resolveSyncConflict,
    upsertUserAccount,
    selectedDateStr,
    currentPersona,
  } = useMockStore();

  const resolveSub = (v?: string): 'MASTER' | 'THRESHOLDS' | 'USERS' | 'GEOFENCE' | 'SYNC' => {
    const up = (v || '').toUpperCase();
    if (up === 'THRESHOLDS' || up === 'USERS' || up === 'GEOFENCE' || up === 'SYNC') return up;
    return 'MASTER';
  };

  const [subTab, setSubTab] = useState<'MASTER' | 'THRESHOLDS' | 'USERS' | 'GEOFENCE' | 'SYNC'>(() => resolveSub(initialSubTab));
  const [mdCategory, setMdCategory] = useState<MasterDataCategory>('EYETAG_COLOR');
  const [newCode, setNewCode] = useState<string>('');
  const [newDescEn, setNewDescEn] = useState<string>('');
  const [newDescFr, setNewDescFr] = useState<string>('');

  // Threshold publisher state
  const [thrParam, setThrParam] = useState<WaterParameterKey>('TEMP_C');
  const [thrDept, setThrDept] = useState<DepartmentId>('BROODSTOCK');
  const [optMin, setOptMin] = useState<number>(26.5);
  const [optMax, setOptMax] = useState<number>(27.5);
  const [critHigh, setCritHigh] = useState<number>(28.0);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (initialSubTab) setSubTab(resolveSub(initialSubTab));
  }, [initialSubTab]);

  const showMsg = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto text-xs">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-ocean-700">
            System Governance, RBAC & Configuration (§2.4, §2.5, §7.6, §17)
          </span>
          <h2 className="text-lg font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <Settings className="w-5 h-5 text-ocean-600" />
            <span>UNIMA Platform Administration</span>
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 font-bold">
          {[
            { id: 'MASTER', label: 'Master Data', icon: ShieldCheck },
            { id: 'THRESHOLDS', label: '5-Band Thresholds', icon: Sliders },
            { id: 'USERS', label: 'Users & RBAC', icon: Users },
            { id: 'GEOFENCE', label: 'Sites & Geofences', icon: MapPin },
            { id: 'SYNC', label: `Devices & Sync (${syncConflicts.filter((c) => c.status === 'PENDING').length})`, icon: Tablet },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setSubTab(t.id as any)}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 ${
                  subTab === t.id ? 'bg-white text-ocean-700 shadow-2xs' : 'text-slate-600'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {toast && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl font-bold text-emerald-800 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {/* 1. MASTER DATA (SOFT-DISABLE ONLY — NEVER DELETED) */}
      {subTab === 'MASTER' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(['EYETAG_COLOR', 'WELFARE_CODE', 'DISCARD_REASON', 'LARVAL_STAGE', 'SKIP_REASON'] as MasterDataCategory[]).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setMdCategory(cat)}
                  className={`px-3 py-1 rounded-lg font-bold border ${mdCategory === cat ? 'bg-ocean-600 text-white border-ocean-600' : 'bg-slate-50 text-slate-700'}`}
                >
                  {cat.replace('_', ' ')}
                </button>
              ))}
            </div>
            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {masterData
                .filter((m) => m.category === mdCategory)
                .sort((a, b) => a.sortOrder - b.sortOrder)
                .map((m) => (
                  <div key={m.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-mono font-black text-slate-900">{m.code}</span>
                      <span className="ml-2 font-bold text-slate-700">{m.descEn}</span>
                      <span className="ml-2 text-slate-400">({m.descFr})</span>
                    </div>
                    <button
                      onClick={() => toggleMasterDataActive(m.id)}
                      className={`px-3 py-1 rounded-lg font-bold text-[11px] border ${
                        m.active ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-300'
                      }`}
                    >
                      {m.active ? 'Active (Click to Disable)' : 'Disabled (Historical Safe)'}
                    </button>
                  </div>
                ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newCode.trim()) return;
              upsertMasterDataItem({
                category: mdCategory,
                code: newCode,
                descEn: newDescEn || newCode,
                descFr: newDescFr || newDescEn || newCode,
                active: true,
                sortOrder: 99,
              });
              setNewCode('');
              setNewDescEn('');
              setNewDescFr('');
              showMsg(`Added master data item ${newCode} (Soft-disable policy enforced)`);
            }}
            className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 h-fit"
          >
            <h4 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-ocean-600" /> Add {mdCategory.replace('_', ' ')}
            </h4>
            <input type="text" required value={newCode} onChange={(e) => setNewCode(e.target.value)} placeholder="Code (e.g. Or / Orange)" className="w-full p-2 border rounded-xl font-mono font-bold" />
            <input type="text" required value={newDescEn} onChange={(e) => setNewDescEn(e.target.value)} placeholder="English Description" className="w-full p-2 border rounded-xl" />
            <input type="text" value={newDescFr} onChange={(e) => setNewDescFr(e.target.value)} placeholder="French Description" className="w-full p-2 border rounded-xl" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-ocean-600 text-white font-bold">Add Master Data Entry</button>
          </form>
        </div>
      )}

      {/* 2. VERSIONED 5-BAND PARAMETER THRESHOLDS (4-TIER CASCADE) */}
      {subTab === 'THRESHOLDS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h4 className="font-bold text-sm text-slate-900">5-Band Parameter Rules (Cascade: Default → Department → Stage → Tank)</h4>
            <div className="space-y-2">
              {thresholds.map((tr) => (
                <div key={tr.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <div className="font-mono font-black text-slate-900">
                      {tr.parameter} · Scope: {tr.scopeLevel} {tr.departmentId ? `(${tr.departmentId})` : ''}
                      <span className="ml-2 px-1.5 py-0.5 rounded bg-ocean-100 text-ocean-800 text-[10px]">v{tr.version}</span>
                    </div>
                    <div className="font-mono text-[11px] text-slate-600 mt-0.5">
                      CritLow {tr.bands.criticalLow ?? '—'} | WarnLow {tr.bands.warnLow ?? '—'} | Optimal <strong>{tr.bands.optimalMin}–{tr.bands.optimalMax}</strong> {tr.bands.unit} | WarnHigh {tr.bands.warnHigh ?? '—'} | CritHigh {tr.bands.criticalHigh ?? '—'}
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${tr.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-500'}`}>
                    {tr.active ? 'ACTIVE' : 'SUPERSEDED'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              publishThresholdRule({
                parameter: thrParam,
                scopeLevel: 'DEPARTMENT',
                departmentId: thrDept,
                bands: { criticalLow: optMin - 1.5, warnLow: optMin - 0.5, optimalMin: optMin, optimalMax: optMax, warnHigh: optMax + 0.3, criticalHigh: critHigh, unit: '°C' },
                effectiveFrom: selectedDateStr,
                updatedBy: currentPersona.name,
                active: true,
              });
              showMsg(`Published new versioned 5-band rule for ${thrDept} ${thrParam}`);
            }}
            className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 h-fit"
          >
            <h4 className="font-bold text-sm text-slate-900">Publish New Versioned Override</h4>
            <select value={thrParam} onChange={(e) => setThrParam(e.target.value as any)} className="w-full p-2 border rounded-xl font-bold">
              <option value="TEMP_C">Temperature (°C)</option>
              <option value="DO_PCT">Dissolved O₂ (% Sat)</option>
              <option value="DO_MGL">Dissolved O₂ (mg/L)</option>
              <option value="PH">pH</option>
            </select>
            <select value={thrDept} onChange={(e) => setThrDept(e.target.value as any)} className="w-full p-2 border rounded-xl font-bold">
              <option value="BROODSTOCK">BROODSTOCK</option>
              <option value="LARVAE">LARVAE</option>
              <option value="FARM">FARM</option>
            </select>
            <div className="grid grid-cols-3 gap-2">
              <input type="number" step="0.1" value={optMin} onChange={(e) => setOptMin(Number(e.target.value))} placeholder="Opt Min" className="p-2 border rounded-lg font-mono font-bold" />
              <input type="number" step="0.1" value={optMax} onChange={(e) => setOptMax(Number(e.target.value))} placeholder="Opt Max" className="p-2 border rounded-lg font-mono font-bold" />
              <input type="number" step="0.1" value={critHigh} onChange={(e) => setCritHigh(Number(e.target.value))} placeholder="Crit High" className="p-2 border rounded-lg font-mono font-bold" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-ocean-600 text-white font-bold">Publish Version</button>
          </form>
        </div>
      )}

      {/* 3. USERS & RBAC SCOPES & EXPIRY */}
      {subTab === 'USERS' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h4 className="font-bold text-sm text-slate-900">Users, Data-Level Scopes, Tablet PINs & Expiry</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-[10px] uppercase text-slate-500 border-b">
                <tr>
                  <th className="p-2.5">User</th>
                  <th className="p-2.5">Role</th>
                  <th className="p-2.5">Locations</th>
                  <th className="p-2.5">Departments</th>
                  <th className="p-2.5">PIN</th>
                  <th className="p-2.5">Expires At</th>
                  <th className="p-2.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="p-2.5 font-bold text-slate-900">{u.name} {u.isSupervisor ? '★' : ''}</td>
                    <td className="p-2.5 font-mono text-[11px]">{u.role}</td>
                    <td className="p-2.5 font-mono">{(u.allowedLocations || ['MIFOKO']).join(', ')}</td>
                    <td className="p-2.5 font-mono">{(u.allowedDepartments || ['BROODSTOCK']).join(', ')}</td>
                    <td className="p-2.5 font-mono font-bold">{u.pin || '1111'}</td>
                    <td className={`p-2.5 font-mono font-bold ${u.expiresAt === '2026-12-15' ? 'text-amber-700' : 'text-slate-600'}`}>{u.expiresAt || 'Unlimited'}</td>
                    <td className="p-2.5">
                      <button
                        onClick={() => {
                          upsertUserAccount({ ...u, expiresAt: '2027-12-31' });
                          showMsg(`Extended access expiry for ${u.name} to 2027-12-31`);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-ocean-50 text-ocean-700 font-bold"
                      >
                        Renew +1Yr
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. SITES & GEOFENCES */}
      {subTab === 'GEOFENCE' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {locations.map((loc) => (
            <div key={loc.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="font-bold text-sm text-slate-900">{loc.nameEn}</h4>
                <span className="px-2.5 py-0.5 rounded-full bg-ocean-50 text-ocean-800 font-mono font-bold">{loc.geofence.mode}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['Off', 'Warn', 'Enforce'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => { updateSiteGeofence(loc.id as LocationId, { mode: m }); showMsg(`${loc.id} Geofence mode set to ${m}`); }}
                    className={`py-2 rounded-xl border font-bold ${loc.geofence.mode === m ? 'bg-ocean-600 text-white border-ocean-600' : 'bg-slate-50 text-slate-700'}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 font-mono">
                <div className="p-2.5 bg-slate-50 rounded-xl border">Radius Buffer: <strong>{loc.geofence.radiusMeters} m</strong></div>
                <div className="p-2.5 bg-slate-50 rounded-xl border">Min Accuracy: <strong>±{loc.geofence.minAccuracyMeters} m</strong></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5. DEVICES & OFFLINE SYNC CONFLICTS */}
      {subTab === 'SYNC' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
            <h4 className="font-bold text-sm text-slate-900">Rugged Tablet Fleet ({devices.length})</h4>
            {devices.map((d) => (
              <div key={d.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center">
                <div>
                  <div className="font-mono font-bold text-slate-900">{d.code} · {d.assignedOperator}</div>
                  <div className="text-[11px] text-slate-500">{d.locationId} / {d.departmentId} · Battery {d.batteryPct}%</div>
                </div>
                <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${d.status === 'ONLINE' ? 'bg-emerald-100 text-emerald-800' : d.status === 'SYNC_CONFLICT' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                  {d.status} ({d.queuedCount} q)
                </span>
              </div>
            ))}
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-rose-600" />
              <span>Offline Sync Conflict Queue</span>
            </h4>
            {syncConflicts.map((c) => (
              <div key={c.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between font-bold">
                  <span className="font-mono text-slate-900">{c.id} · Device {c.deviceId} · {c.entityId}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] ${c.status === 'PENDING' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>{c.status}</span>
                </div>
                <p className="text-slate-600">{c.reasonEn}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[11px]">
                  <div className="p-2 rounded bg-white border border-amber-300"><strong>Tablet:</strong> {c.localSummary}</div>
                  <div className="p-2 rounded bg-white border border-ocean-300"><strong>Server:</strong> {c.serverSummary}</div>
                </div>
                {c.status === 'PENDING' && (
                  <div className="flex gap-2 pt-1">
                    <button onClick={() => { resolveSyncConflict(c.id, 'RESOLVED_LOCAL'); showMsg(`Kept Tablet payload for ${c.id}`); }} className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-bold">Keep Tablet</button>
                    <button onClick={() => { resolveSyncConflict(c.id, 'RESOLVED_SERVER'); showMsg(`Kept Server payload for ${c.id}`); }} className="px-3 py-1.5 rounded-lg bg-ocean-600 text-white font-bold">Keep Server</button>
                    <button onClick={() => { resolveSyncConflict(c.id, 'MERGED'); showMsg(`Merged conflict ${c.id}`); }} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold">Merge Both</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
