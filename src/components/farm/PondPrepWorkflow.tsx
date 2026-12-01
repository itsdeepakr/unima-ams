// UNIMA Madagascar AMS
// Mahajamba Pond Preparation 4-Step Workflow (FRD §14A.5 — fp-prep, fp-soil, fp-activities, fp-acceptance)
// 1. Draining Condition -> 2. 35-Section Color-Coded Soil Map -> 3. Dependency-Ordered Team Activities -> 4. 5-Manager Acceptance Round Loop

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { Check, CheckCircle2, Droplets, RotateCcw, ShieldCheck } from 'lucide-react';

export const PondPrepWorkflow: React.FC = () => {
  const { pondPreps, farmPonds, updatePondPrepStep, submitManagerAcceptance } = useMockStore();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(2);
  const [redoComment, setRedoComment] = useState<string>('');
  const prep = pondPreps[0];
  const pond = farmPonds.find((p) => p.id === prep?.pondId);

  if (!prep) return null;

  const doneCount = prep.activities.filter((a) => a.done).length;
  const approvedCount = prep.signoffs.filter((s) => s.decision === 'APPROVED').length;

  return (
    <div className="space-y-5 text-xs">
      {/* Stepper Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-ocean-700">
            Mahajamba Pond Preparation · {prep.pondId} ({prep.cycleCode})
          </span>
          <h3 className="text-base font-black text-slate-900 mt-0.5">
            4-Step Preparation & 5-Manager Acceptance Loop (Round #{prep.acceptanceRound})
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full font-bold flex items-center gap-1.5 ${
              prep.isFillingActive ? 'bg-sky-100 text-sky-800 border border-sky-300' : 'bg-slate-100 text-slate-600 border border-slate-200'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            {prep.isFillingActive ? `Filling Active (${prep.inletStartTimestamp})` : `Pond Stage: ${pond?.lifecycleStage || 'PREPARATION'}`}
          </span>
        </div>
      </div>

      {/* 4 Step Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { id: 1 as const, label: '1. Drain Condition' },
          { id: 2 as const, label: '2. Soil Map (P01–P35)' },
          { id: 3 as const, label: `3. Activities (${doneCount}/${prep.activities.length})` },
          { id: 4 as const, label: `4. Acceptance (${approvedCount}/5)` },
        ].map((s) => (
          <button
            key={s.id}
            onClick={() => setStep(s.id)}
            className={`p-3 rounded-xl border font-bold text-left transition-all ${
              step === s.id ? 'bg-ocean-600 text-white border-ocean-600 shadow-sm' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* STEP 1: DRAINING CONDITION */}
      {step === 1 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
          <h4 className="font-bold text-sm text-slate-900">Step 1 · Post-Draining Inspection ({prep.pondId})</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2 font-bold">
              <input
                type="checkbox"
                checked={prep.unwantedAnimalsObserved}
                onChange={(e) => updatePondPrepStep(prep.id, (p) => { p.unwantedAnimalsObserved = e.target.checked; })}
              />
              <span>Unwanted Crabs / Fish</span>
            </label>
            <label className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2 font-bold">
              <input
                type="checkbox"
                checked={prep.animalHealthFlag}
                onChange={(e) => updatePondPrepStep(prep.id, (p) => { p.animalHealthFlag = e.target.checked; })}
              />
              <span>Previous Health Flag</span>
            </label>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Remaining Puddles %</span>
              <input
                type="number"
                step="0.5"
                value={prep.puddlesPct}
                onChange={(e) => updatePondPrepStep(prep.id, (p) => { p.puddlesPct = Number(e.target.value); })}
                className="w-full mt-1 p-1 border rounded font-mono font-bold bg-white"
              />
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Black Bottom Sludge %</span>
              <input
                type="number"
                step="0.5"
                value={prep.blackBottomPct}
                onChange={(e) => updatePondPrepStep(prep.id, (p) => { p.blackBottomPct = Number(e.target.value); })}
                className="w-full mt-1 p-1 border rounded font-mono font-bold bg-white"
              />
            </div>
          </div>
          <p className="text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">{prep.drainNotes}</p>
        </div>
      )}

      {/* STEP 2: 35-SECTION SOIL QUALITY GRID */}
      {step === 2 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-bold text-sm text-slate-900">Step 2 · 35-Section Colour-Coded Soil Quality Map (P01–P35)</h4>
              <p className="text-slate-500">Click any pond bottom tile to cycle status: OK → Lime Needed → High Sludge</p>
            </div>
            <div className="flex gap-3 text-[11px] font-bold">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> OK</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-amber-400 inline-block" /> Lime Needed</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-rose-500 inline-block" /> High Sludge</span>
            </div>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-7 gap-2">
            {prep.soilSections.map((sec) => {
              const cls =
                sec.status === 'OK'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : sec.status === 'LIME_NEEDED'
                  ? 'bg-amber-50 border-amber-400 text-amber-900'
                  : 'bg-rose-50 border-rose-400 text-rose-900';
              return (
                <button
                  key={sec.code}
                  type="button"
                  onClick={() =>
                    updatePondPrepStep(prep.id, (p) => {
                      const target = p.soilSections.find((x) => x.code === sec.code);
                      if (!target) return;
                      target.status = target.status === 'OK' ? 'LIME_NEEDED' : target.status === 'LIME_NEEDED' ? 'HIGH_SLUDGE' : 'OK';
                    })
                  }
                  className={`p-2 rounded-xl border text-left transition-all hover:scale-[1.02] ${cls}`}
                >
                  <div className="font-mono font-black">{sec.code}</div>
                  <div className="text-[9px] font-bold opacity-75 truncate">{sec.zone.replace('_', ' ')}</div>
                  <div className="text-[10px] font-mono mt-0.5">pH {sec.soilPh} · {sec.reducedLayerCm}cm</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 3: DEPENDENCY-ORDERED ACTIVITIES */}
      {step === 3 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 className="font-bold text-sm text-slate-900">Step 3 · Dependency-Ordered Preparation Activities</h4>
          {prep.activities.map((act) => {
            const unmetDeps = act.dependsOnIds.filter((did) => !prep.activities.find((x) => x.id === did)?.done);
            const blocked = unmetDeps.length > 0;
            return (
              <div
                key={act.id}
                className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 ${
                  act.done ? 'bg-emerald-50/60 border-emerald-200' : blocked ? 'bg-slate-100 border-slate-200 opacity-70' : 'bg-white border-slate-200'
                }`}
              >
                <div>
                  <div className="font-bold text-slate-900">
                    #{act.order} · {act.title}
                    <span className="ml-2 px-2 py-0.5 rounded bg-ocean-50 text-ocean-700 text-[10px]">{act.team}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {blocked
                      ? `Blocked until prerequisite (${unmetDeps.join(', ')}) completes`
                      : act.done
                      ? `Completed by ${act.completedBy || 'Team'} (${act.completedAt || 'Today'})`
                      : 'Prerequisites satisfied — Ready for execution'}
                  </div>
                </div>
                <button
                  disabled={blocked || act.done}
                  onClick={() =>
                    updatePondPrepStep(prep.id, (p) => {
                      const t = p.activities.find((x) => x.id === act.id);
                      if (t) {
                        t.done = true;
                        t.completedBy = 'Fidy A.';
                        t.completedAt = '2026-11-26';
                      }
                    })
                  }
                  className={`px-3 py-1.5 rounded-lg font-bold ${
                    act.done ? 'bg-emerald-600 text-white' : blocked ? 'bg-slate-200 text-slate-400' : 'bg-ocean-600 text-white hover:bg-ocean-700'
                  }`}
                >
                  {act.done ? 'Done ✓' : blocked ? 'Locked' : 'Complete'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* STEP 4: 5-MANAGER ACCEPTANCE ROUND LOOP */}
      {step === 4 && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-ocean-600" />
                <span>Step 4 · 5-Manager Acceptance Round #{prep.acceptanceRound}</span>
              </h4>
              <p className="text-slate-500">All 5 leads must approve before inlet water Filling starts; any Redo increments round.</p>
            </div>
            <input
              type="text"
              value={redoComment}
              onChange={(e) => setRedoComment(e.target.value)}
              placeholder="Optional sign-off / Redo note..."
              className="px-3 py-1.5 border rounded-xl w-64"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {prep.signoffs.map((s) => (
              <div
                key={s.role}
                className={`p-3.5 rounded-xl border space-y-2 ${
                  s.decision === 'APPROVED'
                    ? 'bg-emerald-50 border-emerald-300'
                    : s.decision === 'REDO'
                    ? 'bg-rose-50 border-rose-300'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="font-bold text-slate-900">{s.role}</div>
                <div className="text-[11px] text-slate-500">{s.managerName}</div>
                <div className="text-[11px] font-mono font-black">
                  {s.decision}
                </div>
                {s.comment && <p className="text-[10px] text-slate-600 italic">"{s.comment}"</p>}
                <div className="flex gap-1.5 pt-1">
                  <button
                    onClick={() => submitManagerAcceptance(prep.id, s.role, 'APPROVED', redoComment || 'Verified OK')}
                    className="flex-1 py-1 rounded bg-emerald-600 text-white font-bold text-[10px] flex items-center justify-center gap-0.5"
                  >
                    <Check className="w-3 h-3" /> Accept
                  </button>
                  <button
                    onClick={() => submitManagerAcceptance(prep.id, s.role, 'REDO', redoComment || 'Needs rework')}
                    className="flex-1 py-1 rounded bg-rose-600 text-white font-bold text-[10px] flex items-center justify-center gap-0.5"
                  >
                    <RotateCcw className="w-3 h-3" /> Redo
                  </button>
                </div>
              </div>
            ))}
          </div>

          {prep.isFillingActive && (
            <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl font-bold text-sky-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-600" />
              <span>All 5 managers approved — Inlet Filling indicator active since {prep.inletStartTimestamp}!</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
