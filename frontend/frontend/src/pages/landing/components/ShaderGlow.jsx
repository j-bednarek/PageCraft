import { useEffect, useRef } from 'react';
import './shaderGlow.css';

const VERTEX = `
attribute vec2 position;
void main() {
    gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT = `
precision mediump float;
uniform vec2 resolution;
uniform float time;
uniform vec3 base;
uniform vec3 deep;
uniform vec3 glow;
uniform vec3 highlight;
uniform float cornerMode;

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
    for (int i = 0; i < 5; i++) {
        value += amplitude * noise(p);
        p = p * 2.03 + vec2(1.7, 9.2);
        amplitude *= 0.5;
    }
    return value;
}

void main() {
    vec2 uv = gl_FragCoord.xy / resolution;
    vec2 p = vec2(uv.x * resolution.x / resolution.y, uv.y) * 2.4;
    float t = time * 0.18;
    vec2 q = vec2(fbm(p + vec2(0.0, -t)), fbm(p + vec2(5.2, 1.3) - t * 0.8));
    vec2 r = vec2(fbm(p + 3.0 * q + vec2(1.7, 9.2) + t * 0.5), fbm(p + 3.0 * q + vec2(8.3, 2.8) - t * 0.4));
    float field = fbm(p + 2.6 * r);
    float corner = length((uv - vec2(1.0, 0.0)) * vec2(0.9, 1.0));
    float reach = mix(0.58, 0.9, cornerMode);
    float rise = 1.0 - smoothstep(0.0, reach, mix(uv.y, corner, cornerMode) + (field - 0.5) * 0.8);
    float body = smoothstep(0.4, 0.78, field + rise * 0.5) * rise;
    vec3 color = mix(base, deep, smoothstep(0.0, 0.5, body));
    color = mix(color, glow, smoothstep(0.4, 0.9, body));
    float sparkle = mix(0.45, smoothstep(0.3, 0.8, field) * 0.85, cornerMode);
    color = mix(color, highlight, smoothstep(0.82, 1.0, body) * sparkle);
    color *= mix(1.0, 0.7 + 0.6 * field, cornerMode);
    gl_FragColor = vec4(color, 1.0);
}
`;

function toVector(hex) {
    const value = parseInt(hex.replace('#', ''), 16);
    return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

function createProgram(gl) {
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

export default function ShaderGlow({ base = '#1c1918', deep = '#6e3417', glow = '#c46a33', highlight = '#f2ad72', tokens = '', origin = 'bottom', speed = 1, className = '' }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
        const program = gl && createProgram(gl);
        if (!program) {
            canvas.classList.add('is-fallback');
            return undefined;
        }

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.useProgram(program);
        const position = gl.getAttribLocation(program, 'position');
        gl.enableVertexAttribArray(position);
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
        const uniforms = ['resolution', 'time', 'base', 'deep', 'glow', 'highlight', 'cornerMode'].reduce((all, name) => ({ ...all, [name]: gl.getUniformLocation(program, name) }), {});
        const fallback = { base, deep, glow, highlight };

        function applyColors() {
            const css = tokens ? getComputedStyle(document.documentElement) : null;
            Object.entries(fallback).forEach(([name, value]) => {
                const color = (css && css.getPropertyValue(`--lp-${tokens}-${name}`).trim()) || value;
                gl.uniform3fv(uniforms[name], toVector(color));
            });
        }

        applyColors();
        gl.uniform1f(uniforms.cornerMode, origin === 'corner' ? 1 : 0);

        let time = 4;
        let last = 0;
        let frame = null;
        let visible = true;

        function render() {
            gl.uniform1f(uniforms.time, time);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }

        function resize() {
            const ratio = Math.min(window.devicePixelRatio || 1, 1.5) * 0.6;
            canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
            canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
            render();
        }

        function tick(now) {
            time += (last ? Math.min((now - last) / 1000, 0.05) : 0) * speed;
            last = now;
            render();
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
            applyColors();
            render();
        }

        resizeObserver.observe(canvas);
        visibilityObserver.observe(canvas);
        document.addEventListener('visibilitychange', onVisibility);
        window.addEventListener('lp-palette', onPalette);

        return () => {
            stop();
            resizeObserver.disconnect();
            visibilityObserver.disconnect();
            document.removeEventListener('visibilitychange', onVisibility);
            window.removeEventListener('lp-palette', onPalette);
            gl.deleteBuffer(buffer);
            gl.deleteProgram(program);
        };
    }, [base, deep, glow, highlight, tokens, origin, speed]);

    return <canvas ref={canvasRef} className={`sg ${className}`} aria-hidden="true" />;
}
