// UNIMA Madagascar AMS
// Multi-Tank Maritime Expedition (MIFOKO_AAAA_XXXX), Coloured 20L Boxes, 10h SLA + Boat Arrival & 100x150mm Sticker (FRD §13)

import React, { useMemo, useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { DispatchRecord, DispatchTankLine } from '../../types/aquaculture';
import { formatCount } from '../../utils/formatters';
import { ShippingStickerModal } from './ShippingStickerModal';
import {
  CheckCircle2,
  Clock,
  Plus,
  Printer,
  Scale,
  Ship,
  X,
} from 'lucide-react';

const BOX_COLOURS: DispatchTankLine['boxColour'][] = ['Red', 'Black', 'Blue', 'Green', 'Yellow', 'White'];

export const BoatDispatchManager: React.FC = () => {
  const {
    dispatches,
    tanks,
    farmPonds,
    recordMaritimeExpedition,
    logBoatArrival,
    reconcileDispatch,
  } = useMockStore();
  const { language, t } = useLanguage();

  const [selectedDispatchId, setSelectedDispatchId] = useState<string>(dispatches[0]?.id || 'MIFOKO_2026_0042');
  const selectedDispatch = dispatches.find((d) => d.id === selectedDispatchId) || dispatches[0];

  const [showNewModal, setShowNewModal] = useState<boolean>(false);
  const [showReconcileModal, setShowReconcileModal] = useState<boolean>(false);
  const [showStickerModal, setShowStickerModal] = useState<boolean>(false);

  // Multi-tank Expedition Composer state
  const nurseryTanks = useMemo(() => tanks.filter((x) => x.areaId === 'NURSERY' || x.areaId === 'LARVAL'), [tanks]);
  const [selectedLines, setSelectedLines] = useState<
    { tankId: string; boxColour: DispatchTankLine['boxColour']; boxCount: number; plShipped: number; closeTank: boolean }[]
  >([
    { tankId: 'NU_03', boxColour: 'Red', boxCount: 24, plShipped: 360000, closeTank: true },
    { tankId: 'NU_06', boxColour: 'Black', boxCount: 20, plShipped: 280000, closeTank: false },
  ]);
  const [destinationPondId, setDestinationPondId] = useState<string>('PG01A');
  const [avgWeightMg, setAvgWeightMg] = useState<number>(8.5);
  const [packStart, setPackStart] = useState<string>('03:30');
  const [packEnd, setPackEnd] = useState<string>('05:00');
  const [boxTempC, setBoxTempC] = useState<number>(23.5);
  const [boxPh, setBoxPh] = useState<number>(8.05);

  // Reconciliation
  const [reconcileAction, setReconcileAction] = useState<'ACCEPT' | 'DISPUTE'>('ACCEPT');
  const [actualReceivedCount, setActualReceivedCount] = useState<number>(selectedDispatch?.nbShipped || 800000);
  const [disputeNotes, setDisputeNotes] = useState<string>('');
  const [arrivalInput, setArrivalInput] = useState<string>('12:15');

  const totalNewBoxes = selectedLines.reduce((a, b) => a + b.boxCount, 0);
  const totalNewShipped = selectedLines.reduce((a, b) => a + b.plShipped, 0);
  const totalVolume20L = Math.max(1, totalNewBoxes * 20);
  const computedDensityGPerL = Math.round(((totalNewShipped * avgWeightMg) / 1000 / totalVolume20L) * 100) / 100;

  const handleCreateExpedition = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedLines.length === 0) return;
    const mappedLines: DispatchTankLine[] = selectedLines.map((l) => ({
      sourceTankId: l.tankId,
      batchCode: `2026_11/BIO/${l.tankId}`,
      boxColour: l.boxColour,
      boxCount: l.boxCount,
      boxVolumeLiters: 20,
      nbHarvested: Math.round(l.plShipped * 1.04),
      nbShipped: l.plShipped,
      animalsPerBox: l.boxCount > 0 ? Math.round(l.plShipped / l.boxCount) : 0,
      animalsPerLiter: l.boxCount > 0 ? Math.round(l.plShipped / (l.boxCount * 20)) : 0,
      closeTank: l.closeTank,
    }));

    const created = recordMaritimeExpedition({
      sourceTankId: selectedLines[0].tankId,
      tankLines: mappedLines,
      closeTank: selectedLines[0].closeTank,
      batchCode: `2026_11/BIO/${selectedLines.map((l) => l.tankId).join('+')}`,
      destinationFarm: destinationPondId.startsWith('G3') ? 'MAHAJAMBA_SUD' : 'MAHAJAMBA_NORD',
      destinationPondId,
      nbHarvested: Math.round(totalNewShipped * 1.04),
      nbShipped: totalNewShipped,
      averageWeightMg: avgWeightMg,
      stadeAtExpedition: 'PL12',
      packingStartTime: packStart,
      packingEndTime: packEnd,
      numberBoxes: totalNewBoxes,
      boxVolumeLiters: 20,
      averageBoxTemperatureC: boxTempC,
      averageBoxPh: boxPh,
      packingDensityGPerL: computedDensityGPerL,
      transportVehicleType: 'Fast Vessel UNIMA-NAV-03',
      driverTransportRef: 'NAV-03',
    });
    setSelectedDispatchId(created.id);
    setShowNewModal(false);
  };

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-ocean-700">
            MIFOKO → Mahajamba Cold-Chain Logistics (§13)
          </span>
          <h2 className="text-lg font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <Ship className="w-5 h-5 text-ocean-600" />
            <span>{t.dispatch.title}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Multi-tank selection, colour-coded 20L boxes, 10h SLA boat arrival tracking & 100×150 mm Thermal Sticker.
          </p>
        </div>
        <div className="flex gap-2">
          {selectedDispatch && (
            <button
              onClick={() => setShowStickerModal(true)}
              className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4 text-ocean-600" />
              <span>100×150 mm Sticker</span>
            </button>
          )}
          <button
            onClick={() => setShowNewModal(true)}
            className="px-4 py-2 rounded-xl bg-ocean-600 hover:bg-ocean-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New Multi-Tank Expedition</span>
          </button>
        </div>
      </div>

      {/* Expedition Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {dispatches.map((d) => (
          <button
            key={d.id}
            onClick={() => setSelectedDispatchId(d.id)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-mono font-bold whitespace-nowrap ${
              selectedDispatch?.id === d.id
                ? 'bg-ocean-600 text-white border-ocean-600 shadow-2xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {d.id} · {d.destinationPondId || d.destinationFarm} ({d.status})
          </button>
        ))}
      </div>

      {selectedDispatch && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Details & Box Breakdown (20L Density) */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <span className="font-mono font-black text-base text-slate-900">{selectedDispatch.id}</span>
                <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-ocean-100 text-ocean-800">
                  {selectedDispatch.status}
                </span>
                <div className="text-xs text-slate-500 mt-0.5">
                  Batch <strong className="font-mono">{selectedDispatch.batchCode}</strong> → Pond{' '}
                  <strong className="font-mono">{selectedDispatch.destinationPondId || selectedDispatch.destinationFarm}</strong>
                </div>
              </div>
              <div className="text-right font-mono">
                <div className="text-lg font-black text-ocean-700">{formatCount(selectedDispatch.nbShipped)} PL</div>
                <div className="text-[11px] text-slate-500">
                  Avg {selectedDispatch.averageWeightMg} mg · {selectedDispatch.numberBoxes} boxes ({selectedDispatch.boxVolumeLiters || 20}L)
                </div>
              </div>
            </div>

            {/* Box Colour Lines Table */}
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Multi-Tank Box Colour Allocation & 20L Box-Level Density
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 text-[10px] font-extrabold uppercase text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="p-2.5">Source Tank</th>
                      <th className="p-2.5">Box Colour</th>
                      <th className="p-2.5">Boxes (20L)</th>
                      <th className="p-2.5">PL Shipped</th>
                      <th className="p-2.5">Animals / Box</th>
                      <th className="p-2.5">Animals / L</th>
                      <th className="p-2.5">Close Tank?</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(
                      selectedDispatch.tankLines || [
                        {
                          sourceTankId: selectedDispatch.sourceTankId,
                          batchCode: selectedDispatch.batchCode,
                          boxColour: 'Red',
                          boxCount: selectedDispatch.numberBoxes,
                          boxVolumeLiters: 20,
                          nbHarvested: selectedDispatch.nbHarvested,
                          nbShipped: selectedDispatch.nbShipped,
                          animalsPerBox: selectedDispatch.estimatedPlPerBox,
                          animalsPerLiter: Math.round(selectedDispatch.estimatedPlPerBox / 20),
                          closeTank: selectedDispatch.closeTank,
                        },
                      ]
                    ).map((l, idx) => (
                      <tr key={idx}>
                        <td className="p-2.5 font-mono font-bold text-slate-900">{l.sourceTankId}</td>
                        <td className="p-2.5 font-bold">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-slate-300"
                              style={{ backgroundColor: l.boxColour.toLowerCase() }}
                            />
                            {l.boxColour}
                          </span>
                        </td>
                        <td className="p-2.5 font-mono font-bold">{l.boxCount}</td>
                        <td className="p-2.5 font-mono font-bold text-ocean-700">{formatCount(l.nbShipped)}</td>
                        <td className="p-2.5 font-mono">{formatCount(l.animalsPerBox)} / bx</td>
                        <td className="p-2.5 font-mono">{formatCount(l.animalsPerLiter)} / L</td>
                        <td className="p-2.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${l.closeTank ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>
                            {l.closeTank ? 'Full Close' : 'Partial'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Cold Chain Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Packing Window</span>
                <div className="font-mono font-bold text-slate-900 mt-1">
                  {selectedDispatch.packingStartTime} → {selectedDispatch.packingEndTime}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Density (Limit &lt;10)</span>
                <div className={`font-mono font-bold mt-1 ${selectedDispatch.packingDensityGPerL >= 10 ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {selectedDispatch.packingDensityGPerL} g/L
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Box Water</span>
                <div className="font-mono font-bold text-slate-900 mt-1">
                  {selectedDispatch.averageBoxTemperatureC}°C · pH {selectedDispatch.averageBoxPh}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Boat Arrival</span>
                <div className="font-mono font-bold text-ocean-700 mt-1">
                  {selectedDispatch.boatArrivalTimestamp || 'At Sea (En route)'}
                </div>
              </div>
            </div>
          </div>

          {/* Right: 10h SLA, Boat Arrival & Dock Reconciliation */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs">
              <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-ocean-600" />
                <span>10-Hour SLA & Boat Arrival Check</span>
              </h4>
              <div className="p-3 rounded-xl bg-ocean-50 border border-ocean-200 space-y-2">
                <div className="flex justify-between font-mono font-bold text-ocean-900">
                  <span>Deadline (10h max):</span>
                  <span>{selectedDispatch.maxSlaDeadlineTime || selectedDispatch.slaDeadlineTimestamp}</span>
                </div>
                <div className="h-2 bg-white rounded-full overflow-hidden border border-ocean-200">
                  <div className="h-full bg-ocean-600" style={{ width: selectedDispatch.boatArrivalTimestamp ? '100%' : '58%' }} />
                </div>
              </div>

              {!selectedDispatch.boatArrivalTimestamp && (
                <div className="flex items-center gap-2 pt-1">
                  <input type="text" value={arrivalInput} onChange={(e) => setArrivalInput(e.target.value)} className="w-24 p-2 border rounded-lg font-mono font-bold" />
                  <button
                    onClick={() => logBoatArrival(selectedDispatch.id, `${selectedDispatch.date} ${arrivalInput}`)}
                    className="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold"
                  >
                    Log Boat Arrival
                  </button>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs">
              <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-emerald-600" />
                <span>{t.dispatch.reconciliation}</span>
              </h4>
              {selectedDispatch.status === 'ACCEPTED' || selectedDispatch.status === 'DISPUTED' ? (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-900">{selectedDispatch.status}</div>
                  <div className="font-mono text-slate-600">Farm Count: {formatCount(selectedDispatch.farmReceivedPl)} PL</div>
                  {selectedDispatch.disputeReason && <div className="text-rose-700 font-medium">{selectedDispatch.disputeReason}</div>}
                </div>
              ) : (
                <button
                  onClick={() => setShowReconcileModal(true)}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Open Dock Reconciliation</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Multi-Tank New Expedition Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <form onSubmit={handleCreateExpedition} className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full p-5 space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-slate-900 text-sm">Create Multi-Tank Expedition (MIFOKO_AAAA_XXXX)</h3>
              <button type="button" onClick={() => setShowNewModal(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="font-bold text-slate-700">Tank Lines & Box Colours (20L Boxes)</label>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedLines((prev) => [
                      ...prev,
                      { tankId: nurseryTanks[0]?.id || 'NU_01', boxColour: 'Blue', boxCount: 15, plShipped: 210000, closeTank: false },
                    ])
                  }
                  className="px-2.5 py-1 rounded-lg bg-ocean-50 text-ocean-700 font-bold"
                >
                  + Add Tank Line
                </button>
              </div>
              {selectedLines.map((line, i) => (
                <div key={i} className="grid grid-cols-5 gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200 items-center">
                  <select
                    value={line.tankId}
                    onChange={(e) => setSelectedLines((prev) => prev.map((x, idx) => (idx === i ? { ...x, tankId: e.target.value } : x)))}
                    className="p-1.5 border rounded-lg font-mono font-bold bg-white"
                  >
                    {nurseryTanks.map((nt) => <option key={nt.id} value={nt.id}>{nt.id}</option>)}
                  </select>
                  <select
                    value={line.boxColour}
                    onChange={(e) => setSelectedLines((prev) => prev.map((x, idx) => (idx === i ? { ...x, boxColour: e.target.value as any } : x)))}
                    className="p-1.5 border rounded-lg font-bold bg-white"
                  >
                    {BOX_COLOURS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input
                    type="number"
                    value={line.boxCount}
                    onChange={(e) => setSelectedLines((prev) => prev.map((x, idx) => (idx === i ? { ...x, boxCount: Number(e.target.value) } : x)))}
                    placeholder="Boxes"
                    className="p-1.5 border rounded-lg font-mono font-bold"
                  />
                  <input
                    type="number"
                    value={line.plShipped}
                    onChange={(e) => setSelectedLines((prev) => prev.map((x, idx) => (idx === i ? { ...x, plShipped: Number(e.target.value) } : x)))}
                    placeholder="PL Shipped"
                    className="p-1.5 border rounded-lg font-mono font-bold"
                  />
                  <label className="flex items-center gap-1 font-bold text-[11px]">
                    <input
                      type="checkbox"
                      checked={line.closeTank}
                      onChange={(e) => setSelectedLines((prev) => prev.map((x, idx) => (idx === i ? { ...x, closeTank: e.target.checked } : x)))}
                    />
                    Close
                  </label>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Destination Pond</label>
                <select value={destinationPondId} onChange={(e) => setDestinationPondId(e.target.value)} className="w-full p-2 border rounded-lg font-mono font-bold">
                  {farmPonds.map((p) => <option key={p.id} value={p.id}>{p.code} ({p.sectorId})</option>)}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Avg Weight (mg)</label>
                <input type="number" step="0.1" value={avgWeightMg} onChange={(e) => setAvgWeightMg(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Pack Start / End</label>
                <div className="flex gap-1">
                  <input type="text" value={packStart} onChange={(e) => setPackStart(e.target.value)} className="w-1/2 p-2 border rounded-lg font-mono" />
                  <input type="text" value={packEnd} onChange={(e) => setPackEnd(e.target.value)} className="w-1/2 p-2 border rounded-lg font-mono" />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Density (20L)</label>
                <div className="p-2 bg-ocean-50 rounded-lg font-mono font-bold text-ocean-800">{computedDensityGPerL} g/L</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Box Temp (°C)</label>
                <input type="number" step="0.1" value={boxTempC} onChange={(e) => setBoxTempC(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Box pH</label>
                <input type="number" step="0.05" value={boxPh} onChange={(e) => setBoxPh(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t">
              <button type="button" onClick={() => setShowNewModal(false)} className="px-4 py-2 border rounded-xl font-bold text-slate-600">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-ocean-600 text-white font-bold">Dispatch Multi-Tank Shipment</button>
            </div>
          </form>
        </div>
      )}

      {/* Dock Reconciliation Modal */}
      {showReconcileModal && selectedDispatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              reconcileDispatch(selectedDispatch.id, reconcileAction, actualReceivedCount, disputeNotes);
              setShowReconcileModal(false);
            }}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-5 space-y-4 text-xs"
          >
            <h4 className="font-bold text-slate-900 text-sm">Dock Reconciliation ({selectedDispatch.id})</h4>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Actual PL Counted on Dock</label>
              <input type="number" value={actualReceivedCount} onChange={(e) => setActualReceivedCount(Number(e.target.value))} className="w-full p-2 border rounded-lg font-mono font-bold" />
            </div>
            <div className="grid grid-cols-2 gap-2 font-bold">
              <button type="button" onClick={() => setReconcileAction('ACCEPT')} className={`py-2 rounded-xl border ${reconcileAction === 'ACCEPT' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50'}`}>Accept Count</button>
              <button type="button" onClick={() => setReconcileAction('DISPUTE')} className={`py-2 rounded-xl border ${reconcileAction === 'DISPUTE' ? 'bg-rose-600 text-white border-rose-600' : 'bg-slate-50'}`}>Log Dispute</button>
            </div>
            {reconcileAction === 'DISPUTE' && (
              <textarea required rows={2} value={disputeNotes} onChange={(e) => setDisputeNotes(e.target.value)} placeholder="Dispute variance notes..." className="w-full p-2 border border-rose-300 rounded-xl" />
            )}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowReconcileModal(false)} className="px-4 py-2 text-slate-600 font-bold">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-ocean-600 text-white font-bold">Confirm</button>
            </div>
          </form>
        </div>
      )}

      {selectedDispatch && (
        <ShippingStickerModal isOpen={showStickerModal} onClose={() => setShowStickerModal(false)} dispatch={selectedDispatch} />
      )}
    </div>
  );
};
