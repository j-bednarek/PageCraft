import i18n, { locale } from '../../i18n';

export function formatDate(value) {
    if (!value) return '';
    return new Date(value).toLocaleDateString(locale(), {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

export function formatPrice(cents) {
    return new Intl.NumberFormat('pl-PL', {
        style: 'currency',
        currency: 'PLN',
        maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
    }).format(cents / 100);
}

export function planLabel(name = '') {
    const key = `plans.names.${name}`;
    return i18n.exists(key) ? i18n.t(key) : name.charAt(0).toUpperCase() + name.slice(1);
}
