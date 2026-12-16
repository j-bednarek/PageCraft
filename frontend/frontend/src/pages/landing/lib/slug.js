// Same rules as the app and the API, so the landing never promises an address
// the backend would reject:
//   slugify()      mirrors src/pages/editor/PublishModal.jsx
//   SLUG_REGEX and RESERVED_SLUGS mirror backend/src/utils/slugs.js

export const SITE_DOMAIN = 'pg-craft.com';

const SLUG_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;

const RESERVED_SLUGS = new Set([
    'api', 'account', 'editor', 'templates', 'landing', 'admin', 'login', 'register',
    'logout', 'assets', 'thumbnails', 'static', 'public', 'app', 'www',
    'pricing', 'about', 'contact', 'help', 'support', 'blog', 'docs',
    'terms', 'privacy', 'settings', 'dashboard', 'pagecraft',
]);

export function slugify(text) {
    return text
        .toLowerCase()
        .replaceAll('ł', 'l')
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40)
        .replace(/-+$/, '');
}

// Lighter clean-up for an address typed by hand: keeps a trailing hyphen so the
// visitor can keep typing "studio-" without the field fighting back.
export function tidySlug(text) {
    return text
        .toLowerCase()
        .replaceAll('ł', 'l')
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
        .replace(/-{2,}/g, '-')
        .slice(0, 40);
}

export function slugProblem(slug) {
    if (!SLUG_REGEX.test(slug)) {
        return 'format';
    }
    if (RESERVED_SLUGS.has(slug)) {
        return 'reserved';
    }
    return null;
}
