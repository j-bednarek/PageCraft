import { useSyncExternalStore } from 'react';

// Decides whether the landing can afford its heavy effects (WebGL light,
// flying pages, film grain, backdrop blur, smooth scrolling).
//
// "full" is the default. The landing drops to "lite" when:
//   1. the browser only has software rendering or no WebGL at all, or
//   2. the frames after loading are slow twice in a row (a frame watchdog).
// CSS reads the answer from <html data-perf="...">, and <html data-perf-reason>
// says why, so the choice can be checked in the browser's developer tools.
//
// Nothing is remembered between page loads: a one-off hiccup (a busy moment,
// a tab switched away) must not switch the effects off for the whole visit.
//
// For testing, ?perf=full or ?perf=lite in the address forces a tier.

const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render/i;
const WATCH_DELAY_MS = 1500;
const WATCH_WINDOW_MS = 2000;
const WATCH_FRAMES = 45;
const MIN_FRAMES = 5;
const RECHECK_DELAY_MS = 1000;
// 40 ms is below 25 fps. Browsers that cap animation at 30 fps to save power
// (about 33 ms a frame) are not slow, so they keep the effects.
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

// The GPU name. Firefox already gives it in RENDERER (and has deprecated the
// debug extension); Chrome and Safari only say "WebKit WebGL" there, so the
// extension is asked for only in that case.
function rendererName(gl) {
    const basic = String(gl.getParameter(gl.RENDERER));
    if (!/^webkit webgl$/i.test(basic)) {
        return basic;
    }
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    return info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : basic;
}

// Asks for a WebGL context that must not fall back to software. A null answer
// means no WebGL or software only; otherwise the renderer name is checked for
// the usual software rasterisers (SwiftShader, llvmpipe, Microsoft Basic Render Driver).
// The 1x1 test canvas is left to the garbage collector: losing its context on
// purpose (WEBGL_lose_context) makes Firefox log "WebGL context was lost".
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

// Runs once, the first time the landing asks, so other routes never pay for it.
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

// Times frames for up to 2 s (or 45 frames). Calls back with the median frame
// time, or null when the measurement does not count: the tab was hidden for
// part of it, so the browser was not drawing frames at all.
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
        // Fewer than 5 frames in 2 s of a visible tab: frames of 400 ms or more.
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

// Frame watchdog. 1.5 s after the landing appears it times the frames; if the
// median is slower than 40 ms it waits a second and times them again, and only
// a second slow result switches to lite. Measurements spoiled by a hidden tab
// are simply repeated once the tab is back.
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
