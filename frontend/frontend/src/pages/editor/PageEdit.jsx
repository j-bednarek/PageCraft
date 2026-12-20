import fieldTypes from './fields/fieldTypes';
import { getIn } from './contentState';
import { ChevronDown } from 'lucide-react';
import useFieldText from '../../i18n/useFieldText';

export default function PageEdit({ fields, content, dispatch }) {
    const fieldText = useFieldText();
    const sections = [...new Set(fields.map((f) => f.section))];

    return (
        <div className="ed-sections">
            {sections.map((section, index) => (
                <details key={section} className="ed-section" open={index < 2}>
                    <summary className="ed-section-title">
                        <span>{fieldText(section)}</span>
                        <ChevronDown size="1.2em" />
                    </summary>

                    <div className="ed-section-body">
                        {fields
                            .filter((f) => f.section === section)
                            .map((field) => {
                                const FieldComponent = fieldTypes[field.type];
                                if (!FieldComponent) return null;

                                return (
                                    <FieldComponent
                                        key={field.path}
                                        label={fieldText(field.label)}
                                        type={field.type}
                                        field={field}
                                        value={getIn(content, field.path)}
                                        onChange={(value) =>
                                            dispatch({ type: 'set', path: field.path, value })
                                        }
                                    />
                                );
                            })}
                    </div>
                </details>
            ))}
        </div>
    );
}
