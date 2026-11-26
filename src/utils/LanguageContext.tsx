// UNIMA Madagascar AMS
// Language Context & Provider (English 100% Default + French Toggle)

import React, { createContext, useContext, useState, useEffect } from 'react';
import { DICTIONARY, Language } from './i18n';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: typeof DICTIONARY['en'];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Always default strictly to English ('en') as requested by user
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      // Purge obsolete legacy preferences that may have locked user into French
      localStorage.removeItem('unima_lang_pref');
      localStorage.removeItem('unima_lang_pref_v2');
      const saved = localStorage.getItem('unima_lang_pref_v3');
      if (saved === 'fr' || saved === 'en') {
        return saved;
      }
    } catch {
      // In case localStorage is blocked
    }
    return 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('unima_lang_pref_v3', lang);
    } catch {
      // ignore
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'fr' : 'en');
  };

  const t = DICTIONARY[language];

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
