export const SITE_URL = import.meta.env.VITE_SITE_URL || window.location.origin;
export const SITE_HOST = new URL(SITE_URL).host;
