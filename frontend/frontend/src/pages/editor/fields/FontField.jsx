import { useLang } from '../../../lang/lang';
import { FONTS, getFontFamily } from '../../../assets/shared/fonts';

export default function FontField({ label, value, onChange, allowInherit = false }) {
    const { t } = useLang();
    return (
        <label className="ed-field">
            <span className="ed-label">{label}</span>
            <select
                className="ed-input ed-select"
                value={value ?? ''}
                style={{ fontFamily: getFontFamily(value) }}
                onChange={(event) => onChange(event.target.value || null)}
            >
                {allowInherit && <option value="">{t('editor.themeFont')}</option>}
                {FONTS.map((font) => (
                    <option key={font.name} value={font.name} style={{ fontFamily: font.stack }}>
                        {font.name}
                    </option>
                ))}
            </select>
        </label>
    );
}
