import { useEffect, useId, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { usePalette } from './useTheme';
import './themeDock.css';

const MOVES = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

export default function ThemeDock({ className = '' }) {
    const { palette, theme, palettes, setPalette, toggleTheme } = usePalette();
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const triggerRef = useRef(null);
    const optionRefs = useRef([]);
    const panelId = useId();
    const current = palettes.find((item) => item.id === palette);
    const isDark = theme === 'dark';

    useEffect(() => {
        if (!open) {
            return undefined;
        }
        const checked = optionRefs.current.find((option) => option?.getAttribute('aria-checked') === 'true');
        (checked ?? optionRefs.current[0])?.focus();

        function onPointerDown(event) {
            if (!rootRef.current?.contains(event.target)) {
                setOpen(false);
            }
        }
        function onKeyDown(event) {
            if (event.key === 'Escape') {
                setOpen(false);
                triggerRef.current?.focus();
            }
        }
        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    function moveFocus(event, index) {
        if (!(event.key in MOVES)) {
            return;
        }
        event.preventDefault();
        const next = (index + MOVES[event.key] + palettes.length) % palettes.length;
        optionRefs.current[next]?.focus();
    }

    return (
        <div ref={rootRef} className={`td ${className}`.trim()} data-open={open || undefined}>
            <button
                type="button"
                className="td-mode"
                onClick={(event) => toggleTheme(event)}
                aria-label={isDark ? 'Switch to the light theme' : 'Switch to the dark theme'}
                title={isDark ? 'Light theme' : 'Dark theme'}
            >
                <span key={theme} className="td-mode-icon">
                    {isDark ? <Sun size={16} strokeWidth={1.75} aria-hidden="true" /> : <Moon size={16} strokeWidth={1.75} aria-hidden="true" />}
                </span>
            </button>
            <button
                ref={triggerRef}
                type="button"
                className="td-trigger"
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-controls={open ? panelId : undefined}
                aria-label={`Colour palette: ${current?.name ?? palette}`}
                onClick={() => setOpen((value) => !value)}
            >
                <span className="td-chip" aria-hidden="true" style={{ '--c-bg': current?.bg, '--c-accent': current?.accent }} />
                <span className="td-label" aria-hidden="true">{current?.name ?? palette}</span>
            </button>

            {open && (
                <div id={panelId} className="td-panel" role="dialog" aria-label="Colour palette">
                    <div className="td-options" role="radiogroup" aria-label="Palette">
                        {palettes.map((item, index) => {
                            const checked = item.id === palette;
                            return (
                                <button
                                    key={item.id}
                                    ref={(node) => {
                                        optionRefs.current[index] = node;
                                    }}
                                    type="button"
                                    role="radio"
                                    aria-checked={checked}
                                    tabIndex={checked ? 0 : -1}
                                    className="td-option"
                                    onClick={(event) => setPalette(item.id, event)}
                                    onKeyDown={(event) => moveFocus(event, index)}
                                >
                                    <span className="td-swatch" aria-hidden="true" style={{ '--c-bg': item.bg, '--c-surface': item.surface, '--c-accent': item.accent }}>
                                        <i />
                                        <i />
                                        <i />
                                    </span>
                                    <span className="td-option-name">{item.name}</span>
                                    <span className="td-option-scheme">{item.scheme}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
