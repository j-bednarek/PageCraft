export const TEMPLATE_ASSETS = import.meta.env.VITE_ASSETS_URL || 'https://cdn.pg-craft.com/templates';

export function templateImage(path) {
    return `${TEMPLATE_ASSETS}/${path}`;
}
