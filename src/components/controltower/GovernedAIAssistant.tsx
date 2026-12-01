// UNIMA Madagascar AMS
// Governed Natural-Language AI Query Assistant (Azure Enterprise AI Pilot)
// Full English Default with Complete French Toggle Support

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { 
  Sparkles, 
  Send, 
  ShieldCheck, 
  HelpCircle, 
  FileText, 
  ArrowRight,
  Database,
  Bot
} from 'lucide-react';

interface AIResponse {
  query: string;
  answer: string;
  factType: 'RECORDED_FACT' | 'CALCULATED_ESTIMATE';
  sourceRecord: string;
  sourceTimestamp: string;
}

export const GovernedAIAssistant: React.FC = () => {
  const { females, batches, readings, dispatches } = useMockStore();
  const { language } = useLanguage();
  const [query, setQuery] = useState<string>('');

  const presetQueries = [
    {
      qEn: "Which female produced batch 27_01 and what was her verified yield?",
      qFr: "Quelle femelle a produit le lot 27_01 et quel a été son rendement ?",
      ansEn: "Batch 27_01 was produced from genitor NO-0001 (Family F12, Moramba wild lineage) and BL-0014 on November 21, 2026. Female NO-0001 logged a total of 4 verified spawns for a cumulative yield of 1,850,000 eggs with 84.5% fertility.",
      ansFr: "Le lot 27_01 a été produit à partir de la génitrice NO-0001 (Famille F12, Lignée Moramba) et BL-0014 le 21 novembre 2026. La femelle NO-0001 a enregistré 4 pontes réussies pour 1 850 000 œufs cumulés avec 84,5% de fertilité.",
      fact: 'RECORDED_FACT' as const,
      source: "broodstock_females (27-F-NO-0001) / production_batches (BATCH-27_01)",
      time: "2026-11-21 05:00 UTC"
    },
    {
      qEn: "What critical water quality anomalies were detected across tanks today?",
      qFr: "Quelles sont les anomalies critiques d'eau détectées aujourd'hui ?",
      ansEn: "A critical dissolved oxygen alert (DO < 80% Sat) is active on Maturation tank BM_1.4 (measured: 74.5% Sat / 4.98 mg/L at 07:45). Emergency supplemental aeration has been dispatched per biological protocol.",
      ansFr: "Une alerte critique d'oxygène dissous (DO < 80% Sat) est active sur le bac de Maturation BM_1.4 (mesuré : 74,5% Sat / 4,98 mg/L à 07:45). L'aération d'urgence a été déployée selon le protocole.",
      fact: 'RECORDED_FACT' as const,
      source: "water_quality_readings (WQ-102) - Shift Biologist Jean B.",
      time: "2026-11-25 07:45 UTC"
    },
    {
      qEn: "What is our Artemia cyst consumption efficiency per million Post-Larvae?",
      qFr: "Quelle est notre efficacité de consommation d'Artemia par million de PL ?",
      ansEn: "For batches currently in larval rearing and nursery, average consumption is calculated at 480 grams of Sep-Art cysts per million Post-Larvae produced. This comfortably complies with our strict Label Rouge standard (< 500g).",
      ansFr: "Pour les lots actuellement en élevage larvaire et nurserie, la consommation moyenne est calculée à 480 grammes de cystes Sep-Art par million de Post-Larves produites. Ce ratio respecte la norme stricte Label Rouge (< 500g).",
      fact: 'CALCULATED_ESTIMATE' as const,
      source: "BOM Engine & Artemia Sub-Inventory (Formula FR-08)",
      time: "Calculated 2026-11-25 UTC"
    },
    {
      qEn: "Are any shift tablets offline or un-synced for more than 5 hours?",
      qFr: "Y a-t-il des tablettes de quart hors-ligne depuis plus de 5 heures ?",
      ansEn: "All shift tablets across the Broodstock Center and Larval Rearing Facility are healthy and communicating. 'Tablet-Larval-North' synced 8 minutes ago. Zero anomalous offline durations (> 5h) detected.",
      ansFr: "Toutes les tablettes de quart du Centre Géniteurs et de la Nurserie sont opérationnelles. 'Tablet-Larval-North' synchronisée il y a 8 minutes. Zéro déconnexion anormale (> 5h) détectée.",
      fact: 'RECORDED_FACT' as const,
      source: "device_telemetry_table (Active 8 Pro IP68 Field Rugged Tablets)",
      time: "2026-11-25 10:14 UTC"
    }
  ];

  const [activeResponse, setActiveResponse] = useState<AIResponse | null>({
    query: language === 'en' ? presetQueries[0].qEn : presetQueries[0].qFr,
    answer: language === 'en' ? presetQueries[0].ansEn : presetQueries[0].ansFr,
    factType: 'RECORDED_FACT',
    sourceRecord: "broodstock_females (ID: 27-F-NO-0001) & production_batches (ID: BATCH-27_01)",
    sourceTimestamp: "2026-11-21 05:00:00 UTC"
  });

  const handleRunPreset = (p: typeof presetQueries[0]) => {
    const qText = language === 'en' ? p.qEn : p.qFr;
    const aText = language === 'en' ? p.ansEn : p.ansFr;
    setQuery(qText);
    setActiveResponse({
      query: qText,
      answer: aText,
      factType: p.fact,
      sourceRecord: p.source,
      sourceTimestamp: p.time
    });
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const lower = query.toLowerCase();
    if (lower.includes('female') || lower.includes('femelle') || lower.includes('spawn') || lower.includes('no-0001')) {
      handleRunPreset(presetQueries[0]);
    } else if (lower.includes('oxygen') || lower.includes('oxygene') || lower.includes('water') || lower.includes('alert')) {
      handleRunPreset(presetQueries[1]);
    } else if (lower.includes('artemia') || lower.includes('cyst') || lower.includes('cost') || lower.includes('kpi')) {
      handleRunPreset(presetQueries[2]);
    } else {
      handleRunPreset(presetQueries[3]);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-md p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-br from-indigo-500 to-ocean-600 text-white rounded-2xl shadow-md">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              <h3 className="font-bold text-lg text-slate-900">
                {language === 'en' ? "6SEN AI Governed Assistant (Natural-Language Pilot)" : "Assistant IA Gouverné 6SEN AI (Pilote Langage Naturel)"}
              </h3>
              <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded-full border border-indigo-200 flex items-center space-x-1">
                <span>Delivered by 6SEN AI • Enterprise Boundary</span>
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {language === 'en' 
                ? "Secure natural language queries on UNIMA production data by 6SEN AI with strict audit traceability."
                : "Interrogation sécurisée des données de production UNIMA par 6SEN AI avec traçabilité stricte des sources."}
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center space-x-1.5 text-xs text-slate-400 font-mono">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>{language === 'en' ? "Zero Public Training • Confined Enterprise Model" : "Zéro entraînement public • Modèle confiné"}</span>
        </div>
      </div>

      {/* Preset Chips */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
          {language === 'en' ? "Suggested Operational Inquiries:" : "Suggestions de Questions Opérationnelles :"}
        </span>
        <div className="flex flex-wrap gap-2">
          {presetQueries.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleRunPreset(p)}
              className="text-left px-3.5 py-2 bg-slate-50 hover:bg-ocean-50 active:bg-ocean-100 border border-slate-200 hover:border-ocean-300 rounded-xl text-xs font-semibold text-slate-700 hover:text-ocean-700 transition-colors"
            >
              "{language === 'en' ? p.qEn : p.qFr}"
            </button>
          ))}
        </div>
      </div>

      {/* Custom Query Input Bar */}
      <form onSubmit={handleCustomSubmit} className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={language === 'en' 
            ? "Ask any biological, biometric, or operational query in natural language..." 
            : "Posez une question biologique ou opérationnelle en langage naturel..."}
          className="w-full pl-4 pr-28 py-3.5 bg-slate-50 border border-slate-300 rounded-2xl text-sm font-medium focus:bg-white focus:ring-2 focus:ring-ocean-500 focus:outline-none shadow-inner text-slate-800 placeholder-slate-400"
        />
        <button
          type="submit"
          className="absolute right-2 top-2 px-5 py-2 bg-ocean-600 hover:bg-ocean-700 text-white rounded-xl text-xs font-bold shadow-md shadow-ocean-600/25 transition-all flex items-center space-x-1.5"
        >
          <span>{language === 'en' ? "Query" : "Interroger"}</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* Answer Container */}
      {activeResponse && (
        <div className="bg-gradient-to-br from-slate-50 to-indigo-50/30 p-5 sm:p-6 rounded-2xl border border-indigo-100/80 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-900 flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>{language === 'en' ? "Verified Analytical Synthesis" : "Synthèse Analytique Vérifiée"}</span>
            </span>

            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
              activeResponse.factType === 'RECORDED_FACT'
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                : 'bg-amber-100 text-amber-800 border border-amber-200'
            }`}>
              {activeResponse.factType === 'RECORDED_FACT' 
                ? (language === 'en' ? 'Recorded Fact' : 'Fait Enregistré (Fact)') 
                : (language === 'en' ? 'Derived Estimate' : 'Valeur Dérivée (Estimate)')}
            </span>
          </div>

          <p className="text-slate-800 text-sm leading-relaxed font-medium">
            {activeResponse.answer}
          </p>

          {/* Citations & Evidence Box */}
          <div className="pt-3 border-t border-indigo-100/60 flex flex-col sm:flex-row justify-between items-start sm:items-center text-xs text-slate-500 gap-2">
            <div className="flex items-center space-x-1.5">
              <Database className="w-3.5 h-3.5 text-slate-400" />
              <span>Source : <strong className="text-slate-700 font-mono text-[11px]">{activeResponse.sourceRecord}</strong></span>
            </div>
            <span className="font-mono text-[11px] text-slate-400">
              {language === 'en' ? "Timestamp: " : "Horodatage : "} {activeResponse.sourceTimestamp}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
