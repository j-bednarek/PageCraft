export const PALETTES = [
    { id: 'ember', name: 'Graphite Ember', scheme: 'dark', bg: '#0E0D0C' },
    { id: 'harvest', name: 'Harvest', scheme: 'light', bg: '#FFFAF2' },
];

export const DARK_PALETTE = 'ember';
export const LIGHT_PALETTE = 'harvest';
export const DEFAULT_PALETTE = DARK_PALETTE;
const STORAGE_KEY = 'pagecraft-theme';

export function paletteById(id) {
    return PALETTES.find((palette) => palette.id === id) ?? null;
}

export function currentPalette() {
    return document.documentElement.dataset.palette ?? DEFAULT_PALETTE;
}

export function schemeOf(id) {
    const palette = paletteById(id);
    if (palette) {
        return palette.scheme;
    }
    return paletteById(DEFAULT_PALETTE).scheme;
}

export function currentTheme() {
    return schemeOf(currentPalette());
}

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

function remember(id) {
    try {
        localStorage.setItem(STORAGE_KEY, schemeOf(id));
        return true;
    } catch {
        return false;
    }
}

function commit(id) {
    document.documentElement.dataset.palette = id;
    syncThemeColor(id);
    remember(id);
    window.dispatchEvent(new Event('lp-palette'));
}

function skipReveal() {
    return window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches;
}

export function applyPalette(id, { origin = null } = {}) {
    const palette = paletteById(id) ?? paletteById(DEFAULT_PALETTE);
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
