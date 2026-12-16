import { useEffect, useRef } from 'react';
import { usePerformanceTier } from '../../lib/performance';
import styles from './HeroLight.module.css';

const VERTEX = `
attribute vec2 position;
void main() {
    gl_Position = vec4(position, 0.0, 1.0);
}
`;

// A pool of light that follows the pointer, broken up by domain-warped noise so
// it reads like a lamp through textured glass rather than a flat gradient.
const FRAGMENT = `
precision mediump float;
uniform vec2 resolution;
uniform float time;
uniform vec2 pointer;
uniform float fade;
uniform float strength;
uniform float veinAmount;
uniform float size;
uniform float focus;
uniform vec3 base;
uniform vec3 deep;
uniform vec3 mid;
uniform vec3 high;

float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 4; i++) {
        value += amplitude * noise(p);
        p = p * 2.02 + vec2(1.7, 9.2);
        amplitude *= 0.5;
    }
    return value;
}

void main() {
    vec2 uv = gl_FragCoord.xy / resolution;
    float aspect = resolution.x / resolution.y;
    vec2 p = vec2(uv.x * aspect, uv.y);
    vec2 m = vec2(pointer.x * aspect, pointer.y);
    float t = time * 0.05;

    vec2 q = vec2(fbm(p * 1.4 + vec2(0.0, t)), fbm(p * 1.4 + vec2(5.2, -t)));
    float n = fbm(p * 2.0 + q * 2.2 + vec2(t * 0.6, -t * 0.4));

    // size shrinks the pool around the pointer (its noisy edge shrinks with it),
    // focus makes its centre brighter. Both are 1 on the dark theme.
    float d = (length((p - m) * vec2(0.9, 1.1)) + (n - 0.5) * 0.45 * size) / size;
    float pool = exp(-d * d * 2.6) * focus;
    float ambient = (1.0 - smoothstep(0.0, 1.35, length(p - vec2(aspect * 0.92, 1.1)))) * 0.55;
    // strength dims the wide ambient light, not the pool under the pointer, and
    // focus also deepens the colour at the pool's centre. With both at 1 (the
    // dark theme) this is the plain formula.
    float light = clamp(pool * 0.95 + ambient * n * 1.2 * strength, 0.0, 1.0) * fade;

    vec3 color = mix(base, deep, smoothstep(0.02, 0.38, light));
    color = mix(color, mid, smoothstep(0.32, 0.8, light));
    color = mix(color, high, smoothstep(0.78, 1.05, light) * 0.5 * focus);

    // On light paper the pool alone reads like a soft shadow, so the noise that
    // is already computed is drawn into it as marbled veins. Dark palettes set
    // veinAmount to 0 and keep the plain glow.
    float veins = smoothstep(0.4, 0.72, q.x * 0.55 + n * 0.75) * smoothstep(0.04, 0.45, light);
    color = mix(color, high, veins * veinAmount);
    color += (hash(gl_FragCoord.xy + fract(time)) - 0.5) / 255.0;
    gl_FragColor = vec4(color, 1.0);
}
`;

const REST = { x: 0.7, y: 0.52 };

function parseHex(value, fallback) {
    const match = /^#?([\da-f]{6})$/i.exec(value.trim());
    if (!match) {
        return fallback;
    }
    const number = parseInt(match[1], 16);
    return [((number >> 16) & 255) / 255, ((number >> 8) & 255) / 255, (number & 255) / 255];
}

// Colours, strength and the size of the pool under the pointer come from the
// palette's --lp-glow-* tokens (palettes.css). Missing colours are mixed from
// the palette's background and accent.
function readPalette() {
    const css = getComputedStyle(document.documentElement);
    const read = (name) => css.getPropertyValue(name);
    const base = parseHex(read('--lp-bg'), [0.055, 0.05, 0.047]);
    const accent = parseHex(read('--lp-accent'), [1, 0.48, 0.24]);
    const towardsAccent = (amount) => base.map((value, index) => value + (accent[index] - value) * amount);
    return {
        base,
        deep: parseHex(read('--lp-glow-deep'), towardsAccent(0.14)),
        mid: parseHex(read('--lp-glow-mid'), towardsAccent(0.42)),
        high: parseHex(read('--lp-glow-high'), accent),
        strength: parseFloat(read('--lp-glow-strength')) || 1,
        veins: parseFloat(read('--lp-glow-veins')) || 0,
        size: parseFloat(read('--lp-glow-size')) || 1,
        focus: parseFloat(read('--lp-glow-focus')) || 1,
    };
}

function compile(gl) {
    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

// The WebGL light sits over a still CSS version of the same light. On the
// lite tier (software rendering or slow frames) the loop stops and the canvas
// fades out, leaving only the CSS layer.
export default function HeroLight() {
    const canvasRef = useRef(null);
    const lite = usePerformanceTier() === 'lite';

    useEffect(() => {
        if (lite) {
            return undefined;
        }
        const canvas = canvasRef.current;
        const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
        const program = gl && compile(gl);
        if (!program) {
            canvas.dataset.failed = 'true';
            return undefined;
        }

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        // Pixel ratio capped at 1.5 (1 on touch screens), then halved: the light
        // is a soft blur, so extra pixels would cost GPU time and show nothing.
        const pixelRatio = Math.min(window.devicePixelRatio || 1, finePointer ? 1.5 : 1) * 0.5;
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.useProgram(program);
        const position = gl.getAttribLocation(program, 'position');
        gl.enableVertexAttribArray(position);
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
        const uniform = Object.fromEntries(
            ['resolution', 'time', 'pointer', 'fade', 'strength', 'veinAmount', 'size', 'focus', 'base', 'deep', 'mid', 'high'].map((name) => [name, gl.getUniformLocation(program, name)]),
        );

        const pointer = { ...REST };
        const target = { ...REST };
        let lastMove = -Infinity;
        let time = 6;
        let last = 0;
        let frame = null;
        let visible = true;
        let fade = 1;

        function applyColors() {
            const palette = readPalette();
            gl.uniform3fv(uniform.base, palette.base);
            gl.uniform3fv(uniform.deep, palette.deep);
            gl.uniform3fv(uniform.mid, palette.mid);
            gl.uniform3fv(uniform.high, palette.high);
            gl.uniform1f(uniform.strength, palette.strength);
            gl.uniform1f(uniform.veinAmount, palette.veins);
            gl.uniform1f(uniform.size, palette.size);
            gl.uniform1f(uniform.focus, palette.focus);
        }

        function render() {
            gl.uniform1f(uniform.time, time);
            gl.uniform2f(uniform.pointer, pointer.x, pointer.y);
            gl.uniform1f(uniform.fade, fade);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }

        function resize() {
            canvas.width = Math.max(1, Math.round(canvas.clientWidth * pixelRatio));
            canvas.height = Math.max(1, Math.round(canvas.clientHeight * pixelRatio));
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.uniform2f(uniform.resolution, canvas.width, canvas.height);
            render();
        }

        function tick(now) {
            const delta = last ? Math.min((now - last) / 1000, 0.05) : 0;
            last = now;
            time += delta;

            // With no pointer for a while the light drifts slowly around its rest spot.
            if (now - lastMove > 2500) {
                target.x = REST.x + Math.sin(time * 0.31) * 0.09;
                target.y = REST.y + Math.cos(time * 0.23) * 0.07;
            }
            const ease = 1 - Math.exp(-delta * 2.4);
            pointer.x += (target.x - pointer.x) * ease;
            pointer.y += (target.y - pointer.y) * ease;

            const rect = canvas.getBoundingClientRect();
            fade = Math.min(Math.max(1 + rect.top / Math.max(rect.height, 1), 0.15), 1);

            render();
            frame = requestAnimationFrame(tick);
        }

        // Touch screens have no pointer to follow, so they keep one still frame
        // instead of running the loop (and the battery) the whole time.
        function start() {
            if (frame === null && visible && finePointer && !reduceMotion && !document.hidden) {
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

        function onPointerMove(event) {
            if (!finePointer) {
                return;
            }
            const rect = canvas.getBoundingClientRect();
            target.x = (event.clientX - rect.left) / rect.width;
            target.y = 1 - (event.clientY - rect.top) / rect.height;
            lastMove = performance.now();
        }

        function onVisibility() {
            if (document.hidden) {
                stop();
            } else {
                start();
            }
        }

        function onPalette() {
            applyColors();
            render();
        }

        function onContextLost(event) {
            event.preventDefault();
            stop();
            canvas.dataset.failed = 'true';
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

        applyColors();
        resizeObserver.observe(canvas);
        visibilityObserver.observe(canvas);
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('lp-palette', onPalette);
        document.addEventListener('visibilitychange', onVisibility);
        canvas.addEventListener('webglcontextlost', onContextLost);
        canvas.dataset.ready = 'true';

        return () => {
            stop();
            resizeObserver.disconnect();
            visibilityObserver.disconnect();
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('lp-palette', onPalette);
            document.removeEventListener('visibilitychange', onVisibility);
            canvas.removeEventListener('webglcontextlost', onContextLost);
            gl.deleteBuffer(buffer);
            gl.deleteProgram(program);
        };
    }, [lite]);

    return (
        <>
            <span className={styles.fallback} aria-hidden="true" />
            <canvas ref={canvasRef} className={styles.canvas} data-off={lite || undefined} aria-hidden="true" />
        </>
    );
}
