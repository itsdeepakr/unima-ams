// UNIMA Madagascar AMS
// Microbiology & Quality Lab Component (Clean English Default + French Toggle)

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { LabSample } from '../../types/aquaculture';
import { 
  FlaskConical, 
  Clock, 
  Plus, 
  Microscope,
  Info
} from 'lucide-react';

export const MicrobiologyLabView: React.FC = () => {
  const { labSamples, tanks } = useMockStore();
  const { language, t } = useLanguage();
  const [samplesList, setSamplesList] = useState<LabSample[]>(labSamples);
  const [showNewSampleModal, setShowNewSampleModal] = useState<boolean>(false);
  const [deferredModalSample, setDeferredModalSample] = useState<LabSample | null>(null);

  // New sample form state
  const [selectedTank, setSelectedTank] = useState<string>('L-01');
  const [sampleType, setSampleType] = useState<LabSample['sampleType']>('WATER');
  const [plateType, setPlateType] = useState<LabSample['plateType']>('TCBS_AGAR');

  // Deferred 12h reading state
  const [greenColonies, setGreenColonies] = useState<number>(10);
  const [yellowColonies, setYellowColonies] = useState<number>(85);

  const handleRegisterSample = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const newSample: LabSample = {
      id: `LAB-${new Date().toISOString().substring(0, 10)}-${Date.now().toString().slice(-2)}`,
      sampleTimestamp: now,
      tankId: selectedTank,
      sampleType,
      plateType,
      status: 'INCUBATING',
      technician: 'Dr. Jerome Lab',
      evaluation: 'ACCEPTABLE'
    };
    setSamplesList([newSample, ...samplesList]);
    setShowNewSampleModal(false);
  };

  const handleCommitDeferredReading = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deferredModalSample) return;

    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const totalCfu = greenColonies + yellowColonies;
    const isWarning = greenColonies > 50;

    const updated = samplesList.map(s => {
      if (s.id === deferredModalSample.id) {
        return {
          ...s,
          resultTimestamp: now,
          greenColonies,
          yellowColonies,
          totalCfuMl: totalCfu,
          status: 'COMPLETED' as const,
          evaluation: (isWarning ? 'PATHOGEN_WARNING' : greenColonies > 25 ? 'ACCEPTABLE' : 'OPTIMAL') as any
        };
      }
      return s;
    });

    setSamplesList(updated);
    setDeferredModalSample(null);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-700">
              {language === 'en' ? "Sanitary Control & Bacteriology" : "Contrôle Sanitaire & Bactériologie"}
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-1">
            {t.lab.title}
          </h2>
          <p className="text-xs text-slate-500">
            {t.lab.subtitle}
          </p>
        </div>

        <button
          onClick={() => setShowNewSampleModal(true)}
          className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-600/20 transition-all flex items-center space-x-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'en' ? "New Sanitary Sample" : "Nouveau Prélèvement"}</span>
        </button>
      </div>

      {/* Explanatory Protocol Alert Banner */}
      <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-2xl flex items-start space-x-3 text-xs text-purple-900">
        <Info className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">
            {language === 'en' 
              ? "Rule FR-21 — 12-Hour Deferred Result Linking Protocol:" 
              : "Règle FR-21 — Liaison Rétroactive à 12 Heures :"}
          </p>
          <p className="text-purple-800">
            {t.lab.linkingNotice}
          </p>
        </div>
      </div>

      {/* Samples Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900 flex items-center space-x-2">
            <Microscope className="w-4 h-4 text-purple-600" />
            <span>{language === 'en' ? `Petri Dishes & Active Incubations (${samplesList.length})` : `Boîtes de Pétri & Analyses (${samplesList.length})`}</span>
          </h3>
          <span className="text-xs font-semibold text-slate-400 font-mono">
            {language === 'en' ? "Media: TCBS Vibrio Agar" : "Milieu: Gélose TCBS"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">{language === 'en' ? "Sample ID" : "Échantillon"}</th>
                <th className="py-3 px-4">{language === 'en' ? "Tank & Matrix" : "Bac & Matrice"}</th>
                <th className="py-3 px-4">{language === 'en' ? "Sampling (Day T)" : "Prélèvement (Jour J)"}</th>
                <th className="py-3 px-4">{language === 'en' ? "Reading (Day T+1)" : "Lecture (Jour J+1)"}</th>
                <th className="py-3 px-4">{language === 'en' ? "Green Colonies" : "Colonies Vertes"}</th>
                <th className="py-3 px-4">{language === 'en' ? "Yellow Colonies" : "Colonies Jaunes"}</th>
                <th className="py-3 px-4">{language === 'en' ? "Evaluation" : "Évaluation"}</th>
                <th className="py-3 px-4 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {samplesList.map(s => {
                const isIncubating = s.status === 'INCUBATING';
                const isWarning = s.evaluation === 'PATHOGEN_WARNING';

                return (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {s.id}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-800">{s.tankId}</span>
                      <span className="text-slate-400 block text-[11px] capitalize">{s.sampleType.toLowerCase()}</span>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {s.sampleTimestamp}
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {isIncubating ? (
                        <span className="flex items-center text-amber-600 font-semibold animate-pulse">
                          <Clock className="w-3.5 h-3.5 mr-1" />
                          {language === 'en' ? "Incubating (~12h)" : "En Étuve (~12h)"}
                        </span>
                      ) : (
                        s.resultTimestamp
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      {isIncubating ? (
                        <span className="text-slate-300">--</span>
                      ) : (
                        <span className={`font-mono font-bold ${s.greenColonies && s.greenColonies > 30 ? 'text-rose-600' : 'text-emerald-700'}`}>
                          {s.greenColonies} CFU
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      {isIncubating ? (
                        <span className="text-slate-300">--</span>
                      ) : (
                        <span className="font-mono font-bold text-amber-700">
                          {s.yellowColonies} CFU
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${
                        isIncubating 
                          ? 'bg-amber-100 text-amber-800' 
                          : isWarning 
                            ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}>
                        {isIncubating ? (language === 'en' ? 'Incubating' : 'En Étuve') : s.evaluation}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {isIncubating ? (
                        <button
                          onClick={() => setDeferredModalSample(s)}
                          className="px-3 py-1.5 bg-purple-600 text-white rounded-lg font-bold text-xs hover:bg-purple-700 transition-colors shadow-2xs"
                        >
                          {language === 'en' ? "Enter Count" : "Saisir"}
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400 font-semibold">{language === 'en' ? "Verified" : "Validé"}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Sample Registration Modal */}
      {showNewSampleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full border border-slate-200 shadow-2xl space-y-4">
            <h3 className="font-bold text-lg text-slate-900">
              {language === 'en' ? "Register Sanitary Sample" : "Enregistrer un Prélèvement"}
            </h3>

            <form onSubmit={handleRegisterSample} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {language === 'en' ? "Sampled Tank" : "Bac Prélevé"}
                </label>
                <select
                  value={selectedTank}
                  onChange={(e) => setSelectedTank(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold"
                >
                  {tanks.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {language === 'en' ? "Sample Matrix" : "Matrice Prélevée"}
                </label>
                <select
                  value={sampleType}
                  onChange={(e) => setSampleType(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold"
                >
                  <option value="WATER">{language === 'en' ? "Tank Water" : "Eau du Bac"}</option>
                  <option value="LARVAE">{language === 'en' ? "Crushed Larvae" : "Broyat Larvaire"}</option>
                  <option value="SWAB">{language === 'en' ? "Surface Swab" : "Écouvillon Paroi"}</option>
                  <option value="ALGAE">{language === 'en' ? "Microalgae Culture" : "Culture Microalgues"}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {language === 'en' ? "Agar Media Type" : "Milieu Gélose"}
                </label>
                <select
                  value={plateType}
                  onChange={(e) => setPlateType(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold"
                >
                  <option value="TCBS_AGAR">TCBS Agar (Vibrio Selective Screen)</option>
                  <option value="MARINE_AGAR">Marine Agar (Total Heterotrophic Count)</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewSampleModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-md"
                >
                  {language === 'en' ? "Begin 12h Incubation" : "Mettre en Étuve"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Deferred Result Reading Modal */}
      {deferredModalSample && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full border border-slate-200 shadow-2xl space-y-4">
            <h3 className="font-bold text-lg text-slate-900">
              {t.lab.enterReading}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'en' ? "Sample:" : "Échantillon:"} <strong className="font-mono text-slate-800">{deferredModalSample.id}</strong> • {language === 'en' ? "Tank:" : "Bac:"} {deferredModalSample.tankId}
            </p>

            <form onSubmit={handleCommitDeferredReading} className="space-y-4">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block text-xs font-bold text-emerald-800 mb-1">
                  {t.lab.greenColonies}
                </label>
                <input
                  type="number"
                  min="0"
                  value={greenColonies}
                  onChange={(e) => setGreenColonies(parseInt(e.target.value) || 0)}
                  className="w-full text-lg font-bold font-mono p-2 bg-white border border-slate-300 rounded-lg"
                />
                <span className="text-[10px] text-slate-400">{language === 'en' ? "Action threshold: > 30 CFU" : "Seuil de vigilance : > 30 CFU"}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block text-xs font-bold text-amber-800 mb-1">
                  {t.lab.yellowColonies}
                </label>
                <input
                  type="number"
                  min="0"
                  value={yellowColonies}
                  onChange={(e) => setYellowColonies(parseInt(e.target.value) || 0)}
                  className="w-full text-lg font-bold font-mono p-2 bg-white border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeferredModalSample(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-md"
                >
                  {t.common.commit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
