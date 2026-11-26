// UNIMA Madagascar AMS
// Batch Lineage & Traceability Tree Component (Clean English Default + French Toggle)

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { formatCount } from '../../utils/formatters';
import { 
  GitFork, 
  Award, 
  ShieldCheck, 
  Layers
} from 'lucide-react';

export const BatchLineageTree: React.FC = () => {
  const { batches, females, dispatches } = useMockStore();
  const { language, t } = useLanguage();
  const [selectedBatchId, setSelectedBatchId] = useState<string>(batches[0]?.id || 'BATCH-27_01');

  const selectedBatch = batches.find(b => b.id === selectedBatchId) || batches[0];
  const parentFemales = females.filter(f => selectedBatch.parentFemaleIds.includes(f.id));
  const relatedDispatch = dispatches.find(d => d.batchId === selectedBatch.id || d.batchCode === selectedBatch.code);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              {language === 'en' ? "Genetic Pedigree & Batch Lineage Engine" : "Traçabilité Génétique & Filière"}
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-1">
            {t.nav.lineage}
          </h2>
          <p className="text-xs text-slate-500">
            {language === 'en'
              ? "Unbroken genetic and operational traceability from source broodstock to Aqualma grow-out ponds."
              : "Traçabilité ininterrompue de la génitrice source jusqu'aux bassins de grossissement Aqualma."}
          </p>
        </div>

        {/* Batch Selector Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1">
          {batches.map(b => (
            <button
              key={b.id}
              onClick={() => setSelectedBatchId(b.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all shadow-2xs ${
                selectedBatch.id === b.id
                  ? 'bg-ocean-600 text-white shadow-ocean-600/30 ring-2 ring-ocean-300'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {language === 'en' ? "Batch" : "Lot"} {b.code}
            </button>
          ))}
        </div>
      </div>

      {/* Main Lineage Visual Workflow */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-xs space-y-8">
        {/* Stream Certification Badge Banner */}
        <div className="flex flex-wrap items-center justify-between p-4 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl gap-3">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-emerald-600 text-white rounded-xl shadow-xs">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                {language === 'en' ? "Certified Stream:" : "Filière Certifiée :"} {selectedBatch.certification === 'BIO' ? (language === 'en' ? "Organic Bio (Ecocert)" : "Biologique (Ecocert)") : "Label Rouge"}
              </span>
              <h3 className="text-lg font-black text-emerald-950">
                {language === 'en' ? "Production Batch" : "Lot de Production"} #{selectedBatch.code} ({selectedBatch.id})
              </h3>
            </div>
          </div>

          <div className="flex items-center space-x-4 text-xs">
            <div className="text-right">
              <span className="text-slate-500 block">{language === 'en' ? "Hatchery Survival:" : "Survie Élevage:"}</span>
              <span className="font-extrabold text-emerald-700 font-mono text-sm">
                {selectedBatch.survivalRatePct}%
              </span>
            </div>
            <div className="text-right">
              <span className="text-slate-500 block">{language === 'en' ? "Biological Age:" : "Âge Biologique:"}</span>
              <span className="font-extrabold text-slate-900 font-mono text-sm">
                Day {selectedBatch.ageDays} (D{selectedBatch.ageDays})
              </span>
            </div>
          </div>
        </div>

        {/* Step-by-Step Interactive Lineage Track */}
        <div className="relative pl-6 sm:pl-10 space-y-8 before:absolute before:left-3 sm:before:left-5 before:top-4 before:bottom-4 before:w-0.5 before:bg-gradient-to-b before:from-ocean-400 before:via-teal-400 before:to-emerald-500">
          {/* Node 1: Origin & GBC */}
          <div className="relative group">
            <div className="absolute -left-6 sm:-left-10 top-1.5 w-6 h-6 rounded-full bg-ocean-600 border-4 border-white shadow flex items-center justify-center text-white text-[10px] font-bold">
              1
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 hover:border-ocean-300 transition-colors">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[11px] font-bold uppercase text-ocean-700">
                    {language === 'en' ? "Upstream Source Origin" : "Origine Amont"}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm">
                    Moramba Genetic Broodstock Center (GBC Moramba)
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {language === 'en' 
                      ? "Domesticated Specific Pathogen Free (SPF) Penaeus monodon pedigree." 
                      : "Géniteurs Penaeus monodon domestiqués, exempts de pathogènes spécifiques (SPF)."}
                  </p>
                </div>
                <span className="px-2.5 py-1 bg-white text-slate-700 font-mono font-bold text-xs rounded-lg border border-slate-200">
                  Site: Moramba
                </span>
              </div>
            </div>
          </div>

          {/* Node 2: Broodstock Females */}
          <div className="relative group">
            <div className="absolute -left-6 sm:-left-10 top-1.5 w-6 h-6 rounded-full bg-ocean-600 border-4 border-white shadow flex items-center justify-center text-white text-[10px] font-bold">
              2
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 hover:border-ocean-300 transition-colors space-y-3">
              <span className="text-[11px] font-bold uppercase text-ocean-700">
                {language === 'en' ? "Identified Female Pedigree Lineage" : "Génitrices Mères Identifiées"}
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {parentFemales.map(f => (
                  <div key={f.id} className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="w-3.5 h-3.5 rounded-full border border-slate-400"
                        style={{
                          backgroundColor: 
                            (f.ringColor || f.eyetagColor) === 'NO' ? '#0f172a' :
                            (f.ringColor || f.eyetagColor) === 'BL' ? '#0284c7' :
                            (f.ringColor || f.eyetagColor) === 'BR' ? '#78350f' :
                            (f.ringColor || f.eyetagColor) === 'VE' ? '#16a34a' : '#dc2626'
                        }}
                      />
                      <div>
                        <div className="font-mono font-bold text-sm text-slate-900">
                          {f.displayName || `${f.eyetagColor || 'NO'}-${f.eyetagNumber || '0000'}` || f.id}
                        </div>
                        <div className="text-[11px] text-slate-500">{f.family}</div>
                      </div>
                    </div>
                    <div className="text-right text-xs">
                      <span className="font-bold text-ocean-700">{formatCount(f.cumulativeEggs)}</span>
                      <span className="text-[10px] text-slate-400 block">{language === 'en' ? "eggs yield" : "œufs cumulés"}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Node 3: Spawning & Incubation */}
          <div className="relative group">
            <div className="absolute -left-6 sm:-left-10 top-1.5 w-6 h-6 rounded-full bg-teal-600 border-4 border-white shadow flex items-center justify-center text-white text-[10px] font-bold">
              3
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 hover:border-teal-300 transition-colors">
              <span className="text-[11px] font-bold uppercase text-teal-700">
                {language === 'en' ? "Spawning & Nauplii Hatching (Broodstock Center)" : "Ponte & Éclosion (Centre Géniteurs)"}
              </span>
              <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 block">{language === 'en' ? "Hatch Date" : "Date Éclosion"}</span>
                  <span className="font-bold text-slate-900 text-xs font-mono">{selectedBatch.hatchDate}</span>
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 block">{language === 'en' ? "Stocked Nauplii" : "Nauplii Ensemencés"}</span>
                  <span className="font-bold text-ocean-700 text-xs font-mono">
                    {formatCount(selectedBatch.lockedBaselineInput || selectedBatch.authoritativeStockedNauplii || selectedBatch.currentEstimatedStock || 0)}
                  </span>
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 block">{language === 'en' ? "Purity Mandate" : "Règle de Pureté"}</span>
                  <span className="font-bold text-emerald-700 text-[11px]">{language === 'en' ? "1 Tank = 1 Single Day" : "1 Bac = 1 Seul Jour"}</span>
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 block">{language === 'en' ? "Nauplii Age" : "Âge Nauplii"}</span>
                  <span className="font-bold text-slate-900 text-xs">Day 1 (J1)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Node 4: Larval Rearing Stages */}
          <div className="relative group">
            <div className="absolute -left-6 sm:-left-10 top-1.5 w-6 h-6 rounded-full bg-teal-600 border-4 border-white shadow flex items-center justify-center text-white text-[10px] font-bold">
              4
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 hover:border-teal-300 transition-colors space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold uppercase text-teal-700">
                  {language === 'en' ? "Larval Rearing & Feeding Protocols (Larval Facility)" : "Élevage Larvaire & Nourrissage"}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
                  {language === 'en' ? "Current Stage:" : "Stade Actuel:"} {selectedBatch.stage}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center pt-1">
                <div className="p-2 bg-white rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-400 block">Nauplii</span>
                  <span className="text-xs font-bold text-slate-700">D1 - D2</span>
                </div>
                <div className="p-2 bg-white rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-400 block">Zoea (Z1-Z3)</span>
                  <span className="text-xs font-bold text-ocean-700">{language === 'en' ? "Microalgae" : "Microalgues"}</span>
                </div>
                <div className="p-2 bg-white rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-400 block">Mysis (M1-M3)</span>
                  <span className="text-xs font-bold text-amber-700">Artemia 16h</span>
                </div>
                <div className="p-2 bg-white rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-400 block">Post-Larvae (PL)</span>
                  <span className="text-xs font-bold text-emerald-700">{language === 'en' ? "Micropellets" : "Microgranulés"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Node 5: Dispatch & Farm Destination */}
          <div className="relative group">
            <div className="absolute -left-6 sm:-left-10 top-1.5 w-6 h-6 rounded-full bg-emerald-600 border-4 border-white shadow flex items-center justify-center text-white text-[10px] font-bold">
              5
            </div>
            <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200">
              <span className="text-[11px] font-bold uppercase text-emerald-800">
                {language === 'en' ? "Maritime Boat Handover & Farm Grow-Out" : "Expédition Bateau & Grossissement"}
              </span>
              {relatedDispatch ? (
                <div className="mt-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <h5 className="font-bold text-sm text-slate-900">
                      Destination: {relatedDispatch.destinationFarm}
                    </h5>
                    <p className="text-xs text-slate-500 font-mono">
                      Ref: {relatedDispatch.driverTransportRef} • {relatedDispatch.boxCount} {language === 'en' ? "oxygenated boxes" : "caisses oxygénées"}
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-xs">
                    {relatedDispatch.status === 'IN_TRANSIT_BOAT' ? (language === 'en' ? 'At Sea (7h Boat Transit)' : 'En Mer (7h Transit)') : (language === 'en' ? 'Delivered & Reconciled' : 'Livré & Réconcilié')}
                  </span>
                </div>
              ) : (
                <p className="text-xs text-slate-500 mt-1 italic">
                  {language === 'en' ? "Batch currently in nursery tanks. Not yet dispatched to sea." : "Lot en cours de grossissement en nurserie. Non encore expédié en mer."}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Audit Footer */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center space-x-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>{language === 'en' ? "Cryptographic event integrity and ASC / Label Rouge audit compliance verified" : "Intégrité d'audit ASC & Label Rouge préservée"}</span>
          </div>
          <span className="font-mono text-[11px]">UNIMA-TRACE-2026-V1</span>
        </div>
      </div>
    </div>
  );
};
