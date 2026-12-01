// UNIMA Madagascar AMS
// Shared Shift User Switcher (EN Default + French Toggle, RBAC Scope & Expiry Visibility)

import React from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { UserPersona } from '../../types/aquaculture';
import { Users, Check, ShieldCheck, X, Clock } from 'lucide-react';

interface Props {
  onClose?: () => void;
}

export const SharedTabletUserSwitch: React.FC<Props> = ({ onClose }) => {
  const { users, currentPersona, setPersona } = useMockStore();
  const { language } = useLanguage();

  const handleSelect = (p: UserPersona) => {
    setPersona(p);
    if (onClose) {
      setTimeout(onClose, 200);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xl max-w-lg w-full">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-ocean-50 rounded-xl text-ocean-700">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              {language === 'en' ? 'Switch Active Operator / Role' : "Changer d'Opérateur / Rôle"}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'en'
                ? 'Scoped RBAC identity & operator audit signature'
                : "Identité RBAC et signature d'audit opérateur"}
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

      <div className="py-3 space-y-2 max-h-[60vh] overflow-y-auto">
        {users.map((p) => {
          const isCurrent = currentPersona.id === p.id;
          const isNearExpiry = p.expiresAt === '2026-12-15';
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
              <div className="flex items-center space-x-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                    isCurrent ? 'bg-ocean-600 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {p.avatarInitials}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm text-slate-900">{p.name}</h4>
                    {p.isSupervisor && (
                      <span className="px-1.5 py-0.5 text-[9px] font-extrabold uppercase bg-indigo-100 text-indigo-700 rounded">
                        Supervisor
                      </span>
                    )}
                    {isNearExpiry && (
                      <span className="px-1.5 py-0.5 text-[9px] font-bold bg-amber-100 text-amber-800 rounded flex items-center gap-0.5">
                        <Clock className="w-2.5 h-2.5" /> Exp {p.expiresAt}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 truncate">
                    {language === 'en' ? p.roleDisplayEn : p.roleDisplayFr} •{' '}
                    <span className="font-mono text-[10px]">
                      {(p.allowedLocations || ['MIFOKO']).join(', ')}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                {p.pin && (
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                    PIN {p.pin}
                  </span>
                )}
                {isCurrent && (
                  <div className="p-1.5 bg-ocean-600 text-white rounded-full">
                    <Check className="w-4 h-4" />
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="pt-2 text-[11px] text-slate-400 text-center flex items-center justify-center space-x-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
        <span>
          {language === 'en'
            ? 'Instant switch with RBAC data-scope filtering & audit signature'
            : "Basculement instantané avec filtrage RBAC et traçabilité d'audit"}
        </span>
      </div>
    </div>
  );
};
