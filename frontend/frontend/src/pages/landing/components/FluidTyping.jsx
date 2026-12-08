import { useEffect, useMemo, useRef, useState } from 'react';
import './fluidTyping.css';

const PALETTES = {
    meadow: {
        light: { background: '#fefae0', blobs: ['#ccd5ae', '#e9edc9', '#d4a373', '#faedcd', '#dfe4bf'], alpha: 0.72, ripple: '255, 253, 242', glow: '212, 163, 115', text: '#2e3226', caret: '#b98450' },
        dark: { background: '#2e3226', blobs: ['#4a5236', '#3a3f2c', '#a87a4f', '#363a2a', '#6b6040'], alpha: 0.8, ripple: '250, 237, 205', glow: '212, 163, 115', text: '#fefae0', caret: '#d4a373' },
    },
    marigold: {
        light: { background: '#f7f9fb', blobs: ['#f9d48a', '#dfe7f1', '#f3b84a', '#fcebc6', '#c4d3e6'], alpha: 0.72, ripple: '255, 255, 255', glow: '240, 169, 46', text: '#16212f', caret: '#e39a2a' },
        dark: { background: '#16212f', blobs: ['#284a78', '#1d2c42', '#c98a22', '#223349', '#7a5a1e'], alpha: 0.8, ripple: '255, 226, 170', glow: '240, 169, 46', text: '#f3f5f8', caret: '#f0a92e' },
    },
    ocean: {
        light: { background: '#f5f9fb', blobs: ['#b9d7e8', '#d6e8f1', '#8fbcd6', '#e6f1f6', '#cfd8e8'], alpha: 0.75, ripple: '255, 255, 255', glow: '46, 104, 150', text: '#14202b', caret: '#2e6896' },
        dark: { background: '#0f1820', blobs: ['#1e4a66', '#163245', '#2e6f96', '#122634', '#29506b'], alpha: 0.8, ripple: '200, 230, 250', glow: '90, 160, 210', text: '#eef5f9', caret: '#7cc0e6' },
    },
    sage: {
        light: { background: '#f7f9f5', blobs: ['#c9dcc3', '#e2ecdd', '#a9c7a0', '#eef3ea', '#d9dfd1'], alpha: 0.75, ripple: '255, 255, 255', glow: '62, 120, 82', text: '#18211b', caret: '#2f6b4a' },
        dark: { background: '#121a15', blobs: ['#2c5238', '#1d3426', '#3f7350', '#16261c', '#33503d'], alpha: 0.8, ripple: '210, 240, 215', glow: '120, 190, 140', text: '#eef5ef', caret: '#8fd0a4' },
    },
    mono: {
        light: { background: '#fafafa', blobs: ['#dcdcdc', '#ececec', '#c8c8c8', '#f2f2f2', '#e2e2e2'], alpha: 0.75, ripple: '255, 255, 255', glow: '60, 60, 60', text: '#1a1a1a', caret: '#1a1a1a' },
        dark: { background: '#121212', blobs: ['#3a3a3a', '#262626', '#4a4a4a', '#1e1e1e', '#333333'], alpha: 0.8, ripple: '235, 235, 235', glow: '200, 200, 200', text: '#f2f2f2', caret: '#f2f2f2' },
    },
};

const SCALE = 0.2;
const RIPPLE_LIFE = 1.8;
const ANCHORS = [[0.18, 0.3], [0.78, 0.22], [0.48, 0.72], [0.9, 0.78], [0.08, 0.85]];

function toRgba(hex, alpha) {
    const value = parseInt(hex.slice(1), 16);
    return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
}

function readTokenColors() {
    const css = getComputedStyle(document.documentElement);
    const token = (name, fallback) => css.getPropertyValue(`--lp-${name}`).trim() || fallback;
    return {
        background: token('bg', '#ffffff'),
        blobs: [
            token('blob-1', token('surface-2', '#e8ecf1')),
            token('blob-2', token('band', '#f2f4f7')),
            token('blob-3', token('accent', '#f0a92e')),
            token('blob-4', token('surface', '#f2f4f7')),
            token('blob-5', token('line', '#dde2e9')),
        ],
        alpha: Number(token('blob-alpha', '0.72')),
        ripple: '255, 255, 255',
        glow: token('accent-rgb', '240, 169, 46'),
    };
}

function typingDelay(next, previous, speed) {
    let delay = 65 + Math.random() * 70;
    if (next === ' ') {
        delay += 35;
    }
    if (/[.,!?;:]/.test(previous)) {
        delay += 240;
    }
    if (Math.random() < 0.07) {
        delay += 220 + Math.random() * 200;
    }
    return delay / speed;
}

function speedToStrength(interval) {
    return Math.min(Math.max(130 / Math.max(interval, 1), 0.35), 1.4);
}

export default function FluidTyping({
    text = [],
    prefix = '',
    mode = 'auto',
    value,
    onValueChange,
    placeholder = '',
    palette = 'marigold',
    theme = 'light',
    speed = 1,
    as: Tag = 'p',
    className = '',
    textClassName = '',
    contentClassName = '',
    children,
}) {
    const rootRef = useRef(null);
    const canvasRef = useRef(null);
    const caretRef = useRef(null);
    const inputRef = useRef(null);
    const surfaceRef = useRef(null);
    const lastKeyRef = useRef(0);
    const measureRef = useRef(null);
    const [reduceMotion] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const [typed, setTyped] = useState('');
    const [typing, setTyping] = useState(false);
    const [innerValue, setInnerValue] = useState('');
    const lines = useMemo(() => (Array.isArray(text) ? text : [text]), [text]);
    const usesTokens = palette === 'tokens';
    const preset = usesTokens ? null : (PALETTES[palette] ?? PALETTES.marigold)[theme === 'dark' ? 'dark' : 'light'];
    const isStatic = mode === 'static' || (mode === 'auto' && reduceMotion);
    const shown = isStatic ? lines[0] ?? '' : typed;
    const currentValue = value ?? innerValue;

    useEffect(() => {
        const root = rootRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        if (!context) {
            root.classList.add('is-static');
            return undefined;
        }

        let colors = preset ?? readTokenColors();
        const blobs = colors.blobs.map((color, index) => ({
            color,
            anchor: ANCHORS[index % ANCHORS.length],
            phase: index * 1.7,
            fx: 0.045 + index * 0.012,
            fy: 0.035 + index * 0.01,
            ox: 0,
            oy: 0,
            vx: 0,
            vy: 0,
        }));
        const ripples = [];
        let width = 1;
        let height = 1;
        let time = 0;
        let last = 0;
        let frame = null;
        let visible = true;

        function blobPosition(blob) {
            return [
                (blob.anchor[0] + Math.sin(time * blob.fx * 6.283 + blob.phase) * 0.12) * width + blob.ox,
                (blob.anchor[1] + Math.cos(time * blob.fy * 6.283 + blob.phase) * 0.14) * height + blob.oy,
            ];
        }

        function draw() {
            const unit = width / 260;
            const radius = Math.max(width, height) * 0.42;
            context.globalCompositeOperation = 'source-over';
            context.fillStyle = colors.background;
            context.fillRect(0, 0, width, height);
            blobs.forEach((blob) => {
                const [x, y] = blobPosition(blob);
                const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
                gradient.addColorStop(0, toRgba(blob.color, colors.alpha));
                gradient.addColorStop(1, toRgba(blob.color, 0));
                context.fillStyle = gradient;
                context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
            });
            ripples.forEach((ripple) => {
                const progress = ripple.age / RIPPLE_LIFE;
                const fade = (1 - progress) ** 2 * Math.min(ripple.strength, 1.2);
                const size = (3 + progress * 60 * ripple.strength) * unit;
                context.lineWidth = Math.max(0.6, 1.8 * ripple.strength * (1 - progress) * unit);
                context.strokeStyle = `rgba(${colors.ripple}, ${(fade * 0.75).toFixed(3)})`;
                context.beginPath();
                context.arc(ripple.x, ripple.y, size, 0, Math.PI * 2);
                context.stroke();
                context.strokeStyle = `rgba(${colors.glow}, ${(fade * 0.14).toFixed(3)})`;
                context.beginPath();
                context.arc(ripple.x, ripple.y, size * 0.62, 0, Math.PI * 2);
                context.stroke();
            });
        }

        function tick(now) {
            const delta = last ? Math.min((now - last) / 1000, 0.05) : 0;
            last = now;
            time += delta;
            blobs.forEach((blob) => {
                blob.vx += (-blob.ox * 3 - blob.vx * 2.4) * delta;
                blob.vy += (-blob.oy * 3 - blob.vy * 2.4) * delta;
                blob.ox += blob.vx * delta;
                blob.oy += blob.vy * delta;
            });
            for (let i = ripples.length - 1; i >= 0; i--) {
                ripples[i].age += delta;
                if (ripples[i].age > RIPPLE_LIFE) {
                    ripples.splice(i, 1);
                }
            }
            draw();
            frame = requestAnimationFrame(tick);
        }

        function start() {
            if (frame === null && visible && !reduceMotion && !document.hidden) {
                last = 0;
                frame = requestAnimationFrame(tick);
            }
        }

        function stop() {
            if (frame !== null) {
                cancelAnimationFrame(frame);
                frame = null;
            }
        }

        function resize() {
            width = Math.max(1, Math.round(root.clientWidth * SCALE));
            height = Math.max(1, Math.round(root.clientHeight * SCALE));
            canvas.width = width;
            canvas.height = height;
            draw();
        }

        surfaceRef.current = {
            ripple(x, y, strength) {
                if (reduceMotion) {
                    return;
                }
                const rx = x * SCALE;
                const ry = y * SCALE;
                ripples.push({ x: rx, y: ry, strength, age: 0 });
                blobs.forEach((blob) => {
                    const [bx, by] = blobPosition(blob);
                    const dx = bx - rx;
                    const dy = by - ry;
                    const distance = Math.hypot(dx, dy) || 1;
                    const push = (strength * width * 0.18) / (1 + distance / (width * 0.25));
                    blob.vx += (dx / distance) * push;
                    blob.vy += (dy / distance) * push;
                });
            },
        };

        function onVisibility() {
            if (document.hidden) {
                stop();
            } else {
                start();
            }
        }

        const resizeObserver = new ResizeObserver(resize);
        const visibilityObserver = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) {
                start();
            } else {
                stop();
            }
        });
        function onPalette() {
            if (preset) {
                return;
            }
            colors = readTokenColors();
            blobs.forEach((blob, index) => {
                blob.color = colors.blobs[index % colors.blobs.length];
            });
            draw();
        }

        resizeObserver.observe(root);
        visibilityObserver.observe(root);
        document.addEventListener('visibilitychange', onVisibility);
        window.addEventListener('lp-palette', onPalette);

        return () => {
            stop();
            surfaceRef.current = null;
            resizeObserver.disconnect();
            visibilityObserver.disconnect();
            document.removeEventListener('visibilitychange', onVisibility);
            window.removeEventListener('lp-palette', onPalette);
        };
    }, [preset, reduceMotion]);

    useEffect(() => {
        if (mode !== 'auto' || reduceMotion || lines.length === 0) {
            return undefined;
        }
        const root = rootRef.current;
        let timer = null;
        let pending = null;
        let visible = false;
        let cancelled = false;
        let lineIndex = 0;
        let charIndex = 0;
        let lastTyped = performance.now();

        function run(action) {
            if (visible && !document.hidden) {
                action();
            } else {
                pending = action;
            }
        }

        function schedule(action, delay) {
            timer = setTimeout(() => {
                timer = null;
                if (!cancelled) {
                    run(action);
                }
            }, delay);
        }

        function emitFromCaret(strength) {
            const caret = caretRef.current;
            if (!caret || !surfaceRef.current) {
                return;
            }
            const caretBox = caret.getBoundingClientRect();
            const rootBox = root.getBoundingClientRect();
            surfaceRef.current.ripple(caretBox.left - rootBox.left + caretBox.width / 2, caretBox.top - rootBox.top + caretBox.height / 2, strength);
        }

        function eraseNext() {
            if (charIndex > 0) {
                charIndex -= 1;
                setTyped(lines[lineIndex].slice(0, charIndex));
                setTyping(true);
                schedule(eraseNext, 26 / speed);
                return;
            }
            setTyping(false);
            lineIndex = (lineIndex + 1) % lines.length;
            lastTyped = performance.now();
            schedule(typeNext, 420 / speed);
        }

        function typeNext() {
            const line = lines[lineIndex];
            if (charIndex < line.length) {
                charIndex += 1;
                const now = performance.now();
                const strength = speedToStrength(now - lastTyped);
                lastTyped = now;
                setTyped(line.slice(0, charIndex));
                setTyping(true);
                requestAnimationFrame(() => emitFromCaret(strength));
                schedule(typeNext, typingDelay(line[charIndex], line[charIndex - 1], speed));
                return;
            }
            setTyping(false);
            if (lines.length > 1) {
                schedule(eraseNext, 1900 / speed);
            }
        }

        function opening() {
            emitFromCaret(1.5);
            lastTyped = performance.now();
            schedule(typeNext, 1100 / speed);
        }

        function resume() {
            if (visible && !document.hidden && pending) {
                const action = pending;
                pending = null;
                action();
            }
        }

        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            resume();
        }, { rootMargin: '0px 0px -20% 0px' });
        document.addEventListener('visibilitychange', resume);
        observer.observe(root);
        pending = () => schedule(opening, 450);

        return () => {
            cancelled = true;
            clearTimeout(timer);
            observer.disconnect();
            document.removeEventListener('visibilitychange', resume);
        };
    }, [mode, reduceMotion, lines, speed]);

    function rippleAtPointer(event) {
        const surface = surfaceRef.current;
        if (!surface) {
            return;
        }
        const box = rootRef.current.getBoundingClientRect();
        surface.ripple(event.clientX - box.left, event.clientY - box.top, 1.1);
    }

    function handleInput(event) {
        const input = event.target;
        const next = input.value;
        const now = performance.now();
        const strength = speedToStrength(now - lastKeyRef.current);
        lastKeyRef.current = now;
        if (value === undefined) {
            setInnerValue(next);
        }
        onValueChange?.(next);
        if (next.length <= currentValue.length || !surfaceRef.current) {
            return;
        }
        if (!measureRef.current) {
            measureRef.current = document.createElement('canvas').getContext('2d');
        }
        const measure = measureRef.current;
        measure.font = getComputedStyle(input).font;
        const offset = measure.measureText(next.slice(0, input.selectionStart ?? next.length)).width;
        const inputBox = input.getBoundingClientRect();
        const rootBox = rootRef.current.getBoundingClientRect();
        surfaceRef.current.ripple(inputBox.left - rootBox.left + offset, inputBox.top - rootBox.top + inputBox.height / 2, strength);
    }

    const style = preset
        ? { '--ft-bg': preset.background, '--ft-text': preset.text, '--ft-caret': preset.caret }
        : { '--ft-bg': 'var(--lp-bg)', '--ft-text': 'var(--lp-fg)', '--ft-caret': 'var(--lp-accent)' };

    return (
        <div ref={rootRef} className={`ft ${className}`} style={style} onPointerDown={rippleAtPointer}>
            <canvas ref={canvasRef} className="ft-surface" aria-hidden="true" />
            <div className={`ft-content ${contentClassName}`}>
                {mode === 'manual' ? (
                    <Tag className={`ft-text ft-manual ${textClassName}`}>
                        {prefix && <span className="ft-prefix">{prefix}</span>}
                        <input
                            ref={inputRef}
                            className="ft-input"
                            value={currentValue}
                            placeholder={placeholder}
                            onChange={handleInput}
                            aria-label={prefix || placeholder || 'Text'}
                        />
                    </Tag>
                ) : (
                    <Tag className={`ft-text ${textClassName}`}>
                        <span className="ft-sr">{prefix}{lines[0]}</span>
                        <span aria-hidden="true">
                            {prefix}
                            {shown}
                            {!isStatic && <span ref={caretRef} className={typing ? 'ft-caret is-typing' : 'ft-caret'} />}
                        </span>
                    </Tag>
                )}
                {children}
            </div>
        </div>
    );
}
