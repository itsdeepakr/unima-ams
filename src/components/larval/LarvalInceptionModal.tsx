// UNIMA Madagascar AMS
// Larval Inception & Nauplii Reception Modal (FRD §10, Nov 28)
// Container-first (T1..T4), GH1–GH4 free EL tanks filter, Split 1 container across EL tanks (-S1/-S2), Post-Lock Correction Requests

import React, { useMemo, useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { formatCount } from '../../utils/formatters';
import { Check, Lock, Plus, ShieldAlert, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (receptionId: string) => void;
}

export const LarvalInceptionModal: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
  const {
    tanks,
    naupliiContainers,
    larvalReceptions,
    correctionRequests,
    recordLarvalReception,
    submitCorrectionRequest,
    reviewCorrectionRequest,
    currentPersona,
    selectedDateStr,
  } = useMockStore();
  const { language } = useLanguage();

  const [tab, setTab] = useState<'RECEIVE' | 'CORRECTIONS'>('RECEIVE');
  const [selectedContainerId, setSelectedContainerId] = useState<'T1' | 'T2' | 'T3' | 'T4'>('T1');
  const [selectedGh, setSelectedGh] = useState<string>('ALL');
  const [splitMode, setSplitMode] = useState<boolean>(false);

  const freeElTanks = useMemo(
    () =>
      tanks.filter(
        (t) =>
          t.areaId === 'LARVAL' &&
          (selectedGh === 'ALL' || t.greenhouse === selectedGh) &&
          (t.status === 'DRY_OUT' || t.stockCount === 0)
      ),
    [tanks, selectedGh]
  );

  const activeElTanks = useMemo(
    () => tanks.filter((t) => t.areaId === 'LARVAL' && (selectedGh === 'ALL' || t.greenhouse === selectedGh)),
    [tanks, selectedGh]
  );

  const container = naupliiContainers.find((c) => c.id === selectedContainerId) || naupliiContainers[0];
  const [destTank1, setDestTank1] = useState<string>(freeElTanks[0]?.id || 'EL_04');
  const [destTank2, setDestTank2] = useState<string>(freeElTanks[1]?.id || 'EL_15');
  const [count1, setCount1] = useState<number>(Math.round((container?.remainingNauplii || 1400000) / (splitMode ? 2 : 1)));
  const [count2, setCount2] = useState<number>(Math.round((container?.remainingNauplii || 1400000) / 2));
  const [malformAntennas, setMalformAntennas] = useState<number>(0.8);
  const [malformBody, setMalformBody] = useState<number>(0.4);
  const [observations, setObservations] = useState<string>('Vigorous positive phototaxis from container.');

  // Correction form
  const [corrReceptionId, setCorrReceptionId] = useState<string>(larvalReceptions[0]?.id || '');
  const [corrNewValue, setCorrNewValue] = useState<number>(2850000);
  const [corrReason, setCorrReason] = useState<string>('');
  const [toast, setToast] = useState<string | null>(null);

  if (!isOpen) return null;

  const totalMalform = Math.round((malformAntennas + malformBody) * 100) / 100;

  const handleSubmitReception = (e: React.FormEvent) => {
    e.preventDefault();
    if (!container) return;
    const malTypes = [
      { typeName: 'Appendage / Antenna', percentage: malformAntennas },
      { typeName: 'Body / Rostrum', percentage: malformBody },
    ];
    const rec = recordLarvalReception({
      sourceContainerId: container.id,
      sourceContainerRef: container.batchRef,
      sourceTankId: container.sourceNiiTubs.join('+'),
      destinationTankId: destTank1,
      splitSuffix: splitMode ? '-S1' : undefined,
      naupliiSentCount: count1,
      ageDays: 1,
      productionStage: 'Larvaire',
      stade: 'Nii',
      quality: container.quality,
      malformationTypes: malTypes,
      lockedBaselineNaupliiInput: count1,
      observations,
      receivedBy: currentPersona.name,
    });

    if (splitMode && destTank2 && destTank2 !== destTank1) {
      recordLarvalReception({
        sourceContainerId: container.id,
        sourceContainerRef: container.batchRef,
        sourceTankId: container.sourceNiiTubs.join('+'),
        destinationTankId: destTank2,
        splitSuffix: '-S2',
        naupliiSentCount: count2,
        ageDays: 1,
        productionStage: 'Larvaire',
        stade: 'Nii',
        quality: container.quality,
        malformationTypes: malTypes,
        lockedBaselineNaupliiInput: count2,
        observations: `${observations} (Split S2)`,
        receivedBy: currentPersona.name,
      });
    }

    setToast(`Locked Nb Nii stocked in ${splitMode ? `${destTank1} (-S1) & ${destTank2} (-S2)` : destTank1}`);
    if (onSuccess) onSuccess(rec.id);
    setTimeout(onClose, 800);
  };

  const handleRequestCorrection = (e: React.FormEvent) => {
    e.preventDefault();
    const rec = larvalReceptions.find((r) => r.id === (corrReceptionId || larvalReceptions[0]?.id));
    if (!rec || !corrReason.trim()) return;
    submitCorrectionRequest({
      receptionId: rec.id,
      batchCode: rec.traceabilityCode,
      tankId: rec.destinationTankId,
      previousValue: rec.lockedBaselineNaupliiInput,
      requestedValue: corrNewValue,
      reason: corrReason,
      requestedBy: currentPersona.name,
    });
    setToast('Baseline correction request submitted for Supervisor / Admin approval.');
    setCorrReason('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-4 sm:p-5 bg-gradient-to-r from-ocean-50 to-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-black text-slate-900 text-base">
              {language === 'en' ? 'Larvae Reception from Nii Containers (T1–T4)' : 'Réception Larvaire depuis Conteneurs (T1–T4)'}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'en'
                ? 'Select container, filter free GH1–GH4 EL tanks, optionally split -S1/-S2, and lock baseline'
                : 'Sélectionner conteneur, filtrer bacs EL disponibles, diviser -S1/-S2 si besoin'}
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200/70"><X className="w-4 h-4" /></button>
        </div>

        <div className="px-5 pt-3 flex gap-2 border-b border-slate-100">
          <button onClick={() => setTab('RECEIVE')} className={`pb-2.5 text-xs font-bold border-b-2 ${tab === 'RECEIVE' ? 'border-ocean-600 text-ocean-700' : 'border-transparent text-slate-500'}`}>
            New Container Stocking
          </button>
          <button onClick={() => setTab('CORRECTIONS')} className={`pb-2.5 text-xs font-bold border-b-2 ${tab === 'CORRECTIONS' ? 'border-amber-600 text-amber-800' : 'border-transparent text-slate-500'}`}>
            Locked Baseline Correction Requests ({correctionRequests.length})
          </button>
        </div>

        {toast && (
          <div className="mx-5 mt-3 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>{toast}</span>
          </div>
        )}

        {tab === 'RECEIVE' ? (
          <form onSubmit={handleSubmitReception} className="p-5 space-y-4 text-xs">
            {/* Step 1: Container Selection */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">1. Source Nauplii Container (T1–T4)</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {naupliiContainers.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedContainerId(c.id);
                      setCount1(splitMode ? Math.round(c.remainingNauplii / 2) : c.remainingNauplii);
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      selectedContainerId === c.id ? 'border-ocean-600 bg-ocean-50 ring-1 ring-ocean-300' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="font-mono font-black text-slate-900">{c.id} · {c.quality === 'LABEL_ROUGE' ? 'LR' : c.quality}</div>
                    <div className="text-[10px] font-mono text-slate-500 truncate">{c.batchRef}</div>
                    <div className="text-[11px] font-bold text-ocean-700 mt-1">{formatCount(c.remainingNauplii)} Nii</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Filter GH & Destination EL Tank(s) */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-700">2. Destination EL Tanks:</span>
                  {['ALL', 'GH1', 'GH2', 'GH3', 'GH4'].map((gh) => (
                    <button
                      key={gh}
                      type="button"
                      onClick={() => setSelectedGh(gh)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${selectedGh === gh ? 'bg-ocean-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}
                    >
                      {gh}
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-1.5 font-bold text-ocean-800 cursor-pointer">
                  <input type="checkbox" checked={splitMode} onChange={(e) => setSplitMode(e.target.checked)} />
                  <span>Split 1 Container (-S1 / -S2)</span>
                </label>
              </div>

              <div className={`grid ${splitMode ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'} gap-3`}>
                <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-800">{splitMode ? 'Destination 1 (-S1)' : 'Destination Tank'}</div>
                  <select value={destTank1} onChange={(e) => setDestTank1(e.target.value)} className="w-full p-2 border rounded-lg font-mono font-bold">
                    {(freeElTanks.length > 0 ? freeElTanks : activeElTanks).map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.id} ({t.greenhouse || 'GH'} · {t.status === 'DRY_OUT' || t.stockCount === 0 ? 'Free' : `${formatCount(t.stockCount)} occupied`})
                      </option>
                    ))}
                  </select>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Locked Nb Nii Stocked *</label>
                    <input type="number" value={count1} onChange={(e) => setCount1(Number(e.target.value))} className="w-full p-2 border rounded-lg font-mono font-bold text-ocean-800" />
                  </div>
                </div>

                {splitMode && (
                  <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
                    <div className="font-bold text-slate-800">Destination 2 (-S2)</div>
                    <select value={destTank2} onChange={(e) => setDestTank2(e.target.value)} className="w-full p-2 border rounded-lg font-mono font-bold">
                      {(freeElTanks.length > 0 ? freeElTanks : activeElTanks).map((t) => (
                        <option key={t.id} value={t.id}>{t.id} ({t.greenhouse || 'GH'})</option>
                      ))}
                    </select>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Locked Nb Nii Stocked (-S2) *</label>
                      <input type="number" value={count2} onChange={(e) => setCount2(Number(e.target.value))} className="w-full p-2 border rounded-lg font-mono font-bold text-ocean-800" />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Step 3: Malformation Breakdown */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Antenna Malform. %</label>
                <input type="number" step="0.1" value={malformAntennas} onChange={(e) => setMalformAntennas(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Body Malform. %</label>
                <input type="number" step="0.1" value={malformBody} onChange={(e) => setMalformBody(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Total Malform. %</label>
                <div className="p-2 bg-slate-100 rounded-lg font-mono font-black text-slate-800">{totalMalform}%</div>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-600 mb-1">Reception Observations</label>
              <input type="text" value={observations} onChange={(e) => setObservations(e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg" />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-ocean-600 hover:bg-ocean-700 text-white font-bold flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                <span>Commit & Lock Nb Nii Stocked ({selectedDateStr})</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="p-5 space-y-4 text-xs">
            <form onSubmit={handleRequestCorrection} className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-3">
              <div className="font-bold text-amber-900 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <span>Request Correction to Locked Baseline (Nb Nii Stocked)</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select value={corrReceptionId || larvalReceptions[0]?.id || ''} onChange={(e) => setCorrReceptionId(e.target.value)} className="p-2 border rounded-lg bg-white font-mono font-bold">
                  {larvalReceptions.map((r) => (
                    <option key={r.id} value={r.id}>{r.traceabilityCode} ({r.destinationTankId} · {formatCount(r.lockedBaselineNaupliiInput)})</option>
                  ))}
                </select>
                <input type="number" value={corrNewValue} onChange={(e) => setCorrNewValue(Number(e.target.value))} placeholder="Corrected Nb Nii..." className="p-2 border rounded-lg bg-white font-mono font-bold" />
              </div>
              <input type="text" required value={corrReason} onChange={(e) => setCorrReason(e.target.value)} placeholder="Mandatory audit justification for recount..." className="w-full p-2 border rounded-lg bg-white" />
              <button type="submit" className="px-4 py-2 rounded-xl bg-amber-600 text-white font-bold">Submit Correction Request</button>
            </form>

            <div className="space-y-2">
              {correctionRequests.map((req) => (
                <div key={req.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
                  <div>
                    <div className="font-mono font-bold text-slate-900">{req.batchCode} ({req.tankId})</div>
                    <div className="text-slate-600">
                      {formatCount(req.previousValue)} → <strong>{formatCount(req.requestedValue)}</strong> · {req.reason}
                    </div>
                  </div>
                  {req.status === 'PENDING' ? (
                    <div className="flex gap-1.5">
                      <button onClick={() => reviewCorrectionRequest(req.id, true)} className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg font-bold">Approve</button>
                      <button onClick={() => reviewCorrectionRequest(req.id, false)} className="px-2.5 py-1 bg-rose-600 text-white rounded-lg font-bold">Reject</button>
                    </div>
                  ) : (
                    <span className="px-2 py-0.5 rounded bg-white border font-bold">{req.status}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
