export function getValueByPath(object, path) {
    return path.split('.').reduce((currentValue, key) => currentValue?.[key], object);
}

export function setValueByPath(object, keys, value) {
    if (keys.length === 0) {
        return value;
    }

    const [firstKey, ...remainingKeys] = keys;

    const copy = Array.isArray(object) ? [...object] : { ...object };
    copy[firstKey] = setValueByPath(object?.[firstKey], remainingKeys, value);
    return copy;
}

export function contentReducer(state, action) {
    switch (action.type) {
        case 'set':
            return setValueByPath(state, action.path.split('.'), action.value);

        case 'reset':
            return action.content;

        default:
            throw new Error(`Unknown action type: ${action.type}`);
    }
}

function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function mergeWithDefaults(defaults, saved) {
    if (saved === undefined) {
        return defaults;
    }
    if (!isPlainObject(defaults) || !isPlainObject(saved)) {
        return saved;
    }

    const result = { ...defaults };
    for (const key of Object.keys(saved)) {
        result[key] = mergeWithDefaults(defaults[key], saved[key]);
    }
    return result;
}
