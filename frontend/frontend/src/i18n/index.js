import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import plCommon from './locales/pl/common.json';
import plLanding from './locales/pl/landing.json';
import plGallery from './locales/pl/gallery.json';
import plAccount from './locales/pl/account.json';
import plEditor from './locales/pl/editor.json';
import plFields from './locales/pl/fields.json';
import enCommon from './locales/en/common.json';
import enLanding from './locales/en/landing.json';
import enGallery from './locales/en/gallery.json';
import enAccount from './locales/en/account.json';
import enEditor from './locales/en/editor.json';
import enServer from './locales/en/server.json';

export const LANGUAGES = ['pl', 'en'];
export const DEFAULT_LANGUAGE = 'pl';
export const LITERAL_KEYS = { keySeparator: false, nsSeparator: false };
const STORAGE_KEY = 'pagecraft-lang';

function storedLanguage() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return LANGUAGES.includes(saved) ? saved : DEFAULT_LANGUAGE;
    } catch {
        return DEFAULT_LANGUAGE;
    }
}

function remember(language) {
    try {
        localStorage.setItem(STORAGE_KEY, language);
        return true;
    } catch {
        return false;
    }
}

function applyToDocument() {
    document.documentElement.lang = i18n.language;
    document.title = i18n.t('meta.title');
    document.querySelector('meta[name="description"]')?.setAttribute('content', i18n.t('meta.description'));
}

i18n.use(initReactI18next).init({
    resources: {
        pl: { common: plCommon, landing: plLanding, gallery: plGallery, account: plAccount, editor: plEditor, fields: plFields },
        en: { common: enCommon, landing: enLanding, gallery: enGallery, account: enAccount, editor: enEditor, server: enServer },
    },
    lng: storedLanguage(),
    fallbackLng: false,
    ns: ['common', 'landing', 'gallery', 'account', 'editor', 'fields', 'server'],
    defaultNS: 'common',
    interpolation: { escapeValue: false },
    initAsync: false,
});

applyToDocument();

i18n.on('languageChanged', (language) => {
    remember(language);
    applyToDocument();
});

export function translateLiteral(namespace, text) {
    return text ? i18n.t(text, { ns: namespace, ...LITERAL_KEYS }) : text;
}

export function locale() {
    return i18n.language === 'en' ? 'en-GB' : 'pl-PL';
}

export default i18n;
