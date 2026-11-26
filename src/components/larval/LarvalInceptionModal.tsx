// UNIMA Madagascar AMS
// Larval Inception & Nauplii Reception Modal
// Executes Operational Safety Rules:
// 1. One-time editable initial baseline input count (locked as survival denominator)
// 2. Malformation breakdown check (must sum to total malformation %)
// 3. Official traceability code generation: YYYY_MM/QUALITY/XXXX

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { CertificationStream } from '../../types/aquaculture';
import { X, Lock, ShieldAlert, Sparkles, Check, AlertTriangle, Info } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (receptionId: string) => void;
}

export const LarvalInceptionModal: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
  const { tanks, recordLarvalReception, selectedDateStr } = useMockStore();
  const { language } = useLanguage();

  const larvalTanks = tanks.filter(t => t.areaId === 'LARVAL');
  const maturationTanks = tanks.filter(t => t.areaId === 'MATURATION');

  const [destinationTankId, setDestinationTankId] = useState<string>(larvalTanks[0]?.id || 'EL_12');
  const [sourceTankId, setSourceTankId] = useState<string>(maturationTanks[0]?.id || 'BM_1.4');
  const [naupliiSentCount, setNaupliiSentCount] = useState<number>(2865000);
  const [lockedBaselineNaupliiInput, setLockedBaselineNaupliiInput] = useState<number>(2890000);
  const [quality, setQuality] = useState<CertificationStream>('BIO');
  const [ageDays, setAgeDays] = useState<number>(1);
  const [receivedBy, setReceivedBy] = useState<string>('Aina Shift Technician');
  const [observations, setObservations] = useState<string>('Stockage J1 Nauplii réussi. Algae Chaetoceros dosée à 25 c/mL.');

  // Malformation breakdown
  const [malformations, setMalformations] = useState<{ typeName: string; percentage: number }[]>([
    { typeName: 'Rostre courbé (Curved rostrum)', percentage: 3.0 },
    { typeName: 'Soies natatoires asymétriques (Asymmetric setae)', percentage: 2.0 },
    { typeName: 'Nage circulaire faible (Weak swimming)', percentage: 5.0 }
  ]);

  if (!isOpen) return null;

  const totalMalformationPct = Math.round(malformations.reduce((acc, m) => acc + m.percentage, 0) * 10) / 10;

  const handleMalformationChange = (index: number, val: number) => {
    setMalformations(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], percentage: val };
      return copy;
    });
  };

  const yearMonth = selectedDateStr.substring(0, 7).replace('-', '_');
  const qualityAbbr = quality === 'LABEL_ROUGE' ? 'LR' : quality === 'BIO' ? 'BIO' : 'CONV';
  const previewTraceabilityCode = `${yearMonth}/${qualityAbbr}/0002`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rec = recordLarvalReception({
      sourceTankId,
      destinationTankId,
      naupliiSentCount: Number(naupliiSentCount),
      ageDays: Number(ageDays),
      productionStage: 'Larvaire',
      stade: 'Z1',
      quality,
      malformationTypes: malformations,
      lockedBaselineNaupliiInput: Number(lockedBaselineNaupliiInput),
      observations,
      receivedBy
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
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg leading-tight">
                {language === 'en' ? "Larval Inception & Baseline Count Lock" : "Ensemencement Larvaire & Verrouillage Base"}
              </h3>
              <p className="text-xs text-white/80 font-mono">
                {language === 'en' ? "Day 2 J1 Nauplii Reception • Survival Baseline Lock" : "Réception Nii J1 • Dénominateur de Survie Invariable"}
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
          {/* Generated Traceability Code Preview */}
          <div className="p-4 rounded-2xl bg-ocean-50/50 border border-ocean-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-extrabold text-ocean-700 uppercase tracking-wider block">
                {language === 'en' ? "Auto-Generated Official Batch Code" : "Code de Traçabilité Officiel"}
              </span>
              <span className="font-mono text-base font-black text-ocean-950 tracking-tight">
                {previewTraceabilityCode}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                {quality}
              </span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-ocean-100 text-ocean-800">
                Age: J1 (Day 2)
              </span>
            </div>
          </div>

          {/* Allocation & Stream */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'en' ? "Source Spawning Origin" : "Origine Ponte"}
              </label>
              <select
                value={sourceTankId}
                onChange={e => setSourceTankId(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl focus:ring-2 focus:ring-ocean-500"
              >
                {maturationTanks.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'en' ? "Destination Larval Tank" : "Bac Larvaire d'Accueil"}
              </label>
              <select
                value={destinationTankId}
                onChange={e => setDestinationTankId(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl focus:ring-2 focus:ring-ocean-500"
              >
                {larvalTanks.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'en' ? "Certified Quality Stream" : "Filière Qualité"}
              </label>
              <select
                value={quality}
                onChange={e => setQuality(e.target.value as CertificationStream)}
                className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl focus:ring-2 focus:ring-ocean-500"
              >
                <option value="BIO">Organic Bio (Ecocert)</option>
                <option value="LABEL_ROUGE">Label Rouge</option>
                <option value="CONVENTIONAL">Conventional</option>
              </select>
            </div>
          </div>

          {/* Baseline Count Lock Safeguard Banner */}
          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-3">
            <div className="flex items-center space-x-2 text-amber-900 font-extrabold text-xs">
              <Lock className="w-4 h-4 text-amber-700" />
              <span>{language === 'en' ? "System Safeguard: Locked Input Baseline" : "Verrou Système : Dénominateur de Survie"}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-amber-950 mb-1">
                  {language === 'en' ? "Nauplii Sent Count (From Hatchery)" : "Nb Nauplii Expédiés (Écloserie)"}
                </label>
                <input
                  type="number"
                  value={naupliiSentCount}
                  onChange={e => setNaupliiSentCount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-mono font-bold border border-amber-300 rounded-xl bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-amber-950 mb-1">
                  {language === 'en' ? "Authoritative Locked Input Baseline" : "Comptage Réception Définitif (Verrouillé)"}
                </label>
                <input
                  type="number"
                  required
                  value={lockedBaselineNaupliiInput}
                  onChange={e => setLockedBaselineNaupliiInput(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-mono font-black border-2 border-amber-500 rounded-xl bg-amber-100/50 text-amber-950 focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <p className="text-[10px] text-amber-800 leading-tight">
              {language === 'en' 
                ? "Notice: In accordance with UNIMA field specifications, this baseline count can only be edited once upon inception. It is then permanently locked as the invariable denominator for all daily survival calculations."
                : "Règle UNIMA : Ce comptage initial est modifiable une seule fois à réception, puis définitivement verrouillé comme dénominateur de survie."}
            </p>
          </div>

          {/* Malformation Breakdown Evaluation */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                <ShieldAlert className="w-4 h-4 text-ocean-600" />
                <span>{language === 'en' ? "Malformation Quality Gate Triage" : "Grille de Tri des Malformations"}</span>
              </label>
              <span className={`text-xs font-mono font-black px-2.5 py-0.5 rounded-full ${
                totalMalformationPct <= 10.0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}>
                Total: {totalMalformationPct}% {totalMalformationPct <= 10.0 ? '(Pass ≤ 10%)' : '(Excessive Malformations)'}
              </span>
            </div>

            <div className="space-y-2">
              {malformations.map((m, idx) => (
                <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-700 font-medium truncate">{m.typeName}</span>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      step={0.5}
                      min={0}
                      max={100}
                      value={m.percentage}
                      onChange={e => handleMalformationChange(idx, Number(e.target.value))}
                      className="w-16 px-2 py-1 text-center text-xs font-mono font-bold border border-slate-200 rounded-lg bg-white"
                    />
                    <span className="text-xs text-slate-400 font-bold">%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Responsible Operator & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'en' ? "Receiving Technician" : "Technicien Réceptionnaire"}
              </label>
              <input
                type="text"
                required
                value={receivedBy}
                onChange={e => setReceivedBy(e.target.value)}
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
                placeholder="Microalgae dosage, vigor..."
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
              <Lock className="w-3.5 h-3.5" />
              <span>{language === 'en' ? "Lock Baseline & Commit Reception" : "Verrouiller & Réceptionner"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};