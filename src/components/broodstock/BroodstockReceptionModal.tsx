// UNIMA Madagascar AMS
// Broodstock Excel-Like Reception Grid (700+ Rows Scale, Fill-Down, Fill-Series, Tag Clash Check, Males Auto M_Family_0001)
// Supports both inline page mode (Option A Reception view) and Modal mode

import React, { useMemo, useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { AnimalWelfareCode, CertificationStream } from '../../types/aquaculture';
import { AlertTriangle, Check, Copy, Download, FileCheck, Plus, Table2, Trash2, X } from 'lucide-react';

interface Props {
  isOpen?: boolean;
  onClose?: () => void;
  inlineMode?: boolean;
  onSuccess?: () => void;
}

interface GridRow {
  tempId: string;
  sex: 'F' | 'M';
  family: string;
  eyetagColor: string;
  eyetagNumber: string;
  weightG: number;
  tankId: string;
  certification: CertificationStream;
  welfare: AnimalWelfareCode[];
}

export const BroodstockReceptionModal: React.FC<Props> = ({ isOpen = true, onClose, inlineMode = false, onSuccess }) => {
  const { tanks, females, masterData, bulkRegisterBroodstock, selectedDateStr } = useMockStore();
  const { language } = useLanguage();

  const [receptionDate, setReceptionDate] = useState<string>(selectedDateStr);
  const [siteOfOrigin, setSiteOfOrigin] = useState<string>('Moramba Wild Fishery');
  const [storeroomId, setStoreroomId] = useState<string>('COLD_ROOM');
  const [healthCertRef, setHealthCertRef] = useState<string>('HC-MOR-2026-1126.pdf');
  const [batchCode, setBatchCode] = useState<string>('2027_01');
  const [resultBanner, setResultBanner] = useState<string | null>(null);

  const prepAndMatTanks = useMemo(
    () => tanks.filter((t) => t.areaId === 'PREPARATION' || t.areaId === 'MATURATION'),
    [tanks]
  );
  const eyetagColors = masterData.filter((m) => m.category === 'EYETAG_COLOR' && m.active);

  const [rows, setRows] = useState<GridRow[]>([
    { tempId: 'R-1', sex: 'F', family: 'SG26.01', eyetagColor: 'No', eyetagNumber: '0195', weightG: 98, tankId: 'P_1.1', certification: 'BIO', welfare: [] },
    { tempId: 'R-2', sex: 'F', family: 'SG26.01', eyetagColor: 'No', eyetagNumber: '0196', weightG: 101, tankId: 'P_1.1', certification: 'BIO', welfare: [] },
    { tempId: 'R-3', sex: 'F', family: 'SG26.01', eyetagColor: 'Ro', eyetagNumber: '0197', weightG: 94, tankId: 'P_1.1', certification: 'BIO', welfare: ['Mo'] },
    { tempId: 'R-4', sex: 'M', family: 'MG26.01', eyetagColor: '', eyetagNumber: '', weightG: 62, tankId: 'P_1.2', certification: 'BIO', welfare: [] },
  ]);

  if (!isOpen && !inlineMode) return null;

  // Detect tag clashes against store + within current grid
  const existingKeys = new Set(
    females
      .filter((f) => f.status !== 'CULLED' && f.status !== 'MORTALITY' && !f.isUntagged && f.eyetagColor && f.eyetagNumber)
      .map((f) => `${f.eyetagColor!.toUpperCase()}-${f.eyetagNumber}`)
  );

  const seenGridKeys = new Map<string, number>();
  rows.forEach((r) => {
    if (r.sex === 'F' && r.eyetagColor && r.eyetagNumber) {
      const k = `${r.eyetagColor.toUpperCase()}-${r.eyetagNumber}`;
      seenGridKeys.set(k, (seenGridKeys.get(k) || 0) + 1);
    }
  });

  const existingMalesByFam = females.filter((f) => f.sex === 'M').length;

  const computePreviewId = (row: GridRow, idx: number) => {
    if (row.sex === 'F') {
      return `F_${row.family}_${row.eyetagColor || 'No'}_${row.eyetagNumber || '0000'}`;
    }
    const maleOrder = rows.slice(0, idx + 1).filter((r) => r.sex === 'M' && r.family === row.family).length;
    const storeMalesFam = females.filter((f) => f.sex === 'M' && f.family === row.family).length;
    return `M_${row.family}_${String(storeMalesFam + maleOrder).padStart(4, '0')}`;
  };

  const addRows = (count: number) => {
    const last = rows[rows.length - 1];
    const nextNumBase = parseInt(last?.eyetagNumber || '200', 10) || 200;
    const appended: GridRow[] = Array.from({ length: count }, (_, i) => ({
      tempId: `R-${Date.now()}-${i}`,
      sex: last?.sex || 'F',
      family: last?.family || 'SG26.01',
      eyetagColor: last?.sex === 'M' ? '' : last?.eyetagColor || 'No',
      eyetagNumber: last?.sex === 'M' ? '' : String(nextNumBase + i + 1).padStart(4, '0'),
      weightG: last?.weightG || 96,
      tankId: last?.tankId || 'P_1.1',
      certification: last?.certification || 'BIO',
      welfare: [],
    }));
    setRows((prev) => [...prev, ...appended]);
  };

  const handleFillDownTankAndFamily = () => {
    if (rows.length === 0) return;
    const first = rows[0];
    setRows((prev) => prev.map((r) => ({ ...r, family: first.family, tankId: first.tankId, certification: first.certification })));
  };

  const handleFillSeriesRingNumbers = () => {
    const startNum = parseInt(rows.find((r) => r.sex === 'F')?.eyetagNumber || '0195', 10) || 195;
    let offset = 0;
    setRows((prev) =>
      prev.map((r) => {
        if (r.sex === 'M') return { ...r, eyetagColor: '', eyetagNumber: '' };
        const val = String(startNum + offset).padStart(4, '0');
        offset++;
        return { ...r, eyetagNumber: val };
      })
    );
  };

  const handleExportCsv = () => {
    const headers = ['ID', 'Sex', 'Family', 'RingColor', 'RingNo', 'WeightG', 'Tank', 'Certification'];
    const lines = rows.map((r, i) =>
      [computePreviewId(r, i), r.sex, r.family, r.eyetagColor, r.eyetagNumber, r.weightG, r.tankId, r.certification].join(',')
    );
    const blob = new Blob([[headers.join(','), ...lines].join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `UNIMA_Broodstock_Reception_${receptionDate}.csv`;
    a.click();
  };

  const hasClashes = rows.some((r) => {
    if (r.sex === 'M') return false;
    const k = `${r.eyetagColor.toUpperCase()}-${r.eyetagNumber}`;
    return existingKeys.has(k) || (seenGridKeys.get(k) || 0) > 1;
  });

  const handleCommit = (e: React.FormEvent) => {
    e.preventDefault();
    if (hasClashes) return;
    const res = bulkRegisterBroodstock(
      rows.map((r) => ({
        sex: r.sex,
        family: r.family,
        averageWeightGrams: r.weightG,
        eyetagColor: r.sex === 'F' ? r.eyetagColor : undefined,
        eyetagNumber: r.sex === 'F' ? r.eyetagNumber : undefined,
        batchCode,
        receptionDate,
        storeroomId,
        siteOfOrigin,
        tankOfOrigin: r.tankId,
        currentTankId: r.tankId,
        healthCertRef,
        welfareObservations: r.welfare,
        certification: r.certification,
      }))
    );
    setResultBanner(`Committed ${res.created} genitor(s) cleanly (Males auto-sequenced, Tags validated).`);
    if (onSuccess) onSuccess();
    if (onClose && !inlineMode) setTimeout(onClose, 900);
  };

  const content = (
    <form onSubmit={handleCommit} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      {/* Header */}
      <div className="p-4 sm:p-5 bg-gradient-to-r from-ocean-50 to-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-ocean-600" />
            <h3 className="text-base font-black text-slate-900">
              {language === 'en' ? 'Broodstock Arrival & Reception Grid (Excel-Scale 700+ Rows)' : 'Grille de Réception Géniteurs (Format Excel)'}
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {language === 'en'
              ? 'Females: F_Family_Colour2Char_0001 • Males: colour/number disabled, auto M_Family_0001'
              : 'Femelles : F_Famille_Couleur2Car_0001 • Mâles : bague désactivée, auto M_Famille_0001'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-ocean-600" />
            <span>CSV / Excel</span>
          </button>
          {onClose && !inlineMode && (
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200/70">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Shared Reception Header Strip (§4.1) */}
      <div className="p-4 bg-slate-50/70 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Arrival Date</label>
          <input type="date" value={receptionDate} onChange={(e) => setReceptionDate(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-bold" />
        </div>
        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Source Fishery / Origin</label>
          <input type="text" value={siteOfOrigin} onChange={(e) => setSiteOfOrigin(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-bold" />
        </div>
        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Batch Code</label>
          <input type="text" value={batchCode} onChange={(e) => setBatchCode(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono font-bold" />
        </div>
        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Storeroom / Quarantine Link</label>
          <select value={storeroomId} onChange={(e) => setStoreroomId(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-bold">
            <option value="COLD_ROOM">COLD_ROOM</option>
            <option value="QUARANTINE_P">QUARANTINE_P</option>
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1">
            <FileCheck className="w-3 h-3 text-emerald-600" /> Health Certificate
          </label>
          <input type="text" value={healthCertRef} onChange={(e) => setHealthCertRef(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono text-[11px]" />
        </div>
      </div>

      {/* Excel Toolbar */}
      <div className="px-4 py-2 bg-white border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => addRows(1)} className="px-2.5 py-1 rounded-lg bg-ocean-50 text-ocean-700 font-bold hover:bg-ocean-100 flex items-center gap-1">
            <Plus className="w-3.5 h-3.5" /> +1 Row
          </button>
          <button type="button" onClick={() => addRows(50)} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold hover:bg-slate-200">
            +50 Batch Rows
          </button>
          <button type="button" onClick={handleFillDownTankAndFamily} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 flex items-center gap-1">
            <Copy className="w-3 h-3" /> Fill-Down Family & Tank
          </button>
          <button type="button" onClick={handleFillSeriesRingNumbers} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold hover:bg-slate-200">
            Fill-Series Ring # (+1)
          </button>
        </div>
        <span className="font-mono text-[11px] text-slate-500">
          {rows.length} rows staged · {existingMalesByFam} males active in complex
        </span>
      </div>

      {/* Banners */}
      {hasClashes && (
        <div className="mx-4 mt-3 p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 font-bold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600" />
          <span>Duplicate active eyetag colour + number detected! Resolve highlighted rows before commit.</span>
        </div>
      )}
      {resultBanner && (
        <div className="mx-4 mt-3 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-bold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{resultBanner}</span>
        </div>
      )}

      {/* Dense Spreadsheet Table */}
      <div className="overflow-x-auto max-h-[380px]">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="bg-slate-100 sticky top-0 z-10 text-[10px] font-extrabold uppercase text-slate-500 border-b border-slate-200">
            <tr>
              <th className="p-2.5">#</th>
              <th className="p-2.5">Sex</th>
              <th className="p-2.5">Family</th>
              <th className="p-2.5">Ring Colour (2-char)</th>
              <th className="p-2.5">Ring #</th>
              <th className="p-2.5">Generated ID Preview</th>
              <th className="p-2.5">Weight (g)</th>
              <th className="p-2.5">Tank</th>
              <th className="p-2.5">Stream</th>
              <th className="p-2.5"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r, idx) => {
              const isMale = r.sex === 'M';
              const tagKey = `${r.eyetagColor.toUpperCase()}-${r.eyetagNumber}`;
              const clash = !isMale && (existingKeys.has(tagKey) || (seenGridKeys.get(tagKey) || 0) > 1);
              return (
                <tr key={r.tempId} className={clash ? 'bg-rose-50' : 'hover:bg-slate-50/70'}>
                  <td className="p-2 font-mono text-slate-400">{idx + 1}</td>
                  <td className="p-2">
                    <select
                      value={r.sex}
                      onChange={(e) => {
                        const nx = e.target.value as 'F' | 'M';
                        setRows((prev) =>
                          prev.map((x) =>
                            x.tempId === r.tempId
                              ? {
                                  ...x,
                                  sex: nx,
                                  eyetagColor: nx === 'M' ? '' : x.eyetagColor || 'No',
                                  eyetagNumber: nx === 'M' ? '' : x.eyetagNumber || '0201',
                                }
                              : x
                          )
                        );
                      }}
                      className="px-2 py-1 border border-slate-200 rounded font-bold bg-white"
                    >
                      <option value="F">♀ F</option>
                      <option value="M">♂ M</option>
                    </select>
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      value={r.family}
                      onChange={(e) => setRows((prev) => prev.map((x) => (x.tempId === r.tempId ? { ...x, family: e.target.value } : x)))}
                      className="w-24 px-2 py-1 border border-slate-200 rounded font-mono font-bold"
                    />
                  </td>
                  <td className="p-2">
                    <select
                      disabled={isMale}
                      value={r.eyetagColor}
                      onChange={(e) => setRows((prev) => prev.map((x) => (x.tempId === r.tempId ? { ...x, eyetagColor: e.target.value } : x)))}
                      className="px-2 py-1 border border-slate-200 rounded font-bold bg-white disabled:bg-slate-100 disabled:text-slate-400"
                    >
                      {isMale ? <option value="">— Disabled —</option> : eyetagColors.map((c) => <option key={c.id} value={c.code}>{c.code}</option>)}
                    </select>
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      disabled={isMale}
                      value={r.eyetagNumber}
                      maxLength={4}
                      placeholder={isMale ? 'N/A' : '0001'}
                      onChange={(e) => setRows((prev) => prev.map((x) => (x.tempId === r.tempId ? { ...x, eyetagNumber: e.target.value } : x)))}
                      className={`w-20 px-2 py-1 border rounded font-mono font-bold disabled:bg-slate-100 disabled:text-slate-400 ${
                        clash ? 'border-rose-500 bg-rose-50 text-rose-800' : 'border-slate-200'
                      }`}
                    />
                  </td>
                  <td className="p-2 font-mono font-bold text-ocean-700">{computePreviewId(r, idx)}</td>
                  <td className="p-2">
                    <input
                      type="number"
                      value={r.weightG}
                      onChange={(e) => setRows((prev) => prev.map((x) => (x.tempId === r.tempId ? { ...x, weightG: Number(e.target.value) } : x)))}
                      className="w-16 px-2 py-1 border border-slate-200 rounded font-bold"
                    />
                  </td>
                  <td className="p-2">
                    <select
                      value={r.tankId}
                      onChange={(e) => setRows((prev) => prev.map((x) => (x.tempId === r.tempId ? { ...x, tankId: e.target.value } : x)))}
                      className="px-2 py-1 border border-slate-200 rounded font-mono font-bold bg-white"
                    >
                      {prepAndMatTanks.map((t) => <option key={t.id} value={t.id}>{t.id}</option>)}
                    </select>
                  </td>
                  <td className="p-2">
                    <select
                      value={r.certification}
                      onChange={(e) => setRows((prev) => prev.map((x) => (x.tempId === r.tempId ? { ...x, certification: e.target.value as CertificationStream } : x)))}
                      className="px-2 py-1 border border-slate-200 rounded font-bold bg-white"
                    >
                      <option value="BIO">BIO</option>
                      <option value="LABEL_ROUGE">LR</option>
                      <option value="CONVENTIONAL">CONV</option>
                    </select>
                  </td>
                  <td className="p-2">
                    <button type="button" onClick={() => setRows((prev) => prev.filter((x) => x.tempId !== r.tempId))} className="text-slate-400 hover:text-rose-600">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer Commit */}
      <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
        <span className="text-xs text-slate-500">
          {language === 'en' ? 'Duplicate active ring tags are strictly blocked.' : 'Les bagues actives en double sont bloquées.'}
        </span>
        <div className="flex items-center gap-2">
          {onClose && !inlineMode && (
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600">
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={hasClashes || rows.length === 0}
            className="px-5 py-2 rounded-xl bg-ocean-600 hover:bg-ocean-700 disabled:bg-slate-300 text-white font-bold text-xs shadow-sm"
          >
            {language === 'en' ? `Commit ${rows.length} Arrival Row(s)` : `Valider ${rows.length} Ligne(s)`}
          </button>
        </div>
      </div>
    </form>
  );

  if (inlineMode) return content;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="max-w-6xl w-full max-h-[90vh] overflow-y-auto">{content}</div>
    </div>
  );
};
