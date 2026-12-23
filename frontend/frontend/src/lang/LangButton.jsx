import { useLang } from './lang';

export default function LangButton({ className = 'lang-button' }) {
    const { lang, setLang } = useLang();
    return (
        <button type="button" className={className} onClick={() => setLang(lang === 'pl' ? 'en' : 'pl')}>
            {lang === 'pl' ? 'EN' : 'PL'}
        </button>
    );
}
