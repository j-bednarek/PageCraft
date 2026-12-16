import { useSyncExternalStore } from 'react';

// Decides whether the landing can afford its heavy effects (WebGL light,
// flying pages, film grain, backdrop blur, smooth scrolling).
//
// "full" is the default. The landing drops to "lite" when:
//   1. the browser only has software rendering or no WebGL at all, or
//   2. the first frames after loading are slow (a frame watchdog).
// The answer is kept for the session, so pages do not flip back and forth.
// CSS reads it from <html data-perf="...">.

const STORAGE_KEY = 'pagecraft-perf';
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render/i;
const WATCH_FRAMES = 45;
const WATCH_WINDOW_MS = 2000;
const MIN_FRAMES = 5;
const SLOW_FRAME_MS = 28;
const WATCH_DELAY_MS = 1500;

let tier = 'full';
let initialised = false;
let watching = false;
const listeners = new Set();

function remembered() {
    try {
        return sessionStorage.getItem(STORAGE_KEY);
    } catch {
        return null;
    }
}

// Asks for a WebGL context that must not fall back to software. A null answer
// means no WebGL or software only; otherwise the renderer name is checked for
// the usual software rasterisers (SwiftShader, llvmpipe, Microsoft Basic Render Driver).
export function hasHardwareGpu() {
    try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true });
        if (!gl) {
            return false;
        }
        const info = gl.getExtension('WEBGL_debug_renderer_info');
        const renderer = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return !SOFTWARE_RENDERER.test(renderer);
    } catch {
        return false;
    }
}

function apply(next) {
    tier = next;
    document.documentElement.dataset.perf = next;
    if (next === 'lite') {
        try {
            sessionStorage.setItem(STORAGE_KEY, 'lite');
        } catch {
            // Not remembered; the check simply runs again next time.
        }
    }
    listeners.forEach((listener) => listener());
}

// Runs once, the first time the landing asks, so other routes never pay for it.
function init() {
    if (initialised) {
        return;
    }
    initialised = true;
    apply(remembered() === 'lite' || !hasHardwareGpu() ? 'lite' : 'full');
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

// Frame watchdog: shortly after loading, times up to 45 frames (or 2 s,
// whichever ends first). If the median frame takes longer than 28 ms (below
// ~35 fps), or fewer than 5 frames fit in those 2 s, the landing switches to
// lite. The median ignores single hiccups such as decoding an image.
export function watchFrames() {
    init();
    if (tier === 'lite' || watching || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return () => {};
    }
    watching = true;
    const deltas = [];
    let frame = 0;
    let start = 0;
    let last = 0;

    function decide() {
        const sorted = [...deltas].sort((a, b) => a - b);
        const median = sorted[Math.floor(sorted.length / 2)];
        if (sorted.length < MIN_FRAMES || median > SLOW_FRAME_MS) {
            apply('lite');
        }
    }

    function tick(now) {
        const delta = now - last;
        last = now;
        // A gap this long means the tab was hidden: not a real frame.
        if (delta > 0 && delta < 1000) {
            deltas.push(delta);
        }
        if (deltas.length < WATCH_FRAMES && now - start < WATCH_WINDOW_MS) {
            frame = requestAnimationFrame(tick);
            return;
        }
        decide();
    }

    const timer = setTimeout(() => {
        frame = requestAnimationFrame((now) => {
            start = now;
            last = now;
            frame = requestAnimationFrame(tick);
        });
    }, WATCH_DELAY_MS);

    return () => {
        clearTimeout(timer);
        cancelAnimationFrame(frame);
        watching = false;
    };
}
