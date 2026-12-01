// UNIMA Madagascar AMS
// Microbiology & Quality Assurance Lab (Store-persisted TCBS Y/G Ratio + Repeatable Colony IDs + 12h Deferred Link) — FRD §15

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { LabSample } from '../../types/aquaculture';
import { formatCount } from '../../utils/formatters';
import { CheckCircle2, Clock, FlaskConical, Plus, X } from 'lucide-react';

export const MicrobiologyLabView: React.FC = () => {
  const { labSamples, tanks, addLabSample, recordLabResult, currentPersona } = useMockStore();
  const { language, t } = useLanguage();

  const [showNewModal, setShowNewModal] = useState<boolean>(false);
  const [deferredSample, setDeferredSample] = useState<LabSample | null>(null);

  const [selectedTank, setSelectedTank] = useState<string>(tanks[0]?.id || 'BM_1.4');
  const [sampleType, setSampleType] = useState<LabSample['sampleType']>('WATER');
  const [plateType, setPlateType] = useState<LabSample['plateType']>('TCBS_AGAR');

  const [greenColonies, setGreenColonies] = useState<number>(15);
  const [yellowColonies, setYellowColonies] = useState<number>(240);
  const [colonyIdsText, setColonyIdsText] = useState<string>('COL-TCBS-01, COL-TCBS-02');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    addLabSample({
      sampleTimestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      tankId: selectedTank,
      sampleType,
      plateType,
      status: 'INCUBATING',
      technician: currentPersona.name,
      evaluation: 'ACCEPTABLE',
      colonyIds: [],
    });
    setShowNewModal(false);
  };

  const handleSaveReading = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deferredSample) return;
    const cols = colonyIdsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    recordLabResult(deferredSample.id, greenColonies, yellowColonies, cols);
    setDeferredSample(null);
  };

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-700">
            Sanitary Control & Bacteriology (§15)
          </span>
          <h2 className="text-lg font-black text-slate-900 mt-0.5 flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-purple-600" />
            <span>{t.lab.title}</span>
          </h2>
          <p className="text-xs text-slate-500">{t.lab.linkingNotice}</p>
        </div>
        <button
          onClick={() => setShowNewModal(true)}
          className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Sample</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-[10px] font-extrabold uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="p-3">Sample ID</th>
                <th className="p-3">Tank / Unit</th>
                <th className="p-3">Type & Agar</th>
                <th className="p-3">Yellow CFU</th>
                <th className="p-3">Green CFU</th>
                <th className="p-3">Y/G Ratio</th>
                <th className="p-3">Colony IDs</th>
                <th className="p-3">Evaluation</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {labSamples.map((s) => {
                const yg =
                  s.ratioYG ??
                  (s.greenColonies && s.greenColonies > 0 && s.yellowColonies !== undefined
                    ? Math.round((s.yellowColonies / s.greenColonies) * 10) / 10
                    : undefined);
                return (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="p-3 font-mono font-bold text-slate-900">{s.id}</td>
                    <td className="p-3 font-mono font-bold text-ocean-700">{s.tankId}</td>
                    <td className="p-3">{s.sampleType} · {s.plateType}</td>
                    <td className="p-3 font-mono font-bold text-amber-700">{s.yellowColonies !== undefined ? formatCount(s.yellowColonies) : '—'}</td>
                    <td className="p-3 font-mono font-bold text-emerald-700">{s.greenColonies !== undefined ? formatCount(s.greenColonies) : '—'}</td>
                    <td className="p-3 font-mono font-black text-purple-700">{yg !== undefined ? yg.toFixed(1) : 'Pending'}</td>
                    <td className="p-3 font-mono text-[11px] text-slate-600">{(s.colonyIds || []).join(', ') || '—'}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          s.evaluation === 'OPTIMAL'
                            ? 'bg-emerald-100 text-emerald-800'
                            : s.evaluation === 'PATHOGEN_WARNING'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {s.evaluation}
                      </span>
                    </td>
                    <td className="p-3">
                      {s.status === 'INCUBATING' ? (
                        <button
                          onClick={() => setDeferredSample(s)}
                          className="px-2.5 py-1 rounded-lg bg-purple-600 text-white font-bold text-[11px] flex items-center gap-1"
                        >
                          <Clock className="w-3 h-3" /> Enter 12h Reading
                        </button>
                      ) : (
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Linked
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <form onSubmit={handleRegister} className="bg-white rounded-2xl border p-5 max-w-md w-full space-y-3 text-xs">
            <div className="flex justify-between items-center border-b pb-2">
              <h4 className="font-bold text-sm text-slate-900">Register Microbiology Plate Sample</h4>
              <button type="button" onClick={() => setShowNewModal(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <select value={selectedTank} onChange={(e) => setSelectedTank(e.target.value)} className="w-full p-2 border rounded-xl font-mono font-bold">
              {tanks.map((tk) => <option key={tk.id} value={tk.id}>{tk.id}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <select value={sampleType} onChange={(e) => setSampleType(e.target.value as any)} className="p-2 border rounded-lg font-bold">
                <option value="WATER">WATER</option>
                <option value="LARVAE">LARVAE</option>
                <option value="ALGAE">ALGAE</option>
                <option value="SWAB">SWAB</option>
              </select>
              <select value={plateType} onChange={(e) => setPlateType(e.target.value as any)} className="p-2 border rounded-lg font-bold">
                <option value="TCBS_AGAR">TCBS Agar</option>
                <option value="MARINE_AGAR">Marine Agar</option>
              </select>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-purple-600 text-white font-bold">Create Sample</button>
          </form>
        </div>
      )}

      {deferredSample && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <form onSubmit={handleSaveReading} className="bg-white rounded-2xl border p-5 max-w-md w-full space-y-3 text-xs">
            <div className="flex justify-between items-center border-b pb-2">
              <h4 className="font-bold text-sm text-slate-900">12h Deferred Reading ({deferredSample.tankId})</h4>
              <button type="button" onClick={() => setDeferredSample(null)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold mb-1">Yellow Colonies (CFU/mL)</label>
                <input type="number" value={yellowColonies} onChange={(e) => setYellowColonies(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
              </div>
              <div>
                <label className="block font-bold mb-1">Green Colonies (CFU/mL)</label>
                <input type="number" value={greenColonies} onChange={(e) => setGreenColonies(Number(e.target.value))} className="w-full p-2 border rounded-lg font-bold" />
              </div>
            </div>
            <div>
              <label className="block font-bold mb-1">Repeatable Colony IDs (comma-separated)</label>
              <input type="text" value={colonyIdsText} onChange={(e) => setColonyIdsText(e.target.value)} className="w-full p-2 border rounded-lg font-mono" />
            </div>
            <div className="p-2 bg-purple-50 rounded-lg font-mono font-bold text-purple-800">
              Live Y/G Ratio: {greenColonies > 0 ? (yellowColonies / greenColonies).toFixed(1) : yellowColonies}
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-purple-600 text-white font-bold">Save & Compute Y/G</button>
          </form>
        </div>
      )}
    </div>
  );
};
