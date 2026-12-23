import TextField from './TextField';
import TextareaField from './TextareaField';
import ImageField from './ImageField';
import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react';
import { useLang } from '../../../lang/lang';

const ITEM_FIELD_COMPONENTS = {
    text: TextField,
    url: TextField,
    email: TextField,
    textarea: TextareaField,
    image: ImageField,
};

function createEmptyItem(itemFields) {
    return Object.fromEntries(itemFields.map((itemField) => [itemField.key, '']));
}

export default function ListField({ label, value, onChange, field }) {
    const { t } = useLang();
    const items = value ?? [];
    const itemFields = field?.itemFields ?? [];
    const itemLabel = field?.itemLabel ?? t('editor.list.item');
    const titleKey = itemFields[0]?.key;

    const updateItem = (index, key, newValue) => {
        onChange(items.map((item, itemIndex) => (itemIndex === index ? { ...item, [key]: newValue } : item)));
    };

    const removeItem = (index) => {
        onChange(items.filter((item, itemIndex) => itemIndex !== index));
    };

    const moveItem = (index, direction) => {
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= items.length) return;
        const reorderedItems = [...items];
        [reorderedItems[index], reorderedItems[targetIndex]] = [reorderedItems[targetIndex], reorderedItems[index]];
        onChange(reorderedItems);
    };

    const addItem = () => {
        onChange([...items, createEmptyItem(itemFields)]);
    };

    return (
        <div className="ed-field">
            <span className="ed-label">{label}</span>

            {items.length === 0 && <p className="ed-empty">{t('editor.list.empty')}</p>}

            <div className="ed-list">
                {items.map((item, index) => (
                    <details className="ed-list-item" key={index}>
                        <summary className="ed-list-summary">
                            <span className="ed-list-title">
                                {(titleKey && item[titleKey]) || `${itemLabel} ${index + 1}`}
                            </span>
                            <span className="ed-list-actions">
                                <button
                                    type="button"
                                    className="ed-icon-button"
                                    aria-label={t('editor.list.moveUp', { item: itemLabel, number: index + 1 })}
                                    disabled={index === 0}
                                    onClick={(event) => { event.preventDefault(); moveItem(index, -1); }}
                                >
                                    <ArrowUp size="1.2em" />
                                </button>
                                <button
                                    type="button"
                                    className="ed-icon-button"
                                    aria-label={t('editor.list.moveDown', { item: itemLabel, number: index + 1 })}
                                    disabled={index === items.length - 1}
                                    onClick={(event) => { event.preventDefault(); moveItem(index, 1); }}
                                >
                                    <ArrowDown size="1.2em" />
                                </button>
                                <button
                                    type="button"
                                    className="ed-icon-button"
                                    aria-label={t('editor.list.remove', { item: itemLabel, number: index + 1 })}
                                    onClick={(event) => { event.preventDefault(); removeItem(index); }}
                                >
                                    <X size="1.2em" />
                                </button>
                            </span>
                        </summary>

                        <div className="ed-list-body">
                            {itemFields.map((itemField) => {
                                const ItemFieldComponent = ITEM_FIELD_COMPONENTS[itemField.type] ?? TextField;
                                return (
                                    <ItemFieldComponent
                                        key={itemField.key}
                                        label={itemField.label}
                                        type={itemField.type}
                                        value={item[itemField.key]}
                                        onChange={(newValue) => updateItem(index, itemField.key, newValue)}
                                    />
                                );
                            })}
                        </div>
                    </details>
                ))}
            </div>

            <button type="button" className="ed-add-button" onClick={addItem}>
                <Plus size="1.2em" /> {field?.addLabel ?? t('editor.list.add')}
            </button>
        </div>
    );
}
