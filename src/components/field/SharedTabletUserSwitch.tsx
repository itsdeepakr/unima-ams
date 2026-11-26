// UNIMA Madagascar AMS
// Shared Shift Tablet User Switcher (FR-25)

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { PERSONAS } from '../../mock/seedData';
import { UserPersona } from '../../types/aquaculture';
import { Users, Check, ShieldCheck, X } from 'lucide-react';

interface Props {
  onClose?: () => void;
}

export const SharedTabletUserSwitch: React.FC<Props> = ({ onClose }) => {
  const { currentPersona, setPersona } = useMockStore();
  const [selectedUser, setSelectedUser] = useState<UserPersona>(currentPersona);

  const handleSelect = (p: UserPersona) => {
    setSelectedUser(p);
    setPersona(p);
    if (onClose) {
      setTimeout(onClose, 300);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xl max-w-md w-full">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-ocean-50 rounded-xl text-ocean-700">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              Changer d'Utilisateur (User Switch)
            </h3>
            <p className="text-xs text-slate-500">
              Tablette Partagée de Quart (Shared Shift Tablet)
            </p>
          </div>
        </div>
        {onClose && (
          <button 
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="py-3 space-y-2">
        {PERSONAS.map((p) => {
          const isCurrent = currentPersona.id === p.id;
          return (
            <button
              key={p.id}
              onClick={() => handleSelect(p)}
              className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                isCurrent 
                  ? 'border-ocean-500 bg-ocean-50/70 shadow-sm' 
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                  isCurrent ? 'bg-ocean-600 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {p.avatarInitials}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{p.name}</h4>
                  <p className="text-xs text-slate-500">{p.roleDisplayFr}</p>
                </div>
              </div>

              {isCurrent && (
                <div className="p-1.5 bg-ocean-600 text-white rounded-full">
                  <Check className="w-4 h-4" />
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="pt-2 text-[11px] text-slate-400 text-center flex items-center justify-center space-x-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
        <span>Changement instantané avec traçabilité d'audit par signature d'opérateur</span>
      </div>
    </div>
  );
};
