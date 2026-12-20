import { useTranslation } from 'react-i18next';

export default function LanguageToggle({ className = '' }) {
    const { t, i18n } = useTranslation();
    const next = i18n.language === 'pl' ? 'en' : 'pl';

    return (
        <button
            type="button"
            className={`lang-toggle ${className}`}
            onClick={() => i18n.changeLanguage(next)}
            aria-label={t('language.switch')}
            title={t('language.switch')}
        >
            <span key={i18n.language}>{i18n.language}</span>
        </button>
    );
}
