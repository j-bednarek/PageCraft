import { getLang, t } from '../../lang/lang';

export function formatDate(value) {
    if (!value) return '';
    return new Date(value).toLocaleDateString(getLang() === 'en' ? 'en-GB' : 'pl-PL', {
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

export function planLabel(name) {
    return t(`plans.${name}`);
}
