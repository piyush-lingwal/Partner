/**
 * LanguageContext — Provides app-wide i18n support.
 *
 * - `language`: current language ('en' | 'hi')
 * - `setLanguage()`: switch language (persisted to AsyncStorage)
 * - `t(section, key)`: returns the translated string
 *
 * Wrap your app root with <LanguageProvider> and use `useLanguage()` in screens.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { en, hi, type TranslationKeys, type Language } from '../i18n';

const STORAGE_KEY = '@caresakhi_language';

const translations: Record<Language, TranslationKeys> = { en, hi };

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (section: keyof TranslationKeys, key: string, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType>({
    language: 'hi',
    setLanguage: () => { },
    t: () => '',
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const [language, setLang] = useState<Language>('hi');

    // Load saved language preference on mount
    useEffect(() => {
        AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
            if (saved === 'hi' || saved === 'en') {
                setLang(saved);
            }
        });
    }, []);

    const setLanguage = useCallback((lang: Language) => {
        setLang(lang);
        AsyncStorage.setItem(STORAGE_KEY, lang);
    }, []);

    /**
     * Translation lookup: t('section', 'key')
     * Falls back to English if the key is missing in the selected language.
     */
    const t = useCallback(
        (section: keyof TranslationKeys, key: string, params?: Record<string, string | number>): string => {
            let text = key;
            const sectionObj = translations[language]?.[section];
            if (sectionObj && key in sectionObj) {
                text = sectionObj[key];
            } else {
                // Fallback to English
                const fallback = translations.en?.[section];
                if (fallback && key in fallback) {
                    text = fallback[key];
                }
            }

            if (params) {
                Object.entries(params).forEach(([paramKey, paramValue]) => {
                    text = text.replace(new RegExp(`{${paramKey}}`, 'g'), String(paramValue));
                });
            }
            return text;
        },
        [language]
    );

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

/**
 * Hook to access language context in any component.
 *
 * @example
 * const { t, language, setLanguage } = useLanguage();
 * <Text>{t('profile', 'title')}</Text>
 */
export function useLanguage() {
    return useContext(LanguageContext);
}
