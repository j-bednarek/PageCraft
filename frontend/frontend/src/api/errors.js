import i18n, { translateLiteral } from '../i18n';

export function getErrorMessage(err, fallback = i18n.t('errors.generic')) {
    if (err.response) {
        const message = err.response.data?.error;
        return message ? translateLiteral('server', message) : fallback;
    }
    if (err.request) {
        return i18n.t('errors.noResponse');
    }
    return fallback;
}
