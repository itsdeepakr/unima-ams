// UNIMA Madagascar AMS
// Operations Suite: Inventory & Storerooms (FEFO, Quarantine, Goods Receipt QR, Stock Count),
// Equipment -> Aerators (Inventory + Pond SVG Placement), Cleaning, Incidents & Shift Handover (FRD §14, §16)

import React, { useEffect, useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { StoreroomId } from '../../types/aquaculture';
import { getFefoAvailableLots } from '../../utils/fieldRules';
import { formatNumber } from '../../utils/formatters';
import {
  AlertTriangle,
  Boxes,
  Check,
  ClipboardCheck,
  Fan,
  FilePlus,
  Lock,
  QrCode,
  ShieldAlert,
  Sparkles,
  Wrench,
} from 'lucide-react';

interface Props {
  initialSubTab?: string;
}

const STOREROOMS: { id: 'ALL' | StoreroomId; label: string }[] = [
  { id: 'ALL', label: 'All Storerooms' },
  { id: 'COLD_ROOM', label: 'Cold Room (Squid)' },
  { id: 'DRY_STORE', label: 'Dry Store (Pellets)' },
  { id: 'CHEMICAL_STORE', label: 'Chemical Store' },
  { id: 'LARVAE_STORE', label: 'Larvae Store (Cysts)' },
  { id: 'FARM_STORE', label: 'Farm Store (Intrants)' },
];

export const InventoryStoreroomsView: React.FC<Props> = ({ initialSubTab }) => {
  const {
    inventory,
    goodsReceipts,
    stockCounts,
    aerators,
    farmPonds,
    cleaningTasks,
    equipmentIncidents,
    shiftHandovers,
    toggleLotQuarantine,
    recordGoodsReceipt,
    recordStockCount,
    updateAeratorStatus,
    completeCleaningTask,
    resolveEquipmentIncident,
    addShiftHandover,
    selectedDateStr,
    currentPersona,
  } = useMockStore();
  const { language } = useLanguage();

  const [tab, setTab] = useState<'STORES' | 'GOODS_RECEIPT' | 'STOCK_COUNT' | 'AERATORS' | 'SHIFT_LOGS'>(
    initialSubTab === 'AERATORS' ? 'AERATORS' : 'STORES'
  );
  const [storeFilter, setStoreFilter] = useState<'ALL' | StoreroomId>('ALL');
  const [selectedPondForAer, setSelectedPondForAer] = useState<string>('G07B');

  // Goods Receipt Form
  const [grItemId, setGrItemId] = useState<string>(inventory[0]?.id || 'INV-CALAMAR');
  const [grLotCode, setGrLotCode] = useState<string>('LOT-NEW-26C');
  const [grSupplier, setGrSupplier] = useState<string>('INVE Aquaculture');
  const [grStore, setGrStore] = useState<StoreroomId>('DRY_STORE');
  const [grQty, setGrQty] = useState<number>(50);
  const [grExpiry, setGrExpiry] = useState<string>('2027-09-30');
  const [grQuarantine, setGrQuarantine] = useState<boolean>(true);

  // Stock Count Form
  const [scItemId, setScItemId] = useState<string>(inventory[0]?.id || 'INV-CALAMAR');
  const [scLotCode, setScLotCode] = useState<string>(inventory[0]?.lots[0]?.lotCode || '2027/08');
  const [scCountedQty, setScCountedQty] = useState<number>(148.5);
  const [scReason, setScReason] = useState<string>('Cycle count adjustment');

  // Shift Handover Form
  const [hoSummary, setHoSummary] = useState<string>('');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (initialSubTab === 'AERATORS') setTab('AERATORS');
    else if (initialSubTab === 'STORES') setTab('STORES');
  }, [initialSubTab]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const filteredInventory = inventory.filter((item) => {
    if (storeFilter === 'ALL') return true;
    return (item.storeroomId || 'DRY_STORE') === storeFilter || item.lots.some((l) => l.storeroomId === storeFilter);
  });

  const handleGoodsReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    const targetItem = inventory.find((i) => i.id === grItemId);
    recordGoodsReceipt({
      itemId: grItemId,
      itemName: targetItem?.name || grItemId,
      lotCode: grLotCode,
      supplier: grSupplier,
      storeroomId: grStore,
      quantityReceived: grQty,
      unit: targetItem?.unit || 'kg',
      expiryDate: grExpiry,
      quarantinedOnArrival: grQuarantine,
      receivedBy: currentPersona.name,
    });
    notify(`Goods Receipt ${grLotCode} recorded with QR label (${grQuarantine ? 'Quarantined' : 'Available FEFO'})`);
  };

  const handleStockCount = (e: React.FormEvent) => {
    e.preventDefault();
    recordStockCount(scItemId, scLotCode, scCountedQty, scReason, 'DRY_STORE');
    notify(`Cycle count saved & reconciled for lot ${scLotCode}`);
  };

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-ocean-700">
            MIFOKO & Mahajamba Operations (§14, §16)
          </span>
          <h2 className="text-lg font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <Boxes className="w-5 h-5 text-ocean-600" />
            <span>
              {language === 'en' ? 'Inventory, FEFO Storerooms, Aerators & Shift Ops' : 'Stocks FEFO, Magasins, Aérateurs & Quart'}
            </span>
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
          {[
            { id: 'STORES', label: 'Storerooms & FEFO' },
            { id: 'GOODS_RECEIPT', label: 'Goods Receipt + QR' },
            { id: 'STOCK_COUNT', label: 'Stock Count' },
            { id: 'AERATORS', label: 'Equipment · Aerators' },
            { id: 'SHIFT_LOGS', label: 'Cleaning, Incidents & Handover' },
          ].map((x) => (
            <button
              key={x.id}
              onClick={() => setTab(x.id as any)}
              className={`px-3 py-1.5 rounded-lg ${tab === x.id ? 'bg-white text-ocean-700 shadow-2xs' : 'text-slate-600'}`}
            >
              {x.label}
            </button>
          ))}
        </div>
      </div>

      {toast && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {/* TAB 1: STOREROOMS & FEFO RANKING + QUARANTINE */}
      {tab === 'STORES' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {STOREROOMS.map((s) => (
              <button
                key={s.id}
                onClick={() => setStoreFilter(s.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                  storeFilter === s.id ? 'bg-ocean-600 text-white border-ocean-600' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredInventory.map((item) => {
              const fefoFirst = getFefoAvailableLots(item, selectedDateStr)[0];
              const isLow = item.availableQuantity <= item.minThreshold;
              return (
                <div key={item.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-mono text-[10px] font-bold">{item.code}</span>
                        <h4 className="font-bold text-slate-900 text-sm">{item.name}</h4>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {item.category} · FEFO Next: <strong className="font-mono text-emerald-700">{fefoFirst?.lotCode || 'No active lot'}</strong>
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`font-mono font-black text-base ${isLow ? 'text-rose-600' : 'text-ocean-700'}`}>
                        {formatNumber(item.availableQuantity, 1)} {item.unit}
                      </span>
                      {isLow && <span className="block text-[10px] font-bold text-rose-600">Below Min ({item.minThreshold})</span>}
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    {[...item.lots]
                      .sort((a, b) => (a.expiryDate || '').localeCompare(b.expiryDate || ''))
                      .map((lot) => {
                        const lotStatus = lot.status || 'AVAILABLE';
                        const isQuarantined = lotStatus === 'QUARANTINE' || lotStatus === 'HOLD';
                        const isNextFefo = fefoFirst?.lotCode === lot.lotCode;
                        return (
                          <div
                            key={lot.lotCode}
                            className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                              isQuarantined
                                ? 'bg-amber-50 border-amber-200'
                                : isNextFefo
                                ? 'bg-emerald-50/70 border-emerald-200'
                                : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono font-bold text-slate-900">{lot.lotCode}</span>
                                {isNextFefo && <span className="px-1.5 py-0.5 bg-emerald-600 text-white text-[9px] font-black rounded">FEFO #1</span>}
                                {isQuarantined && <span className="px-1.5 py-0.5 bg-amber-600 text-white text-[9px] font-black rounded">{lotStatus}</span>}
                              </div>
                              <div className="text-[10px] text-slate-500">Exp: {lot.expiryDate} · {lot.supplier}</div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-slate-800">{formatNumber(lot.remainingQuantity, 1)} {lot.unit}</span>
                              <button
                                onClick={() => toggleLotQuarantine(item.id, lot.lotCode, isQuarantined ? 'AVAILABLE' : 'QUARANTINE', 'QA Hold Toggle')}
                                className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-[10px] font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-1"
                              >
                                <Lock className="w-3 h-3" />
                                {isQuarantined ? 'Release' : 'Hold'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: GOODS RECEIPT WITH QR LABEL */}
      {tab === 'GOODS_RECEIPT' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
          <form onSubmit={handleGoodsReceipt} className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <FilePlus className="w-4 h-4 text-ocean-600" />
              <span>Log Supplier Goods Receipt & Generate QR Label</span>
            </h3>
            <select value={grItemId} onChange={(e) => setGrItemId(e.target.value)} className="w-full p-2 border rounded-xl font-bold bg-slate-50">
              {inventory.map((i) => <option key={i.id} value={i.id}>{i.code} — {i.name}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2.5">
              <input type="text" required value={grLotCode} onChange={(e) => setGrLotCode(e.target.value)} placeholder="Lot Code" className="p-2 border rounded-lg font-mono font-bold" />
              <input type="text" required value={grSupplier} onChange={(e) => setGrSupplier(e.target.value)} placeholder="Supplier" className="p-2 border rounded-lg" />
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <select value={grStore} onChange={(e) => setGrStore(e.target.value as StoreroomId)} className="p-2 border rounded-lg font-bold">
                {STOREROOMS.filter((s) => s.id !== 'ALL').map((s) => <option key={s.id} value={s.id}>{s.id}</option>)}
              </select>
              <input type="number" step="0.1" value={grQty} onChange={(e) => setGrQty(Number(e.target.value))} className="p-2 border rounded-lg font-bold" />
              <input type="date" value={grExpiry} onChange={(e) => setGrExpiry(e.target.value)} className="p-2 border rounded-lg" />
            </div>
            <label className="flex items-center gap-2 font-bold text-amber-800 cursor-pointer">
              <input type="checkbox" checked={grQuarantine} onChange={(e) => setGrQuarantine(e.target.checked)} />
              <span>Place in QA Quarantine until lab check passes</span>
            </label>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-ocean-600 text-white font-bold flex items-center justify-center gap-1.5">
              <QrCode className="w-4 h-4" />
              <span>Receive Lot & Print QR Label</span>
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h4 className="font-bold text-slate-900 text-sm">Recent Goods Receipts & Printed QR Tags</h4>
            <div className="divide-y divide-slate-100">
              {goodsReceipts.map((gr) => (
                <div key={gr.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-mono font-bold text-slate-900">{gr.lotCode} · {gr.itemName}</div>
                    <div className="text-[11px] text-slate-500">{gr.supplier} → {gr.storeroomId} · Exp {gr.expiryDate}</div>
                  </div>
                  <div className="text-right font-mono">
                    <span className="font-bold text-ocean-700">{gr.quantityReceived} {gr.unit}</span>
                    <span className="block text-[10px] text-emerald-700 font-bold">QR Printed ✓</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: STOCK COUNT RECONCILIATION */}
      {tab === 'STOCK_COUNT' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
          <form onSubmit={handleStockCount} className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-ocean-600" />
              <span>Physical Cycle Stock Count</span>
            </h3>
            <select
              value={scItemId}
              onChange={(e) => {
                setScItemId(e.target.value);
                const firstLot = inventory.find((x) => x.id === e.target.value)?.lots[0]?.lotCode || '';
                setScLotCode(firstLot);
              }}
              className="w-full p-2 border rounded-xl font-bold bg-slate-50"
            >
              {inventory.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2.5">
              <input type="text" value={scLotCode} onChange={(e) => setScLotCode(e.target.value)} className="p-2 border rounded-lg font-mono font-bold" />
              <input type="number" step="0.1" value={scCountedQty} onChange={(e) => setScCountedQty(Number(e.target.value))} className="p-2 border rounded-lg font-mono font-bold" />
            </div>
            <input type="text" required value={scReason} onChange={(e) => setScReason(e.target.value)} placeholder="Variance reason..." className="w-full p-2 border rounded-lg" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-ocean-600 text-white font-bold">Commit Count & Variance</button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h4 className="font-bold text-slate-900 text-sm">Audited Stock Count Variances</h4>
            {stockCounts.map((sc) => (
              <div key={sc.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center">
                <div>
                  <div className="font-mono font-bold text-slate-900">{sc.lotCode} ({sc.date})</div>
                  <div className="text-slate-500">{sc.reason} · by {sc.countedBy}</div>
                </div>
                <div className="text-right font-mono">
                  <div>Sys {sc.systemQty} → Count {sc.countedQty}</div>
                  <span className={`font-bold ${sc.varianceQty < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                    Var: {sc.varianceQty > 0 ? '+' : ''}{sc.varianceQty}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: EQUIPMENT -> AERATORS INVENTORY + INTERACTIVE POND PLACEMENT SVG (fa-aerators) */}
      {tab === 'AERATORS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Fan className="w-4 h-4 text-ocean-600" />
                <span>Interactive Pond Aerator Placement SVG ({selectedPondForAer})</span>
              </h3>
              <select value={selectedPondForAer} onChange={(e) => setSelectedPondForAer(e.target.value)} className="p-1.5 border rounded-lg font-mono font-bold bg-slate-50">
                {farmPonds.map((p) => <option key={p.id} value={p.id}>{p.code}</option>)}
              </select>
            </div>

            <svg viewBox="0 0 400 220" className="w-full rounded-xl border border-slate-200 bg-sky-50/40">
              <rect x="30" y="25" width="340" height="170" rx="16" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
              <text x="45" y="48" fontSize="13" fontWeight="800" fill="#0c4a6e">Pond {selectedPondForAer} · Paddlewheel Layout</text>
              {aerators
                .filter((a) => a.assignedPondId === selectedPondForAer)
                .map((a) => {
                  const cx = 30 + ((a.svgX || 50) / 100) * 340;
                  const cy = 25 + ((a.svgY || 50) / 100) * 170;
                  const fill = a.status === 'RUNNING' ? '#10b981' : a.status === 'MAINTENANCE' ? '#ef4444' : '#f59e0b';
                  return (
                    <g key={a.id}>
                      <circle cx={cx} cy={cy} r="18" fill={fill} fillOpacity="0.2" stroke={fill} strokeWidth="2" />
                      <circle cx={cx} cy={cy} r="7" fill={fill} />
                      <text x={cx} y={cy + 26} fontSize="10" fontWeight="700" textAnchor="middle" fill="#0f172a">
                        {a.id} ({a.status})
                      </text>
                    </g>
                  );
                })}
            </svg>
          </div>

          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
            <h4 className="font-bold text-slate-900 text-sm">Aerator Serial Registry ({aerators.length} units)</h4>
            {aerators.map((a) => (
              <div key={a.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                <div>
                  <div className="font-mono font-bold text-slate-900">{a.id} · {a.serialNumber}</div>
                  <div className="text-[11px] text-slate-500">
                    {a.model} · Pond: <strong>{a.assignedPondId || 'Storeroom'}</strong> ({a.positionLabel || 'Spare'})
                  </div>
                </div>
                <select
                  value={a.status}
                  onChange={(e) => updateAeratorStatus(a.id, e.target.value as any, a.assignedPondId)}
                  className={`p-1.5 rounded-lg border font-bold text-[11px] ${
                    a.status === 'RUNNING' ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : a.status === 'MAINTENANCE' ? 'bg-rose-50 text-rose-800 border-rose-300' : 'bg-white'
                  }`}
                >
                  <option value="RUNNING">RUNNING</option>
                  <option value="STANDBY">STANDBY</option>
                  <option value="MAINTENANCE">MAINTENANCE</option>
                  <option value="STOREROOM">STOREROOM</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: CLEANING SCHEDULE, EQUIPMENT INCIDENTS & SHIFT HANDOVER (§16) */}
      {tab === 'SHIFT_LOGS' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 text-xs">
          {/* Cleaning Schedule */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-ocean-600" /> Cleaning & Biosecurity (§16.1)
            </h4>
            {cleaningTasks.map((c) => (
              <div key={c.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between font-bold">
                  <span>{c.areaOrUnit}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${c.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' : c.status === 'OVERDUE' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>{c.status}</span>
                </div>
                <p className="text-slate-600">{language === 'en' ? c.taskEn : c.taskFr}</p>
                {c.status !== 'COMPLETED' && (
                  <button onClick={() => completeCleaningTask(c.id)} className="px-3 py-1 rounded-lg bg-ocean-600 text-white font-bold text-[11px]">
                    Mark Done
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Equipment Incidents */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <Wrench className="w-4 h-4 text-rose-600" /> Equipment Incidents (§16.2)
            </h4>
            {equipmentIncidents.map((inc) => (
              <div key={inc.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between font-bold">
                  <span>{inc.equipmentName} ({inc.unitId})</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${inc.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>{inc.status}</span>
                </div>
                <p className="text-slate-600">{inc.description}</p>
                {inc.status !== 'RESOLVED' && (
                  <button onClick={() => resolveEquipmentIncident(inc.id)} className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px]">
                    Resolve Incident
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Shift Handover */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-indigo-600" /> Shift Handover Notes (§16.3)
            </h4>
            <div className="space-y-2">
              {shiftHandovers.map((h) => (
                <div key={h.id} className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-200 space-y-1">
                  <div className="font-bold text-indigo-950">{h.shift} · {h.fromUser} → {h.toUser || 'Incoming Shift'}</div>
                  <p className="text-slate-700">{h.summary}</p>
                </div>
              ))}
            </div>
            <div className="pt-2 space-y-2">
              <textarea
                rows={2}
                value={hoSummary}
                onChange={(e) => setHoSummary(e.target.value)}
                placeholder="Write outgoing shift handover summary..."
                className="w-full p-2 border border-slate-200 rounded-xl"
              />
              <button
                onClick={() => {
                  if (!hoSummary.trim()) return;
                  addShiftHandover({
                    date: selectedDateStr,
                    shift: 'AFTERNOON',
                    departmentId: 'BROODSTOCK',
                    fromUser: currentPersona.name,
                    summary: hoSummary,
                    openAlertsCount: 2,
                    signedOff: true,
                  });
                  setHoSummary('');
                  notify('Shift handover signed off.');
                }}
                className="w-full py-2 rounded-xl bg-indigo-600 text-white font-bold"
              >
                Sign Off Shift Handover
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
