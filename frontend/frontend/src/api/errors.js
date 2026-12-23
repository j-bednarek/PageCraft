import { t } from '../lang/lang';

export function getErrorMessage(error, fallback = t('errors.generic')) {
    if (error.response) {
        return error.response.data?.error || fallback;
    }
    if (error.request) {
        return t('errors.noResponse');
    }
    return fallback;
}
