// UNIMA Madagascar AMS
// Larval Transfer, Split (-S1/-S2), & Regroupement (G-flag + Quality-Mix Warning) Wizard — FRD §12

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { CertificationStream } from '../../types/aquaculture';
import { formatCount } from '../../utils/formatters';
import { AlertTriangle, Check, GitFork, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (transferId: string) => void;
}

export const LarvalTransferModal: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
  const { tanks, batches, recordTransferOrGroupment, currentPersona, selectedDateStr } = useMockStore();
  const { language } = useLanguage();

  const larvalAndNursery = tanks.filter((t) => t.areaId === 'LARVAL' || t.areaId === 'NURSERY');
  const activeOrigins = larvalAndNursery.filter((t) => t.stockCount > 0);
  const candidateDests = larvalAndNursery;

  const [typeOfTransfer, setTypeOfTransfer] = useState<'Whole' | 'Split' | 'Regroupement'>('Regroupement');
  const [tankOfOrigin, setTankOfOrigin] = useState<string>(activeOrigins[0]?.id || 'EL_12');
  const [extraOrigins, setExtraOrigins] = useState<string[]>(['EL_13']);
  const [tankOfDestination, setTankOfDestination] = useState<string>('NU_01');
  const [splitDest2, setSplitDest2] = useState<string>('NU_02');
  const [splitCount2, setSplitCount2] = useState<number>(350000);
  const [stade, setStade] = useState<string>('PL6');
  const [nbTransferred, setNbTransferred] = useState<number>(840000);
  const [closeOriginTank, setCloseOriginTank] = useState<boolean>(true);
  const [observations, setObservations] = useState<string>('Nursery transfer checked for stage uniformity.');

  if (!isOpen) return null;

  const originTank = larvalAndNursery.find((t) => t.id === tankOfOrigin);
  const originBatch = originTank?.currentBatchId ? batches.find((b) => b.id === originTank.currentBatchId) : null;
  const originQuality: CertificationStream = originBatch?.certification || 'BIO';

  const destTank = larvalAndNursery.find((t) => t.id === tankOfDestination);
  const destBatch = destTank?.currentBatchId ? batches.find((b) => b.id === destTank.currentBatchId) : null;

  const extraOriginBatches = extraOrigins.map((tid) => {
    const t = larvalAndNursery.find((x) => x.id === tid);
    return t?.currentBatchId ? batches.find((b) => b.id === t.currentBatchId) : null;
  });

  // Quality-mix warning when combining multiple certifications or placing BIO into non-BIO tank
  const allQualities = new Set<CertificationStream>([
    originQuality,
    ...(typeOfTransfer === 'Regroupement' ? extraOriginBatches.filter(Boolean).map((b) => b!.certification) : []),
    ...(destBatch ? [destBatch.certification] : []),
  ]);
  const hasQualityMix = allQualities.size > 1;
  const effectiveQuality: CertificationStream = allQualities.has('CONVENTIONAL')
    ? 'CONVENTIONAL'
    : allQualities.has('LABEL_ROUGE')
    ? 'LABEL_ROUGE'
    : 'BIO';

  const ym = selectedDateStr.substring(0, 7).replace('-', '_');
  const qAbbr = effectiveQuality === 'LABEL_ROUGE' ? 'LR' : effectiveQuality === 'BIO' ? 'BIO' : 'CONV';
  const codePreview =
    typeOfTransfer === 'Whole'
      ? originBatch?.code || `${ym}/${qAbbr}/0001`
      : typeOfTransfer === 'Split'
      ? `${originBatch?.code || `${ym}/${qAbbr}/0001`}-S1 / -S2`
      : `${ym}/${qAbbr}/G/XXXX`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tr = recordTransferOrGroupment({
      typeOfTransfer,
      tankOfOrigin,
      additionalOriginTanks: typeOfTransfer === 'Regroupement' ? extraOrigins : undefined,
      tankOfDestination,
      additionalDestinationTanks:
        typeOfTransfer === 'Split' && splitDest2 ? [{ tankId: splitDest2, count: splitCount2 }] : undefined,
      productionStage: tankOfDestination.startsWith('NU') ? 'Nurserie' : 'Larvaire',
      stade,
      nbTransferred,
      closeOriginTank,
      quality: effectiveQuality,
      qualityMixWarning: hasQualityMix ? `Mixed qualities (${Array.from(allQualities).join(' + ')}) downgraded to ${effectiveQuality}` : undefined,
      observations,
      operator: currentPersona.name,
    });
    if (onSuccess) onSuccess(tr.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full p-5 space-y-4 text-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <GitFork className="w-5 h-5 text-ocean-600" />
            <div>
              <h3 className="font-black text-slate-900 text-sm">
                {language === 'en' ? 'Larval Transfer, Split & Regroupement' : 'Transfert, Division & Regroupement'}
              </h3>
              <p className="text-[11px] text-slate-500">
                Whole keeps code · Split adds -S1/-S2 · Regroup mints YYYY_MM/QUAL/G/XXXX
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"><X className="w-4 h-4" /></button>
        </div>

        {/* Transfer Mode Switch */}
        <div className="grid grid-cols-3 gap-2 font-bold">
          {(['Whole', 'Split', 'Regroupement'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setTypeOfTransfer(mode)}
              className={`py-2 px-3 rounded-xl border ${
                typeOfTransfer === mode ? 'bg-ocean-600 text-white border-ocean-600' : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {mode === 'Whole' ? 'Whole (Same Code)' : mode === 'Split' ? 'Split (-S1 / -S2)' : 'Regroup (G-Flag)'}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-slate-600 mb-1">Primary Origin Tank</label>
            <select value={tankOfOrigin} onChange={(e) => setTankOfOrigin(e.target.value)} className="w-full p-2 border rounded-xl font-mono font-bold bg-slate-50">
              {activeOrigins.map((t) => (
                <option key={t.id} value={t.id}>{t.id} ({formatCount(t.stockCount)})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">
              {typeOfTransfer === 'Split' ? 'Destination 1 (-S1)' : 'Destination Tank'}
            </label>
            <select value={tankOfDestination} onChange={(e) => setTankOfDestination(e.target.value)} className="w-full p-2 border rounded-xl font-mono font-bold bg-slate-50">
              {candidateDests.map((t) => (
                <option key={t.id} value={t.id}>{t.id} ({t.areaId})</option>
              ))}
            </select>
          </div>
        </div>

        {typeOfTransfer === 'Regroupement' && (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <label className="block font-bold text-slate-700">Additional Origin Tanks to Merge (Regroup)</label>
            <div className="flex flex-wrap gap-1.5">
              {activeOrigins
                .filter((t) => t.id !== tankOfOrigin)
                .slice(0, 8)
                .map((t) => {
                  const sel = extraOrigins.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setExtraOrigins((p) => (sel ? p.filter((x) => x !== t.id) : [...p, t.id]))}
                      className={`px-2.5 py-1 rounded-lg font-mono font-bold border ${sel ? 'bg-ocean-600 text-white border-ocean-600' : 'bg-white text-slate-700 border-slate-200'}`}
                    >
                      {t.id}
                    </button>
                  );
                })}
            </div>
          </div>
        )}

        {typeOfTransfer === 'Split' && (
          <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Destination 2 (-S2)</label>
              <select value={splitDest2} onChange={(e) => setSplitDest2(e.target.value)} className="w-full p-2 border rounded-xl font-mono font-bold bg-white">
                {candidateDests.filter((t) => t.id !== tankOfDestination).map((t) => (
                  <option key={t.id} value={t.id}>{t.id}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Count to Dest 2 (-S2)</label>
              <input type="number" value={splitCount2} onChange={(e) => setSplitCount2(Number(e.target.value))} className="w-full p-2 border rounded-xl font-mono font-bold bg-white" />
            </div>
          </div>
        )}

        {hasQualityMix && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 font-bold flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <span>
              Quality Mix Warning: Merging {Array.from(allQualities).join(' + ')} automatically downgrades batch traceability stream to{' '}
              <strong>{effectiveQuality}</strong>.
            </span>
          </div>
        )}

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block font-bold text-slate-600 mb-1">Stage</label>
            <select value={stade} onChange={(e) => setStade(e.target.value)} className="w-full p-2 border rounded-xl font-bold">
              {['Z3', 'M1', 'M2', 'M3', 'PL1', 'PL4', 'PL5', 'PL6', 'PL10', 'PL12'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">Count Transferred</label>
            <input type="number" value={nbTransferred} onChange={(e) => setNbTransferred(Number(e.target.value))} className="w-full p-2 border rounded-xl font-mono font-bold" />
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">Resulting Code</label>
            <div className="p-2 bg-ocean-50 border border-ocean-200 rounded-xl font-mono font-black text-ocean-800 truncate">{codePreview}</div>
          </div>
        </div>

        <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
          <input type="checkbox" checked={closeOriginTank} onChange={(e) => setCloseOriginTank(e.target.checked)} />
          <span>Close origin tank ({tankOfOrigin}) to DRY_OUT after transfer</span>
        </label>

        <input type="text" value={observations} onChange={(e) => setObservations(e.target.value)} placeholder="Observations..." className="w-full p-2 border border-slate-200 rounded-xl" />

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600">Cancel</button>
          <button type="submit" className="px-5 py-2 rounded-xl bg-ocean-600 hover:bg-ocean-700 text-white font-bold flex items-center gap-1.5">
            <Check className="w-4 h-4" />
            <span>Commit {typeOfTransfer}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
