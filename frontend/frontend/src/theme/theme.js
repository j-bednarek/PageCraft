export const THEME_KEY = 'pagecraft-theme';
export const PALETTES = { light: 'graphite', dark: 'graphite-night' };

export function currentTheme() {
    return document.documentElement.dataset.palette === PALETTES.dark ? 'dark' : 'light';
}

export function savedTheme() {
    try {
        return localStorage.getItem(THEME_KEY);
    } catch {
        return null;
    }
}

export function applyTheme(theme, persist = true) {
    document.documentElement.dataset.palette = PALETTES[theme] ?? PALETTES.light;
    if (persist) {
        try {
            localStorage.setItem(THEME_KEY, theme);
        } catch {
            window.dispatchEvent(new Event('lp-palette'));
            return;
        }
    }
    window.dispatchEvent(new Event('lp-palette'));
}
