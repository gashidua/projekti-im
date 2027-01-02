import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { translate, type Language } from './translations';

const key = '@mitroevents/language';
type LanguageContextValue = {
  language: Language;
  locale: string;
  setLanguage: (language: Language) => Promise<void>;
  t: (value: string) => string;
};
const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, updateLanguage] = useState<Language>('sq');
  const [ready, setReady] = useState(false);
  const writes = useRef<Promise<void>>(Promise.resolve());
  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(key).then(value => {
      if (active && (value === 'sq' || value === 'en')) updateLanguage(value);
    }).catch(() => {}).finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);

  function setLanguage(next: Language) {
    updateLanguage(next);
    const write = writes.current.then(() => AsyncStorage.setItem(key, next));
    writes.current = write.catch(() => {});
    return write;
  }

  if (!ready) return null;
  return <LanguageContext.Provider value={{
    language, locale: language === 'sq' ? 'sq-XK' : 'en-GB',
    setLanguage, t: value => translate(value, language),
  }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('LanguageProvider is missing.');
  return context;
}
