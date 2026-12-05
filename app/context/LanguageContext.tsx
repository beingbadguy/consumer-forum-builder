'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { AppLanguage } from '../lib/translations';

interface LanguageContextType {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  typingMode: AppLanguage;
  setTypingMode: (mode: AppLanguage) => void;
  toggleTypingMode: () => void;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'hi',
  setLanguage: () => {},
  typingMode: 'hi',
  setTypingMode: () => {},
  toggleTypingMode: () => {},
});

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider: React.FC<{
  children: React.ReactNode;
  initialLanguage?: AppLanguage;
  onLanguageChange?: (lang: AppLanguage) => void;
}> = ({ children, initialLanguage = 'hi', onLanguageChange }) => {
  const [prevInitial, setPrevInitial] = useState<AppLanguage>(initialLanguage);
  const [language, setLanguageState] = useState<AppLanguage>(initialLanguage);
  const [typingMode, setTypingMode] = useState<AppLanguage>(initialLanguage);

  if (prevInitial !== initialLanguage) {
    setPrevInitial(initialLanguage);
    setLanguageState(initialLanguage);
    setTypingMode(initialLanguage);
  }

  const setLanguage = useCallback(
    (lang: AppLanguage) => {
      setLanguageState(lang);
      setTypingMode(lang);
      if (onLanguageChange) {
        onLanguageChange(lang);
      }
    },
    [onLanguageChange]
  );

  const toggleTypingMode = useCallback(() => {
    setTypingMode((prev) => (prev === 'hi' ? 'en' : 'hi'));
  }, []);

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, typingMode, setTypingMode, toggleTypingMode }}
    >
      {children}
    </LanguageContext.Provider>
  );
};
