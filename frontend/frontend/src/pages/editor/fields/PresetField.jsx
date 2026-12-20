import { fontStack } from '../../../assets/shared/fonts';
import useFieldText from '../../../i18n/useFieldText';

const COMPARED = ['primaryColor', 'backgroundColor', 'textColor', 'font', 'headingFont', 'radius'];

function matches(theme, preset) {
    return COMPARED.every((key) => preset.theme[key] === undefined || preset.theme[key] === theme?.[key]);
}

export default function PresetField({ label, field, value, onChange }) {
    const fieldText = useFieldText();
    return (
        <div className="ed-field">
            <span className="ed-label">{label}</span>
            <div className="ed-presets" role="radiogroup" aria-label={label}>
                {field.presets.map((preset) => {
                    const active = matches(value, preset);
                    const { primaryColor, backgroundColor, textColor, headingFont, font } = preset.theme;
                    return (
                        <button
                            key={preset.name}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            className={active ? 'ed-preset is-active' : 'ed-preset'}
                            onClick={() => onChange({ ...value, ...preset.theme })}
                        >
                            <span className="ed-preset-sample" style={{ background: backgroundColor, color: textColor }}>
                                <span className="ed-preset-heading" style={{ fontFamily: fontStack(headingFont) }}>Aa</span>
                                <span className="ed-preset-bar" style={{ background: primaryColor }} />
                            </span>
                            <span className="ed-preset-name">{fieldText(preset.name)}</span>
                            <span className="ed-preset-fonts" style={{ fontFamily: fontStack(font) }}>{headingFont} / {font}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
