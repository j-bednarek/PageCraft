import { Plus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function LinksField({ label, value, onChange }) {
    const { t } = useTranslation('editor');
    const links = value ?? [];

    const updateLink = (index, key, newValue) => {
        onChange(links.map((link, i) => (i === index ? { ...link, [key]: newValue } : link)));
    };

    const removeLink = (index) => {
        onChange(links.filter((_, i) => i !== index));
    };

    const addLink = () => {
        onChange([...links, { name: '', url: 'https://' }]);
    };

    return (
        <div className="ed-field">
            <span className="ed-label">{label}</span>

            {links.length === 0 && <p className="ed-empty">{t('links.empty')}</p>}

            <div className="ed-links">
                {links.map((link, index) => (
                    <div className="ed-link-item" key={index}>
                        <div className="ed-link-inputs">
                            <input
                                className="ed-input"
                                type="text"
                                placeholder={t('links.namePlaceholder')}
                                value={link.name}
                                aria-label={t('links.name', { number: index + 1 })}
                                onChange={(e) => updateLink(index, 'name', e.target.value)}
                            />
                            <input
                                className="ed-input"
                                type="url"
                                placeholder="https://"
                                value={link.url}
                                aria-label={t('links.address', { number: index + 1 })}
                                onChange={(e) => updateLink(index, 'url', e.target.value)}
                            />
                            {link.url && !link.url.startsWith('https://') && (
                                <span className="ed-hint">{t('httpsHint')}</span>
                            )}
                        </div>
                        <button
                            type="button"
                            className="ed-icon-button"
                            aria-label={t('links.remove', { number: index + 1 })}
                            onClick={() => removeLink(index)}
                        >
                            <X size="1.2em" />
                        </button>
                    </div>
                ))}
            </div>

            <button type="button" className="ed-add-button" onClick={addLink}>
                <Plus size="1.2em" /> {t('links.add')}
            </button>
        </div>
    );
}
