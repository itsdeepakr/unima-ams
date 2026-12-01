// UNIMA Madagascar AMS
// Mahajamba Farm Daily Spreadsheet, Weekly Sampling Projection, AI Count Adjust, Individual Measures, Harvest (200kg %HO) & Map Editor (FRD §14A.8–14A.12)

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { INITIAL_WEEKLY_SAMPLINGS } from '../../mock/extendedSeedData';
import { formatCount, formatNumber } from '../../utils/formatters';
import { AlertTriangle, CheckCircle2, Lock, MapPin, Scale, Sparkles, TrendingUp } from 'lucide-react';

interface Props {
  mode: 'DAILY' | 'HARVEST' | 'MAP';
}

export const FarmDailyAndHarvest: React.FC<Props> = ({ mode }) => {
  const {
    farmPonds,
    farmCycles,
    farmDailyEntries,
    aiAdjustments,
    harvests,
    addFarmDailyEntry,
    decideAiCountAdjustment,
    recordHarvestBatch,
    mergeFarmPonds,
    updatePondAreaAndVersion,
    selectedDateStr,
  } = useMockStore();

  // Web Daily Entry state
  const [webPondId, setWebPondId] = useState<string>('G07B');
  const [webHePct, setWebHePct] = useState<number>(15);
  const [webLablab, setWebLablab] = useState<number>(38);
  const [webFeedKg, setWebFeedKg] = useState<number>(124);

  // Harvest form state
  const [hvPondId, setHvPondId] = useState<string>('G15A');
  const [hvBxCode, setHvBxCode] = useState<string>('BX-05');
  const [hvHardPct, setHvHardPct] = useState<number>(97.8);
  const [hvDefectsPct, setHvDefectsPct] = useState<number>(1.9);
  const [hvBucketsStr, setHvBucketsStr] = useState<string>('50.2, 51.4, 49.8, 52.0');
  const [hvType, setHvType] = useState<'PARTIAL' | 'FINAL_DRAIN'>('PARTIAL');

  // Map editor state
  const [mergeSelection, setMergeSelection] = useState<string[]>(['PG01A', 'G08A']);
  const [mergedCode, setMergedCode] = useState<string>('G08M');
  const [editPondId, setEditPondId] = useState<string>('G08A');
  const [editAreaM2, setEditAreaM2] = useState<number>(48500);
  const [editBufferM, setEditBufferM] = useState<number>(15);
  const [banner, setBanner] = useState<{ ok: boolean; text: string } | null>(null);

  const showNotice = (ok: boolean, text: string) => {
    setBanner({ ok, text });
    setTimeout(() => setBanner(null), 4000);
  };

  if (mode === 'DAILY') {
    return (
      <div className="space-y-5 text-xs">
        {banner && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl font-bold text-emerald-800">{banner.text}</div>
        )}

        {/* 1. Pond Daily & Web Entry Table (Tablet rows locked read-only) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Daily Pond Matrix (HE%, Lablab%, 5 Check Trays)</h3>
              <p className="text-slate-500">Rows captured via field tablet are cryptographically locked on Web (read-only).</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select value={webPondId} onChange={(e) => setWebPondId(e.target.value)} className="p-1.5 border rounded-lg font-mono font-bold">
                {farmPonds.map((p) => <option key={p.id} value={p.id}>{p.code}</option>)}
              </select>
              <input type="number" value={webHePct} onChange={(e) => setWebHePct(Number(e.target.value))} className="w-16 p-1.5 border rounded-lg font-bold" title="HE %" />
              <input type="number" value={webLablab} onChange={(e) => setWebLablab(Number(e.target.value))} className="w-16 p-1.5 border rounded-lg font-bold" title="Lablab %" />
              <input type="number" value={webFeedKg} onChange={(e) => setWebFeedKg(Number(e.target.value))} className="w-20 p-1.5 border rounded-lg font-bold" title="Feed kg" />
              <button
                onClick={() => {
                  addFarmDailyEntry({
                    pondId: webPondId,
                    date: selectedDateStr,
                    timestamp: new Date().toTimeString().substring(0, 5),
                    source: 'WEB',
                    tempMorningC: 27.6,
                    tempAfternoonC: 29.5,
                    doMorningMgL: 5.1,
                    doAfternoonMgL: 7.2,
                    salinityPsu: 32.0,
                    ph: 8.1,
                    secchiCm: 45,
                    heWaterExchangePct: webHePct,
                    lablabCoveragePct: webLablab,
                    feedKgToday: webFeedKg,
                    checkTrays: [],
                  });
                  showNotice(true, `Web daily entry logged for ${webPondId}`);
                }}
                className="px-3 py-1.5 rounded-lg bg-ocean-600 text-white font-bold"
              >
                + Add Web Row
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-[10px] uppercase text-slate-500 border-b">
                <tr>
                  <th className="p-2.5">Pond</th>
                  <th className="p-2.5">Source</th>
                  <th className="p-2.5">T° AM / PM</th>
                  <th className="p-2.5">DO AM (mg/L)</th>
                  <th className="p-2.5">HE %</th>
                  <th className="p-2.5">Lablab %</th>
                  <th className="p-2.5">Feed Today</th>
                  <th className="p-2.5">Check Trays</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {farmDailyEntries.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/70">
                    <td className="p-2.5 font-bold text-slate-900">{e.pondId}</td>
                    <td className="p-2.5">
                      {e.source === 'TABLET' ? (
                        <span className="px-2 py-0.5 rounded bg-slate-100 border text-slate-700 font-bold inline-flex items-center gap-1">
                          <Lock className="w-3 h-3" /> TABLET
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-ocean-50 border border-ocean-200 text-ocean-700 font-bold">WEB</span>
                      )}
                    </td>
                    <td className="p-2.5">{e.tempMorningC}° / {e.tempAfternoonC}°</td>
                    <td className={`p-2.5 font-bold ${e.doMorningMgL < 4 ? 'text-rose-600 bg-rose-50' : 'text-emerald-700'}`}>{e.doMorningMgL}</td>
                    <td className="p-2.5">{e.heWaterExchangePct}%</td>
                    <td className="p-2.5">{e.lablabCoveragePct}%</td>
                    <td className="p-2.5 font-bold">{e.feedKgToday} kg</td>
                    <td className="p-2.5">{e.checkTrays.length > 0 ? `${e.checkTrays.length} trays checked` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. Weekly Sunday Sampling + AI Count Adjustments */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-ocean-600" />
              <span>Weekly Sunday Sampling & Moon/7d Temp Weight Projection (G07B)</span>
            </h4>
            {INITIAL_WEEKLY_SAMPLINGS.map((w) => (
              <div key={w.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="font-mono font-bold text-slate-900">{w.samplingDate} · {w.moonPhase.replace('_', ' ')}</div>
                  <div className="text-[11px] text-slate-500">7d Temp Avg {w.avg7dTempC}°C · {w.sampleSizeCount} ind weighed</div>
                </div>
                <div className="text-right font-mono">
                  <div className="font-bold text-slate-900">{w.avgWeightG}g → <span className="text-ocean-700">{w.projectedNextSundayWeightG}g (Proj)</span></div>
                  <div className="text-[10px] text-slate-500">Biomass {formatCount(w.estimatedBiomassKg)} kg</div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>AI-Proposed Count Adjustments (±15% & &gt;100% Survival Gate)</span>
            </h4>
            {aiAdjustments.map((adj) => (
              <div key={adj.id} className="p-3.5 rounded-xl bg-indigo-50/40 border border-indigo-200 flex items-center justify-between gap-3">
                <div>
                  <div className="font-mono font-bold text-slate-900">{adj.pondId} ({adj.cycleCode})</div>
                  <div className="text-[11px] text-slate-600">
                    {formatCount(adj.currentEstimate)} → <strong>{formatCount(adj.proposedCount)}</strong> ({adj.variancePct}%) · Trigger: {adj.triggerReason}
                  </div>
                </div>
                {adj.status === 'PENDING' ? (
                  <div className="flex gap-1.5">
                    <button onClick={() => decideAiCountAdjustment(adj.id, true)} className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg font-bold">Approve</button>
                    <button onClick={() => decideAiCountAdjustment(adj.id, false)} className="px-2.5 py-1 bg-rose-600 text-white rounded-lg font-bold">Reject</button>
                  </div>
                ) : (
                  <span className="px-2 py-0.5 rounded bg-white border font-bold">{adj.status}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'HARVEST') {
    const hoPreview = Math.round((hvHardPct - hvDefectsPct) * 10) / 10;
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const buckets = hvBucketsStr.split(',').map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n) && n > 0);
            const cyc = farmCycles.find((c) => c.pondId === hvPondId);
            const rec = recordHarvestBatch({
              pondId: hvPondId,
              cycleCode: cyc?.cycleCode || '2026_N3_G15A_01',
              harvestType: hvType,
              bxTankCode: hvBxCode,
              bucketWeighingsKg: buckets,
              hardPct: hvHardPct,
              defectsPct: hvDefectsPct,
              tractorTripRef: `TRC-MAJ-${Date.now().toString().slice(-3)}`,
              factoryReceivedKg: Math.round(buckets.reduce((a, b) => a + b, 0) * 0.992 * 10) / 10,
            });
            showNotice(true, `Harvest recorded -> Factory Lot ${rec.factoryLotCode} (${rec.totalHarvestedKg} kg)`);
          }}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
        >
          <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Scale className="w-4 h-4 text-ocean-600" />
            <span>Harvest to Factory (BX Tank · 200kg %HO Check)</span>
          </h4>
          {banner && <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg font-bold text-emerald-800">{banner.text}</div>}
          <div className="grid grid-cols-2 gap-2">
            <select value={hvPondId} onChange={(e) => setHvPondId(e.target.value)} className="p-2 border rounded-lg font-mono font-bold">
              {farmPonds.map((p) => <option key={p.id} value={p.id}>{p.code}</option>)}
            </select>
            <select value={hvType} onChange={(e) => setHvType(e.target.value as any)} className="p-2 border rounded-lg font-bold">
              <option value="PARTIAL">Partial Harvest</option>
              <option value="FINAL_DRAIN">Final Drain (Auto-Close)</option>
            </select>
          </div>
          <input type="text" value={hvBucketsStr} onChange={(e) => setHvBucketsStr(e.target.value)} placeholder="Bucket weights (kg)..." className="w-full p-2 border rounded-lg font-mono" />
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block font-bold text-slate-500 mb-1">BX Tank</label>
              <input type="text" value={hvBxCode} onChange={(e) => setHvBxCode(e.target.value)} className="w-full p-2 border rounded-lg font-mono font-bold" />
            </div>
            <div>
              <label className="block font-bold text-slate-500 mb-1">Hard %</label>
              <input type="number" step="0.1" value={hvHardPct} onChange={(e) => setHvHardPct(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
            </div>
            <div>
              <label className="block font-bold text-slate-500 mb-1">Defects %</label>
              <input type="number" step="0.1" value={hvDefectsPct} onChange={(e) => setHvDefectsPct(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
            </div>
          </div>
          <div className={`p-2.5 rounded-xl border font-mono font-bold ${hoPreview < 95 ? 'bg-rose-50 border-rose-300 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
            Computed %HO = {hoPreview}% {hoPreview < 95 ? '(Alert < 95% threshold!)' : '(Pass ≥ 95%)'}
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-ocean-600 text-white font-bold">Dispatch Tractor Trip → Factory FAC Lot</button>
        </form>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h4 className="font-bold text-sm text-slate-900">Harvest Ledger & Factory Comparison (FAC-yymm-nnn)</h4>
          {harvests.map((h) => (
            <div key={h.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex justify-between font-bold">
                <span className="font-mono text-slate-900">{h.factoryLotCode} · {h.pondId} ({h.bxTankCode})</span>
                <span className="text-ocean-700 font-mono">Field {h.totalHarvestedKg} kg vs Factory {h.factoryReceivedKg} kg</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {h.assessment200kgIntervals.map((a, idx) => (
                  <span key={idx} className={`px-2 py-0.5 rounded font-mono text-[11px] font-bold ${a.below95Alert ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>
                    @{a.intervalKg}kg: %HO {a.hoPct}%
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // MAP EDITOR MODE (fm-ponds, fm-merge, fm-geofence)
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        <div className="flex justify-between items-center">
          <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-ocean-600" />
            <span>Calibrated Mahajamba Pond Map & 15m Geofence Buffers</span>
          </h4>
          <span className="font-mono text-[11px] text-slate-500">Scale: 100px ≈ 120m</span>
        </div>

        <svg viewBox="0 0 670 390" className="w-full rounded-xl border border-slate-200 bg-slate-50">
          {farmPonds.map((p) => {
            const fill = p.bioZone === 'RED' ? '#fecdd3' : p.bioZone === 'BUFFER_BV' ? '#fde68a' : '#d1fae5';
            const stroke = p.bioZone === 'RED' ? '#e11d48' : p.bioZone === 'BUFFER_BV' ? '#d97706' : '#059669';
            const pts = p.svgPoints.split(' ').map((xy) => xy.split(',').map(Number));
            const cx = pts.reduce((a, b) => a + b[0], 0) / pts.length;
            const cy = pts.reduce((a, b) => a + b[1], 0) / pts.length;
            return (
              <g key={p.id} onClick={() => { setEditPondId(p.id); setEditAreaM2(p.areaM2); setEditBufferM(p.geofenceBufferM); }} className="cursor-pointer">
                <polygon points={p.svgPoints} fill={fill} stroke={stroke} strokeWidth={editPondId === p.id ? 4 : 2} strokeDasharray={p.id === editPondId ? '5 3' : undefined} />
                <text x={cx} y={cy - 4} fontSize="13" fontWeight="900" textAnchor="middle" fill="#0f172a">{p.code}</text>
                <text x={cx} y={cy + 12} fontSize="10" fontWeight="700" textAnchor="middle" fill="#475569">
                  {formatNumber(p.areaM2 / 10000, 2)} ha · v{p.topologyVersion}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="lg:col-span-5 space-y-4">
        {banner && (
          <div className={`p-3 rounded-xl border font-bold flex items-center gap-2 ${banner.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-300 text-rose-800'}`}>
            {banner.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            <span>{banner.text}</span>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          <h5 className="font-bold text-sm text-slate-900">Edit Selected Pond ({editPondId}) & Geofence</h5>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-slate-500 mb-1">Surface Area (m²)</label>
              <input type="number" value={editAreaM2} onChange={(e) => setEditAreaM2(Number(e.target.value))} className="w-full p-2 border rounded-lg font-mono font-bold" />
            </div>
            <div>
              <label className="block font-bold text-slate-500 mb-1">Buffer (m)</label>
              <input type="number" value={editBufferM} onChange={(e) => setEditBufferM(Number(e.target.value))} className="w-full p-2 border rounded-lg font-mono font-bold" />
            </div>
          </div>
          <button
            onClick={() => { updatePondAreaAndVersion(editPondId, editAreaM2, editBufferM); showNotice(true, `Saved topology version for ${editPondId}`); }}
            className="w-full py-2 rounded-xl bg-ocean-600 text-white font-bold"
          >
            Save Geometry & Publish Version
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          <h5 className="font-bold text-sm text-slate-900">Merge Ponds (Guarded against Open Cycles)</h5>
          <div className="flex flex-wrap gap-1.5">
            {farmPonds.map((p) => {
              const sel = mergeSelection.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setMergeSelection((prev) => (sel ? prev.filter((x) => x !== p.id) : [...prev, p.id]))}
                  className={`px-2 py-1 rounded font-mono font-bold border ${sel ? 'bg-ocean-600 text-white border-ocean-600' : 'bg-slate-50 text-slate-700'}`}
                >
                  {p.code} {p.activeCycleId ? '🔒' : ''}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <input type="text" value={mergedCode} onChange={(e) => setMergedCode(e.target.value)} placeholder="New Pond Code" className="flex-1 p-2 border rounded-lg font-mono font-bold" />
            <button
              onClick={() => {
                const res = mergeFarmPonds(mergeSelection, mergedCode);
                showNotice(res.ok, res.ok ? `Merged into ${mergedCode}` : res.error || 'Blocked');
              }}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold"
            >
              Merge
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
