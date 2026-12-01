// UNIMA Madagascar AMS
// 100 x 150 mm Thermal Batch Passport Shipping Sticker Designer (FRD §13.4, Nov 29)
// Supports Farm / Auditor / Buyer preset templates, tickable passport sections, QR + 1D Barcode + UNIMA shrimp emblem, & COPY reprint audit

import React, { useState } from 'react';
import { DispatchRecord } from '../../types/aquaculture';
import { useMockStore } from '../../mock/useMockStore';
import { formatCount } from '../../utils/formatters';
import { Check, Printer, QrCode, ShieldCheck, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  dispatch: DispatchRecord;
}

const TEMPLATE_PRESETS: Record<'FARM' | 'AUDITOR' | 'BUYER', string[]> = {
  FARM: ['BATCH_DEST', 'BOX_COLOUR', 'WEIGHT_DENSITY', 'ACCLIM_WATER', 'MOTHERS'],
  AUDITOR: ['BATCH_DEST', 'BOX_COLOUR', 'WEIGHT_DENSITY', 'ACCLIM_WATER', 'MOTHERS', 'MICROBIO', 'TREATMENTS'],
  BUYER: ['BATCH_DEST', 'WEIGHT_DENSITY', 'CERTIFICATION'],
};

const ALL_SECTIONS = [
  { id: 'BATCH_DEST', label: 'Expedition ID, Batch & Destination Pond' },
  { id: 'BOX_COLOUR', label: 'Box Colour & Tank Allocation (20L)' },
  { id: 'WEIGHT_DENSITY', label: 'Avg Weight (mg) & Packing Density' },
  { id: 'ACCLIM_WATER', label: 'Box Temp (°C) & pH Acclimation Guide' },
  { id: 'MOTHERS', label: 'Maternal Families & GBC Origin' },
  { id: 'MICROBIO', label: 'Last TCBS Y/G Microbio Clearance' },
  { id: 'TREATMENTS', label: 'Probiotic / Chemical Inputs Used' },
  { id: 'CERTIFICATION', label: 'ASC / Label Rouge / Organic Seal' },
];

export const ShippingStickerModal: React.FC<Props> = ({ isOpen, onClose, dispatch }) => {
  const { stickerAudits, logStickerPrint, currentPersona } = useMockStore();
  const [template, setTemplate] = useState<'FARM' | 'AUDITOR' | 'BUYER'>('FARM');
  const [sections, setSections] = useState<string[]>(TEMPLATE_PRESETS.FARM);
  const [printedFeedback, setPrintedFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const priorPrintsForDispatch = stickerAudits.filter((a) => a.dispatchId === dispatch.id);
  const isReprintCopy = priorPrintsForDispatch.length > 0;

  const handleSelectTemplate = (tpl: 'FARM' | 'AUDITOR' | 'BUYER') => {
    setTemplate(tpl);
    setSections(TEMPLATE_PRESETS[tpl]);
  };

  const toggleSection = (secId: string) => {
    setSections((prev) => (prev.includes(secId) ? prev.filter((s) => s !== secId) : [...prev, secId]));
  };

  const handlePrintSticker = () => {
    const entry = logStickerPrint({
      dispatchId: dispatch.id,
      batchCode: dispatch.batchCode,
      template,
      printedBy: currentPersona.name,
      isReprintCopy,
      sectionsIncluded: sections,
    });
    setPrintedFeedback(
      `Thermal 100×150 mm label queued to Zebra ZT411 (${entry.isReprintCopy ? 'REPRINT COPY watermark' : 'Original Print'})`
    );
    setTimeout(() => setPrintedFeedback(null), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto flex flex-col">
        <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-black text-slate-900 text-base">
              100 × 150 mm Thermal Shipping Sticker · Batch Passport (§13.4)
            </h3>
            <p className="text-xs text-slate-500">
              Select preset template, tick passport sections, and print thermal Zebra label with COPY audit.
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left Controls */}
          <div className="md:col-span-6 space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Audience Preset Template</label>
              <div className="grid grid-cols-3 gap-2">
                {(['FARM', 'AUDITOR', 'BUYER'] as const).map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl)}
                    className={`py-2 px-3 rounded-xl font-bold border ${
                      template === tpl ? 'bg-ocean-600 text-white border-ocean-600' : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {tpl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Passport Sections on Sticker</label>
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {ALL_SECTIONS.map((s) => (
                  <label key={s.id} className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 bg-slate-50/70 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sections.includes(s.id)}
                      onChange={() => toggleSection(s.id)}
                    />
                    <span className="font-medium text-slate-800">{s.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {printedFeedback && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>{printedFeedback}</span>
              </div>
            )}

            <button
              onClick={handlePrintSticker}
              className="w-full py-2.5 rounded-xl bg-ocean-600 hover:bg-ocean-700 text-white font-bold flex items-center justify-center gap-2 shadow-sm"
            >
              <Printer className="w-4 h-4" />
              <span>{isReprintCopy ? 'Reprint Sticker (COPY Watermark)' : 'Print 100×150 mm Thermal Label'}</span>
            </button>

            {priorPrintsForDispatch.length > 0 && (
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-600">
                <strong className="block text-slate-800 mb-1">Print Audit Trail ({priorPrintsForDispatch.length}):</strong>
                {priorPrintsForDispatch.slice(0, 3).map((a) => (
                  <div key={a.id} className="font-mono text-[10px]">
                    {a.printedAt} · {a.template} · {a.printedBy} {a.isReprintCopy ? '[COPY]' : '[ORIG]'}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Live 100 x 150 mm Thermal Sticker Preview */}
          <div className="md:col-span-6 flex items-center justify-center bg-slate-100 rounded-2xl p-5 border border-slate-200">
            <div className="relative w-[300px] bg-white border-2 border-slate-900 rounded-lg p-4 shadow-lg text-slate-900 font-sans space-y-2.5 overflow-hidden">
              {isReprintCopy && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-15 -rotate-30">
                  <span className="text-6xl font-black tracking-widest border-4 border-slate-900 px-3 py-1">COPY</span>
                </div>
              )}

              {/* UNIMA Navy Emblem Header */}
              <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-lg">🦐</span>
                  <div>
                    <div className="font-black text-xs tracking-tight text-slate-900">UNIMA MADAGASCAR</div>
                    <div className="text-[9px] font-bold uppercase tracking-wider text-slate-600">MIFOKO · Batch Passport</div>
                  </div>
                </div>
                <div className="p-1 border border-slate-900 rounded">
                  <QrCode className="w-8 h-8 text-slate-900" />
                </div>
              </div>

              {sections.includes('BATCH_DEST') && (
                <div className="border-b border-slate-300 pb-1.5">
                  <div className="text-[9px] font-bold uppercase text-slate-500">Expedition / Destination</div>
                  <div className="font-mono font-black text-sm">{dispatch.id}</div>
                  <div className="font-mono text-[11px] font-bold">
                    {dispatch.batchCode} → {dispatch.destinationPondId || dispatch.destinationFarm}
                  </div>
                </div>
              )}

              {sections.includes('BOX_COLOUR') && (
                <div className="border-b border-slate-300 pb-1.5 text-[11px]">
                  <div className="text-[9px] font-bold uppercase text-slate-500">Boxes (20L Oxygenated)</div>
                  {(dispatch.tankLines || [{ sourceTankId: dispatch.sourceTankId, boxColour: 'Red', boxCount: dispatch.numberBoxes, animalsPerBox: dispatch.estimatedPlPerBox }]).map((l, idx) => (
                    <div key={idx} className="flex justify-between font-mono font-bold">
                      <span>{l.boxColour} · {l.sourceTankId}</span>
                      <span>{l.boxCount} bx × {formatCount(l.animalsPerBox)}</span>
                    </div>
                  ))}
                </div>
              )}

              {sections.includes('WEIGHT_DENSITY') && (
                <div className="grid grid-cols-2 gap-2 border-b border-slate-300 pb-1.5 text-[11px] font-mono">
                  <div><span className="text-slate-500">Shipped:</span> <strong>{formatCount(dispatch.nbShipped)}</strong></div>
                  <div><span className="text-slate-500">Avg Wt:</span> <strong>{dispatch.averageWeightMg} mg</strong></div>
                  <div><span className="text-slate-500">Density:</span> <strong>{dispatch.packingDensityGPerL} g/L</strong></div>
                  <div><span className="text-slate-500">Stage:</span> <strong>{dispatch.stadeAtExpedition}</strong></div>
                </div>
              )}

              {sections.includes('ACCLIM_WATER') && (
                <div className="text-[10px] font-mono border-b border-slate-300 pb-1.5">
                  Temp: {dispatch.averageBoxTemperatureC}°C · pH: {dispatch.averageBoxPh} · Pack: {dispatch.packingStartTime}–{dispatch.packingEndTime}
                </div>
              )}

              {sections.includes('MOTHERS') && (
                <div className="text-[10px] border-b border-slate-300 pb-1.5">
                  Lineage: SG26.01 + MG26.01 (Moramba GBC) · Nii Tubs Verified
                </div>
              )}

              {sections.includes('MICROBIO') && (
                <div className="text-[10px] font-mono border-b border-slate-300 pb-1.5">
                  Microbio Clearance: PASS (TCBS Y/G Optimal)
                </div>
              )}

              {sections.includes('CERTIFICATION') && (
                <div className="flex items-center gap-1 text-[10px] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" /> Label Rouge / ASC / Organic Compliant
                </div>
              )}

              {/* Simulated 1D Thermal Barcode */}
              <div className="pt-1 text-center">
                <div className="h-7 w-full bg-[repeating-linear-gradient(90deg,#0f172a_0px,#0f172a_2px,#fff_2px,#fff_4px,#0f172a_4px,#0f172a_7px,#fff_7px,#fff_9px)]" />
                <div className="font-mono text-[9px] tracking-widest mt-0.5">{dispatch.id}-{dispatch.batchCode}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
