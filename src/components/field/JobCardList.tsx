// UNIMA Madagascar AMS
// Field Job Cards Component (Clean English Default + French Toggle)

import React, { useState } from 'react';
import { useMockStore } from '../../mock/useMockStore';
import { useLanguage } from '../../utils/LanguageContext';
import { JobCard, Tank } from '../../types/aquaculture';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Droplet, 
  Utensils, 
  Sparkles, 
  Eye, 
  Search
} from 'lucide-react';
import { WaterQualityEntryModal } from './WaterQualityEntryModal';

export const JobCardList: React.FC = () => {
  const { 
    jobCards, 
    completeJobCard, 
    tanks, 
    selectedSite, 
    currentPersona,
    isOnline,
    queuedTransactions 
  } = useMockStore();

  const { language, t } = useLanguage();

  const [activeFilter, setActiveFilter] = useState<'ALL' | 'DUE' | 'OVERDUE' | 'COMPLETED'>('ALL');
  const [selectedTankForReading, setSelectedTankForReading] = useState<Tank | null>(null);

  const filteredCards = jobCards.filter((card) => {
    if (selectedSite && selectedSite !== 'ALL' && card.siteId !== selectedSite) return false;
    if (activeFilter === 'ALL') return true;
    return card.status === activeFilter;
  });

  const overdueCount = jobCards.filter(c => c.status === 'OVERDUE').length;
  const dueCount = jobCards.filter(c => c.status === 'DUE').length;

  const getActivityIcon = (type: JobCard['activityType']) => {
    switch (type) {
      case 'WATER_QUALITY':
        return <Droplet className="w-5 h-5 text-ocean-600" />;
      case 'FEEDING':
        return <Utensils className="w-5 h-5 text-amber-600" />;
      case 'TANK_CLEANING':
        return <Sparkles className="w-5 h-5 text-emerald-600" />;
      case 'GONAD_INSPECT':
      case 'MOLT_COUNT':
        return <Eye className="w-5 h-5 text-indigo-600" />;
      default:
        return <Clock className="w-5 h-5 text-slate-500" />;
    }
  };

  const getCardTitle = (card: JobCard) => {
    if (language === 'fr') return card.titleFr;
    switch (card.activityType) {
      case 'WATER_QUALITY':
        return card.tankId === 'BM1.4' ? 'Critical Dissolved Oxygen Follow-up' : 'Routine Water Quality Monitoring';
      case 'FEEDING':
        return 'Microalgae Live Culture Dosage';
      case 'MOLT_COUNT':
        return 'Daily Molting (Mue) Count & Survival Check';
      case 'GONAD_INSPECT':
        return 'Evening Gonad Staging (Stage 4 Selection)';
      case 'TANK_CLEANING':
        return 'Tank Hygiene & Bottom Siphoning Checklist';
      default:
        return card.title;
    }
  };

  const handleOpenActivity = (card: JobCard) => {
    const tank = tanks.find(t => t.id === card.tankId);
    if (!tank) return;

    if (card.activityType === 'WATER_QUALITY') {
      setSelectedTankForReading(tank);
    } else {
      completeJobCard(card.id);
    }
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      {/* Top Banner & Offline Notice */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {language === 'en' ? "Field Tablet Job Queue" : "Poste de Travail Tablette"}
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-0.5">
            {t.nav.jobs}
          </h2>
          <p className="text-xs text-slate-500">
            {language === 'en' ? "Logged-in Operator:" : "Opérateur connecté:"} <strong className="text-slate-700">{currentPersona.name}</strong> • {language === 'en' ? currentPersona.roleDisplayEn : currentPersona.roleDisplayFr}
          </p>
        </div>

        {/* Quick Stats Pill */}
        <div className="flex items-center space-x-2">
          {overdueCount > 0 && (
            <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 font-semibold text-xs animate-pulse">
              <AlertCircle className="w-4 h-4 text-rose-600" />
              <span>{overdueCount} {language === 'en' ? "Overdue" : "En Retard"}</span>
            </div>
          )}
          <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-ocean-50 border border-ocean-200 rounded-xl text-ocean-700 font-semibold text-xs">
            <Clock className="w-4 h-4 text-ocean-600" />
            <span>{dueCount} {language === 'en' ? "Due" : "À Réaliser"}</span>
          </div>
          {!isOnline && queuedTransactions.length > 0 && (
            <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 font-semibold text-xs">
              <span>{queuedTransactions.length} {language === 'en' ? "Queued Offline" : "En attente"}</span>
            </div>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1">
        {(['ALL', 'DUE', 'OVERDUE', 'COMPLETED'] as const).map((filter) => {
          const labelsEn: Record<string, string> = {
            ALL: 'All Tasks',
            DUE: 'Due Now',
            OVERDUE: 'Overdue Alerts',
            COMPLETED: 'Completed',
          };
          const labelsFr: Record<string, string> = {
            ALL: 'Toutes les Tâches',
            DUE: 'À Réaliser',
            OVERDUE: 'En Retard',
            COMPLETED: 'Terminées',
          };
          const isSelected = activeFilter === filter;
          return (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shadow-2xs min-h-[44px] ${
                isSelected
                  ? 'bg-ocean-600 text-white shadow-ocean-600/20'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {language === 'en' ? labelsEn[filter] : labelsFr[filter]}
            </button>
          );
        })}
      </div>

      {/* Cards List */}
      <div className="space-y-3">
        {filteredCards.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-slate-300">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2 opacity-80" />
            <p className="font-semibold text-slate-700 text-sm">
              {language === 'en' ? "No tasks matching this filter" : "Aucune tâche correspondante"}
            </p>
          </div>
        ) : (
          filteredCards.map((card) => {
            const isCompleted = card.status === 'COMPLETED';
            const isOverdue = card.status === 'OVERDUE';
            const tank = tanks.find(t => t.id === card.tankId);

            return (
              <div
                key={card.id}
                className={`bg-white rounded-2xl p-4 sm:p-5 border transition-all shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isOverdue 
                    ? 'border-rose-300 bg-rose-50/20 ring-1 ring-rose-200' 
                    : isCompleted 
                      ? 'border-slate-200 bg-slate-50/60 opacity-80' 
                      : 'border-slate-200 hover:border-ocean-300 hover:shadow-xs'
                }`}
              >
                {/* Left Side: Icon & Info */}
                <div className="flex items-start space-x-3.5">
                  <div className={`p-3 rounded-xl flex-shrink-0 ${
                    isOverdue ? 'bg-rose-100' : isCompleted ? 'bg-slate-100' : 'bg-ocean-50'
                  }`}>
                    {getActivityIcon(card.activityType)}
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm sm:text-base text-slate-900">
                        {getCardTitle(card)}
                      </span>
                      <span className="px-2 py-0.5 text-[11px] font-mono font-bold bg-slate-100 text-slate-700 rounded-md border border-slate-200">
                        {language === 'en' ? "Tank:" : "Bac:"} {card.tankId}
                      </span>
                      {tank && (
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          tank.waterSystem === 'RAS' ? 'bg-cyan-100 text-cyan-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {tank.waterSystem === 'RAS' ? 'RAS' : 'Open-Flow'}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center space-x-3 text-xs text-slate-500">
                      <span>{language === 'en' ? "Role:" : "Rôle:"} {card.assignedRole}</span>
                      <span>•</span>
                      <span>{language === 'en' ? "Scheduled:" : "Échéance:"} <strong>{card.scheduledTimeStr}</strong></span>
                    </div>

                    {isOverdue && (
                      <p className="text-xs text-rose-600 font-semibold flex items-center pt-0.5">
                        <AlertCircle className="w-3.5 h-3.5 mr-1" />
                        {language === 'en' ? "Overdue compliance alert: interval exceeded (> 5h)" : "Alerte de non-réalisation: délai dépassé (> 5h)"}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Side: Action Trigger */}
                <div className="flex items-center justify-end space-x-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  {isCompleted ? (
                    <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>{language === 'en' ? "Completed" : "Complété"}</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleOpenActivity(card)}
                      className={`px-5 py-3 rounded-xl font-bold text-xs sm:text-sm shadow-sm transition-all flex items-center space-x-2 min-h-[48px] ${
                        isOverdue
                          ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/25'
                          : 'bg-ocean-600 hover:bg-ocean-700 text-white shadow-ocean-600/25'
                      }`}
                    >
                      {card.activityType === 'WATER_QUALITY' ? (
                        <>
                          <Droplet className="w-4 h-4" />
                          <span>{language === 'en' ? "Enter Water Reading" : "Saisir Mesures"}</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{language === 'en' ? "Mark Done" : "Valider"}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {selectedTankForReading && (
        <WaterQualityEntryModal 
          tank={selectedTankForReading} 
          onClose={() => {
            setSelectedTankForReading(null);
            const relatedCard = jobCards.find(c => c.tankId === selectedTankForReading.id && c.activityType === 'WATER_QUALITY');
            if (relatedCard) {
              completeJobCard(relatedCard.id);
            }
          }} 
        />
      )}
    </div>
  );
};
