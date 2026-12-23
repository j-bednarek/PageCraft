import { useLang } from '../../../lang/lang';
import { FONTS } from '../../../assets/shared/fonts';

export default function StyledTextField({ label, value, onChange }) {
    const { t } = useLang();
    const styledText = value ?? {};
    const hasCustomStyle = styledText.font || styledText.color;

    return (
        <div className="ed-field">
            <span className="ed-label">{label}</span>
            <input
                className="ed-input"
                type="text"
                value={styledText.text ?? ''}
                onChange={(event) => onChange({ ...styledText, text: event.target.value })}
            />
            <div className="ed-style-row">
                <select
                    className="ed-input ed-select ed-select-sm"
                    value={styledText.font ?? ''}
                    aria-label={t('editor.styled.font', { label })}
                    onChange={(event) => onChange({ ...styledText, font: event.target.value || null })}
                >
                    <option value="">{t('editor.themeFont')}</option>
                    {FONTS.map((font) => (
                        <option key={font.name} value={font.name}>{font.name}</option>
                    ))}
                </select>

                <label className="ed-color ed-color-sm" title={t('editor.styled.color')}>
                    <span
                        className={styledText.color ? 'ed-swatch' : 'ed-swatch ed-swatch-empty'}
                        style={{ background: styledText.color ?? undefined }}
                    ></span>
                    <span className="ed-color-value">{styledText.color ? styledText.color.toUpperCase() : t('editor.styled.theme')}</span>
                    <input
                        type="color"
                        value={styledText.color ?? '#16212f'}
                        aria-label={t('editor.styled.colorOf', { label })}
                        onChange={(event) => onChange({ ...styledText, color: event.target.value })}
                    />
                </label>

                {hasCustomStyle && (
                    <button
                        type="button"
                        className="ed-link-button"
                        onClick={() => onChange({ ...styledText, font: null, color: null })}
                    >
                        {t('editor.styled.reset')}
                    </button>
                )}
            </div>
        </div>
    );
}
