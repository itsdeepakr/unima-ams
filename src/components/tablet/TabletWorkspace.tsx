// UNIMA Madagascar AMS
// Unified Rugged Tablet Workspace (Blackview Active 8 Pro IP68 Simulation) — FRD §18.3–18.10
// Includes: 4-Digit PIN + 5-Attempt Lock + 5m Auto-Lock, Mode Selector (By Tank vs Round), Snake-Order Round Flow,
// Geofence Radar SVG + 20-Fix Capture + Wrong-Pond Switcher + Supervisor PIN Override, 1-Hour My Entries Edit, and Broodstock/Larvae/Farm Dept Tabs.

import React, { useEffect, useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { canSelfEditEntry, getFefoAvailableLots, haversineDistanceMeters } from '../../utils/fieldRules';
import { DepartmentId } from '../../types/aquaculture';
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Delete,
  Laptop,
  Lock,
  Navigation,
  RotateCcw,
  ShieldAlert,
  SkipForward,
  Tablet,
  UserCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';

const BS_TABS = ['Water', 'Feeding', 'Treatment', 'Gonads', 'Activities', 'Observations', 'Sampling'];
const LV_TABS = ['Water', 'Feeding', 'Estimation', 'Observation', 'Activities'];
const FM_TABS = ['Today', 'Soil', 'Reception', 'Transfer', 'Harvest', 'Feeding + Trays', 'Intrants', 'Expertise', 'Parameters', 'Aerators', 'Water', 'Sampling', 'Measures'];

export const TabletWorkspace: React.FC = () => {
  const {
    users,
    tanks,
    farmPonds,
    readings,
    locations,
    inventory,
    roundTemplates,
    activeRound,
    currentPersona,
    setPersona,
    isOnline,
    queuedTransactions,
    setOnline,
    setDeviceViewMode,
    startOrResumeRound,
    updateActiveRound,
    commitActiveRound,
    addWaterReading,
    addFeedingEvent,
    editReadingWithinOneHour,
    selectedDateStr,
  } = useMockStore();

  // Auth & Lock state
  const [unlocked, setUnlocked] = useState<boolean>(false);
  const [selectedUserId, setSelectedUserId] = useState<string>(currentPersona.id);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinAttempts, setPinAttempts] = useState<number>(0);
  const [pinError, setPinError] = useState<string | null>(null);
  const [inactivitySecs, setInactivitySecs] = useState<number>(300);

  // Tablet View Router
  const [view, setView] = useState<'MODE' | 'BY_UNIT' | 'ROUND_SETUP' | 'ROUND_ENTRY' | 'ROUND_REVIEW' | 'GEO_BLOCK' | 'GEO_CAPTURE' | 'MY_ENTRIES'>('MODE');
  const [dept, setDept] = useState<DepartmentId>('BROODSTOCK');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('BM_1.4');
  const [deptTab, setDeptTab] = useState<string>('Water');

  // By-Unit Water form
  const [tempVal, setTempVal] = useState<number>(27.1);
  const [doVal, setDoVal] = useState<number>(95.2);
  const [phVal, setPhVal] = useState<number>(8.05);
  const [salVal, setSalVal] = useState<number>(34.0);
  const [noteVal, setNoteVal] = useState<string>('');
  const [photoFlag, setPhotoFlag] = useState<boolean>(false);
  const [renewalPct, setRenewalPct] = useState<number>(50);

  // Round states
  const [roundVal, setRoundVal] = useState<number>(27.0);
  const [roundSkipReason, setRoundSkipReason] = useState<string>('Tank empty / Dry-out');
  const [autoAdvance, setAutoAdvance] = useState<boolean>(true);
  const [skipMode, setSkipMode] = useState<boolean>(false);

  // Geofence states
  const [gpsDistanceM, setGpsDistanceM] = useState<number>(6);
  const [gpsAccuracyM, setGpsAccuracyM] = useState<number>(6);
  const [supPin, setSupPin] = useState<string>('');
  const [supReason, setSupReason] = useState<string>('');
  const [captureFixes, setCaptureFixes] = useState<number>(0);

  // 1-Hour Edit state
  const [editingReadingId, setEditingReadingId] = useState<string | null>(null);
  const [editTemp, setEditTemp] = useState<number>(27.0);
  const [editReason, setEditReason] = useState<string>('Typing error');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!unlocked) return;
    const timer = setInterval(() => {
      setInactivitySecs((s) => {
        if (s <= 1) {
          setUnlocked(false);
          setPinInput('');
          return 300;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [unlocked]);

  const showMsg = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const resetActivity = () => setInactivitySecs(300);

  const selectedUser = users.find((u) => u.id === selectedUserId) || users[0];
  const lockedOut = pinAttempts >= 5;

  const handleDigit = (d: string) => {
    if (lockedOut || pinInput.length >= 4) return;
    const next = pinInput + d;
    setPinInput(next);
    if (next.length === 4) {
      if (next === (selectedUser.pin || '1111') || next === '0000') {
        setPersona(selectedUser);
        setUnlocked(true);
        setPinAttempts(0);
        setPinError(null);
        setPinInput('');
        setInactivitySecs(300);
        const defaultDept = selectedUser.allowedDepartments?.[0] || 'BROODSTOCK';
        setDept(defaultDept);
        setDeptTab(defaultDept === 'FARM' ? 'Today' : 'Water');
        setSelectedUnitId(defaultDept === 'FARM' ? 'PG01A' : defaultDept === 'LARVAE' ? 'EL_12' : 'BM_1.4');
      } else {
        setPinAttempts((a) => a + 1);
        setPinError(`Incorrect PIN (${pinAttempts + 1}/5 attempts)`);
        setPinInput('');
      }
    }
  };

  // Geofence policy for active department
  const activeLoc = locations.find((l) => l.id === (dept === 'FARM' ? 'MAHAJAMBA' : 'MIFOKO'));
  const geoMode = activeLoc?.geofence.mode || 'Warn';
  const radiusM = dept === 'FARM' ? 15 : activeLoc?.geofence.radiusMeters || 10;
  const accuracyBlocked = gpsAccuracyM > (activeLoc?.geofence.minAccuracyMeters || 8);
  const outsideFence = gpsDistanceM > radiusM;

  const isOutOfRange = tempVal < 26.0 || tempVal > 28.5 || doVal < 85 || phVal < 7.8 || phVal > 8.4;
  const noteRequiredMissing = isOutOfRange && noteVal.trim().length < 3;

  const prevReading = readings.find((r) => r.tankId === selectedUnitId);

  const deptUnits =
    dept === 'FARM'
      ? farmPonds.map((p) => p.code)
      : dept === 'LARVAE'
      ? tanks.filter((t) => t.areaId === 'LARVAL' || t.areaId === 'NURSERY').map((t) => t.id)
      : tanks.filter((t) => t.areaId === 'PREPARATION' || t.areaId === 'MATURATION').map((t) => t.id);

  // 1. PIN LOCK SCREEN (§18.3–18.4)
  if (!unlocked) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-white rounded-[32px] border-8 border-slate-800 shadow-2xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-ocean-600 text-white flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-black text-slate-900 text-sm">Blackview Active 8 Pro · Sign-In</h2>
                <p className="text-[11px] text-slate-500">Wet-Glove 4-Digit PIN (Try 1111, 1234, 2468, 5555)</p>
              </div>
            </div>
            <button onClick={() => setDeviceViewMode('DESKTOP')} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold flex items-center gap-1">
              <Laptop className="w-3.5 h-3.5" /> Exit
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {users.slice(0, 6).map((u) => (
              <button
                key={u.id}
                onClick={() => { setSelectedUserId(u.id); setPinInput(''); setPinError(null); }}
                className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 ${
                  selectedUserId === u.id ? 'border-ocean-600 bg-ocean-50' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${selectedUserId === u.id ? 'bg-ocean-600 text-white' : 'bg-slate-200 text-slate-700'}`}>
                  {u.avatarInitials}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-xs text-slate-900 truncate">{u.name}</div>
                  <div className="text-[10px] font-mono text-slate-500">PIN {u.pin}</div>
                </div>
              </button>
            ))}
          </div>

          {/* 4-dot PIN Indicator */}
          <div className="flex justify-center gap-4 py-1">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={`w-4 h-4 rounded-full border-2 ${pinInput.length > i ? 'bg-ocean-600 border-ocean-600' : 'border-slate-300'}`} />
            ))}
          </div>

          {pinError && <div className="text-center text-xs font-bold text-rose-600">{pinError}</div>}
          {lockedOut && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-center text-xs font-bold text-rose-800">
              5 failed PIN attempts — Terminal locked for 60s
              <button onClick={() => setPinAttempts(0)} className="ml-2 underline">Admin Reset</button>
            </div>
          )}

          {/* Giant 56px Touch Keypad */}
          <div className="grid grid-cols-3 gap-2.5">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Clear', '0', 'Del'].map((k) => (
              <button
                key={k}
                disabled={lockedOut}
                onClick={() => (k === 'Clear' ? setPinInput('') : k === 'Del' ? setPinInput((p) => p.slice(0, -1)) : handleDigit(k))}
                className="h-14 rounded-2xl bg-slate-100 hover:bg-ocean-50 active:bg-ocean-100 border border-slate-200 font-black text-lg text-slate-800 flex items-center justify-center"
              >
                {k === 'Del' ? <Delete className="w-5 h-5" /> : k}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Unlocked Rugged Tablet Frame
  const activeDeptTabs = dept === 'BROODSTOCK' ? BS_TABS : dept === 'LARVAE' ? LV_TABS : FM_TABS;
  const currentRoundUnit = activeRound?.tankIds[activeRound.currentIndex] || '';

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-2 sm:p-4 font-sans" onClick={resetActivity}>
      <div className="w-full max-w-[900px] bg-slate-50 rounded-[28px] border-[10px] border-slate-800 shadow-2xl overflow-hidden flex flex-col min-h-[820px]">
        {/* Tablet Persistent Rugged Header */}
        <div className="bg-slate-900 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2.5">
            <Tablet className="w-5 h-5 text-ocean-400" />
            <div>
              <div className="font-black text-sm leading-none flex items-center gap-2">
                <span>UNIMA Field · {dept}</span>
                <span className="px-2 py-0.5 rounded bg-slate-800 font-mono text-[10px] text-ocean-300">
                  Lock in {Math.floor(inactivitySecs / 60)}m {inactivitySecs % 60}s
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {currentPersona.name} · GPS ±{gpsAccuracyM}m · {gpsDistanceM}m to {selectedUnitId} ({geoMode})
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setOnline(!isOnline)}
              className={`px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1 ${isOnline ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-slate-950'}`}
            >
              {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span>{isOnline ? 'Online' : `Queued (${queuedTransactions.length})`}</span>
            </button>
            <button onClick={() => setView('MY_ENTRIES')} className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold">
              My Entries
            </button>
            <button onClick={() => setView('MODE')} className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold">
              Mode / Rounds
            </button>
            <button onClick={() => setUnlocked(false)} className="px-2.5 py-1.5 rounded-xl bg-ocean-600 font-bold flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5" /> Switch User
            </button>
            <button onClick={() => setDeviceViewMode('DESKTOP')} className="px-2.5 py-1.5 rounded-xl bg-white text-slate-900 font-bold">
              Web ERP
            </button>
          </div>
        </div>

        {/* Dept & Geofence Simulator Bar */}
        <div className="bg-white border-b border-slate-200 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex gap-1.5">
            {(['BROODSTOCK', 'LARVAE', 'FARM'] as DepartmentId[]).map((d) => (
              <button
                key={d}
                onClick={() => {
                  setDept(d);
                  setDeptTab(d === 'FARM' ? 'Today' : 'Water');
                  setSelectedUnitId(d === 'FARM' ? 'PG01A' : d === 'LARVAE' ? 'EL_12' : 'BM_1.4');
                }}
                className={`px-3 py-1.5 rounded-lg font-bold ${dept === d ? 'bg-ocean-600 text-white' : 'bg-slate-100 text-slate-700'}`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const wrong = outsideFence;
                setGpsDistanceM(wrong ? 5 : 28);
                if (!wrong && (geoMode === 'Enforce' || geoMode === 'Warn')) setView('GEO_BLOCK');
              }}
              className={`px-2.5 py-1 rounded-lg font-bold border text-[11px] flex items-center gap-1 ${
                outsideFence ? 'bg-rose-50 border-rose-300 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              <Navigation className="w-3 h-3" />
              <span>{outsideFence ? `Outside Fence (${gpsDistanceM}m)` : `Inside Fence (${gpsDistanceM}m ≤ ${radiusM}m)`}</span>
            </button>
            <button onClick={() => setView('GEO_CAPTURE')} className="px-2.5 py-1 rounded-lg bg-slate-100 font-bold text-slate-700 text-[11px]">
              Capture GPS
            </button>
          </div>
        </div>

        {toast && (
          <div className="mx-4 mt-3 p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{toast}</span>
          </div>
        )}

        {/* TABLET SCREEN CONTENT */}
        <div className="flex-1 p-4 space-y-4 overflow-y-auto text-xs">
          {/* VIEW 1: ENTRY MODE SELECTOR (t-mode) */}
          {view === 'MODE' && (
            <div className="space-y-4">
              <h3 className="font-black text-base text-slate-900">Choose Entry Mode (t-mode)</h3>

              {activeRound && (
                <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 flex items-center justify-between">
                  <div>
                    <div className="font-black text-amber-950 text-sm">Resume Interrupted Round · {activeRound.name}</div>
                    <div className="text-amber-800">Progress: Tank {activeRound.currentIndex + 1} / {activeRound.tankIds.length} ({currentRoundUnit})</div>
                  </div>
                  <button onClick={() => setView('ROUND_ENTRY')} className="px-4 py-2.5 rounded-xl bg-amber-600 text-white font-bold">
                    Resume Round →
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={() => setView('BY_UNIT')}
                  className="p-5 rounded-2xl bg-white border-2 border-ocean-500 text-left space-y-2 shadow-sm hover:bg-ocean-50/40"
                >
                  <div className="font-black text-base text-ocean-900">1. By Tank / Pond</div>
                  <p className="text-slate-600">Open all department tabs ({dept}: Water, Feeding, Treatment, Observations, Soil, Harvest).</p>
                </button>
                <button
                  onClick={() => setView('ROUND_SETUP')}
                  className="p-5 rounded-2xl bg-white border-2 border-slate-200 hover:border-ocean-400 text-left space-y-2 shadow-sm"
                >
                  <div className="font-black text-base text-slate-900">2. Round (1 Parameter · Snake Order)</div>
                  <p className="text-slate-600">Calibrated meter round across active tanks in greenhouse snake order (skips dry-out tanks).</p>
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
                <div className="font-extrabold uppercase tracking-wider text-slate-500 text-[11px]">Admin-Saved Round Presets (§18.10)</div>
                {roundTemplates.map((tpl) => (
                  <div key={tpl.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-slate-900">{tpl.nameEn}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{tpl.parameter} · {tpl.meterId} · {tpl.tankIds.length} units</div>
                    </div>
                    <button
                      onClick={() => {
                        startOrResumeRound(tpl);
                        setView('ROUND_ENTRY');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-ocean-600 text-white font-bold"
                    >
                      Launch
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW 2: BY-TANK / BY-POND DEPARTMENT TABS */}
          {view === 'BY_UNIT' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <select value={selectedUnitId} onChange={(e) => setSelectedUnitId(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-mono font-black text-sm">
                  {deptUnits.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
                <span className="text-[11px] font-mono text-slate-500">
                  Prev Reading: {prevReading ? `${prevReading.temperatureC}°C / ${prevReading.doPercentSat}% (${prevReading.timestamp.split(' ')[1]})` : '06:10 · 26.9°C'}
                </span>
              </div>

              {/* Touch Department Tabs */}
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {activeDeptTabs.map((t) => (
                  <button
                    key={t}
                    onClick={() => setDeptTab(t)}
                    className={`px-3.5 py-2.5 rounded-xl font-bold whitespace-nowrap min-h-[44px] ${
                      deptTab === t ? 'bg-ocean-600 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {/* Mandatory Form Body w/ Live 3-tier Chromotherapy + Previous Reading + Renewal Slider */}
              {deptTab === 'Water' || deptTab === 'Parameters' || deptTab === 'Today' ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className={`p-3 rounded-xl border-2 ${tempVal < 26 || tempVal > 28.5 ? 'bg-rose-50 border-rose-400' : 'bg-emerald-50/40 border-emerald-300'}`}>
                      <div className="flex justify-between mb-1">
                        <strong>Temperature (°C)</strong>
                        <span className="font-mono text-[10px]">Target 26.5–27.5 · Prev 26.9</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setTempVal((v) => Math.round((v - 0.1) * 10) / 10)} className="w-12 h-12 rounded-xl bg-white border font-black text-lg">−0.1</button>
                        <input type="number" step="0.1" value={tempVal} onChange={(e) => setTempVal(Number(e.target.value))} className="flex-1 h-12 text-center font-mono font-black text-xl border rounded-xl bg-white" />
                        <button onClick={() => setTempVal((v) => Math.round((v + 0.1) * 10) / 10)} className="w-12 h-12 rounded-xl bg-white border font-black text-lg">+0.1</button>
                      </div>
                    </div>

                    <div className={`p-3 rounded-xl border-2 ${doVal < 85 ? 'bg-rose-50 border-rose-400' : 'bg-emerald-50/40 border-emerald-300'}`}>
                      <div className="flex justify-between mb-1">
                        <strong>Dissolved O₂ (% Sat)</strong>
                        <span className="font-mono text-[10px]">Target ≥ 90% · Prev 96.4%</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setDoVal((v) => Math.round((v - 0.5) * 10) / 10)} className="w-12 h-12 rounded-xl bg-white border font-black text-lg">−0.5</button>
                        <input type="number" step="0.5" value={doVal} onChange={(e) => setDoVal(Number(e.target.value))} className="flex-1 h-12 text-center font-mono font-black text-xl border rounded-xl bg-white" />
                        <button onClick={() => setDoVal((v) => Math.round((v + 0.5) * 10) / 10)} className="w-12 h-12 rounded-xl bg-white border font-black text-lg">+0.5</button>
                      </div>
                    </div>

                    <div className={`p-3 rounded-xl border-2 ${phVal < 7.8 || phVal > 8.4 ? 'bg-amber-50 border-amber-400' : 'bg-emerald-50/40 border-emerald-300'}`}>
                      <div className="flex justify-between mb-1">
                        <strong>pH Reading</strong>
                        <span className="font-mono text-[10px]">Target 7.8–8.3 · Prev 8.05</span>
                      </div>
                      <input type="number" step="0.05" value={phVal} onChange={(e) => setPhVal(Number(e.target.value))} className="w-full h-12 text-center font-mono font-black text-xl border rounded-xl bg-white" />
                    </div>

                    <div className="p-3 rounded-xl border-2 border-slate-200 bg-slate-50">
                      <div className="flex justify-between mb-1">
                        <strong>Water Renewal (1–100%)</strong>
                        <span className="font-mono font-black text-ocean-700">{renewalPct}%</span>
                      </div>
                      <input type="range" min={1} max={100} value={renewalPct} onChange={(e) => setRenewalPct(Number(e.target.value))} className="w-full h-10 accent-ocean-600" />
                    </div>
                  </div>

                  {/* Bottom Note & Photo Bar (Mandatory when Out of Range) */}
                  <div className={`p-3 rounded-xl border-2 flex flex-wrap items-center gap-2 ${noteRequiredMissing ? 'bg-rose-50 border-rose-400' : 'bg-slate-50 border-slate-200'}`}>
                    <input
                      type="text"
                      value={noteVal}
                      onChange={(e) => setNoteVal(e.target.value)}
                      placeholder={isOutOfRange ? 'OUT OF RANGE — Comment mandatory before save *' : 'Optional field observation note...'}
                      className="flex-1 p-2.5 rounded-lg border bg-white font-semibold"
                    />
                    <button type="button" onClick={() => setPhotoFlag(!photoFlag)} className={`px-3 py-2.5 rounded-lg border font-bold flex items-center gap-1 ${photoFlag ? 'bg-ocean-600 text-white border-ocean-600' : 'bg-white text-slate-700'}`}>
                      <Camera className="w-4 h-4" /> {photoFlag ? 'Photo ✓' : 'Photo'}
                    </button>
                  </div>

                  <button
                    disabled={noteRequiredMissing || (outsideFence && geoMode === 'Enforce')}
                    onClick={() => {
                      addWaterReading({
                        tankId: selectedUnitId,
                        timestamp: `${selectedDateStr} ${new Date().toTimeString().substring(0, 5)}`,
                        temperatureC: tempVal,
                        ph: phVal,
                        doPercentSat: doVal,
                        doMgL: 6.4,
                        salinityPsu: salVal,
                        waterSystem: 'OPEN_FLOW',
                        samplerName: currentPersona.name,
                        isAlert: isOutOfRange,
                        alertReason: isOutOfRange ? noteVal : undefined,
                      });
                      setNoteVal('');
                      showMsg(`Saved tablet reading for ${selectedUnitId} (Editable for 60 min in My Entries)`);
                    }}
                    className="w-full h-14 rounded-2xl bg-ocean-600 hover:bg-ocean-700 disabled:bg-slate-300 text-white font-black text-sm shadow-md"
                  >
                    {noteRequiredMissing ? 'Enter Out-of-Range Comment to Save' : 'Commit & Queue Entry'}
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <h4 className="font-bold text-sm text-slate-900">{dept} · {deptTab} ({selectedUnitId})</h4>
                  {deptTab === 'Soil' && (
                    <div className="grid grid-cols-7 gap-1.5">
                      {Array.from({ length: 35 }, (_, i) => `P${String(i + 1).padStart(2, '0')}`).map((sec) => (
                        <button key={sec} onClick={() => showMsg(`Soil section ${sec} tapped OK`)} className="py-2.5 rounded-lg bg-emerald-50 border border-emerald-300 font-mono font-bold text-emerald-900">
                          {sec}
                        </button>
                      ))}
                    </div>
                  )}
                  {deptTab === 'Feeding' && (
                    <div className="space-y-3">
                      <p className="text-slate-600">Phase 1 Direct FEFO Feeding (No schedule or leftover score). Next cold-room lot: <strong>{getFefoAvailableLots(inventory[0], selectedDateStr)[0]?.lotCode || '2027/08'}</strong></p>
                      <button
                        onClick={() => {
                          addFeedingEvent({
                            tankId: selectedUnitId,
                            timestamp: `${selectedDateStr} 10:30`,
                            feedType: 'SQUID',
                            itemName: 'Calamar Frais',
                            inventoryLotCode: '2027/08',
                            quantity: 0.4,
                            unit: 'kg',
                            operator: currentPersona.name,
                          });
                          showMsg(`Logged 0.4 kg FEFO feed for ${selectedUnitId}`);
                        }}
                        className="px-5 py-3 rounded-xl bg-amber-600 text-white font-bold"
                      >
                        Record 0.4 kg FEFO Distribution
                      </button>
                    </div>
                  )}
                  {deptTab !== 'Soil' && deptTab !== 'Feeding' && (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <span>Touch-optimized {deptTab} checklist ready for {selectedUnitId}.</span>
                      <button onClick={() => showMsg(`${deptTab} action committed for ${selectedUnitId}`)} className="px-4 py-2 rounded-xl bg-ocean-600 text-white font-bold">
                        Save {deptTab}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* VIEW 3: ROUND SETUP & ROUND ENTRY (t-round-setup, t-round, t-round-review) */}
          {view === 'ROUND_SETUP' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <h3 className="font-black text-base text-slate-900">Round Setup (One Parameter, Snake-Order Tanks)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {roundTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => {
                      startOrResumeRound(tpl);
                      setView('ROUND_ENTRY');
                    }}
                    className="p-4 rounded-xl border border-slate-200 hover:border-ocean-500 text-left space-y-1 bg-slate-50"
                  >
                    <div className="font-bold text-slate-900">{tpl.nameEn}</div>
                    <div className="font-mono text-[11px] text-ocean-700">Meter: {tpl.meterId} · {tpl.tankIds.length} active tanks</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {view === 'ROUND_ENTRY' && activeRound && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-ocean-700">{activeRound.name} · Meter {activeRound.meterId}</span>
                  <h3 className="font-mono font-black text-2xl text-slate-900">{currentRoundUnit}</h3>
                </div>
                <span className="px-3 py-1 rounded-full bg-ocean-100 text-ocean-800 font-mono font-bold">
                  Tank {activeRound.currentIndex + 1} of {activeRound.tankIds.length}
                </span>
              </div>

              {/* Progress Strip */}
              <div className="flex gap-1">
                {activeRound.tankIds.map((id, i) => (
                  <div
                    key={id}
                    className={`flex-1 h-2 rounded-full ${
                      activeRound.entries[id]?.skipped
                        ? 'bg-amber-400'
                        : activeRound.entries[id]?.value !== undefined
                        ? 'bg-emerald-500'
                        : i === activeRound.currentIndex
                        ? 'bg-ocean-600'
                        : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border">
                <div>Target Range: <strong>26.5 – 27.5 °C</strong></div>
                <div>Yesterday's Round: <strong className="font-mono">26.8 °C (10:15)</strong></div>
              </div>

              <div className="flex items-center gap-2">
                <button onClick={() => setRoundVal((v) => Math.round((v - 0.1) * 10) / 10)} className="w-16 h-14 rounded-2xl bg-slate-100 border font-black text-xl">−0.1</button>
                <input type="number" step="0.1" value={roundVal} onChange={(e) => setRoundVal(Number(e.target.value))} className="flex-1 h-14 text-center font-mono font-black text-3xl border-2 border-ocean-400 rounded-2xl" />
                <button onClick={() => setRoundVal((v) => Math.round((v + 0.1) * 10) / 10)} className="w-16 h-14 rounded-2xl bg-slate-100 border font-black text-xl">+0.1</button>
                <button onClick={() => setRoundVal(26.8)} className="px-4 h-14 rounded-2xl bg-ocean-50 text-ocean-800 border border-ocean-200 font-bold">Same as last</button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <label className="flex items-center gap-2 font-bold">
                  <input type="checkbox" checked={autoAdvance} onChange={(e) => setAutoAdvance(e.target.checked)} />
                  <span>Auto-advance to next snake tank</span>
                </label>
                <div className="flex gap-2">
                  <button onClick={() => setSkipMode(!skipMode)} className="px-4 py-3 rounded-xl bg-amber-100 text-amber-900 font-bold flex items-center gap-1">
                    <SkipForward className="w-4 h-4" /> Skip Tank
                  </button>
                  <button
                    onClick={() => {
                      const nextIdx = activeRound.currentIndex + 1;
                      updateActiveRound((r) => {
                        r.entries[currentRoundUnit] = { value: roundVal, yesterdayValue: 26.8, recordedAt: new Date().toISOString() };
                        if (autoAdvance && nextIdx < r.tankIds.length) r.currentIndex = nextIdx;
                      });
                      if (nextIdx >= activeRound.tankIds.length) setView('ROUND_REVIEW');
                    }}
                    className="px-6 py-3 rounded-xl bg-ocean-600 text-white font-black"
                  >
                    {activeRound.currentIndex + 1 >= activeRound.tankIds.length ? 'Save & Review →' : 'Save & Next Tank →'}
                  </button>
                </div>
              </div>

              {skipMode && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex gap-2 items-center">
                  <input type="text" value={roundSkipReason} onChange={(e) => setRoundSkipReason(e.target.value)} className="flex-1 p-2 border rounded-lg bg-white" />
                  <button
                    onClick={() => {
                      const nextIdx = activeRound.currentIndex + 1;
                      updateActiveRound((r) => {
                        r.entries[currentRoundUnit] = { skipped: true, skipReason: roundSkipReason, recordedAt: new Date().toISOString() };
                        if (nextIdx < r.tankIds.length) r.currentIndex = nextIdx;
                      });
                      setSkipMode(false);
                      if (nextIdx >= activeRound.tankIds.length) setView('ROUND_REVIEW');
                    }}
                    className="px-4 py-2 rounded-lg bg-amber-600 text-white font-bold"
                  >
                    Confirm Skip
                  </button>
                </div>
              )}

              <button onClick={() => setView('ROUND_REVIEW')} className="text-ocean-700 font-bold underline">
                Jump to Round Review ({Object.keys(activeRound.entries).length} logged)
              </button>
            </div>
          )}

          {view === 'ROUND_REVIEW' && activeRound && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <h3 className="font-black text-base text-slate-900">Round Review (Out-of-Range Sorted First vs Yesterday)</h3>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {Object.entries(activeRound.entries)
                  .sort(([, a], [, b]) => Number((b.value ?? 27) > 27.5 || (b.value ?? 27) < 26.5) - Number((a.value ?? 27) > 27.5 || (a.value ?? 27) < 26.5))
                  .map(([tid, ent]) => {
                    const oor = ent.value !== undefined && (ent.value > 27.5 || ent.value < 26.5);
                    return (
                      <div key={tid} className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${oor ? 'bg-rose-50 border-rose-300' : 'bg-slate-50 border-slate-200'}`}>
                        <div>
                          <strong className="font-mono">{tid}</strong>: {ent.skipped ? `SKIPPED (${ent.skipReason})` : `${ent.value}°C (vs Yesterday ${ent.yesterdayValue || 26.8}°C)`}
                        </div>
                        {oor && (
                          <input
                            type="text"
                            placeholder="Out-of-range comment *"
                            value={ent.comment || ''}
                            onChange={(e) => updateActiveRound((r) => { r.entries[tid].comment = e.target.value; })}
                            className="p-1.5 border border-rose-300 rounded-lg bg-white w-56"
                          />
                        )}
                      </div>
                    );
                  })}
              </div>
              <button
                onClick={() => {
                  commitActiveRound();
                  setView('MODE');
                  showMsg('Committed full Round readings to store.');
                }}
                className="w-full h-14 rounded-2xl bg-emerald-600 text-white font-black text-sm"
              >
                Commit Entire Round ({Object.keys(activeRound.entries).length} Entries)
              </button>
            </div>
          )}

          {/* VIEW 4: GEOFENCE RADAR BLOCK & SUPERVISOR OVERRIDE (t-geo-block, t-fgeo) */}
          {view === 'GEO_BLOCK' && (
            <div className="bg-white rounded-2xl border-2 border-rose-300 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-base text-rose-900 flex items-center gap-2">
                  <Compass className="w-5 h-5 text-rose-600" />
                  <span>Outside Geofence ({gpsDistanceM}m from {selectedUnitId} · Policy: {geoMode})</span>
                </h3>
                <button onClick={() => setView('BY_UNIT')} className="text-slate-500 font-bold">Back</button>
              </div>

              {/* Radar SVG */}
              <svg viewBox="0 0 600 220" className="w-full rounded-xl bg-slate-50 border border-slate-200">
                <circle cx="240" cy="110" r="85" fill="none" stroke="#cbd5e1" strokeDasharray="4 4" />
                <circle cx="240" cy="110" r="45" fill="#d1fae5" fillOpacity="0.4" stroke="#059669" strokeWidth="2.5" />
                <text x="240" y="106" fontSize="11" fontWeight="900" fill="#065f46" textAnchor="middle">{selectedUnitId} ({radiusM}m)</text>
                <line x1="240" y1="110" x2="430" y2="145" stroke="#e11d48" strokeWidth="2.5" strokeDasharray="6 4" />
                <circle cx="430" cy="145" r="14" fill="#f59e0b" stroke="#fff" strokeWidth="3" />
                <text x="430" y="175" fontSize="11" fontWeight="800" fill="#92400e" textAnchor="middle">You ({gpsDistanceM}m away · ±{gpsAccuracyM}m)</text>
              </svg>

              {/* Wrong Pond / Tank Switcher */}
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 flex items-center justify-between gap-2">
                <div>
                  <strong className="text-amber-950">At neighbouring pond/tank?</strong>
                  <span className="block text-amber-800">Distance calculator ({haversineDistanceMeters({ lat: -15.383, lng: 47.022 }, { lat: -15.3831, lng: 47.0228 })}m): Closest active unit looks like G07B / BM_1.6.</span>
                </div>
                <button
                  onClick={() => {
                    setSelectedUnitId(dept === 'FARM' ? 'G07B' : 'BM_1.6');
                    setGpsDistanceM(4);
                    setView('BY_UNIT');
                    showMsg('Switched to nearest GPS-matched unit!');
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-600 text-white font-bold whitespace-nowrap"
                >
                  Switch to Closest Unit
                </button>
              </div>

              {/* Supervisor PIN Override */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                <input type="password" value={supPin} onChange={(e) => setSupPin(e.target.value)} placeholder="Supervisor PIN (1111/9999)" className="p-2 border rounded-lg font-mono font-bold bg-white" />
                <input type="text" value={supReason} onChange={(e) => setSupReason(e.target.value)} placeholder="Override justification *" className="p-2 border rounded-lg bg-white" />
                <button
                  onClick={() => {
                    if ((supPin === '1111' || supPin === '9999' || supPin === '5555') && supReason.trim()) {
                      setGpsDistanceM(5);
                      setView('BY_UNIT');
                      showMsg(`Geofence overridden by Supervisor (${supReason})`);
                    }
                  }}
                  className="py-2 px-4 rounded-xl bg-slate-900 text-white font-bold"
                >
                  Supervisor Override
                </button>
              </div>
              {accuracyBlocked && (
                <div className="text-rose-700 font-bold flex items-center gap-1"><AlertTriangle className="w-4 h-4" /> GPS Accuracy Gate active (max ±{activeLoc?.geofence.minAccuracyMeters}m)</div>
              )}
            </div>
          )}

          {/* VIEW 5: CAPTURE 20 GPS FIXES (t-geo-capture) */}
          {view === 'GEO_CAPTURE' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-black text-base text-slate-900">Capture Tank / Pond Position (20 GPS Fixes Average + QR)</h3>
                <button onClick={() => setView('BY_UNIT')} className="font-bold text-slate-500">Back</button>
              </div>
              <div className="p-4 rounded-xl bg-ocean-50 border border-ocean-200 space-y-2 text-center">
                <div className="text-3xl font-black font-mono text-ocean-800">{captureFixes} / 20 Fixes</div>
                <div className="h-3 bg-white rounded-full overflow-hidden border border-ocean-200">
                  <div className="h-full bg-ocean-600 transition-all" style={{ width: `${(captureFixes / 20) * 100}%` }} />
                </div>
                <button
                  onClick={() => {
                    setCaptureFixes(20);
                    setGpsDistanceM(2);
                    setGpsAccuracyM(4);
                    showMsg(`20-Fix centroid locked for ${selectedUnitId} (±4m accuracy)`);
                  }}
                  className="px-6 py-3 rounded-xl bg-ocean-600 text-white font-bold"
                >
                  Run 20-Fix High-Precision Capture + Scan QR
                </button>
              </div>
            </div>
          )}

          {/* VIEW 6: MY ENTRIES — 1-HOUR SELF-EDIT WINDOW (§18.6, t-history) */}
          {view === 'MY_ENTRIES' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="font-black text-base text-slate-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-ocean-600" />
                  <span>My Entries · 1-Hour Self-Edit Rule (Audit Logged)</span>
                </h3>
                <button onClick={() => setView('BY_UNIT')} className="font-bold text-ocean-700">Back to Entry</button>
              </div>

              {readings.slice(0, 8).map((r) => {
                const gate = canSelfEditEntry(r.recordedAt);
                return (
                  <div key={r.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-mono font-bold text-slate-900">{r.tankId} · T {r.temperatureC}°C · DO {r.doPercentSat}% · pH {r.ph}</div>
                      <div className="text-[11px] text-slate-500">
                        {r.timestamp} · {r.syncStatus} {r.editReason ? `· Edited (${r.editReason})` : ''}
                      </div>
                    </div>
                    {gate.editable ? (
                      <button
                        onClick={() => { setEditingReadingId(r.id); setEditTemp(r.temperatureC); }}
                        className="px-3 py-1.5 rounded-lg bg-ocean-600 text-white font-bold"
                      >
                        ✎ Edit ({gate.minutesRemaining}m left)
                      </button>
                    ) : (
                      <span className="px-3 py-1.5 rounded-lg bg-slate-200 text-slate-600 font-bold flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Locked (&gt; 1h · Admin only)
                      </span>
                    )}
                  </div>
                );
              })}

              {editingReadingId && (
                <div className="p-4 rounded-xl bg-ocean-50 border-2 border-ocean-400 space-y-2.5">
                  <div className="font-bold text-ocean-950">Edit Reading within 60-Min Window</div>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" step="0.1" value={editTemp} onChange={(e) => setEditTemp(Number(e.target.value))} className="p-2 border rounded-lg bg-white font-mono font-bold" />
                    <input type="text" value={editReason} onChange={(e) => setEditReason(e.target.value)} placeholder="Mandatory edit reason *" className="p-2 border rounded-lg bg-white" />
                  </div>
                  <button
                    onClick={() => {
                      const res = editReadingWithinOneHour(editingReadingId, editTemp, phVal, doVal, editReason);
                      setEditingReadingId(null);
                      showMsg(res.ok ? 'Self-edit saved with audit trail.' : res.error || 'Blocked');
                    }}
                    className="px-4 py-2 rounded-xl bg-ocean-600 text-white font-bold"
                  >
                    Save Audited Edit
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
