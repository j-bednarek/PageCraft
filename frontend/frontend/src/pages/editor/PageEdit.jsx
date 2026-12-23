import fieldTypes from './fields/fieldTypes';
import { getValueByPath } from './contentState';
import { ChevronDown } from 'lucide-react';

export default function PageEdit({ fields, content, dispatch }) {
    const sections = [...new Set(fields.map((field) => field.section))];

    return (
        <div className="ed-sections">
            {sections.map((section, index) => (
                <details key={section} className="ed-section" open={index < 2}>
                    <summary className="ed-section-title">
                        <span>{section}</span>
                        <ChevronDown size="1.2em" />
                    </summary>

                    <div className="ed-section-body">
                        {fields
                            .filter((field) => field.section === section)
                            .map((field) => {
                                const FieldComponent = fieldTypes[field.type];
                                if (!FieldComponent) return null;

                                return (
                                    <FieldComponent
                                        key={field.path}
                                        label={field.label}
                                        type={field.type}
                                        field={field}
                                        value={getValueByPath(content, field.path)}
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
