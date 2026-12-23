import { getFontFamily } from '../../../assets/shared/fonts';

const COMPARED_THEME_KEYS = ['primaryColor', 'backgroundColor', 'textColor', 'font', 'headingFont', 'radius'];

function isPresetSelected(theme, preset) {
    return COMPARED_THEME_KEYS.every((key) => preset.theme[key] === undefined || preset.theme[key] === theme?.[key]);
}

export default function PresetField({ label, field, value, onChange }) {
    return (
        <div className="ed-field">
            <span className="ed-label">{label}</span>
            <div className="ed-presets" role="radiogroup" aria-label={label}>
                {field.presets.map((preset) => {
                    const isSelected = isPresetSelected(value, preset);
                    const { primaryColor, backgroundColor, textColor, headingFont, font } = preset.theme;
                    return (
                        <button
                            key={preset.name}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            className={isSelected ? 'ed-preset is-active' : 'ed-preset'}
                            onClick={() => onChange({ ...value, ...preset.theme })}
                        >
                            <span className="ed-preset-sample" style={{ background: backgroundColor, color: textColor }}>
                                <span className="ed-preset-heading" style={{ fontFamily: getFontFamily(headingFont) }}>Aa</span>
                                <span className="ed-preset-bar" style={{ background: primaryColor }} />
                            </span>
                            <span className="ed-preset-name">{preset.name}</span>
                            <span className="ed-preset-fonts" style={{ fontFamily: getFontFamily(font) }}>{headingFont} / {font}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
