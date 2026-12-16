import { useEffect, useState } from 'react';
import { paletteById } from '../theme/theme';
import './paletteSwitcher.css';

const STORAGE_KEY = 'pagecraft-dev-palette';
const DEFAULT_KEY = 'default';

const EDITABLE = [
    ['bg', 'Background'],
    ['surface', 'Cards'],
    ['band', 'Section band'],
    ['surface-2', 'Highlight'],
    ['fg', 'Text'],
    ['heading', 'Headings'],
    ['muted', 'Secondary text'],
    ['accent', 'Accent'],
    ['accent-2', 'Second accent'],
    ['dark', 'Dark panels'],
];

const TOKENS = [
    'bg', 'bg-rgb', 'field', 'fg', 'fg-rgb', 'fg-hover', 'muted', 'faint', 'surface', 'surface-2', 'surface-3', 'band',
    'line', 'line-strong', 'accent', 'accent-rgb', 'accent-ink', 'accent-soft', 'accent-2', 'accent-2-rgb', 'dark', 'on-dark', 'on-dark-muted',
    'logo', 'logo-inverted', 'auth-base', 'auth-deep', 'auth-glow', 'auth-highlight',
    'pro-base', 'pro-deep', 'pro-glow', 'pro-highlight', 'pro-text', 'pro-muted', 'pro-accent', 'pro-button-text',
    'heading', 'on-accent', 'shadow-rgb', 'success-bg', 'success-fg', 'error-bg', 'error-fg',
    'blob-1', 'blob-2', 'blob-3', 'blob-4', 'blob-5', 'blob-alpha',
    'glow-deep', 'glow-mid', 'glow-high', 'glow-strength', 'glow-veins', 'grain-opacity', 'grain-invert',
];

function toRgb(hex) {
    const value = parseInt(hex.slice(1), 16);
    return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function toHex(rgb) {
    return `#${rgb.map((part) => Math.round(part).toString(16).padStart(2, '0')).join('')}`;
}

function luminance(hex) {
    const [r, g, b] = toRgb(hex).map((part) => {
        const value = part / 255;
        return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (light + 0.05) / (dark + 0.05);
}

function mix(from, to, amount) {
    const a = toRgb(from);
    const b = toRgb(to);
    return toHex(a.map((part, index) => part + (b[index] - part) * amount));
}

function deriveTokens(colors) {
    const { bg, fg, accent, dark, heading } = colors;
    const accent2 = colors['accent-2'] ?? accent;
    return {
        ...colors,
        'accent-2-rgb': toRgb(accent2).join(', '),
        // On light paper a bright accent is too faint for text; darken it towards the ink.
        'accent-ink': contrast(accent, bg) >= 4.5 ? accent : mix(accent, fg, 0.38),
        'surface-3': mix(colors.surface ?? bg, fg, 0.1),
        'glow-deep': mix(bg, accent, 0.16),
        'glow-mid': mix(bg, accent, 0.48),
        'glow-high': accent,
        'on-accent': contrast(fg, accent) >= contrast(bg, accent) ? fg : bg,
        'shadow-rgb': luminance(bg) < 0.2 ? '0, 0, 0' : toRgb(fg).join(', '),
        'bg-rgb': toRgb(bg).join(', '),
        field: mix(bg, '#ffffff', 0.6),
        'fg-rgb': toRgb(fg).join(', '),
        'fg-hover': mix(fg, bg, 0.18),
        faint: mix(bg, fg, 0.42),
        line: mix(bg, fg, 0.1),
        'line-strong': mix(bg, fg, 0.22),
        'accent-rgb': toRgb(accent).join(', '),
        'accent-soft': mix(accent, bg, 0.72),
        'on-dark': mix(bg, '#ffffff', 0.4),
        'on-dark-muted': mix(bg, dark, 0.35),
        logo: heading,
        'logo-inverted': accent,
        'auth-base': dark,
        'auth-deep': mix(dark, accent, 0.25),
        'auth-glow': mix(accent, dark, 0.2),
        'auth-highlight': mix(accent, '#ffffff', 0.35),
    };
}

function sheetRules(sheet) {
    try {
        return Array.from(sheet.cssRules);
    } catch {
        return [];
    }
}

function readPresets() {
    const presets = [];
    Array.from(document.styleSheets).forEach((sheet) => {
        sheetRules(sheet).forEach((rule) => {
            if (!rule.style || !rule.style.getPropertyValue('--lp-bg')) {
                return;
            }
            const match = rule.selectorText.match(/^:root(?:\[data-palette=["']?([\w-]+)["']?\])?$/);
            if (!match) {
                return;
            }
            const key = match[1] ?? DEFAULT_KEY;
            if (presets.some((preset) => preset.key === key)) {
                return;
            }
            const pick = (name) => rule.style.getPropertyValue(`--lp-${name}`).trim();
            presets.push({ key, swatches: ['bg', 'band', 'accent', 'fg'].map(pick) });
        });
    });
    const base = presets.find((preset) => preset.key === DEFAULT_KEY);
    return presets.map((preset) => ({
        ...preset,
        swatches: preset.swatches.map((color, index) => color || base?.swatches[index] || '#cccccc'),
    }));
}

function currentColors() {
    const css = getComputedStyle(document.documentElement);
    return Object.fromEntries(EDITABLE.map(([name]) => [name, css.getPropertyValue(`--lp-${name}`).trim() || '#000000']));
}

function applyPreset(key) {
    const root = document.documentElement;
    if (key === DEFAULT_KEY) {
        root.removeAttribute('data-palette');
    } else {
        root.dataset.palette = key;
    }
}

function applyOverrides(overrides) {
    const root = document.documentElement;
    TOKENS.forEach((name) => root.style.removeProperty(`--lp-${name}`));
    Object.entries(overrides).forEach(([name, value]) => root.style.setProperty(`--lp-${name}`, value));
    window.dispatchEvent(new Event('lp-palette'));
}

function loadSaved() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? null;
    } catch {
        return null;
    }
}

function initialState() {
    const saved = loadSaved();
    if (saved) {
        return { preset: saved.preset, overrides: saved.overrides ?? {}, touched: true };
    }
    return { preset: document.documentElement.dataset.palette ?? DEFAULT_KEY, overrides: {}, touched: false };
}

export default function PaletteSwitcher() {
    const [open, setOpen] = useState(false);
    const [state, setState] = useState(initialState);
    const [presets, setPresets] = useState([]);
    const [colors, setColors] = useState({});
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (state.touched) {
            applyPreset(state.preset);
            applyOverrides(state.overrides);
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ preset: state.preset, overrides: state.overrides }));
        }
        const frame = requestAnimationFrame(() => setColors(currentColors()));
        return () => cancelAnimationFrame(frame);
    }, [state]);

    useEffect(() => {
        const sync = () => setColors(currentColors());
        window.addEventListener('lp-palette', sync);
        return () => window.removeEventListener('lp-palette', sync);
    }, []);

    useEffect(() => {
        if (!open) {
            return undefined;
        }
        const frame = requestAnimationFrame(() => setPresets(readPresets()));
        const onKey = (event) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };
        document.addEventListener('keydown', onKey);
        return () => {
            cancelAnimationFrame(frame);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    function choosePreset(key) {
        setState({ preset: key, overrides: {}, touched: true });
    }

    function forget() {
        localStorage.removeItem(STORAGE_KEY);
        window.location.reload();
    }

    function editColor(name, value) {
        const next = { ...colors, [name]: value };
        setColors(next);
        setState((prev) => ({ ...prev, overrides: deriveTokens(next), touched: true }));
    }

    async function copyCss() {
        const css = getComputedStyle(document.documentElement);
        const lines = TOKENS.map((name) => `    --lp-${name}: ${css.getPropertyValue(`--lp-${name}`).trim()};`);
        await navigator.clipboard.writeText(`:root[data-palette='custom'] {\n${lines.join('\n')}\n}\n`);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    }

    const isCustom = Object.keys(state.overrides).length > 0;

    return (
        <div className="devp">
            {open && (
                <div className="devp-panel" role="dialog" aria-label="Palette switcher">
                    <div className="devp-head">
                        <strong>Palette</strong>
                        <span>Dev only</span>
                    </div>
                    <div className="devp-presets">
                        {presets.map((preset) => (
                            <button
                                key={preset.key}
                                type="button"
                                className={state.preset === preset.key && !isCustom ? 'devp-preset is-active' : 'devp-preset'}
                                onClick={() => choosePreset(preset.key)}
                            >
                                <span className="devp-swatches" aria-hidden="true">
                                    {preset.swatches.map((color, index) => <span key={index} style={{ background: color }} />)}
                                </span>
                                {paletteById(preset.key)?.name ?? preset.key.replace(/-/g, ' ')}
                                {paletteById(preset.key) && <span className="devp-tag">site</span>}
                            </button>
                        ))}
                    </div>
                    <div className="devp-grid">
                        {EDITABLE.map(([name, label]) => (
                            <label key={name} className="devp-field">
                                <input type="color" value={colors[name] ?? '#000000'} onChange={(event) => editColor(name, event.target.value)} />
                                <span>{label}</span>
                            </label>
                        ))}
                    </div>
                    <div className="devp-actions">
                        <button type="button" onClick={copyCss}>{copied ? 'Copied' : 'Copy CSS'}</button>
                        <button type="button" onClick={() => setState((prev) => ({ ...prev, overrides: {}, touched: true }))} disabled={!isCustom}>Reset edits</button>
                        <button type="button" onClick={forget} disabled={!state.touched}>Use site theme</button>
                    </div>
                </div>
            )}
            <button type="button" className="devp-toggle" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
                <span className="devp-swatches" aria-hidden="true">
                    {['bg', 'accent', 'fg'].map((name) => <span key={name} style={{ background: colors[name] }} />)}
                </span>
                Palette
            </button>
        </div>
    );
}
