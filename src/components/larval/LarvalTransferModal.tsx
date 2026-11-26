// UNIMA Madagascar AMS
// Larval Transfer & Groupment Wizard (Regroupement)
// Automatically generates merged batch code with G tag: YYYY_MM/QUALITY/G/XXXX
// Calculates summed baseline inputs across origin batches

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { CertificationStream } from '../../types/aquaculture';
import { formatCount } from '../../utils/formatters';
import { X, GitFork, ArrowRight, ShieldCheck, Check, Info, AlertTriangle } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (transferId: string) => void;
}

export const LarvalTransferModal: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
  const { tanks, recordTransferOrGroupment, selectedDateStr, batches } = useMockStore();
  const { language } = useLanguage();

  const candidateOrigins = tanks.filter(t => t.areaId === 'LARVAL' || t.areaId === 'NURSERY');
  const candidateDestinations = tanks.filter(t => t.areaId === 'LARVAL' || t.areaId === 'NURSERY');

  const [typeOfTransfer, setTypeOfTransfer] = useState<'Regroupement' | 'Mise en nurserie' | 'Transfert standard'>('Regroupement');
  const [tankOfOrigin, setTankOfOrigin] = useState<string>('EL_13');
  const [tankOfDestination, setTankOfDestination] = useState<string>('NUR_01');
  const [productionStage, setProductionStage] = useState<'Larvaire' | 'Nurserie'>('Nurserie');
  const [stade, setStade] = useState<string>('PL6');
  const [nbTransferred, setNbTransferred] = useState<number>(840000);
  const [closeOriginTank, setCloseOriginTank] = useState<boolean>(false);
  const [quality, setQuality] = useState<CertificationStream>('BIO');
  const [operator, setOperator] = useState<string>('Aina Shift Technician');
  const [observations, setObservations] = useState<string>('Merged PL5/PL6 population into Nursery NUR_01 with G-flag traceability.');

  if (!isOpen) return null;

  const originTank = tanks.find(t => t.id === tankOfOrigin);
  const originBatch = originTank?.currentBatchId ? batches.find(b => b.id === originTank.currentBatchId) : null;
  const destTank = tanks.find(t => t.id === tankOfDestination);
  const destBatch = destTank?.currentBatchId ? batches.find(b => b.id === destTank.currentBatchId) : null;

  const originAge = originBatch?.ageDays ?? 15;
  const destAge = destBatch?.ageDays ?? 16;
  const ageDelta = Math.abs(originAge - destAge);
  const isAgeCompliant = ageDelta <= 2;

  const yearMonth = selectedDateStr.substring(0, 7).replace('-', '_');
  const qualityAbbr = quality === 'LABEL_ROUGE' ? 'LR' : quality === 'BIO' ? 'BIO' : 'CONV';
  const previewCode = typeOfTransfer === 'Regroupement' 
    ? `${yearMonth}/${qualityAbbr}/G/0001`
    : `${yearMonth}/${qualityAbbr}/0003`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rec = recordTransferOrGroupment({
      typeOfTransfer,
      tankOfOrigin,
      tankOfDestination,
      productionStage,
      stade,
      nbTransferred: Number(nbTransferred),
      closeOriginTank,
      quality,
      observations,
      operator
    });

    if (onSuccess) onSuccess(rec.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8 animate-fadeIn">
        {/* Header */}
        <div className="bg-gradient-to-r from-ocean-700 via-ocean-600 to-cyan-600 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
              <GitFork className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg leading-tight">
                {language === 'en' ? "Tank Transfer & Groupment Wizard (Regroupement)" : "Transfert de Bacs & Assistant Regroupement"}
              </h3>
              <p className="text-xs text-white/80 font-mono">
                {language === 'en' ? "Auto-generates G-flag merged batch code: YYYY_MM/QUALITY/G/XXXX" : "Génération automatique code fusionné avec balise 'G'"}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Transfer Type Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              {language === 'en' ? "Type of Transfer" : "Type d'Opération"}
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'Regroupement', labelEn: 'Groupment (G-Flag)', labelFr: 'Regroupement (Code G)' },
                { id: 'Mise en nurserie', labelEn: 'Nursery Transition', labelFr: 'Mise en Nurserie' },
                { id: 'Transfert standard', labelEn: 'Standard Transfer', labelFr: 'Transfert Standard' },
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setTypeOfTransfer(opt.id as any);
                    if (opt.id === 'Mise en nurserie') setProductionStage('Nurserie');
                  }}
                  className={`p-3 rounded-2xl text-xs font-bold border transition-all text-center ${
                    typeOfTransfer === opt.id
                      ? 'bg-ocean-600 text-white border-ocean-600 shadow-sm shadow-ocean-600/30 ring-2 ring-ocean-200'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {language === 'en' ? opt.labelEn : opt.labelFr}
                </button>
              ))}
            </div>
          </div>

          {/* Code Preview & Validation Safeguard Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-ocean-50 to-slate-50 border border-ocean-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-extrabold uppercase text-ocean-700 tracking-wider block">
                {language === 'en' ? "Target Traceability Code Preview" : "Prévisualisation Code Traçabilité"}
              </span>
              <span className="font-mono text-base font-black text-ocean-950">
                {previewCode}
              </span>
            </div>

            <div className="flex items-center space-x-3">
              {/* Transcript Rule: Age Difference Check <= 2 days */}
              <div className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border flex items-center space-x-1 ${
                isAgeCompliant 
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}>
                {isAgeCompliant ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                <span>
                  {language === 'en'
                    ? `Age Delta: ${ageDelta}d (${isAgeCompliant ? '≤ 2d Compliant' : 'Risk of Heterogeneity'})`
                    : `Écart Âge : ${ageDelta}j (${isAgeCompliant ? 'Conforme ≤ 2j' : 'Risque d\'hétérogénéité'})`}
                </span>
              </div>

              <div className="text-right text-xs">
                <span className="text-slate-400 block">{language === 'en' ? "Summed Baseline:" : "Base Cumulée :"}</span>
                <span className="font-mono font-bold text-ocean-800">
                  {formatCount(originBatch?.lockedBaselineInput || 1100000)} Nii
                </span>
              </div>
            </div>
          </div>

          {/* Origin and Destination Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                {language === 'en' ? "Tank of Origin (Départ)" : "Bac d'Origine"}
              </label>
              <select
                value={tankOfOrigin}
                onChange={e => setTankOfOrigin(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl bg-white"
              >
                {candidateOrigins.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({(t.stockCount / 1000).toFixed(0)}k larvae)
                  </option>
                ))}
              </select>
              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="closeOrigin"
                  checked={closeOriginTank}
                  onChange={e => setCloseOriginTank(e.target.checked)}
                  className="rounded text-ocean-600 focus:ring-ocean-500"
                />
                <label htmlFor="closeOrigin" className="text-[11px] text-slate-600 font-medium">
                  {language === 'en' ? "Close & dry-out origin tank post-transfer" : "Clôturer et assecher le bac d'origine"}
                </label>
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                {language === 'en' ? "Tank of Destination (Accueil)" : "Bac de Destination"}
              </label>
              <select
                value={tankOfDestination}
                onChange={e => setTankOfDestination(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl bg-white"
              >
                {candidateDestinations.filter(t => t.id !== tankOfOrigin).map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({(t.stockCount / 1000).toFixed(0)}k larvae)
                  </option>
                ))}
              </select>
              <span className="text-[11px] text-ocean-700 font-bold block pt-1">
                Destination: {productionStage}
              </span>
            </div>
          </div>

          {/* Counts & Stage */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'en' ? "Larvae Transferred Count" : "Nb de Larves Transférées"}
              </label>
              <input
                type="number"
                required
                value={nbTransferred}
                onChange={e => setNbTransferred(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'en' ? "Stage at Transfer" : "Stade au Transfert"}
              </label>
              <select
                value={stade}
                onChange={e => setStade(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl"
              >
                <option value="M3">Mysis 3 (M3)</option>
                <option value="PL1">Post-Larve 1 (PL1)</option>
                <option value="PL3">Post-Larve 3 (PL3)</option>
                <option value="PL5">Post-Larve 5 (PL5)</option>
                <option value="PL6">Post-Larve 6 (PL6)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'en' ? "Quality Stream" : "Filière Qualité"}
              </label>
              <select
                value={quality}
                onChange={e => setQuality(e.target.value as CertificationStream)}
                className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl"
              >
                <option value="BIO">Organic Bio (Ecocert)</option>
                <option value="LABEL_ROUGE">Label Rouge</option>
                <option value="CONVENTIONAL">Conventional</option>
              </select>
            </div>
          </div>

          {/* Operator and Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'en' ? "Operator / Biologist" : "Opérateur / Biologiste"}
              </label>
              <input
                type="text"
                required
                value={operator}
                onChange={e => setOperator(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'en' ? "Observations" : "Remarques"}
              </label>
              <input
                type="text"
                value={observations}
                onChange={e => setObservations(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              {language === 'en' ? "Cancel" : "Annuler"}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-ocean-600 to-cyan-600 text-white text-xs font-bold shadow-md hover:from-ocean-700 hover:to-cyan-700 transition-all flex items-center space-x-2"
            >
              <GitFork className="w-3.5 h-3.5" />
              <span>{language === 'en' ? "Execute Transfer & Generate Batch" : "Exécuter & Créer le Lot"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};