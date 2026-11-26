// UNIMA Madagascar AMS
// Post-Larvae Boat Dispatch & 10-Hour Cold-Chain SLA Console
// Aligned with UNIMA Field Excel & Maritime Logistics Specifications:
// 1. Average PL Individual Weight in Milligrams (mg, e.g. 8.5 mg)
// 2. Packing Chronometer (T_start, T_end, Delta T = 1.5h)
// 3. Transport Boxes & Density (< 10.0 g/L for Label Rouge)
// 4. Strict 10-Hour Total Cold-Chain SLA Countdown
// 5. Dock Reception Count & Dispute Reconciliation

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { DispatchRecord } from '../../types/aquaculture';
import { formatCount, formatNumber, formatWeight } from '../../utils/formatters';
import { 
  Ship, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  FileCheck, 
  Plus, 
  Scale, 
  Thermometer, 
  X,
  Lock,
  ArrowRight
} from 'lucide-react';

export const BoatDispatchManager: React.FC = () => {
  const { dispatches, tanks, recordMaritimeExpedition, reconcileDispatch, selectedDateStr } = useMockStore();
  const { language, t } = useLanguage();

  const [selectedDispatchId, setSelectedDispatchId] = useState<string>(dispatches[0]?.id || 'EXP_2026_0088');
  const selectedDispatch = dispatches.find(d => d.id === selectedDispatchId) || dispatches[0];

  const [showReconcileModal, setShowReconcileModal] = useState<boolean>(false);
  const [reconcileAction, setReconcileAction] = useState<'ACCEPT' | 'DISPUTE'>('ACCEPT');
  const [actualReceivedCount, setActualReceivedCount] = useState<number>(selectedDispatch?.totalDispatchedPl || 840000);
  const [disputeNotes, setDisputeNotes] = useState<string>('');

  // New Expedition Modal State
  const [showNewExpeditionModal, setShowNewExpeditionModal] = useState<boolean>(false);
  const [sourceTankId, setSourceTankId] = useState<string>('NUR_01');
  const [destinationFarm, setDestinationFarm] = useState<'AQUALMA_POND_A' | 'AQUALMA_POND_B' | 'BESALAMPY'>('AQUALMA_POND_A');
  const [nbHarvested, setNbHarvested] = useState<number>(840000);
  const [nbShipped, setNbShipped] = useState<number>(800000);
  const [averageWeightMg, setAverageWeightMg] = useState<number>(8.5); // IN MILLIGRAMS
  const [stadeAtExpedition, setStadeAtExpedition] = useState<string>('PL6');
  const [packingStartTime, setPackingStartTime] = useState<string>('03:30');
  const [packingEndTime, setPackingEndTime] = useState<string>('05:00');
  const [numberBoxes, setNumberBoxes] = useState<number>(84);
  const [averageBoxTemperatureC, setAverageBoxTemperatureC] = useState<number>(23.5);
  const [averageBoxPh, setAverageBoxPh] = useState<number>(8.05);
  const [closeTank, setCloseTank] = useState<boolean>(true);
  const [transportVehicleType, setTransportVehicleType] = useState<string>('Fast Vessel UNIMA-NAV-03');

  const deadlineHoursRemaining = 3.5;

  const handleReconcileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedDispatch) {
      reconcileDispatch(selectedDispatch.id, reconcileAction, Number(actualReceivedCount), disputeNotes);
    }
    setShowReconcileModal(false);
  };

  const handleCreateExpedition = (e: React.FormEvent) => {
    e.preventDefault();
    // Compute density: (nbShipped * averageWeightMg / 1000) / (numberBoxes * 10 Liters)
    const totalGrams = (nbShipped * averageWeightMg) / 1000;
    const totalLiters = numberBoxes * 12; // 12L usable water per box
    const density = totalLiters > 0 ? Math.round((totalGrams / totalLiters) * 10) / 10 : 7.8;

    const newExp = recordMaritimeExpedition({
      sourceTankId,
      closeTank,
      batchCode: '2026_02/BIO/0008',
      destinationFarm,
      nbHarvested: Number(nbHarvested),
      nbShipped: Number(nbShipped),
      averageWeightMg: Number(averageWeightMg),
      stadeAtExpedition,
      packingStartTime,
      packingEndTime,
      numberBoxes: Number(numberBoxes),
      averageBoxTemperatureC: Number(averageBoxTemperatureC),
      averageBoxPh: Number(averageBoxPh),
      packingDensityGPerL: density,
      transportVehicleType,
      driverTransportRef: 'VESSEL-UNIMA-NAV-03'
    });

    setSelectedDispatchId(newExp.id);
    setShowNewExpeditionModal(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-ocean-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-ocean-700">
              {language === 'en' ? "Maritime Logistics & Cold-Chain SLA" : "Logistique Maritime & SLA Chaîne du Froid"}
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 mt-1">
            {language === 'en' ? "Maritime Speedboat Dispatch & 10-Hour SLA Console" : "Expédition Bateau & Suivi SLA 10 Heures"}
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            {language === 'en'
              ? "Oversees pre-dawn packing, milligram weighing, speed vessel transit to Aqualma grow-out ponds, and dock reconciliation."
              : "Suivi du conditionnement matinal, pesée en mg, transit en mer et réconciliation à quai."}
          </p>
        </div>

        {/* SLA Status Pill & New Dispatch Action */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2.5 p-3 bg-ocean-50 border border-ocean-200 rounded-2xl">
            <Clock className="w-5 h-5 text-ocean-600 animate-spin" />
            <div>
              <span className="text-[10px] font-extrabold uppercase text-ocean-600 block">
                {language === 'en' ? "10-Hour Maximum SLA" : "SLA 10 Heures Max"}
              </span>
              <span className="text-sm font-black text-ocean-950 font-mono">
                {deadlineHoursRemaining}h {language === 'en' ? "remaining (In SLA)" : "restantes (Conforme)"}
              </span>
            </div>
          </div>

          <button
            onClick={() => setShowNewExpeditionModal(true)}
            className="px-4 py-3 bg-gradient-to-r from-ocean-600 to-cyan-600 text-white rounded-2xl text-xs font-bold shadow-md hover:from-ocean-700 hover:to-cyan-700 transition-all flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'en' ? "+ New Maritime Dispatch" : "+ Nouvelle Expédition"}</span>
          </button>
        </div>
      </div>

      {/* Dispatches List & Detail Console */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Dispatch Cards */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">
            {language === 'en' ? "Recent Maritime Dispatches" : "Expéditions Récentes"}
          </h3>
          {dispatches.map(d => (
            <button
              key={d.id}
              onClick={() => setSelectedDispatchId(d.id)}
              className={`w-full text-left p-4 rounded-2xl border transition-all ${
                selectedDispatch?.id === d.id
                  ? 'bg-ocean-50/70 border-ocean-400 shadow-md ring-2 ring-ocean-200'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex justify-between items-start">
                <span className="font-mono font-bold text-xs text-ocean-700 bg-white px-2 py-0.5 rounded border border-ocean-200">
                  {d.id}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  d.status === 'ACCEPTED' ? 'bg-emerald-100 text-emerald-800' :
                  d.status === 'DISPUTED' ? 'bg-rose-100 text-rose-800' : 'bg-ocean-100 text-ocean-800'
                }`}>
                  {d.status === 'IN_TRANSIT_BOAT' ? (language === 'en' ? 'At Sea (7h Transit)' : 'En Mer (7h Transit)') : d.status}
                </span>
              </div>

              <div className="mt-2">
                <h4 className="font-bold text-sm text-slate-900">{d.destinationFarm}</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {d.boxCount} {language === 'en' ? "boxes" : "caisses"} • {(d.totalDispatchedPl / 1000).toFixed(0)}k {language === 'en' ? "Post-Larvae" : "Post-Larves"}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span>{language === 'en' ? "Departure:" : "Départ:"} {d.departureTime ? d.departureTime.split(' ')[1] : (d.transportDepartureHour || d.packingEndTime || '05:00')}</span>
                <span className="font-mono text-slate-600 font-bold">{d.averageWeightMg || 8.5} mg/PL</span>
              </div>
            </button>
          ))}
        </div>

        {/* Right 2 Cols: Detailed Expedition Console */}
        {selectedDispatch && (
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center pb-4 border-b border-slate-100 gap-3">
                <div>
                  <span className="text-xs font-mono font-bold text-ocean-600">
                    {selectedDispatch.id} • {language === 'en' ? "Batch" : "Lot"} {selectedDispatch.batchCode || selectedDispatch.batchId}
                  </span>
                  <h3 className="text-xl font-black text-slate-900 mt-0.5">
                    {language === 'en' ? "Hatchery Maritime Dock ➔ " : "Quai Écloserie ➔ "} {selectedDispatch.destinationFarm}
                  </h3>
                </div>

                <span className="px-3 py-1 bg-ocean-100 text-ocean-800 rounded-xl text-xs font-bold self-start sm:self-auto">
                  {selectedDispatch.transportVehicleType || selectedDispatch.driverTransportRef}
                </span>
              </div>

              {/* Maritime Cold-Chain Key Metrics Grid (mg, Chronometer, Boxes, Water) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-center">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    {language === 'en' ? "Dispatched PL Count" : "Total PL Expédiées"}
                  </span>
                  <span className="text-lg font-black text-ocean-700 font-mono mt-0.5 block">
                    {formatCount(selectedDispatch.totalDispatchedPl)}
                  </span>
                  <span className="text-[10px] text-slate-400 block">{selectedDispatch.stadeAtExpedition || 'PL6'} Stage</span>
                </div>

                {/* Individual Average Weight in Milligrams (mg) from Excel */}
                <div className="p-3.5 bg-purple-50/50 rounded-2xl border border-purple-200 text-center">
                  <span className="text-[10px] text-purple-700 uppercase font-bold block flex items-center justify-center space-x-1">
                    <Scale className="w-3 h-3 text-purple-600" />
                    <span>{language === 'en' ? "Average Weight" : "Poids Moyen"}</span>
                  </span>
                  <span className="text-lg font-black text-purple-950 font-mono mt-0.5 block">
                    {formatNumber(selectedDispatch.averageWeightMg || 8.5, 1)} <span className="text-xs font-sans">mg</span>
                  </span>
                  <span className="text-[10px] text-purple-700 block">In-Line Micro-Weighing</span>
                </div>

                {/* Packing Chronometer Delta (T_end - T_start = 1.5h) */}
                <div className="p-3.5 bg-amber-50/50 rounded-2xl border border-amber-200 text-center">
                  <span className="text-[10px] text-amber-700 uppercase font-bold block flex items-center justify-center space-x-1">
                    <Clock className="w-3 h-3 text-amber-600" />
                    <span>{language === 'en' ? "Packing Duration" : "Durée Emballage"}</span>
                  </span>
                  <span className="text-lg font-black text-amber-950 font-mono mt-0.5 block">
                    {formatNumber(selectedDispatch.timeSpentPackingHours || 1.5, 1)} <span className="text-xs font-sans">hours</span>
                  </span>
                  <span className="text-[10px] text-amber-700 block font-mono">
                    {selectedDispatch.packingStartTime || '03:30'} ➔ {selectedDispatch.packingEndTime || '05:00'}
                  </span>
                </div>

                {/* Box Count & Label Rouge Packing Density */}
                <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 text-center">
                  <span className="text-[10px] text-emerald-700 uppercase font-bold block">
                    {language === 'en' ? "Boxes & Density" : "Caisses & Densité"}
                  </span>
                  <span className="text-lg font-black text-emerald-950 font-mono mt-0.5 block">
                    {selectedDispatch.boxCount} <span className="text-xs font-sans">boxes</span>
                  </span>
                  <span className="text-[10px] text-emerald-700 block font-bold">
                    {formatNumber(selectedDispatch.packingDensityGPerL || 7.8, 1)} g/L (&lt; 10g/L Compliant)
                  </span>
                </div>
              </div>

              {/* Security Margin & Transit Buffer Banner */}
              {selectedDispatch.nbHarvested && selectedDispatch.nbShipped && selectedDispatch.nbShipped > selectedDispatch.nbHarvested && (
                <div className="p-3 rounded-2xl bg-teal-50 border border-teal-200 text-xs flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 bg-teal-600 text-white rounded text-[10px] font-black uppercase">
                      {language === 'en' ? "Security Margin" : "Marge de Sécurité"}
                    </span>
                    <span className="text-teal-900 font-medium">
                      {language === 'en'
                        ? `Harvested order count: ${formatCount(selectedDispatch.nbHarvested)} PL • Net dispatched buffer: +${formatCount(selectedDispatch.nbShipped - selectedDispatch.nbHarvested)} PL`
                        : `Comptage récolté : ${formatCount(selectedDispatch.nbHarvested)} PL • Marge de résilience ajoutée : +${formatCount(selectedDispatch.nbShipped - selectedDispatch.nbHarvested)} PL`}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-teal-800">
                    +{Math.round(((selectedDispatch.nbShipped - selectedDispatch.nbHarvested) / selectedDispatch.nbHarvested) * 100)}% buffer
                  </span>
                </div>
              )}

              {/* Water Parameters Strip */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between text-xs gap-3">
                <div className="flex items-center space-x-2">
                  <Thermometer className="w-4 h-4 text-ocean-600" />
                  <span className="font-bold text-slate-700">{language === 'en' ? "Transport Water Quality:" : "Eau de Transport :"}</span>
                </div>
                <div className="flex items-center space-x-4 font-mono">
                  <span>Temp: <strong className="text-slate-900">{selectedDispatch.averageBoxTemperatureC || selectedDispatch.temperatureC || 23.5}°C</strong></span>
                  <span>Salinity: <strong className="text-slate-900">{selectedDispatch.salinityPsu || 33.0} PSU</strong></span>
                  <span>pH: <strong className="text-slate-900">{selectedDispatch.averageBoxPh || 8.05}</strong></span>
                  <span>DO: <strong className="text-emerald-700">{selectedDispatch.doMgL || 7.2} mg/L</strong></span>
                </div>
              </div>

              {/* SLA Progress Bar */}
              <div className="p-5 bg-gradient-to-r from-ocean-50/50 to-slate-50 rounded-2xl border border-ocean-100 space-y-2.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-800 flex items-center">
                    <Clock className="w-4 h-4 mr-1.5 text-ocean-600" />
                    {language === 'en' ? "10-Hour Maximum Packing-to-Stocking Cold-Chain SLA" : "Délai d'Acheminement SLA (10h Maximum)"}
                  </span>
                  <span className="font-mono font-black text-ocean-700">
                    {language === 'en' ? "6.5h elapsed / 10h Max" : "6.5h écoulées / 10h Max"}
                  </span>
                </div>

                <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-ocean-500 via-teal-500 to-emerald-500 h-3 rounded-full transition-all duration-500"
                    style={{ width: '65%' }}
                  />
                </div>

                <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                  <span>{language === 'en' ? "Packing Departure:" : "Départ Conditionnement :"} {selectedDispatch.departureTime || selectedDispatch.transportDepartureHour || selectedDispatch.packingEndTime || '05:00'}</span>
                  <span className="font-bold text-ocean-800">{language === 'en' ? "Docking SLA Deadline:" : "Échéance Quai :"} {selectedDispatch.maxSlaDeadlineTime || '15:00'}</span>
                </div>
              </div>

              {/* Handover & Dispute Reconciliation Area */}
              <div className="p-5 bg-gradient-to-r from-slate-50 to-emerald-50/30 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="font-black text-sm text-slate-900">
                      {language === 'en' ? "Aqualma Grow-out Dock Reconciliation" : "Réception & Réconciliation Ferme Aqualma"}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {language === 'en' 
                        ? "Aqualma grow-out staff verifies delivered box count and sample survival before signing reception ledger."
                        : "L'équipe de grossissement vérifie le nombre de caisses et signe le registre à quai."}
                    </p>
                  </div>

                  {selectedDispatch.status === 'ACCEPTED' ? (
                    <div className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-emerald-100 text-emerald-900 font-black text-xs rounded-xl shadow-xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>{language === 'en' ? `Accepted (${formatCount(selectedDispatch.farmReceivedPl)} PL)` : `Accepté (${formatCount(selectedDispatch.farmReceivedPl)} PL)`}</span>
                    </div>
                  ) : selectedDispatch.status === 'DISPUTED' ? (
                    <div className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-rose-100 text-rose-900 font-black text-xs rounded-xl shadow-xs">
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                      <span>{language === 'en' ? `Disputed: Variance of ${formatCount((selectedDispatch.totalDispatchedPl - (selectedDispatch.farmReceivedPl || 0)))} PL` : `Contesté`}</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowReconcileModal(true)}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 transition-all flex items-center space-x-2"
                    >
                      <FileCheck className="w-4 h-4" />
                      <span>{language === 'en' ? "Reconcile Count at Dock" : "Réceptionner & Réconcilier"}</span>
                    </button>
                  )}
                </div>

                {selectedDispatch.disputeReason && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
                    <strong>{language === 'en' ? "Dispute Justification Logged:" : "Motif de contestation :"}</strong> {selectedDispatch.disputeReason}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal: New Maritime Dispatch Creation */}
      {showNewExpeditionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8 animate-fadeIn">
            <div className="bg-gradient-to-r from-ocean-700 via-ocean-600 to-cyan-600 px-6 py-5 text-white flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Ship className="w-5 h-5 text-white" />
                <div>
                  <h3 className="font-extrabold text-lg leading-tight">
                    {language === 'en' ? "New Post-Larvae Maritime Expedition" : "Nouvelle Expédition Maritime de Post-Larves"}
                  </h3>
                  <p className="text-xs text-white/80 font-mono">
                    {language === 'en' ? "Milligram Weighing • Packing Chronometer • 10h SLA Gate" : "Pesée en mg • Chronomètre Conditionnement • SLA 10h"}
                  </p>
                </div>
              </div>
              <button onClick={() => setShowNewExpeditionModal(false)} className="text-white/80 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateExpedition} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'en' ? "Source Tank (Nursery)" : "Bac d'Origine (Nurserie)"}
                  </label>
                  <select
                    value={sourceTankId}
                    onChange={e => setSourceTankId(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl"
                  >
                    {tanks.filter(t => t.areaId === 'NURSERY' || t.areaId === 'LARVAL').map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'en' ? "Destination Aqualma Farm" : "Ferme Aqualma Destinataire"}
                  </label>
                  <select
                    value={destinationFarm}
                    onChange={e => setDestinationFarm(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl"
                  >
                    <option value="AQUALMA_POND_A">Aqualma Pond Sector A</option>
                    <option value="AQUALMA_POND_B">Aqualma Pond Sector B</option>
                    <option value="BESALAMPY">Besalampy Grow-out Unit</option>
                  </select>
                </div>
              </div>

              {/* Quantities & mg Weights */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-purple-50/50 border border-purple-200">
                <div>
                  <label className="block text-[11px] font-bold text-purple-950 mb-1">
                    {language === 'en' ? "Harvested Count" : "Nb Récolté"}
                  </label>
                  <input
                    type="number"
                    value={nbHarvested}
                    onChange={e => setNbHarvested(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono font-bold border border-purple-300 rounded-xl bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-purple-950 mb-1">
                    {language === 'en' ? "Net Shipped Count" : "Nb Expédié Net"}
                  </label>
                  <input
                    type="number"
                    value={nbShipped}
                    onChange={e => setNbShipped(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono font-bold border border-purple-300 rounded-xl bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-purple-950 mb-1">
                    {language === 'en' ? "Average Weight (mg/PL)" : "Poids Moyen (mg/PL)"}
                  </label>
                  <input
                    type="number"
                    step={0.1}
                    value={averageWeightMg}
                    onChange={e => setAverageWeightMg(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono font-black border-2 border-purple-500 rounded-xl bg-white text-purple-950"
                  />
                </div>
              </div>

              {/* Chronometer */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'en' ? "Packing Start Time" : "Début Emballage"}
                  </label>
                  <input
                    type="time"
                    value={packingStartTime}
                    onChange={e => setPackingStartTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'en' ? "Packing End Time" : "Fin Emballage"}
                  </label>
                  <input
                    type="time"
                    value={packingEndTime}
                    onChange={e => setPackingEndTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'en' ? "Box Count (Caisses)" : "Nombre de Caisses"}
                  </label>
                  <input
                    type="number"
                    value={numberBoxes}
                    onChange={e => setNumberBoxes(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              {/* Water & Vessel */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Box Temp (°C)</label>
                  <input
                    type="number"
                    step={0.1}
                    value={averageBoxTemperatureC}
                    onChange={e => setAverageBoxTemperatureC(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono border rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Box pH</label>
                  <input
                    type="number"
                    step={0.05}
                    value={averageBoxPh}
                    onChange={e => setAverageBoxPh(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono border rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'en' ? "Transport Vessel" : "Bateau Transport"}
                  </label>
                  <input
                    type="text"
                    value={transportVehicleType}
                    onChange={e => setTransportVehicleType(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-bold border rounded-xl"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="closeNurseryTank"
                  checked={closeTank}
                  onChange={e => setCloseTank(e.target.checked)}
                  className="rounded text-ocean-600 focus:ring-ocean-500"
                />
                <label htmlFor="closeNurseryTank" className="text-xs text-slate-700 font-medium">
                  {language === 'en' ? "Automatically close and dry-out source nursery tank post-harvest" : "Clôturer le bac nurserie après expédition"}
                </label>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowNewExpeditionModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  {language === 'en' ? "Cancel" : "Annuler"}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-ocean-600 to-cyan-600 text-white text-xs font-bold shadow-md hover:from-ocean-700 hover:to-cyan-700 flex items-center space-x-2"
                >
                  <Ship className="w-4 h-4" />
                  <span>{language === 'en' ? "Launch Speedboat Dispatch" : "Lancer l'Expédition"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dock Reconciliation Modal */}
      {showReconcileModal && selectedDispatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-fadeIn">
            <div className="bg-gradient-to-r from-emerald-700 to-teal-700 px-6 py-5 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <FileCheck className="w-5 h-5 text-white" />
                <h3 className="font-extrabold text-base">
                  {language === 'en' ? "Dock Count Verification & Reconciliation" : "Réconciliation du Comptage à Quai"}
                </h3>
              </div>
              <button onClick={() => setShowReconcileModal(false)} className="text-white/80 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReconcileSubmit} className="p-6 space-y-4">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between text-xs font-mono">
                <span>{language === 'en' ? "Shipped Count:" : "Comptage Expédié :"}</span>
                <strong>{formatCount(selectedDispatch.totalDispatchedPl)} PL</strong>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'en' ? "Actual Received Count (Dock Volumetric Verification)" : "Comptage Réel Constaté à Réception"}
                </label>
                <input
                  type="number"
                  required
                  value={actualReceivedCount}
                  onChange={e => setActualReceivedCount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-mono font-black border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'en' ? "Handover Disposition" : "Statut de Réception"}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setReconcileAction('ACCEPT')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                      reconcileAction === 'ACCEPT'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    ✓ {language === 'en' ? "Accept Consignment" : "Accepter le Lot"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReconcileAction('DISPUTE')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                      reconcileAction === 'DISPUTE'
                        ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    ⚠ {language === 'en' ? "Log Dispute / Variance" : "Déclarer un Litige"}
                  </button>
                </div>
              </div>

              {reconcileAction === 'DISPUTE' && (
                <div>
                  <label className="block text-xs font-bold text-rose-800 mb-1">
                    {language === 'en' ? "Dispute Justification (Mandatory)" : "Motif de Contestation"}
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={disputeNotes}
                    onChange={e => setDisputeNotes(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-rose-300 rounded-xl"
                    placeholder="e.g. Sampling revealed significant mortality or 5% count discrepancy..."
                  />
                </div>
              )}

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowReconcileModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  {language === 'en' ? "Cancel" : "Annuler"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md"
                >
                  {language === 'en' ? "Confirm Reconciliation" : "Valider la Réconciliation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};