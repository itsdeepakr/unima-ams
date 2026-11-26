// UNIMA Madagascar AMS
// Water Quality Rapid Entry Modal (Dynamic Open-Flow vs RAS)

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { Tank } from '../../types/aquaculture';
import { Droplet, AlertTriangle, CheckCircle, WifiOff, X } from 'lucide-react';

interface Props {
  tank: Tank;
  onClose: () => void;
}

export const WaterQualityEntryModal: React.FC<Props> = ({ tank, onClose }) => {
  const { addWaterReading, isOnline, currentPersona } = useMockStore();
  const { language, t } = useLanguage();

  const [tempC, setTempC] = useState<number>(28.5);
  const [ph, setPh] = useState<number>(8.10);
  const [doPercentSat, setDoPercentSat] = useState<number>(90.0);
  const [salinityPsu, setSalinityPsu] = useState<number>(34.0);

  // RAS parameters
  const [nh3Nh4, setNh3Nh4] = useState<number>(0.04);
  const [no2, setNo2] = useState<number>(0.02);
  const [no3, setNo3] = useState<number>(5.0);
  const [alkalinity, setAlkalinity] = useState<number>(140);

  const [notes, setNotes] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);

  const solubilityMgL = (14.6 - 0.38 * tempC + 0.005 * tempC * tempC) * (1 - 0.005 * salinityPsu);
  const calculatedDoMgL = Number(((doPercentSat / 100) * Math.max(5.0, solubilityMgL)).toFixed(2));

  const isDoCritical = doPercentSat < 80;
  const isPhAbnormal = ph < 7.8 || ph > 8.4;
  const isAlert = isDoCritical || isPhAbnormal;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);

    addWaterReading({
      tankId: tank.id,
      timestamp: now,
      temperatureC: Number(tempC),
      ph: Number(ph),
      doPercentSat: Number(doPercentSat),
      doMgL: calculatedDoMgL,
      salinityPsu: Number(salinityPsu),
      nh3Nh4MgL: tank.waterSystem === 'RAS' ? Number(nh3Nh4) : undefined,
      no2MgL: tank.waterSystem === 'RAS' ? Number(no2) : undefined,
      no3MgL: tank.waterSystem === 'RAS' ? Number(no3) : undefined,
      alkalinityMgL: tank.waterSystem === 'RAS' ? Number(alkalinity) : undefined,
      samplerName: currentPersona.name,
      isAlert,
      alertReason: isDoCritical 
        ? (language === 'en' ? 'Critical Dissolved Oxygen (< 80% Sat) - Aeration required' : 'Oxygène Dissous critique (< 80% Sat) - Aération requise')
        : isPhAbnormal 
          ? (language === 'en' ? 'Warning: pH outside optimal band (7.8 - 8.4)' : 'Attention: pH hors plage optimale (7.8 - 8.4)')
          : undefined,
    });

    setSubmitted(true);
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-ocean-600 to-ocean-700 text-white">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <Droplet className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">
                {language === 'en' ? "Water Quality Measurement" : "Mesure Qualité de l'Eau"}
              </h3>
              <p className="text-xs text-ocean-100">
                {tank.name} • {tank.waterSystem === 'RAS' ? t.common.ras : t.common.openFlow}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 transition-colors text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {!isOnline && (
            <div className="flex items-center space-x-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm">
              <WifiOff className="w-4 h-4 flex-shrink-0 text-amber-600" />
              <span>
                <strong>{language === 'en' ? "Offline Mode Active:" : "Mode Hors-Ligne:"}</strong> {language === 'en' ? "Transaction will be queued locally and auto-synced upon network reconnection." : "Transaction mise en attente locale et synchronisée dès reconnexion."}
              </span>
            </div>
          )}

          {submitted ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
              <CheckCircle className="w-14 h-14 text-emerald-500 animate-bounce" />
              <h4 className="text-xl font-bold text-slate-800">
                {language === 'en' ? "Measurement Successfully Logged!" : "Mesure Enregistrée avec Succès !"}
              </h4>
              <p className="text-sm text-slate-500">
                {isOnline 
                  ? (language === 'en' ? "Synced with central operational database" : "Synchronisé avec la base centrale")
                  : (language === 'en' ? "Stored in local offline queue" : "Stocké en cache hors-ligne")}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {/* Temperature */}
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {language === 'en' ? "Water Temperature" : "Température Eau"}
                  </label>
                  <div className="flex items-center space-x-2">
                    <input 
                      type="number" 
                      step="0.1" 
                      min="20" 
                      max="36" 
                      value={tempC}
                      onChange={(e) => setTempC(parseFloat(e.target.value) || 0)}
                      className="w-full text-lg font-bold text-slate-800 bg-white border border-slate-300 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-ocean-500 focus:outline-none"
                    />
                    <span className="text-sm font-semibold text-slate-500">°C</span>
                  </div>
                  <span className="text-[11px] text-slate-400">Optimal: 28.0 - 29.5°C</span>
                </div>

                {/* pH */}
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    pH (0–14)
                  </label>
                  <div className="flex items-center space-x-2">
                    <input 
                      type="number" 
                      step="0.01" 
                      min="6.0" 
                      max="9.0" 
                      value={ph}
                      onChange={(e) => setPh(parseFloat(e.target.value) || 0)}
                      className="w-full text-lg font-bold text-slate-800 bg-white border border-slate-300 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-ocean-500 focus:outline-none"
                    />
                  </div>
                  <span className={`text-[11px] ${isPhAbnormal ? 'text-rose-600 font-semibold' : 'text-slate-400'}`}>
                    Optimal: 7.80 - 8.35
                  </span>
                </div>

                {/* Dissolved Oxygen Saturation */}
                <div className={`p-3.5 rounded-xl border col-span-2 ${isDoCritical ? 'bg-rose-50 border-rose-300' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      {language === 'en' ? "Dissolved Oxygen Saturation % (Primary Visual)" : "Oxygène Dissous - Saturation %"}
                    </label>
                    {isDoCritical && (
                      <span className="flex items-center text-xs font-bold text-rose-600 animate-pulse">
                        <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                        {language === 'en' ? "Critical (< 80%)" : "Critique (< 80%)"}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3 items-center">
                    <div className="flex items-center space-x-2">
                      <input 
                        type="number" 
                        step="0.5" 
                        min="40" 
                        max="140" 
                        value={doPercentSat}
                        onChange={(e) => setDoPercentSat(parseFloat(e.target.value) || 0)}
                        className={`w-full text-xl font-bold bg-white border rounded-lg px-3 py-1.5 focus:ring-2 focus:outline-none ${isDoCritical ? 'border-rose-400 text-rose-700 focus:ring-rose-400' : 'border-slate-300 text-slate-800 focus:ring-ocean-500'}`}
                      />
                      <span className="text-sm font-semibold text-slate-500">% Sat</span>
                    </div>

                    <div className="bg-white/80 p-2 rounded-lg border border-slate-200 text-right">
                      <span className="block text-[11px] text-slate-500 font-medium">
                        {language === 'en' ? "Auto-Derived mg/L" : "Calcul automatique mg/L"}
                      </span>
                      <span className="text-lg font-mono font-bold text-ocean-700">
                        {calculatedDoMgL} <span className="text-xs font-normal text-slate-600">mg/L</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Salinity */}
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {language === 'en' ? "Salinity (PSU)" : "Salinité (PSU)"}
                  </label>
                  <div className="flex items-center space-x-2">
                    <input 
                      type="number" 
                      step="0.5" 
                      min="0" 
                      max="50" 
                      value={salinityPsu}
                      onChange={(e) => setSalinityPsu(parseFloat(e.target.value) || 0)}
                      className="w-full text-lg font-bold text-slate-800 bg-white border border-slate-300 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-ocean-500 focus:outline-none"
                    />
                    <span className="text-sm font-semibold text-slate-500">PSU (g/L)</span>
                  </div>
                </div>
              </div>

              {/* RAS Specific Parameters Section */}
              {tank.waterSystem === 'RAS' ? (
                <div className="p-4 bg-cyan-50/60 rounded-xl border border-cyan-200 space-y-3">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-500"></span>
                    <h5 className="text-xs font-bold uppercase tracking-wider text-cyan-900">
                      {language === 'en' ? "Recirculating Aquaculture System (RAS) Parameters" : "Paramètres Circuit Recyclé (RAS)"}
                    </h5>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Ammonia NH3 / NH4+ (mg/L)
                      </label>
                      <input 
                        type="number" 
                        step="0.01" 
                        value={nh3Nh4}
                        onChange={(e) => setNh3Nh4(parseFloat(e.target.value) || 0)}
                        className="w-full text-sm font-semibold bg-white border border-slate-300 rounded-md px-2.5 py-1.5 mt-0.5"
                      />
                      <span className="text-[10px] text-slate-400">Max: 0.10 mg/L</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Nitrites NO2- (mg/L)
                      </label>
                      <input 
                        type="number" 
                        step="0.01" 
                        value={no2}
                        onChange={(e) => setNo2(parseFloat(e.target.value) || 0)}
                        className="w-full text-sm font-semibold bg-white border border-slate-300 rounded-md px-2.5 py-1.5 mt-0.5"
                      />
                      <span className="text-[10px] text-slate-400">Max: 0.05 mg/L</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Nitrates NO3- (mg/L)
                      </label>
                      <input 
                        type="number" 
                        step="0.1" 
                        value={no3}
                        onChange={(e) => setNo3(parseFloat(e.target.value) || 0)}
                        className="w-full text-sm font-semibold bg-white border border-slate-300 rounded-md px-2.5 py-1.5 mt-0.5"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600">
                        Alkalinity (mg/L)
                      </label>
                      <input 
                        type="number" 
                        step="5" 
                        value={alkalinity}
                        onChange={(e) => setAlkalinity(parseFloat(e.target.value) || 0)}
                        className="w-full text-sm font-semibold bg-white border border-slate-300 rounded-md px-2.5 py-1.5 mt-0.5"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-slate-100 rounded-xl text-xs text-slate-500 italic">
                  {language === 'en' 
                    ? "Note: Open-Flow tank configuration. Nitrogen parameters hidden per FRD rules." 
                    : "Note: Circuit Ouvert. Paramètres azotes masqués selon le FRD."}
                </div>
              )}

              {/* Operator Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {language === 'en' ? "Observations & Field Notes" : "Observations & Commentaires"}
                </label>
                <input 
                  type="text" 
                  placeholder={language === 'en' ? "Ex: Checked water clarity and inflow rate..." : "Ex: Débit vérifié, eau claire..."}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full text-sm bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 focus:bg-white focus:ring-2 focus:ring-ocean-500 focus:outline-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-sm font-bold text-white bg-ocean-600 hover:bg-ocean-700 active:bg-ocean-800 rounded-xl shadow-lg shadow-ocean-600/25 transition-all flex items-center space-x-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>{language === 'en' ? "Commit Reading" : "Enregistrer la Mesure"}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
