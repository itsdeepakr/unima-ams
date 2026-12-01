// UNIMA Madagascar AMS
// Broodstock 3-Pane Tank Board Workspace (FRD §5, §9.1 — web-tank-board, tank-obs, tank-discard)
// Left: P_1.1–1.2 & BM_1.1–2.8 selector | Center: M/F Roster + Lost-Tag Pool | Right: Transfer, Discard, Bulk Obs, Close Tank

import React, { useMemo, useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { ANIMAL_WELFARE_CATALOG, AnimalWelfareCode, BroodstockIndividual } from '../../types/aquaculture';
import { formatNumber } from '../../utils/formatters';
import {
  AlertTriangle,
  ArrowRightLeft,
  Check,
  Edit3,
  Lock,
  ShieldAlert,
  Tag,
  Trash2,
  X,
} from 'lucide-react';

interface Props {
  onSelectForSpawning?: (femaleId?: string) => void;
}

export const BroodstockTankBoard: React.FC<Props> = ({ onSelectForSpawning }) => {
  const {
    tanks,
    females,
    masterData,
    transferBroodstockIndividuals,
    discardFemaleWithReason,
    retagUntaggedFemale,
    bulkEditWelfareObservations,
    setTankStatusWithGuard,
  } = useMockStore();
  const { language } = useLanguage();

  const bsTanks = useMemo(
    () => tanks.filter((t) => t.areaId === 'PREPARATION' || t.areaId === 'MATURATION'),
    [tanks]
  );
  const [selectedTankId, setSelectedTankId] = useState<string>(bsTanks[2]?.id || 'BM_1.1');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [transferDestId, setTransferDestId] = useState<string>('BM_1.4');

  // Modals
  const [showDiscardModal, setShowDiscardModal] = useState<boolean>(false);
  const [discardReason, setDiscardReason] = useState<string>('Post-reproductive senescence / low fecundity');
  const [showObsModal, setShowObsModal] = useState<boolean>(false);
  const [obsMode, setObsMode] = useState<'ADD' | 'REPLACE' | 'REMOVE'>('ADD');
  const [obsCodes, setObsCodes] = useState<AnimalWelfareCode[]>(['Bg']);
  const [retagTarget, setRetagTarget] = useState<BroodstockIndividual | null>(null);
  const [newRingColor, setNewRingColor] = useState<string>('Ro');
  const [newRingNum, setNewRingNum] = useState<string>('0041');
  const [showCloseModal, setShowCloseModal] = useState<boolean>(false);
  const [closeReason, setCloseReason] = useState<string>('');
  const [toast, setToast] = useState<string | null>(null);

  const selectedTank = bsTanks.find((t) => t.id === selectedTankId) || bsTanks[0];
  const tankAnimals = useMemo(
    () => females.filter((f) => f.currentTankId === selectedTankId && f.status !== 'CULLED' && f.status !== 'MORTALITY'),
    [females, selectedTankId]
  );
  const taggedAnimals = tankAnimals.filter((f) => !f.isUntagged);
  const untaggedPool = tankAnimals.filter((f) => f.isUntagged);

  const discardReasons = masterData.filter((m) => m.category === 'DISCARD_REASON' && m.active);
  const eyetagColors = masterData.filter((m) => m.category === 'EYETAG_COLOR' && m.active);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  // Check density guard on destination tank (< 0.5 kg/m³ recommended)
  const destTank = bsTanks.find((t) => t.id === transferDestId);
  const destProjectedKg =
    (destTank?.biomassKg || 0) +
    selectedIds.reduce((acc, id) => acc + (females.find((f) => f.id === id)?.averageWeightGrams || 95) / 1000, 0);
  const destProjectedDensity = destTank ? destProjectedKg / destTank.volumeM3 : 0;
  const densityOverLimit = destProjectedDensity > 0.5;

  const handleTransfer = () => {
    if (selectedIds.length === 0 || !transferDestId || transferDestId === selectedTankId) return;
    transferBroodstockIndividuals(selectedIds, transferDestId);
    notify(
      language === 'en'
        ? `Transferred ${selectedIds.length} individual(s) to ${transferDestId}`
        : `${selectedIds.length} individu(s) transféré(s) vers ${transferDestId}`
    );
    setSelectedIds([]);
  };

  const handleBulkObs = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) return;
    bulkEditWelfareObservations(selectedIds, obsMode, obsCodes);
    setShowObsModal(false);
    notify(
      language === 'en'
        ? `Updated clinical codes (${obsMode}) for ${selectedIds.length} animals`
        : `Observations mises à jour (${obsMode}) pour ${selectedIds.length} animaux`
    );
  };

  const handleConfirmDiscard = (e: React.FormEvent) => {
    e.preventDefault();
    selectedIds.forEach((id) => discardFemaleWithReason(id, discardReason));
    notify(
      language === 'en'
        ? `Discarded ${selectedIds.length} female(s); eyetags released back to tag pool`
        : `${selectedIds.length} génitrice(s) réformée(s) ; bagues libérées`
    );
    setSelectedIds([]);
    setShowDiscardModal(false);
  };

  const handleRetag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!retagTarget) return;
    retagUntaggedFemale(retagTarget.id, newRingColor, newRingNum);
    notify(`Re-tagged lost-tag animal as ${newRingColor}-${newRingNum}`);
    setRetagTarget(null);
  };

  return (
    <div className="space-y-4">
      {toast && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {/* 3-Pane Responsive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* PANE 1: Storage P_1.1-1.2 & Maturation BM_1.1-2.8 Selector */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
              {language === 'en' ? 'Broodstock Tanks (18)' : 'Bacs Géniteurs (18)'}
            </h3>
            <span className="text-[10px] font-mono font-bold text-ocean-700 bg-ocean-50 px-2 py-0.5 rounded">
              P_1 + BM_1/2
            </span>
          </div>

          <div className="space-y-1.5 max-h-[560px] overflow-y-auto pr-1">
            {bsTanks.map((t) => {
              const isSel = t.id === selectedTankId;
              const kgM3 = t.volumeM3 > 0 ? ((t.biomassKg || 0) / t.volumeM3).toFixed(2) : '0.00';
              const tankUntagged = females.filter((f) => f.currentTankId === t.id && f.isUntagged && f.status === 'ACTIVE').length;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setSelectedTankId(t.id);
                    setSelectedIds([]);
                  }}
                  className={`w-full p-2.5 rounded-xl border text-left transition-all ${
                    isSel ? 'bg-ocean-50 border-ocean-500 shadow-2xs' : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100/70'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-black text-xs text-slate-900">{t.shortCode}</span>
                    <div className="flex items-center gap-1">
                      {tankUntagged > 0 && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-800">
                          Untagged ({tankUntagged})
                        </span>
                      )}
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          t.waterSystem === 'RAS' ? 'bg-indigo-100 text-indigo-700' : 'bg-sky-100 text-sky-700'
                        }`}
                      >
                        {t.waterSystem === 'RAS' ? 'RAS' : 'OFR'}
                      </span>
                    </div>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{t.stockCount} ind. · {(t.biomassKg || 0).toFixed(1)} kg</span>
                    <span className={`font-mono font-bold ${Number(kgM3) > 0.5 ? 'text-rose-600' : 'text-slate-700'}`}>
                      {kgM3} kg/m³
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* PANE 2: Tank Roster (Females + Males) & Lost-Tag Pool */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-slate-900 font-mono">{selectedTank?.shortCode}</h3>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-800">
                  {selectedTank?.status}
                </span>
              </div>
              <p className="text-xs text-slate-500">{selectedTank?.name}</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={() => setSelectedIds(taggedAnimals.map((a) => a.id))}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700"
              >
                {language === 'en' ? 'Select All' : 'Tout sélect.'}
              </button>
              {selectedIds.length > 0 && (
                <button
                  onClick={() => setSelectedIds([])}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-500"
                >
                  Clear ({selectedIds.length})
                </button>
              )}
            </div>
          </div>

          {/* Lost-Tag Pool Alert Banner */}
          {untaggedPool.length > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-amber-900 flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-amber-600" />
                  {language === 'en'
                    ? `Lost-Tag Pool · Untagged (${untaggedPool.length})`
                    : `Pool Sans Bague · Non baguées (${untaggedPool.length})`}
                </span>
                <span className="text-[10px] text-amber-700 font-medium">
                  {language === 'en' ? 'Inferred match by weight & family' : 'Correspondance inférée'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {untaggedPool.map((u) => (
                  <div key={u.id} className="bg-white p-2.5 rounded-lg border border-amber-200 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-mono font-bold text-slate-900">{u.averageWeightGrams}g · {u.family}</div>
                      <div className="text-[10px] text-amber-700">
                        Likely: <span className="font-mono font-bold">{u.inferredOriginTag || 'Unknown'}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setRetagTarget(u);
                        if (u.inferredOriginTag?.includes('-')) {
                          const [c, n] = u.inferredOriginTag.split('-');
                          setNewRingColor(c);
                          setNewRingNum(n);
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px]"
                    >
                      Re-Tag
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Active Animals Table */}
          {taggedAnimals.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              {language === 'en'
                ? `No individually tagged genitors registered directly in ${selectedTankId} yet (aggregate tank stock: ${selectedTank?.stockCount || 0}).`
                : `Aucun géniteur individuel enregistré dans ${selectedTankId}.`}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
              {taggedAnimals.map((animal) => {
                const isSel = selectedIds.includes(animal.id);
                return (
                  <div
                    key={animal.id}
                    onClick={() => toggleSelect(animal.id)}
                    className={`py-2.5 px-2.5 rounded-xl cursor-pointer flex items-center justify-between gap-3 transition-colors ${
                      isSel ? 'bg-ocean-50/80' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={isSel}
                        onChange={() => {}}
                        className="w-4 h-4 rounded text-ocean-600"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs text-slate-900 truncate">{animal.id}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              animal.sex === 'F' ? 'bg-pink-100 text-pink-800' : 'bg-sky-100 text-sky-800'
                            }`}
                          >
                            {animal.sex === 'F' ? '♀' : '♂'}
                          </span>
                          {animal.gonadStage && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">
                              S{animal.gonadStage}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                          <span>{animal.averageWeightGrams}g</span>
                          <span>•</span>
                          <span>{animal.certification}</span>
                          {animal.welfareObservations.length > 0 && (
                            <span className="text-rose-600 font-mono font-bold">
                              [{animal.welfareObservations.join(', ')}]
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    {animal.sex === 'F' && animal.gonadStage === 4 && onSelectForSpawning && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectForSpawning(animal.id);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-ocean-600 text-white text-[10px] font-bold"
                      >
                        Spawn →
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* PANE 3: Sticky Action Panel */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 space-y-4 sticky top-28">
          <div className="border-b border-slate-100 pb-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
              {language === 'en' ? 'Tank Actions' : 'Actions Bac'}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {selectedIds.length} {language === 'en' ? 'selected in ' : 'sélectionné(s) dans '} {selectedTankId}
            </p>
          </div>

          {/* Transfer Section */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
              <ArrowRightLeft className="w-3.5 h-3.5 text-ocean-600" />
              <span>{language === 'en' ? 'Transfer to Tank' : 'Transférer vers Bac'}</span>
            </label>
            <select
              value={transferDestId}
              onChange={(e) => setTransferDestId(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono font-bold"
            >
              {bsTanks
                .filter((t) => t.id !== selectedTankId)
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.id} ({formatNumber((t.biomassKg || 0) / t.volumeM3, 2)} kg/m³)
                  </option>
                ))}
            </select>
            {densityOverLimit && selectedIds.length > 0 && (
              <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-[10px] text-rose-700 font-bold flex items-start gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>
                  Target exceeds 0.50 kg/m³ guard ({destProjectedDensity.toFixed(2)} kg/m³)
                </span>
              </div>
            )}
            <button
              disabled={selectedIds.length === 0}
              onClick={handleTransfer}
              className="w-full py-2 px-3 rounded-xl bg-ocean-600 hover:bg-ocean-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs transition-colors"
            >
              {language === 'en' ? 'Execute Transfer' : 'Valider Transfert'}
            </button>
          </div>

          {/* Bulk Clinical Observations */}
          <button
            disabled={selectedIds.length === 0}
            onClick={() => setShowObsModal(true)}
            className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-800 font-bold text-xs flex items-center justify-center gap-2"
          >
            <Edit3 className="w-3.5 h-3.5 text-ocean-600" />
            <span>{language === 'en' ? 'Bulk Edit Observations' : 'Éditer Observations (Lot)'}</span>
          </button>

          {/* Discard Females */}
          <button
            disabled={selectedIds.length === 0}
            onClick={() => setShowDiscardModal(true)}
            className="w-full py-2.5 px-3 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 disabled:opacity-50 text-rose-800 font-bold text-xs flex items-center justify-center gap-2"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-600" />
            <span>{language === 'en' ? 'Discard / Free Eyetag' : 'Réformer / Libérer Bague'}</span>
          </button>

          {/* Close Tank */}
          <button
            onClick={() => setShowCloseModal(true)}
            className="w-full py-2.5 px-3 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-xs flex items-center justify-center gap-2"
          >
            <Lock className="w-3.5 h-3.5 text-amber-700" />
            <span>{language === 'en' ? 'Guarded Close / Dry-Out' : 'Fermer / Mise en Assec'}</span>
          </button>
        </div>
      </div>

      {/* BULK OBSERVATIONS MODAL */}
      {showObsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <form onSubmit={handleBulkObs} className="bg-white rounded-2xl p-5 max-w-md w-full border border-slate-200 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h4 className="font-bold text-slate-900 text-sm">
                Bulk Observation Edit ({selectedIds.length} selected)
              </h4>
              <button type="button" onClick={() => setShowObsModal(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs font-bold">
              {(['ADD', 'REPLACE', 'REMOVE'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setObsMode(m)}
                  className={`py-2 rounded-lg border ${obsMode === m ? 'bg-ocean-600 text-white border-ocean-600' : 'bg-slate-50 text-slate-700 border-slate-200'}`}
                >
                  {m}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(ANIMAL_WELFARE_CATALOG).map((item) => {
                const active = obsCodes.includes(item.code);
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() =>
                      setObsCodes((prev) => (active ? prev.filter((c) => c !== item.code) : [...prev, item.code]))
                    }
                    className={`p-2 rounded-xl border text-left text-xs ${
                      active ? 'bg-rose-50 border-rose-400 text-rose-900 font-bold' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="font-mono font-black">{item.code}</span> · {language === 'en' ? item.labelEn : item.labelFr}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setShowObsModal(false)} className="px-4 py-2 text-xs font-bold text-slate-500">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-ocean-600 text-white text-xs font-bold">Apply Audit Update</button>
            </div>
          </form>
        </div>
      )}

      {/* DISCARD FEMALES MODAL */}
      {showDiscardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <form onSubmit={handleConfirmDiscard} className="bg-white rounded-2xl p-5 max-w-md w-full border border-rose-200 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h4 className="font-bold text-rose-900 text-sm flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                Discard Females & Release Eyetags ({selectedIds.length})
              </h4>
              <button type="button" onClick={() => setShowDiscardModal(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Mandatory Discard Reason (Master Data)</label>
              <select
                value={discardReason}
                onChange={(e) => setDiscardReason(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50"
              >
                {discardReasons.map((r) => (
                  <option key={r.id} value={r.descEn}>{r.code} — {language === 'en' ? r.descEn : r.descFr}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setShowDiscardModal(false)} className="px-4 py-2 text-xs font-bold text-slate-500">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold">Confirm Discard</button>
            </div>
          </form>
        </div>
      )}

      {/* RE-TAG LOST TAG MODAL */}
      {retagTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <form onSubmit={handleRetag} className="bg-white rounded-2xl p-5 max-w-sm w-full border border-amber-200 shadow-2xl space-y-4">
            <h4 className="font-bold text-slate-900 text-sm">Assign New Eyetag ({retagTarget.averageWeightGrams}g · {retagTarget.family})</h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">2-Char Colour</label>
                <select value={newRingColor} onChange={(e) => setNewRingColor(e.target.value)} className="w-full p-2 border rounded-lg text-xs font-bold">
                  {eyetagColors.map((c) => <option key={c.id} value={c.code}>{c.code} — {c.descEn}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Number (4 digits)</label>
                <input type="text" value={newRingNum} onChange={(e) => setNewRingNum(e.target.value)} maxLength={4} className="w-full p-2 border rounded-lg text-xs font-mono font-bold" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setRetagTarget(null)} className="px-4 py-2 text-xs font-bold text-slate-500">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold">Bind Ring Tag</button>
            </div>
          </form>
        </div>
      )}

      {/* GUARDED CLOSE TANK MODAL */}
      {showCloseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-5 max-w-md w-full border border-amber-200 shadow-2xl space-y-4">
            <h4 className="font-bold text-amber-900 text-sm">Close / Dry-Out Tank {selectedTankId}</h4>
            <p className="text-xs text-slate-600">
              {selectedTank?.stockCount ? `Warning: ${selectedTank.stockCount} remaining stock will be cleared to DRY_OUT.` : 'Confirm setting tank status to DRY_OUT.'}
            </p>
            <input
              type="text"
              value={closeReason}
              onChange={(e) => setCloseReason(e.target.value)}
              placeholder="Supervisor reason..."
              className="w-full p-2.5 border border-slate-200 rounded-xl text-xs"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowCloseModal(false)} className="px-4 py-2 text-xs font-bold text-slate-500">Cancel</button>
              <button
                type="button"
                onClick={() => {
                  setTankStatusWithGuard(selectedTankId, 'DRY_OUT', closeReason || 'Scheduled dry-out');
                  setShowCloseModal(false);
                  notify(`Tank ${selectedTankId} closed to DRY_OUT`);
                }}
                className="px-5 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold"
              >
                Confirm Dry-Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
