export const THEME_KEY = 'pagecraft-theme';
export const PALETTE_KEY = 'pagecraft-palette';
const LAST_DARK_KEY = 'pagecraft-palette-dark';

// The colours live in palettes.css. These values only feed the palette picker,
// the <meta name="theme-color"> tag and the no-flash script in index.html.
export const PALETTES = [
    { id: 'obsidian', name: 'Obsidian Mint', scheme: 'dark', bg: '#08080A', surface: '#111115', accent: '#4DFFA0' },
    { id: 'atelier', name: 'Atelier Paper', scheme: 'light', bg: '#F6F5F0', surface: '#FFFFFF', accent: '#1D4ED8' },
    { id: 'cobalt', name: 'Midnight Cobalt', scheme: 'dark', bg: '#060913', surface: '#0D1324', accent: '#00D4FF' },
    { id: 'ember', name: 'Graphite Ember', scheme: 'dark', bg: '#0E0D0C', surface: '#171514', accent: '#FF7A3D' },
];

export const DEFAULT_PALETTE = 'obsidian';
export const LIGHT_PALETTE = 'atelier';

// Older palettes from landing.css that the dev palette switcher can still apply.
const LEGACY_DARK = ['graphite-night', 'amethyst'];

export function paletteById(id) {
    return PALETTES.find((palette) => palette.id === id) ?? null;
}

function read(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function write(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch {
        // Private mode or blocked storage: the choice simply is not remembered.
    }
}

export function currentPalette() {
    return document.documentElement.dataset.palette ?? DEFAULT_PALETTE;
}

export function schemeOf(id) {
    const palette = paletteById(id);
    if (palette) {
        return palette.scheme;
    }
    return LEGACY_DARK.includes(id) ? 'dark' : 'light';
}

export function currentTheme() {
    return schemeOf(currentPalette());
}

export function savedTheme() {
    return read(THEME_KEY);
}

function lastDarkPalette() {
    const saved = read(LAST_DARK_KEY);
    return paletteById(saved)?.scheme === 'dark' ? saved : DEFAULT_PALETTE;
}

// Accepts a pointer event, a keyboard-triggered click or a plain { x, y } point
// and returns the point the palette transition should grow from.
export function originFrom(source) {
    if (!source) {
        return null;
    }
    if (typeof source.x === 'number' && typeof source.y === 'number' && !('clientX' in source)) {
        return source;
    }
    const fromKeyboard = source.detail === 0 || (source.clientX === 0 && source.clientY === 0);
    if (!fromKeyboard && typeof source.clientX === 'number') {
        return { x: source.clientX, y: source.clientY };
    }
    const rect = source.currentTarget?.getBoundingClientRect?.();
    return rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : null;
}

function syncThemeColor(id) {
    const meta = document.querySelector('meta[name="theme-color"]');
    const palette = paletteById(id);
    if (meta && palette) {
        meta.setAttribute('content', palette.bg);
    }
}

function commit(id) {
    document.documentElement.dataset.palette = id;
    syncThemeColor(id);
    window.dispatchEvent(new Event('lp-palette'));
}

function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function applyPalette(id, { persist = true, origin = null } = {}) {
    const palette = paletteById(id) ?? paletteById(DEFAULT_PALETTE);
    if (persist) {
        write(PALETTE_KEY, palette.id);
        write(THEME_KEY, palette.scheme);
        if (palette.scheme === 'dark') {
            write(LAST_DARK_KEY, palette.id);
        }
    }
    if (palette.id === currentPalette()) {
        return;
    }

    const point = originFrom(origin);
    const root = document.documentElement;
    if (point && typeof document.startViewTransition === 'function' && !prefersReducedMotion()) {
        root.style.setProperty('--vt-x', `${Math.round(point.x)}px`);
        root.style.setProperty('--vt-y', `${Math.round(point.y)}px`);
        root.dataset.vt = 'palette';
        const transition = document.startViewTransition(() => commit(palette.id));
        transition.finished.finally(() => {
            delete root.dataset.vt;
        });
        return;
    }
    commit(palette.id);
}

export function toggleTheme(origin = null) {
    const current = currentPalette();
    if (schemeOf(current) === 'dark') {
        if (paletteById(current)) {
            write(LAST_DARK_KEY, current);
        }
        applyPalette(LIGHT_PALETTE, { origin });
    } else {
        applyPalette(lastDarkPalette(), { origin });
    }
}

// Kept for older callers that think in terms of light and dark only.
export function applyTheme(theme, persist = true) {
    applyPalette(theme === 'light' ? LIGHT_PALETTE : lastDarkPalette(), { persist });
}
