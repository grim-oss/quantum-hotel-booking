// APPS-THREAD/customer-web/src/hooks/useQuantumLocalization.ts
import { useState, useEffect } from 'react';
import { LanguageCode, LocaleFile } from '../types/locales';

const useQuantumLocalization = () => {
  const [currentLang, setCurrentLang] = useState<LanguageCode>('en');
  const [translations, setTranslations] = useState<LocaleFile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadLanguage(currentLang);
  }, [currentLang]);

  const loadLanguage = async (lang: LanguageCode) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/locales/${lang}.json`);
      const data: LocaleFile = await response.json();
      setTranslations(data);
      
      // Apply RTL if needed
      if (data.meta.rtl) {
        document.documentElement.dir = 'rtl';
      } else {
        document.documentElement.dir = 'ltr';
      }
      
      // Set language meta
      document.documentElement.lang = lang;
    } catch (error) {
      console.error(`Failed to load ${lang} translations:`, error);
      // Fallback to English
      if (lang !== 'en') {
        setCurrentLang('en');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const t = (key: string): string => {
    if (!translations) return key;
    
    const keys = key.split('.');
    let value: any = translations;
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        return key; // Return key if translation not found
      }
    }
    
    return typeof value === 'string' ? value : key;
  };

  const changeLanguage = (lang: LanguageCode) => {
    if (lang !== currentLang) {
      setCurrentLang(lang);
      
      // Emit quantum language change event
      window.dispatchEvent(new CustomEvent('quantum:language-change', {
        detail: { language: lang }
      }));
    }
  };

  return {
    t,
    currentLang,
    changeLanguage,
    isLoading,
    translations
  };
};

export default useQuantumLocalization;