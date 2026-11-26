// UNIMA Madagascar AMS
// Broodstock Reception & Animal Welfare Registration Modal
// Supports Males (M_MG25.05_0001) & Females (F_SG26.01_No_0001)
// Standardized Clinical Welfare Codes (N_br, N_pa, N_q, C_pa, Rc, Mo) & Mandatory Storeroom Link

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { AnimalWelfareCode, ANIMAL_WELFARE_CATALOG, EyestalkRingColor, CertificationStream } from '../../types/aquaculture';
import { X, ShieldCheck, AlertTriangle, Fish, Check, Info } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (individualId: string) => void;
}

const RING_OPTIONS: { color: EyestalkRingColor; labelEn: string; labelFr: string; bgClass: string; textClass: string }[] = [
  { color: 'NO', labelEn: 'Black (NO)', labelFr: 'Noir (NO)', bgClass: 'bg-slate-900', textClass: 'text-white' },
  { color: 'BL', labelEn: 'Blue (BL)', labelFr: 'Bleu (BL)', bgClass: 'bg-sky-500', textClass: 'text-white' },
  { color: 'BR', labelEn: 'Brown (BR)', labelFr: 'Brun (BR)', bgClass: 'bg-amber-800', textClass: 'text-white' },
  { color: 'VE', labelEn: 'Green (VE)', labelFr: 'Vert (VE)', bgClass: 'bg-emerald-600', textClass: 'text-white' },
  { color: 'RO', labelEn: 'Red (RO)', labelFr: 'Rouge (RO)', bgClass: 'bg-rose-600', textClass: 'text-white' },
];

export const BroodstockReceptionModal: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
  const { tanks, inventory, registerBroodstockIndividual, selectedDateStr } = useMockStore();
  const { language } = useLanguage();

  const [sex, setSex] = useState<'M' | 'F'>('F');
  const [family, setFamily] = useState<string>('SG26.01');
  const [eyetagColor, setEyetagColor] = useState<EyestalkRingColor>('NO');
  const [eyetagNumber, setEyetagNumber] = useState<string>(String(Math.floor(1000 + Math.random() * 9000)));
  const [averageWeightGrams, setAverageWeightGrams] = useState<number>(95);
  const [ageDays, setAgeDays] = useState<number>(110);
  const [receptionDate, setReceptionDate] = useState<string>(selectedDateStr);
  const [storeroomId, setStoreroomId] = useState<string>('INV-CALAMAR');
  const [siteOfOrigin, setSiteOfOrigin] = useState<string>('Moramba Wild Fishery (RW)');
  const [tankOfOrigin, setTankOfOrigin] = useState<string>('P_1.2');
  const [currentTankId, setCurrentTankId] = useState<string>('BM_1.1');
  const [gonadStage, setGonadStage] = useState<1 | 2 | 3 | 4>(2);
  const [isAblated, setIsAblated] = useState<boolean>(true);
  const [welfareObservations, setWelfareObservations] = useState<AnimalWelfareCode[]>([]);
  const [certification, setCertification] = useState<CertificationStream>('BIO');
  const [comments, setComments] = useState<string>('');

  if (!isOpen) return null;

  // Filter available conditioning & maturation tanks
  const candidateTanks = tanks.filter(t => 
    t.siteId === 'BROODSTOCK_FACILITY' && 
    (t.areaId === 'PREPARATION' || t.areaId === 'MATURATION')
  );

  // Available storeroom feed items
  const storeroomItems = inventory.filter(i => i.category === 'FEED');

  const toggleWelfareCode = (code: AnimalWelfareCode) => {
    setWelfareObservations(prev => 
      prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]
    );
  };

  const previewId = sex === 'F' 
    ? `F_${family}_${eyetagColor}_${eyetagNumber}`
    : `M_${family}_${eyetagNumber}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ind = registerBroodstockIndividual({
      sex,
      family,
      averageWeightGrams: Number(averageWeightGrams),
      ageDays: Number(ageDays),
      eyetagColor: sex === 'F' ? eyetagColor : undefined,
      eyetagNumber: sex === 'F' ? eyetagNumber : undefined,
      batchCode: '2027_01',
      receptionDate,
      storeroomId,
      siteOfOrigin,
      tankOfOrigin,
      currentTankId,
      gonadStage: sex === 'F' ? gonadStage : undefined,
      isAblated: sex === 'F' ? isAblated : false,
      ablationDate: isAblated ? receptionDate : undefined,
      welfareObservations,
      certification,
      comments
    });

    if (onSuccess) onSuccess(ind.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8 animate-fadeIn">
        {/* Header */}
        <div className="bg-gradient-to-r from-ocean-700 via-ocean-600 to-cyan-600 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
              <Fish className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg leading-tight">
                {language === 'en' ? "Broodstock Genitor Reception & Tagging" : "Réception & Bague Géniteurs"}
              </h3>
              <p className="text-xs text-white/80 font-mono">
                {language === 'en' ? "Excel Field Specification • Clinical Quality & Welfare Registration" : "Spécification Excel • Contrôle Clinique & Bien-être"}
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
          {/* Generated ID Badge Preview */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                {language === 'en' ? "Target Identification Code" : "Code d'Identification Géniteur"}
              </span>
              <span className="font-mono text-base font-black text-ocean-700 tracking-tight">
                {previewId}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-ocean-100 text-ocean-800">
                {sex === 'F' ? (language === 'en' ? "Female (Génitrice)" : "Femelle") : (language === 'en' ? "Male (Géniteur)" : "Mâle")}
              </span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                {certification}
              </span>
            </div>
          </div>

          {/* Sex & Family Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'en' ? "Sex (Sexe)" : "Sexe"}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSex('F')}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    sex === 'F' 
                      ? 'bg-rose-50 border-rose-300 text-rose-800 ring-2 ring-rose-200' 
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  ♀ {language === 'en' ? "Female" : "Femelle"}
                </button>
                <button
                  type="button"
                  onClick={() => setSex('M')}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    sex === 'M' 
                      ? 'bg-blue-50 border-blue-300 text-blue-800 ring-2 ring-blue-200' 
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  ♂ {language === 'en' ? "Male" : "Mâle"}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'en' ? "Family Code (Famille)" : "Famille"}
              </label>
              <input
                type="text"
                required
                value={family}
                onChange={e => setFamily(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-200 rounded-xl focus:ring-2 focus:ring-ocean-500"
                placeholder="SG26.01"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'en' ? "Certification Stream" : "Filière Certifiée"}
              </label>
              <select
                value={certification}
                onChange={e => setCertification(e.target.value as CertificationStream)}
                className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl focus:ring-2 focus:ring-ocean-500"
              >
                <option value="BIO">Organic Bio (Ecocert)</option>
                <option value="LABEL_ROUGE">Label Rouge</option>
                <option value="CONVENTIONAL">Conventional</option>
              </select>
            </div>
          </div>

          {/* Eyestalk Ring Identification (For Females) */}
          {sex === 'F' && (
            <div className="p-4 rounded-2xl bg-ocean-50/50 border border-ocean-100 space-y-3">
              <label className="block text-xs font-bold text-ocean-900">
                {language === 'en' ? "Silicone Eyestalk Ring Identification" : "Bague d'Identification Pédoncule Oculaire"}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <div className="flex flex-wrap gap-2">
                    {RING_OPTIONS.map(opt => (
                      <button
                        key={opt.color}
                        type="button"
                        onClick={() => setEyetagColor(opt.color)}
                        className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                          eyetagColor === opt.color 
                            ? `${opt.bgClass} ${opt.textClass} ring-2 ring-offset-1 ring-ocean-500 shadow-xs` 
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full ${opt.bgClass} border border-white`} />
                        <span>{language === 'en' ? opt.labelEn : opt.labelFr}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <input
                    type="text"
                    required
                    value={eyetagNumber}
                    onChange={e => setEyetagNumber(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-200 rounded-xl focus:ring-2 focus:ring-ocean-500"
                    placeholder="0087"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    {language === 'en' ? "4-Digit Ring Number" : "Numéro de Bague (4 chiffres)"}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Animal Welfare Clinical Screening (N_br, N_pa, N_q, C_pa, Rc, Mo) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{language === 'en' ? "Animal Welfare Clinical Observations (UNIMA Excel Checklist)" : "Évaluation Bien-être Animal (Grille Clinique UNIMA)"}</span>
              </label>
              <span className="text-[10px] text-slate-400">
                {welfareObservations.length} {language === 'en' ? "defect(s) recorded" : "anomalie(s)"}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(Object.keys(ANIMAL_WELFARE_CATALOG) as AnimalWelfareCode[]).map(code => {
                const item = ANIMAL_WELFARE_CATALOG[code];
                const isSelected = welfareObservations.includes(code);
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => toggleWelfareCode(code)}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-start justify-between ${
                      isSelected
                        ? item.severity === 'HIGH'
                          ? 'bg-rose-50 border-rose-300 text-rose-900'
                          : 'bg-amber-50 border-amber-300 text-amber-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <span className="font-mono font-bold text-xs block">{item.code}</span>
                      <span className="text-[11px] block text-slate-500 leading-tight">
                        {language === 'en' ? item.labelEn : item.labelFr}
                      </span>
                    </div>
                    {isSelected && (
                      <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-black ${
                        item.severity === 'HIGH' ? 'bg-rose-600 text-white' : 'bg-amber-600 text-white'
                      }`}>
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Biometrics & Physiological State */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'en' ? "Weight (Grams)" : "Poids (Grammes)"}
              </label>
              <input
                type="number"
                required
                min={30}
                max={250}
                value={averageWeightGrams}
                onChange={e => setAverageWeightGrams(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl focus:ring-2 focus:ring-ocean-500"
              />
            </div>

            {sex === 'F' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {language === 'en' ? "Gonad Stage (Stade)" : "Stade Gonade"}
                </label>
                <select
                  value={gonadStage}
                  onChange={e => setGonadStage(Number(e.target.value) as 1 | 2 | 3 | 4)}
                  className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl focus:ring-2 focus:ring-ocean-500"
                >
                  <option value={1}>Stage 1 — Quiescent / Immature</option>
                  <option value={2}>Stage 2 — Developing (Initial)</option>
                  <option value={3}>Stage 3 — Pre-ovulation (Dark band)</option>
                  <option value={4}>Stage 4 — Spawning Ready (Diamond)</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'en' ? "Age (Days post-hatch)" : "Âge (Jours)"}
              </label>
              <input
                type="number"
                min={30}
                max={500}
                value={ageDays}
                onChange={e => setAgeDays(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl focus:ring-2 focus:ring-ocean-500"
              />
            </div>
          </div>

          {/* Allocation & Mandatory Storeroom Link (From Excel Rule) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {language === 'en' ? "Assigned Tank (Bac)" : "Bac d'Affectation"}
              </label>
              <select
                value={currentTankId}
                onChange={e => setCurrentTankId(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-ocean-500"
              >
                {candidateTanks.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.volumeM3}m³ • {t.waterSystem})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                <span>{language === 'en' ? "Storeroom Lot Link (Mandatory)" : "Lien Magasin de Stockage (Obligatoire)"}</span>
                <span className="text-[10px] text-ocean-600 font-bold">Excel Rule</span>
              </label>
              <select
                value={storeroomId}
                onChange={e => setStoreroomId(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-ocean-500"
              >
                {storeroomItems.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.availableQuantity} {item.unit} available)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Comments */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {language === 'en' ? "Biologist Observations & Heritage Notes" : "Observations Biologiste"}
            </label>
            <textarea
              rows={2}
              value={comments}
              onChange={e => setComments(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-ocean-500"
              placeholder={language === 'en' ? "e.g., Real wild genitor selected from Moramba deepwater catch. High vitality." : "Ex: Géniteur sauvage d'exception..."}
            />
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
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-ocean-600 to-cyan-600 text-white text-xs font-bold shadow-md hover:from-ocean-700 hover:to-cyan-700 transition-all"
            >
              {language === 'en' ? "Commit Genitor Registration" : "Enregistrer le Géniteur"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};