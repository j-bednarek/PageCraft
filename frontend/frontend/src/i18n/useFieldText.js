import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { LITERAL_KEYS } from './index';

export default function useFieldText() {
    const { t } = useTranslation('fields');
    return useCallback((text) => (text ? t(text, LITERAL_KEYS) : text), [t]);
}
