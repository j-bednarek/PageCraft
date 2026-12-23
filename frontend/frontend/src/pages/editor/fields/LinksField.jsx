import { Plus, X } from 'lucide-react';
import { useLang } from '../../../lang/lang';

export default function LinksField({ label, value, onChange }) {
    const { t } = useLang();
    const links = value ?? [];

    const updateLink = (index, key, newValue) => {
        onChange(links.map((link, linkIndex) => (linkIndex === index ? { ...link, [key]: newValue } : link)));
    };

    const removeLink = (index) => {
        onChange(links.filter((link, linkIndex) => linkIndex !== index));
    };

    const addLink = () => {
        onChange([...links, { name: '', url: 'https://' }]);
    };

    return (
        <div className="ed-field">
            <span className="ed-label">{label}</span>

            {links.length === 0 && <p className="ed-empty">{t('editor.links.empty')}</p>}

            <div className="ed-links">
                {links.map((link, index) => (
                    <div className="ed-link-item" key={index}>
                        <div className="ed-link-inputs">
                            <input
                                className="ed-input"
                                type="text"
                                placeholder={t('editor.links.namePlaceholder')}
                                value={link.name}
                                aria-label={t('editor.links.name', { number: index + 1 })}
                                onChange={(event) => updateLink(index, 'name', event.target.value)}
                            />
                            <input
                                className="ed-input"
                                type="url"
                                placeholder="https://"
                                value={link.url}
                                aria-label={t('editor.links.address', { number: index + 1 })}
                                onChange={(event) => updateLink(index, 'url', event.target.value)}
                            />
                            {link.url && !link.url.startsWith('https://') && (
                                <span className="ed-hint">{t('editor.httpsHint')}</span>
                            )}
                        </div>
                        <button
                            type="button"
                            className="ed-icon-button"
                            aria-label={t('editor.links.remove', { number: index + 1 })}
                            onClick={() => removeLink(index)}
                        >
                            <X size="1.2em" />
                        </button>
                    </div>
                ))}
            </div>

            <button type="button" className="ed-add-button" onClick={addLink}>
                <Plus size="1.2em" /> {t('editor.links.add')}
            </button>
        </div>
    );
}
