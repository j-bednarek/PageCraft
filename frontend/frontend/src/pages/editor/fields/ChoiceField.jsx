import useFieldText from '../../../i18n/useFieldText';

export default function ChoiceField({ label, field, value, onChange }) {
    const fieldText = useFieldText();
    return (
        <div className="ed-field">
            <span className="ed-label">{label}</span>
            <div className="ed-choice" role="radiogroup" aria-label={label}>
                {field.options.map((option) => (
                    <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={value === option.value}
                        className={value === option.value ? 'ed-choice-option is-active' : 'ed-choice-option'}
                        onClick={() => onChange(option.value)}
                    >
                        {fieldText(option.label)}
                    </button>
                ))}
            </div>
            {field.hint && <span className="ed-hint">{fieldText(field.hint)}</span>}
        </div>
    );
}
