import { useEffect, useMemo, useRef, useState } from 'react';
import { createTracks, entryTravel, smoothstep } from './depthModel';
import './depthField.css';

const ORIGINS = { top: 0.38, center: 0.5, bottom: 0.62 };
const FADE_IN = 0.16;
const DEFAULT_ASPECT = 1.5;

function loadAspects(images) {
    return Promise.all(images.map((src) => {
        const image = new Image();
        image.src = src;
        return image.decode()
            .then(() => image.naturalWidth / image.naturalHeight)
            .catch(() => DEFAULT_ASPECT);
    }));
}

export default function DepthField({
    images,
    textAlign = 'center',
    title = '',
    subtitle = '',
    buttonText = '',
    buttonHref = '#',
    onButtonClick,
    secondaryButtonText = '',
    secondaryButtonHref = '#',
    fontFamily = 'inherit',
    background = '#ffffff',
    color = '#16212f',
    fontSize = 'clamp(2rem, 5.5cqw, 5rem)',
    speed = 5,
    entryBurst = 70,
    entryDuration = 2.8,
    entryDelay = 0,
    scrollBoost = 50,
    rotationSpeed = 11,
    rotationDirection = 'counterclockwise',
    spread = 12,
    depth = 96,
    count = 36,
    imageSize = 3.8,
    imageRadius = 0,
    paused = false,
    showText = true,
    imageOrigin = 'center',
    height = '100svh',
}) {
    const sectionRef = useRef(null);
    const itemRefs = useRef([]);
    const aspectsRef = useRef([]);
    const [aspects, setAspects] = useState(null);
    const tracks = useMemo(() => createTracks(count, images.length), [count, images.length]);
    const originY = ORIGINS[imageOrigin] ?? ORIGINS.center;

    useEffect(() => {
        let cancelled = false;
        loadAspects(images).then((result) => {
            if (!cancelled) {
                aspectsRef.current = result;
                setAspects(result);
            }
        });
        return () => {
            cancelled = true;
        };
    }, [images]);

    useEffect(() => {
        if (!aspects) {
            return undefined;
        }

        const section = sectionRef.current;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const velocity = speed * 0.012;
        const turnRate = (rotationDirection === 'clockwise' ? 1 : -1) * rotationSpeed * 0.6 * (Math.PI / 180);
        const view = { width: 0, height: 0, perspective: 1, radius: 0, box: 0, far: 0, near: 0 };
        const boost = { pending: 0, target: 0, value: 0, extra: 0, touchY: null };
        let time = reduceMotion ? entryDelay + entryDuration + 4 : 0;
        let last = 0;
        let frame = null;
        let visible = true;

        function measure() {
            view.width = section.clientWidth;
            view.height = section.clientHeight;
            const unit = Math.hypot(view.width, view.height) / 2;
            view.perspective = unit;
            view.radius = unit * spread * 0.09;
            view.box = unit * imageSize * 0.07;
            view.far = -unit * depth * 0.03;
            view.near = unit * (1 - 1 / 7);
            section.style.setProperty('--df-box', `${view.box.toFixed(1)}px`);
            section.style.setProperty('--df-perspective', `${unit.toFixed(0)}px`);
        }

        function draw() {
            const travel = entryTravel(Math.max(time - entryDelay, 0), velocity, entryDuration, entryBurst) + boost.extra;
            const angle = velocity > 0 ? turnRate * (travel / velocity) : 0;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            const halfWidth = view.width / 2 + 40;
            const halfHeight = view.height / 2 + 40;

            tracks.forEach((track, index) => {
                const element = itemRefs.current[index];
                if (!element) {
                    return;
                }
                const launched = travel - 1 + track.phase;
                if (launched < 0) {
                    element.style.opacity = '0';
                    return;
                }
                const phase = launched % 1;
                const z = view.far + phase * (view.near - view.far);
                const scale = view.perspective / (view.perspective - z);
                const x = (track.x * cos - track.y * sin) * view.radius;
                const y = (track.x * sin + track.y * cos) * view.radius;
                const halfBox = (view.box * scale) / 2;
                const halfBoxHeight = halfBox / (aspectsRef.current[track.source] ?? DEFAULT_ASPECT);
                const onScreen = Math.abs(x * scale) - halfBox < halfWidth && Math.abs(y * scale) - halfBoxHeight < halfHeight;

                element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px)`;
                element.style.opacity = onScreen ? smoothstep(phase / FADE_IN).toFixed(3) : '0';
            });
        }

        function tick(now) {
            const delta = last ? Math.min((now - last) / 1000, 0.05) : 0;
            last = now;
            time += delta;

            if (boost.pending > 0) {
                boost.target = Math.min(boost.target + boost.pending * scrollBoost * 0.00008, scrollBoost * 0.12);
                boost.pending = 0;
            }
            boost.target *= Math.exp(-delta / 0.7);
            boost.value += (boost.target - boost.value) * (1 - Math.exp(-delta / 0.2));
            boost.extra += velocity * boost.value * delta;

            draw();
            frame = requestAnimationFrame(tick);
        }

        function start() {
            if (frame === null && visible && !paused && !reduceMotion && !document.hidden) {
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

        function onWheel(event) {
            boost.pending += Math.abs(event.deltaY) * (event.deltaMode === 1 ? 16 : 1);
        }

        function onTouchMove(event) {
            const y = event.touches[0].clientY;
            if (boost.touchY !== null) {
                boost.pending += Math.abs(y - boost.touchY);
            }
            boost.touchY = y;
        }

        function onTouchEnd() {
            boost.touchY = null;
        }

        function onVisibility() {
            if (document.hidden) {
                stop();
            } else {
                start();
            }
        }

        const resizeObserver = new ResizeObserver(() => {
            measure();
            draw();
        });
        const intersectionObserver = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) {
                start();
            } else {
                stop();
            }
        });

        measure();
        draw();
        resizeObserver.observe(section);
        intersectionObserver.observe(section);
        document.addEventListener('visibilitychange', onVisibility);
        window.addEventListener('wheel', onWheel, { passive: true });
        window.addEventListener('touchmove', onTouchMove, { passive: true });
        window.addEventListener('touchend', onTouchEnd, { passive: true });

        return () => {
            stop();
            resizeObserver.disconnect();
            intersectionObserver.disconnect();
            document.removeEventListener('visibilitychange', onVisibility);
            window.removeEventListener('wheel', onWheel);
            window.removeEventListener('touchmove', onTouchMove);
            window.removeEventListener('touchend', onTouchEnd);
        };
    }, [aspects, tracks, speed, entryBurst, entryDuration, entryDelay, scrollBoost, rotationSpeed, rotationDirection, spread, depth, imageSize, paused]);

    return (
        <section
            ref={sectionRef}
            className="df"
            style={{ height, background, color, fontFamily, '--df-bg': background, '--df-fg': color, '--df-origin': `${originY * 100}%` }}
        >
            <div className="df-stage" aria-hidden="true">
                <div className="df-field">
                    {tracks.map((track, index) => (
                        <div
                            key={index}
                            ref={(element) => {
                                itemRefs.current[index] = element;
                            }}
                            className="df-item"
                            style={{ '--df-aspect': aspects?.[track.source] ?? DEFAULT_ASPECT, borderRadius: imageRadius }}
                        >
                            <img className="df-image" src={images[track.source]} alt="" decoding="async" draggable="false" />
                        </div>
                    ))}
                </div>
            </div>

            {showText && (
                <div className={`df-content df-align-${textAlign}`}>
                    <h1 className="df-title" style={{ fontSize }}>{title}</h1>
                    {subtitle && <p className="df-subtitle">{subtitle}</p>}
                    {(buttonText || secondaryButtonText) && (
                        <div className="df-actions">
                            {buttonText && <a className="df-button df-button-primary" href={buttonHref} onClick={onButtonClick}>{buttonText}</a>}
                            {secondaryButtonText && <a className="df-button df-button-secondary" href={secondaryButtonHref}>{secondaryButtonText}</a>}
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}
