export const THEME_KEY = 'pagecraft-theme';
export const PALETTE_KEY = 'pagecraft-palette';

// Two site themes. The colours live in palettes.css; `bg` here only feeds
// the <meta name="theme-color"> tag (the no-flash script in index.html has
// the same two values).
export const PALETTES = [
    { id: 'ember', name: 'Graphite Ember', scheme: 'dark', bg: '#0E0D0C' },
    { id: 'harvest', name: 'Harvest', scheme: 'light', bg: '#FFFAF2' },
];

export const DARK_PALETTE = 'ember';
export const LIGHT_PALETTE = 'harvest';
export const DEFAULT_PALETTE = DARK_PALETTE;

// Older palettes from landing.css that the dev palette switcher can still apply.
const LEGACY_DARK = ['graphite-night', 'amethyst'];

export function paletteById(id) {
    return PALETTES.find((palette) => palette.id === id) ?? null;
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

// Accepts a pointer event, a keyboard-triggered click or a plain { x, y } point
// and returns the point the theme transition should grow from.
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

// The circular reveal snapshots the whole page; on phones a plain colour
// change is cheaper and reads just as well.
function skipReveal() {
    return window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches;
}

export function applyPalette(id, { persist = true, origin = null } = {}) {
    const palette = paletteById(id) ?? paletteById(DEFAULT_PALETTE);
    if (persist) {
        write(PALETTE_KEY, palette.id);
        write(THEME_KEY, palette.scheme);
    }
    if (palette.id === currentPalette()) {
        return;
    }

    const point = originFrom(origin);
    const root = document.documentElement;
    if (point && typeof document.startViewTransition === 'function' && !skipReveal()) {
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
    applyPalette(currentTheme() === 'dark' ? LIGHT_PALETTE : DARK_PALETTE, { origin });
}

// Kept for callers that think in terms of light and dark only.
export function applyTheme(theme, persist = true) {
    applyPalette(theme === 'light' ? LIGHT_PALETTE : DARK_PALETTE, { persist });
}
