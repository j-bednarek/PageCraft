import { useSyncExternalStore } from 'react';

const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render/i;
const WATCH_DELAY_MS = 1500;
const WATCH_WINDOW_MS = 2000;
const WATCH_FRAMES = 45;
const MIN_FRAMES = 5;
const RECHECK_DELAY_MS = 1000;
const SLOW_FRAME_MS = 40;

let tier = 'full';
let initialised = false;
let forced = false;
let watching = false;
const listeners = new Set();

function forcedTier() {
    try {
        const value = new URLSearchParams(window.location.search).get('perf');
        return value === 'full' || value === 'lite' ? value : null;
    } catch {
        return null;
    }
}

function rendererName(gl) {
    const basic = String(gl.getParameter(gl.RENDERER));
    if (!/^webkit webgl$/i.test(basic)) {
        return basic;
    }
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    return info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : basic;
}

function detectRenderer() {
    try {
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        const gl = canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true });
        if (!gl) {
            return { hardware: false, reason: 'no hardware WebGL' };
        }
        const renderer = rendererName(gl);
        return SOFTWARE_RENDERER.test(renderer)
            ? { hardware: false, reason: `software renderer: ${renderer}` }
            : { hardware: true, reason: `gpu: ${renderer}` };
    } catch {
        return { hardware: false, reason: 'WebGL check failed' };
    }
}

function apply(next, reason) {
    tier = next;
    const root = document.documentElement;
    root.dataset.perf = next;
    root.dataset.perfReason = reason;
    if (import.meta.env.DEV && next === 'lite') {
        console.info(`[PageCraft] lite effects: ${reason}`);
    }
    listeners.forEach((listener) => listener());
}

function init() {
    if (initialised) {
        return;
    }
    initialised = true;
    const manual = forcedTier();
    if (manual) {
        forced = true;
        apply(manual, 'forced with ?perf=');
        return;
    }
    const gpu = detectRenderer();
    apply(gpu.hardware ? 'full' : 'lite', gpu.reason);
}

function subscribe(listener) {
    init();
    listeners.add(listener);
    return () => listeners.delete(listener);
}

function snapshot() {
    init();
    return tier;
}

export function usePerformanceTier() {
    return useSyncExternalStore(subscribe, snapshot, () => 'full');
}

function measure(onDone) {
    const deltas = [];
    let frame = 0;
    let start = 0;
    let last = 0;
    let spoiled = false;

    function onVisibility() {
        if (document.hidden) {
            spoiled = true;
        }
    }

    function finish(result) {
        document.removeEventListener('visibilitychange', onVisibility);
        onDone(result);
    }

    function tick(now) {
        if (spoiled) {
            finish(null);
            return;
        }
        deltas.push(now - last);
        last = now;
        if (deltas.length < WATCH_FRAMES && now - start < WATCH_WINDOW_MS) {
            frame = requestAnimationFrame(tick);
            return;
        }
        const sorted = deltas.sort((a, b) => a - b);
        finish(sorted.length < MIN_FRAMES ? Infinity : sorted[Math.floor(sorted.length / 2)]);
    }

    document.addEventListener('visibilitychange', onVisibility);
    frame = requestAnimationFrame((now) => {
        start = now;
        last = now;
        spoiled = document.hidden;
        frame = requestAnimationFrame(tick);
    });

    return () => {
        cancelAnimationFrame(frame);
        document.removeEventListener('visibilitychange', onVisibility);
    };
}

export function watchFrames() {
    init();
    if (forced || tier === 'lite' || watching || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return () => {};
    }
    watching = true;
    let timer = 0;
    let cancelMeasure = () => {};
    let slowRounds = 0;

    function schedule(delay) {
        timer = setTimeout(() => {
            cancelMeasure = measure(onResult);
        }, delay);
    }

    function onResult(median) {
        if (median === null) {
            schedule(WATCH_DELAY_MS);
            return;
        }
        if (median <= SLOW_FRAME_MS) {
            return;
        }
        slowRounds += 1;
        if (slowRounds >= 2) {
            const shown = Number.isFinite(median) ? `${Math.round(median)} ms` : 'under 5 frames in 2 s';
            apply('lite', `slow frames: median ${shown}`);
            return;
        }
        schedule(RECHECK_DELAY_MS);
    }

    schedule(WATCH_DELAY_MS);

    return () => {
        clearTimeout(timer);
        cancelMeasure();
        watching = false;
    };
}
