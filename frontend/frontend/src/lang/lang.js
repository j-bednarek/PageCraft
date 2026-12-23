import { useSyncExternalStore } from 'react';
import translations from './translations';

const STORAGE_KEY = 'pagecraft-lang';
const listeners = new Set();
let lang = localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'pl';
document.documentElement.lang = lang;

export function getLang() {
    return lang;
}

export function t(key, values = {}) {
    const text = key.split('.').reduce((level, keyPart) => level?.[keyPart], translations[lang]);
    if (typeof text !== 'string') {
        return text ?? key;
    }
    return text.replace(/\{(\w+)\}/g, (placeholder, valueName) => values[valueName] ?? placeholder);
}

export function setLang(newLang) {
    lang = newLang;
    localStorage.setItem(STORAGE_KEY, newLang);
    document.documentElement.lang = newLang;
    listeners.forEach((listener) => listener());
}

function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function useLang() {
    const currentLang = useSyncExternalStore(subscribe, () => lang);
    return { lang: currentLang, setLang, t };
}
