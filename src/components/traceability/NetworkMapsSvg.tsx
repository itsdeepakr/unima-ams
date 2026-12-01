// UNIMA Madagascar AMS
// Interactive SVG Network Maps (net-batch, net-mother, net-lot, net-farm, net-family, net-passport) — FRD §14A.14 & §18.9

import React, { useState } from 'react';
import { formatCount } from '../../utils/formatters';

export type NetworkMapType = 'net-batch' | 'net-mother' | 'net-lot' | 'net-farm' | 'net-family' | 'net-passport';

interface Props {
  mapType: NetworkMapType;
  batchCode?: string;
}

export const NetworkMapsSvg: React.FC<Props> = ({ mapType, batchCode = '2026_11/BIO/0002' }) => {
  const [selectedNode, setSelectedNode] = useState<{ title: string; detail: string } | null>(null);

  const renderSvg = () => {
    if (mapType === 'net-mother') {
      const children = [
        { angle: 0, label: 'SP_18 → T1', sub: '448 000 Nii', color: '#0284c7' },
        { angle: 72, label: 'EL_05', sub: '1.12M Z3 · 88% surv', color: '#0d9488' },
        { angle: 144, label: 'NU_03', sub: 'PL12 · Red Boxes', color: '#0ea5e9' },
        { angle: 216, label: 'PG01A', sub: 'Ferme Nord 1 · 92%', color: '#059669' },
        { angle: 288, label: 'FAC-2611-014', sub: '398.5 kg Factory', color: '#6366f1' },
      ];
      return (
        <svg viewBox="0 0 700 320" className="w-full rounded-xl bg-slate-50 border border-slate-200">
          <circle cx="350" cy="160" r="115" fill="none" stroke="#bae6fd" strokeWidth="1.5" strokeDasharray="5 4" />
          <circle cx="350" cy="160" r="46" fill="#0284c7" className="cursor-pointer" onClick={() => setSelectedNode({ title: 'Mother F_SG26.01_No_0087', detail: 'BM_1.4 • 3 Spawns • 1 580 000 Cumulative Eggs • 83.9% Fertility' })} />
          <text x="350" y="156" fontSize="11" fontWeight="900" fill="#fff" textAnchor="middle">No_0087</text>
          <text x="350" y="171" fontSize="9" fill="#e0f2fe" textAnchor="middle">Moramba Mother</text>
          {children.map((c) => {
            const rad = (c.angle * Math.PI) / 180;
            const x = 350 + Math.cos(rad) * 115;
            const y = 160 + Math.sin(rad) * 115;
            return (
              <g key={c.label} className="cursor-pointer" onClick={() => setSelectedNode({ title: c.label, detail: c.sub })}>
                <line x1="350" y1="160" x2={x} y2={y} stroke="#94a3b8" strokeWidth="2" />
                <circle cx={x} cy={y} r="32" fill="#fff" stroke={c.color} strokeWidth="2.5" />
                <text x={x} y={y - 2} fontSize="10" fontWeight="800" fill="#0f172a" textAnchor="middle">{c.label}</text>
                <text x={x} y={y + 11} fontSize="8.5" fill="#64748b" textAnchor="middle">{c.sub}</text>
              </g>
            );
          })}
        </svg>
      );
    }

    if (mapType === 'net-lot') {
      const affected = [
        { y: 65, tank: 'BM_1.4 · Maturation', qty: '1.85 kg squid' },
        { y: 125, tank: 'P_1.1 · Preparation', qty: '3.20 kg squid' },
        { y: 185, tank: 'EL_05 · Larvae (indirect Nii)', qty: 'Batch 2026_11/BIO/0002' },
        { y: 245, tank: 'PG01A · Farm Cycle', qty: '420 000 PL dispatched' },
      ];
      return (
        <svg viewBox="0 0 700 310" className="w-full rounded-xl bg-slate-50 border border-slate-200">
          <rect x="40" y="120" width="150" height="70" rx="12" fill="#f59e0b" className="cursor-pointer" onClick={() => setSelectedNode({ title: 'Lot 2027/08 (CLM Cold Room)', detail: 'Forward recall burst across 4 active downstream tanks/ponds & 1 expedition.' })} />
          <text x="115" y="150" fontSize="12" fontWeight="900" fill="#fff" textAnchor="middle">LOT 2027/08</text>
          <text x="115" y="168" fontSize="9.5" fill="#fef3c7" textAnchor="middle">Calamar Frais · Cold Room</text>
          {affected.map((a) => (
            <g key={a.tank} className="cursor-pointer" onClick={() => setSelectedNode({ title: a.tank, detail: a.qty })}>
              <path d={`M 190 155 C 280 155, 310 ${a.y + 18}, 420 ${a.y + 18}`} fill="none" stroke="#f59e0b" strokeWidth="2.5" />
              <rect x="420" y={a.y} width="240" height="38" rx="10" fill="#fff" stroke="#cbd5e1" strokeWidth="2" />
              <text x="435" y={a.y + 17} fontSize="10.5" fontWeight="800" fill="#0f172a">{a.tank}</text>
              <text x="435" y={a.y + 30} fontSize="9" fill="#64748b">{a.qty}</text>
            </g>
          ))}
        </svg>
      );
    }

    if (mapType === 'net-farm') {
      const causes = [
        { x: 60, y: 60, title: 'Sending Transfer Trip #5', desc: 'Mortality 6.2% > 5% alert', sev: '#e11d48' },
        { x: 60, y: 145, title: 'Boat SLA · MIFOKO_2026_0042', desc: 'Arrival 8.5h (<10h OK)', sev: '#059669' },
        { x: 60, y: 230, title: 'Nursery NU_06 Microbio', desc: 'TCBS Y/G ratio 14.2 (OK)', sev: '#0284c7' },
      ];
      return (
        <svg viewBox="0 0 700 310" className="w-full rounded-xl bg-slate-50 border border-slate-200">
          {causes.map((c) => (
            <g key={c.title} className="cursor-pointer" onClick={() => setSelectedNode({ title: c.title, detail: c.desc })}>
              <rect x={c.x} y={c.y} width="220" height="48" rx="10" fill="#fff" stroke={c.sev} strokeWidth="2.5" />
              <text x={c.x + 12} y={c.y + 20} fontSize="10.5" fontWeight="800" fill="#0f172a">{c.title}</text>
              <text x={c.x + 12} y={c.y + 36} fontSize="9.5" fill={c.sev} fontWeight="700">{c.desc}</text>
              <line x1={c.x + 220} y1={c.y + 24} x2="450" y2="155" stroke={c.sev} strokeWidth="2" strokeDasharray="5 3" />
            </g>
          ))}
          <rect x="450" y="120" width="210" height="72" rx="14" fill="#be123c" className="cursor-pointer" onClick={() => setSelectedNode({ title: 'Pond G22A Incident Radar', detail: 'Backward root-cause isolated to Transfer Trip #5 bucket crowding.' })} />
          <text x="555" y="150" fontSize="13" fontWeight="900" fill="#fff" textAnchor="middle">G22A Alert</text>
          <text x="555" y="168" fontSize="10" fill="#ffe4e6" textAnchor="middle">Root-Cause Traceback Radar</text>
        </svg>
      );
    }

    if (mapType === 'net-family') {
      return (
        <svg viewBox="0 0 700 290" className="w-full rounded-xl bg-slate-50 border border-slate-200">
          {[
            { x: 180, y: 145, r: 50, fam: 'SG26.01', sub: '84.2% Fert · BIO', col: '#0284c7' },
            { x: 370, y: 110, r: 42, fam: 'MG26.01', sub: '79.5% Fert · LR', col: '#0d9488' },
            { x: 540, y: 165, r: 38, fam: 'MG25.05', sub: 'Sire Line · 96g', col: '#6366f1' },
          ].map((f) => (
            <g key={f.fam} className="cursor-pointer" onClick={() => setSelectedNode({ title: `Family ${f.fam}`, detail: f.sub })}>
              <circle cx={f.x} cy={f.y} r={f.r} fill={f.col} fillOpacity="0.14" stroke={f.col} strokeWidth="3" />
              <text x={f.x} y={f.y - 3} fontSize="13" fontWeight="900" fill="#0f172a" textAnchor="middle">{f.fam}</text>
              <text x={f.x} y={f.y + 13} fontSize="9.5" fontWeight="700" fill={f.col} textAnchor="middle">{f.sub}</text>
            </g>
          ))}
          <line x1="230" y1="138" x2="328" y2="116" stroke="#64748b" strokeWidth="2" />
          <line x1="412" y1="120" x2="504" y2="152" stroke="#64748b" strokeWidth="2" />
        </svg>
      );
    }

    if (mapType === 'net-passport') {
      const sectors = ['Origin & Families', 'Broodstock Welfare', 'Larvae Survival', 'Microbio TCBS', 'Boat Cold-Chain', 'Farm & Harvest %HO'];
      const pts = [85, 92, 88, 95, 94, 96];
      const poly = pts
        .map((val, i) => {
          const ang = (i * 60 - 90) * (Math.PI / 180);
          const r = (val / 100) * 105;
          return `${350 + Math.cos(ang) * r},${155 + Math.sin(ang) * r}`;
        })
        .join(' ');
      return (
        <svg viewBox="0 0 700 310" className="w-full rounded-xl bg-slate-50 border border-slate-200">
          {[40, 72, 105].map((r) => (
            <circle key={r} cx="350" cy="155" r={r} fill="none" stroke="#cbd5e1" strokeWidth="1" />
          ))}
          <polygon points={poly} fill="#0284c7" fillOpacity="0.22" stroke="#0284c7" strokeWidth="2.5" />
          {sectors.map((sec, i) => {
            const ang = (i * 60 - 90) * (Math.PI / 180);
            const lx = 350 + Math.cos(ang) * 130;
            const ly = 155 + Math.sin(ang) * 125;
            return (
              <g key={sec} className="cursor-pointer" onClick={() => setSelectedNode({ title: sec, detail: `Audit Score: ${pts[i]}% (ASC & Label Rouge Compliant)` })}>
                <line x1="350" y1="155" x2={350 + Math.cos(ang) * 105} y2={155 + Math.sin(ang) * 105} stroke="#94a3b8" strokeWidth="1" />
                <text x={lx} y={ly} fontSize="10.5" fontWeight="800" fill="#0f172a" textAnchor="middle">{sec} ({pts[i]}%)</text>
              </g>
            );
          })}
        </svg>
      );
    }

    // DEFAULT: net-batch (End-to-End 9-Link Batch Flow Graph)
    const nodes = [
      { x: 25, label: 'Mothers', sub: 'BM_1.4 · No_0087', col: '#0369a1' },
      { x: 135, label: 'Nii T1', sub: 'ST_03 → NT_03', col: '#0284c7' },
      { x: 245, label: 'EL_05', sub: batchCode, col: '#0ea5e9' },
      { x: 355, label: 'NU_03', sub: 'Red Boxes', col: '#0d9488' },
      { x: 465, label: 'Boat SLA', sub: 'MIFOKO_0042', col: '#059669' },
      { x: 575, label: 'Farm & FAC', sub: 'PG01A → G07B', col: '#4f46e5' },
    ];
    return (
      <svg viewBox="0 0 700 220" className="w-full rounded-xl bg-slate-50 border border-slate-200">
        {nodes.map((n, idx) => (
          <g key={n.label} className="cursor-pointer" onClick={() => setSelectedNode({ title: n.label, detail: n.sub })}>
            {idx < nodes.length - 1 && (
              <line x1={n.x + 90} y1="110" x2={nodes[idx + 1].x} y2="110" stroke="#94a3b8" strokeWidth="2.5" />
            )}
            <rect x={n.x} y="75" width="94" height="70" rx="12" fill="#fff" stroke={n.col} strokeWidth="2.5" />
            <text x={n.x + 47} y="104" fontSize="11" fontWeight="900" fill="#0f172a" textAnchor="middle">{n.label}</text>
            <text x={n.x + 47} y="122" fontSize="8.5" fontWeight="700" fill={n.col} textAnchor="middle">{n.sub}</text>
          </g>
        ))}
      </svg>
    );
  };

  return (
    <div className="space-y-3">
      {renderSvg()}
      {selectedNode && (
        <div className="p-3 rounded-xl bg-ocean-50 border border-ocean-200 text-xs flex items-center justify-between">
          <div>
            <strong className="text-ocean-950">{selectedNode.title}:</strong>{' '}
            <span className="text-ocean-800">{selectedNode.detail}</span>
          </div>
          <span className="font-mono text-[10px] text-ocean-600">{formatCount(100)}% Verified Chain</span>
        </div>
      )}
    </div>
  );
};
