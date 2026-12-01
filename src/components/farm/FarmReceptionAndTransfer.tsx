// UNIMA Madagascar AMS
// Mahajamba Receipts (MIFOKO + External Hatchery), PG Reception/Acclimation (Trim-Min-Max + 24/72h Cage) & PG->G 2-Team Transfer (FRD §14A.5b-7)

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { calculateTrimmedBagMean } from '../../utils/fieldRules';
import { formatCount } from '../../utils/formatters';
import { AlertTriangle, CheckCircle2, Plus, ShieldCheck, Ship, ArrowRightLeft } from 'lucide-react';

export const FarmReceptionAndTransfer: React.FC = () => {
  const {
    dispatches,
    externalExpeditions,
    pondReceptions,
    pgTransfers,
    farmPonds,
    addExternalExpedition,
    addPondReception,
    addPgToGTransferTrip,
    selectedDateStr,
  } = useMockStore();

  const [section, setSection] = useState<'RECEIPTS' | 'ACCLIMATION' | 'PG_TO_G'>('RECEIPTS');

  // External hatchery form
  const [extSource, setExtSource] = useState<string>('Nosy Be Multiplication Station');
  const [extCert, setExtCert] = useState<string>('HC-EXT-2026-901');
  const [extCount, setExtCount] = useState<number>(450000);
  const [extPond, setExtPond] = useState<string>('PG01A');

  // Trim-min-max 9 bag counts calculator
  const [bagCountsStr, setBagCountsStr] = useState<string>('14800, 15100, 14950, 15020, 14200, 15900, 15080, 14990, 15040');
  const [boxCount, setBoxCount] = useState<number>(28);
  const [cage24h, setCage24h] = useState<number>(97.4);

  // Transfer trip add form
  const [tripBuckets, setTripBuckets] = useState<number>(15);
  const [tripLiveKg, setTripLiveKg] = useState<number>(72.5);
  const [tripDeadKg, setTripDeadKg] = useState<number>(1.8);
  const [toast, setToast] = useState<string | null>(null);

  const parsedBags = bagCountsStr
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => !Number.isNaN(n) && n > 0);
  const trimRes = calculateTrimmedBagMean(parsedBags);

  const activeTransfer = pgTransfers[0];

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <div className="space-y-5 text-xs">
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200 w-fit font-bold">
        <button onClick={() => setSection('RECEIPTS')} className={`px-3.5 py-2 rounded-xl ${section === 'RECEIPTS' ? 'bg-ocean-600 text-white' : 'text-slate-600'}`}>
          1. Expedition Receipts (MIFOKO + External)
        </button>
        <button onClick={() => setSection('ACCLIMATION')} className={`px-3.5 py-2 rounded-xl ${section === 'ACCLIMATION' ? 'bg-ocean-600 text-white' : 'text-slate-600'}`}>
          2. PG Reception (Trim Mean & 24h Cage)
        </button>
        <button onClick={() => setSection('PG_TO_G')} className={`px-3.5 py-2 rounded-xl ${section === 'PG_TO_G' ? 'bg-ocean-600 text-white' : 'text-slate-600'}`}>
          3. Transfer PG → G (2-Team)
        </button>
      </div>

      {toast && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {/* 1. EXPEDITION RECEIPTS */}
      {section === 'RECEIPTS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Ship className="w-4 h-4 text-ocean-600" />
              <span>Automatic MIFOKO Boat Receipts & External Arrivals</span>
            </h4>
            {dispatches.map((d) => (
              <div key={d.id} className="p-3 rounded-xl bg-ocean-50/50 border border-ocean-200 flex justify-between items-center">
                <div>
                  <div className="font-mono font-black text-slate-900">{d.id} → Pond {d.destinationPondId || 'PG01A'}</div>
                  <div className="text-[11px] text-slate-600">Batch {d.batchCode} · {d.numberBoxes} boxes (20L) · {d.status}</div>
                </div>
                <span className="font-mono font-bold text-ocean-700">{formatCount(d.nbShipped)} PL</span>
              </div>
            ))}
            {externalExpeditions.map((ex) => (
              <div key={ex.id} className="p-3 rounded-xl bg-amber-50/50 border border-amber-200 flex justify-between items-center">
                <div>
                  <div className="font-mono font-black text-slate-900">{ex.id} ({ex.sourceHatcheryName})</div>
                  <div className="text-[11px] text-slate-600">Health Cert: {ex.healthCertRef} · Pond {ex.destinationPondId}</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">{ex.status}</span>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              addExternalExpedition({
                sourceHatcheryName: extSource,
                date: selectedDateStr,
                batchCode: `EXT/${selectedDateStr.substring(0, 7)}`,
                certification: 'LABEL_ROUGE',
                healthCertRef: extCert,
                complianceAuditRef: 'PCR-WSSV-NEG',
                nbShipped: extCount,
                destinationPondId: extPond,
                status: 'VERIFIED',
              });
              notify(`Logged verified external source receipt into ${extPond}`);
            }}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
          >
            <h4 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-ocean-600" /> New External Hatchery Receipt (farm-ext)
            </h4>
            <input type="text" required value={extSource} onChange={(e) => setExtSource(e.target.value)} placeholder="External Hatchery Name" className="w-full p-2 border rounded-xl font-bold" />
            <input type="text" required value={extCert} onChange={(e) => setExtCert(e.target.value)} placeholder="Mandatory Health Cert Ref" className="w-full p-2 border rounded-xl font-mono" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" value={extCount} onChange={(e) => setExtCount(Number(e.target.value))} className="p-2 border rounded-xl font-mono font-bold" />
              <select value={extPond} onChange={(e) => setExtPond(e.target.value)} className="p-2 border rounded-xl font-mono font-bold">
                {farmPonds.filter((p) => p.pondType === 'PG').map((p) => <option key={p.id} value={p.id}>{p.code}</option>)}
              </select>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-ocean-600 text-white font-bold">Verify Certs & Receive External PL</button>
          </form>
        </div>
      )}

      {/* 2. PG RECEPTION & ACCLIMATION */}
      {section === 'ACCLIMATION' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h4 className="font-bold text-sm text-slate-900">3-Bag × 3-Count Trimmed Mean Calculator (Drops Min & Max)</h4>
            <textarea rows={2} value={bagCountsStr} onChange={(e) => setBagCountsStr(e.target.value)} className="w-full p-2.5 border rounded-xl font-mono font-bold" />
            <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 font-mono">
              <div><span className="text-[10px] text-slate-400 block">Dropped Min / Max</span><strong className="text-rose-600">{formatCount(trimRes.droppedMin)} / {formatCount(trimRes.droppedMax)}</strong></div>
              <div><span className="text-[10px] text-slate-400 block">Trimmed Mean / Bag</span><strong className="text-ocean-700">{formatCount(trimRes.mean)}</strong></div>
              <div><span className="text-[10px] text-slate-400 block">Total ({boxCount} bx)</span><strong className="text-emerald-700">{formatCount(trimRes.mean * boxCount)}</strong></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Box Count (Red Bx)</label>
                <input type="number" value={boxCount} onChange={(e) => setBoxCount(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">24h Cage Survival (%)</label>
                <input type="number" step="0.1" value={cage24h} onChange={(e) => setCage24h(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
              </div>
            </div>
            <button
              onClick={() => {
                addPondReception({ expeditionId: dispatches[0]?.id || 'MIFOKO_2026_0042', pondId: 'PG01A', boxColour: 'Red', boxCount, rawBagCounts: parsedBags, cage24hSurvivalPct: cage24h, acclimationDurationMins: 75 });
                notify('Committed PG reception trimmed mean & survival cage reading.');
              }}
              className="w-full py-2.5 rounded-xl bg-ocean-600 text-white font-bold"
            >
              Commit PG Reception & Compliance Path (LF → ASC+LR+BIO → ALPHA)
            </button>
          </div>

          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h4 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Box-by-Box Acclimation & 24h/72h Cage Logs
            </h4>
            {pondReceptions.map((pr) => (
              <div key={pr.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between font-bold">
                  <span className="font-mono">{pr.pondId} · {pr.expeditionId} ({pr.boxColour} Bx)</span>
                  <span className="text-emerald-700">24h Cage: {pr.cage24hSurvivalPct}%</span>
                </div>
                <div className="text-[11px] font-mono text-slate-600">
                  Trimmed Stocked: {formatCount(pr.calculatedTotalStocked)} · Duration: {pr.acclimationDurationMins} mins
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {pr.boxAcclimLogs.map((b) => (
                    <div key={b.boxNo} className="p-1.5 bg-white border rounded text-[10px] font-mono">
                      <strong>{b.boxNo}</strong>: {b.tempC}°C · {b.salinityPsu}‰ · {b.releasedAt}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. PG -> G TRANSFER (2-TEAM) */}
      {section === 'PG_TO_G' && activeTransfer && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
              <div>
                <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <ArrowRightLeft className="w-4 h-4 text-ocean-600" />
                  <span>{activeTransfer.sourcePgPondId} → {activeTransfer.destGPondId} (Sending & Receiving Teams)</span>
                </h4>
                <div className="text-[11px] text-slate-500">
                  Pre-Transfer Readiness D1+D2: <strong className="text-emerald-700">{activeTransfer.preCheckD1PlusD2Pct}% (≥ 90% Pass)</strong>
                </div>
              </div>
              {activeTransfer.highMortalityAlert && (
                <span className="px-3 py-1 rounded-full bg-rose-100 border border-rose-300 text-rose-800 font-bold flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Mortality {activeTransfer.mortalityPct}% (&gt; 5% Trip 2+ Alert)
                </span>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 text-[10px] uppercase text-slate-500 border-b">
                  <tr>
                    <th className="p-2">Trip (Latest First ↓)</th>
                    <th className="p-2">Time</th>
                    <th className="p-2">Buckets</th>
                    <th className="p-2">Live Wt (kg)</th>
                    <th className="p-2">Est. Juveniles</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {activeTransfer.sendingTrips.map((tr) => (
                    <tr key={tr.tripNo}>
                      <td className="p-2 font-bold">Trip #{tr.tripNo}</td>
                      <td className="p-2">{tr.time}</td>
                      <td className="p-2">{tr.bucketCount}</td>
                      <td className="p-2 font-bold text-ocean-700">{tr.liveWeightKg} kg</td>
                      <td className="p-2 font-bold">{formatCount(tr.estimatedCount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h4 className="font-bold text-sm text-slate-900">Log Next Transfer Trip + Receiving Dead kg</h4>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block font-bold text-slate-500 mb-1">Buckets</label>
                <input type="number" value={tripBuckets} onChange={(e) => setTripBuckets(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Live kg</label>
                <input type="number" step="0.1" value={tripLiveKg} onChange={(e) => setTripLiveKg(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Recv Dead kg</label>
                <input type="number" step="0.1" value={tripDeadKg} onChange={(e) => setTripDeadKg(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
              </div>
            </div>
            <button
              onClick={() => {
                addPgToGTransferTrip(activeTransfer.id, tripBuckets, tripLiveKg, tripDeadKg);
                notify('Added tractor trip bucket weighing & receiving mortality check.');
              }}
              className="w-full py-2.5 rounded-xl bg-ocean-600 text-white font-bold"
            >
              Commit Trip Weighing
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
