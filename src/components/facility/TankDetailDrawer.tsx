// UNIMA Madagascar AMS
// Tank Detail Drawer Component (Clean English Default + French Toggle)

import React, { useState } from 'react';
import { Tank } from '../../types/aquaculture';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { formatCount } from '../../utils/formatters';
import { 
  X, 
  Droplet, 
  Utensils, 
  Clock, 
  AlertTriangle
} from 'lucide-react';
import { WaterQualityEntryModal } from '../field/WaterQualityEntryModal';

interface Props {
  tank: Tank;
  onClose: () => void;
}

export const TankDetailDrawer: React.FC<Props> = ({ tank, onClose }) => {
  const { readings, feedingEvents, females, addFeedingEvent } = useMockStore();
  const { language, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'WATER' | 'FEEDING' | 'MAINTENANCE'>('OVERVIEW');
  const [showWaterModal, setShowWaterModal] = useState<boolean>(false);
  const [showFeedModal, setShowFeedModal] = useState<boolean>(false);
  const [closureWarning, setClosureWarning] = useState<boolean>(false);
  const [overrideReason, setOverrideReason] = useState<string>('');

  const [feedType, setFeedType] = useState<string>('Gemma Micro 300 (Skretting)');
  const [feedQty, setFeedQty] = useState<number>(0.4);

  const tankReadings = readings.filter(r => r.tankId === tank.id);
  const tankFeedings = feedingEvents.filter(f => f.tankId === tank.id);
  const tankFemales = females.filter(f => f.currentTankId === tank.id);

  const isRas = tank.waterSystem === 'RAS';

  const handleQuickFeedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    addFeedingEvent({
      tankId: tank.id,
      timestamp: now,
      feedType: 'MICROPELLET',
      itemName: feedType,
      inventoryLotCode: 'LOT-GEM-12',
      quantity: Number(feedQty),
      unit: 'kg',
      operator: 'Shift Technician',
      leftoverObservation: 'LIGHT',
      notes: 'Scheduled regular ration distribution'
    });
    setShowFeedModal(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/40 backdrop-blur-sm animate-fadeIn">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-2xl bg-white shadow-2xl border-l border-slate-200 flex flex-col">
          {/* Header */}
          <div className="p-6 bg-gradient-to-r from-ocean-700 to-ocean-800 text-white flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="font-mono font-black text-2xl text-white">
                  {tank.shortCode}
                </span>
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                  isRas ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-400/40' : 'bg-blue-500/30 text-blue-200 border border-blue-400/40'
                }`}>
                  {isRas ? t.common.ras : t.common.openFlow}
                </span>
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-white/20 text-white">
                  {tank.status}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-ocean-100">
                {tank.name}
              </h3>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Nav Tabs */}
          <div className="flex border-b border-slate-200 px-6 bg-slate-50 gap-2 overflow-x-auto">
            {[
              { id: 'OVERVIEW', label: language === 'en' ? 'Overview' : 'Vue Générale' },
              { id: 'WATER', label: language === 'en' ? `Water Quality (${tankReadings.length})` : `Qualité de l'Eau (${tankReadings.length})` },
              { id: 'FEEDING', label: language === 'en' ? `Feeding Log (${tankFeedings.length})` : `Alimentation (${tankFeedings.length})` },
              { id: 'MAINTENANCE', label: language === 'en' ? 'Hygiene & Closure' : 'Nettoyage & Clôture' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-3 px-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'border-ocean-600 text-ocean-700 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {activeTab === 'OVERVIEW' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">
                      {language === 'en' ? "Current Stage" : "Stade Actuel"}
                    </span>
                    <span className="text-base font-extrabold text-slate-900 mt-1 block">
                      {tank.currentStage}
                    </span>
                  </div>

                  <div className="p-4 bg-ocean-50 rounded-2xl border border-ocean-200">
                    <span className="text-xs text-ocean-600 font-semibold uppercase tracking-wider block">
                      {language === 'en' ? "Live Stock" : "Population Live"}
                    </span>
                    <span className="text-xl font-extrabold text-ocean-900 mt-1 block font-mono">
                      {formatCount(tank.stockCount)}
                    </span>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                    <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">
                      {language === 'en' ? "Tank Capacity" : "Volume Bac"}
                    </span>
                    <span className="text-base font-extrabold text-slate-900 mt-1 block">
                      {tank.volumeM3} m³ ({formatCount(tank.volumeM3 * 1000)} L)
                    </span>
                  </div>
                </div>

                {tankFemales.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-bold text-sm text-slate-900 flex items-center">
                      <span>{language === 'en' ? "Females Housed in this Maturation Unit:" : "Génitrices Présentes dans ce Bac :"}</span>
                      <span className="ml-2 px-2 py-0.5 bg-ocean-100 text-ocean-800 rounded-full text-xs font-mono font-bold">
                        {tankFemales.length}
                      </span>
                    </h4>

                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
                      {tankFemales.map(f => (
                        <div key={f.id} className="p-3 flex items-center justify-between hover:bg-slate-50">
                          <div className="flex items-center space-x-3">
                            <span className="w-3 h-3 rounded-full border border-slate-400"
                              style={{
                                backgroundColor: 
                                  (f.ringColor || f.eyetagColor) === 'NO' ? '#0f172a' :
                                  (f.ringColor || f.eyetagColor) === 'BL' ? '#0284c7' :
                                  (f.ringColor || f.eyetagColor) === 'BR' ? '#78350f' :
                                  (f.ringColor || f.eyetagColor) === 'VE' ? '#16a34a' : '#dc2626'
                              }}
                            />
                            <div>
                              <span className="font-mono font-bold text-sm text-slate-900">
                                {f.displayName || `${f.eyetagColor || 'NO'}-${f.eyetagNumber || '0000'}` || f.id}
                              </span>
                              <span className="text-xs text-slate-500 ml-2">
                                {f.family}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                              (f.gonadStage || 1) === 4 
                                ? 'bg-amber-100 text-amber-800 border border-amber-300 animate-pulse' 
                                : 'bg-slate-100 text-slate-700'
                            }`}>
                              Stage {f.gonadStage || 1}
                            </span>
                            <span className="text-xs font-mono text-slate-600">
                              {f.weightGrams || f.averageWeightGrams}g
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    {language === 'en' ? "Point-of-Work Actions" : "Actions au Bac"}
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setShowWaterModal(true)}
                      className="p-3 bg-white border border-slate-300 hover:border-ocean-500 hover:bg-ocean-50 rounded-xl flex items-center justify-center space-x-2 text-sm font-bold text-ocean-700 shadow-2xs transition-all"
                    >
                      <Droplet className="w-4 h-4 text-ocean-600" />
                      <span>{language === 'en' ? "Log Water Quality" : "Saisir Mesure d'Eau"}</span>
                    </button>

                    <button
                      onClick={() => setShowFeedModal(true)}
                      className="p-3 bg-white border border-slate-300 hover:border-amber-500 hover:bg-amber-50 rounded-xl flex items-center justify-center space-x-2 text-sm font-bold text-amber-700 shadow-2xs transition-all"
                    >
                      <Utensils className="w-4 h-4 text-amber-600" />
                      <span>{language === 'en' ? "Log Feeding" : "Distribuer Ration"}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'WATER' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-sm text-slate-900">
                    {language === 'en' ? "Readings History" : "Historique des Relevés"}
                  </h4>
                  <button
                    onClick={() => setShowWaterModal(true)}
                    className="px-3 py-1.5 bg-ocean-600 text-white rounded-lg text-xs font-bold hover:bg-ocean-700 flex items-center space-x-1"
                  >
                    <Droplet className="w-3.5 h-3.5" />
                    <span>{language === 'en' ? "New Reading" : "Nouvelle Mesure"}</span>
                  </button>
                </div>

                {tankReadings.length === 0 ? (
                  <p className="text-sm text-slate-400 py-8 text-center italic">
                    {language === 'en' ? "No water readings logged today for this tank." : "Aucun relevé enregistré aujourd'hui."}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {tankReadings.map(r => (
                      <div 
                        key={r.id} 
                        className={`p-4 rounded-xl border ${
                          r.isAlert ? 'border-rose-300 bg-rose-50/30' : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-xs font-semibold text-slate-600 flex items-center">
                            <Clock className="w-3.5 h-3.5 mr-1 text-slate-400" />
                            {r.timestamp}
                          </span>
                          <span className="text-xs font-bold text-slate-700">
                            {r.samplerName}
                          </span>
                        </div>

                        <div className="grid grid-cols-4 gap-2 text-center py-2 bg-white rounded-lg border border-slate-100">
                          <div>
                            <span className="block text-[10px] text-slate-400">Temp</span>
                            <span className="text-sm font-bold text-slate-800">{r.temperatureC}°C</span>
                          </div>
                          <div>
                            <span className="block text-[10px] text-slate-400">pH</span>
                            <span className="text-sm font-bold text-slate-800">{r.ph}</span>
                          </div>
                          <div>
                            <span className="block text-[10px] text-slate-400">O2 Sat %</span>
                            <span className={`text-sm font-bold ${r.doPercentSat < 80 ? 'text-rose-600' : 'text-slate-800'}`}>
                              {r.doPercentSat}%
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] text-slate-400">O2 mg/L</span>
                            <span className="text-sm font-mono font-bold text-ocean-700">{r.doMgL}</span>
                          </div>
                        </div>

                        {r.alertReason && (
                          <div className="mt-2 text-xs font-semibold text-rose-600 flex items-center">
                            <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                            {r.alertReason}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'FEEDING' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-sm text-slate-900">
                    {language === 'en' ? "Feed & Treatment Issues" : "Distributions d'Aliments"}
                  </h4>
                  <button
                    onClick={() => setShowFeedModal(true)}
                    className="px-3 py-1.5 bg-amber-600 text-white rounded-lg text-xs font-bold hover:bg-amber-700 flex items-center space-x-1"
                  >
                    <Utensils className="w-3.5 h-3.5" />
                    <span>{t.common.feed}</span>
                  </button>
                </div>

                {tankFeedings.length === 0 ? (
                  <p className="text-sm text-slate-400 py-8 text-center italic">
                    {language === 'en' ? "No feeding transactions recorded today." : "Aucune distribution enregistrée aujourd'hui."}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {tankFeedings.map(f => (
                      <div key={f.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                        <div>
                          <div className="font-bold text-sm text-slate-900">{f.itemName}</div>
                          <div className="text-xs text-slate-500">
                            Lot: <span className="font-mono">{f.inventoryLotCode}</span> • {f.timestamp}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-base font-bold text-amber-700">
                            {f.quantity} {f.unit}
                          </span>
                          <span className="block text-[11px] text-slate-400">
                            {language === 'en' ? "Leftover:" : "Restes:"} {f.leftoverObservation || 'None'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'MAINTENANCE' && (
              <div className="space-y-5">
                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-300 space-y-3">
                  <div className="flex items-start space-x-2.5">
                    <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h5 className="font-bold text-sm text-amber-900">
                        {language === 'en' ? "Tank Closure & Dry-Out Guard (Rule CFG-005)" : "Clôture / Mise en Assec (Règle CFG-005)"}
                      </h5>
                      <p className="text-xs text-amber-800 mt-1">
                        {language === 'en'
                          ? `Warning: This tank currently contains ${tank.stockCount} live animals. Closing this tank without stock transfer requires supervisor override justification.`
                          : `Règle CFG-005: Le bac contient encore ${tank.stockCount} individus vivants. Une dérogation superviseur est obligatoire.`}
                      </p>
                    </div>
                  </div>

                  {closureWarning ? (
                    <div className="space-y-3 pt-2">
                      <label className="block text-xs font-bold text-amber-900">
                        {language === 'en' ? "Mandatory Supervisor Override Reason:" : "Motif de dérogation obligatoire :"}
                      </label>
                      <input 
                        type="text" 
                        placeholder={language === 'en' ? "Ex: Emergency transfer to BM1.6 approved by supervisor..." : "Ex: Transfert d'urgence validé..."}
                        value={overrideReason}
                        onChange={(e) => setOverrideReason(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-amber-400 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
                      />
                      <div className="flex space-x-2">
                        <button
                          disabled={!overrideReason.trim()}
                          onClick={() => {
                            alert(language === 'en' ? "Tank closed under audited supervisor override." : "Bac clôturé sous dérogation superviseur auditée.");
                            setClosureWarning(false);
                            onClose();
                          }}
                          className="px-4 py-2 bg-rose-600 text-white rounded-lg font-bold text-xs disabled:opacity-50"
                        >
                          {language === 'en' ? "Confirm Override & Deactivate" : "Confirmer Clôture Forcée"}
                        </button>
                        <button
                          onClick={() => setClosureWarning(false)}
                          className="px-3 py-2 bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
                        >
                          {t.common.cancel}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setClosureWarning(true)}
                      className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow transition-colors"
                    >
                      {language === 'en' ? "Initiate Dry-Out & Closure" : "Demander la Mise en Assec"}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Quick Feed Modal */}
          {showFeedModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
              <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <h4 className="font-bold text-slate-900 text-base">
                    {language === 'en' ? `Feed Tank ${tank.shortCode}` : `Alimenter le Bac ${tank.shortCode}`}
                  </h4>
                  <button onClick={() => setShowFeedModal(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleQuickFeedSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {language === 'en' ? "Feed Item / Size Grade" : "Type d'aliment"}
                    </label>
                    <select
                      value={feedType}
                      onChange={(e) => setFeedType(e.target.value)}
                      className="w-full p-2.5 border border-slate-300 rounded-xl text-sm font-semibold bg-white"
                    >
                      <option>Gemma Micro 300 (Skretting - Bio)</option>
                      <option>Frippak PL Feeds (&lt;150µm)</option>
                      <option>Live Artemia Nauplii Suspension</option>
                      <option>Prepared Squid / Marine Paste</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {language === 'en' ? "Quantity (kg or Litres)" : "Quantité (kg ou Litres)"}
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      value={feedQty}
                      onChange={(e) => setFeedQty(parseFloat(e.target.value) || 0)}
                      className="w-full p-2.5 border border-slate-300 rounded-xl text-lg font-bold bg-white"
                    />
                  </div>

                  <div className="flex justify-end space-x-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowFeedModal(false)}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                    >
                      {t.common.cancel}
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-md"
                    >
                      {t.common.commit}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {showWaterModal && (
            <WaterQualityEntryModal 
              tank={tank} 
              onClose={() => setShowWaterModal(false)} 
            />
          )}
        </div>
      </div>
    </div>
  );
};
