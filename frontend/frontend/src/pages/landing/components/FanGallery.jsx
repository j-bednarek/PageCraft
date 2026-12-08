import { useEffect, useRef } from 'react';
import './fanGallery.css';

const SETTLED = 0.05;

function restLayout(count, cardWidth, spacing, curve, tilt) {
    const middle = (count - 1) / 2;
    const span = Math.max(middle, 1);
    const total = (count - 1) * spacing * cardWidth;
    return Array.from({ length: count }, (_, index) => {
        const offset = index - middle;
        const t = offset / span;
        return { x: offset * spacing * cardWidth, y: t * t * curve * total, r: t * tilt };
    });
}

function rotatedHalfWidth(cardWidth, cardHeight, degrees) {
    const angle = Math.abs(degrees) * (Math.PI / 180);
    return (cardWidth * Math.cos(angle) + cardHeight * Math.sin(angle)) / 2;
}

export default function FanGallery({
    items,
    cardWidth = 162,
    aspectRatio = 0.8,
    spacing = 0.69,
    curve = 0.14,
    tilt = 14.5,
    lift = 42,
    spread = 0.2,
    stackFrom = 'left',
    speed = 0.7,
    stagger = 0.09,
    bounce = 0.35,
    hoverSpeed = 0.28,
    radius = 18,
    trigger = 'scroll',
    viewportStart = 75,
    once = true,
    onActiveChange,
    onSelect,
}) {
    const wrapRef = useRef(null);
    const stageRef = useRef(null);
    const cardRefs = useRef([]);
    const onActiveRef = useRef(onActiveChange);
    const count = items.length;
    const cardHeight = cardWidth / aspectRatio;

    useEffect(() => {
        onActiveRef.current = onActiveChange;
    }, [onActiveChange]);

    useEffect(() => {
        const wrap = wrapRef.current;
        const stage = stageRef.current;
        const cards = cardRefs.current;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const canHover = window.matchMedia('(hover: hover)').matches;
        const rest = restLayout(count, cardWidth, spacing, curve, tilt);
        const anchor = stackFrom === 'right' ? count - 1 : 0;
        const zeta = Math.min(Math.max(1 - bounce, 0.05), 1);
        const springs = rest.map(() => ({ x: rest[anchor].x, y: rest[anchor].y, r: rest[anchor].r, vx: 0, vy: 0, vr: 0, wait: 0, duration: speed }));
        let targets = springs.map(() => ({ ...rest[anchor] }));
        let opened = false;
        let hovered = -1;
        let scale = 1;
        let rect = null;
        let frame = null;
        let last = 0;

        function baseZ(index) {
            return stackFrom === 'right' ? index + 1 : count - index;
        }

        function computeTargets() {
            if (!opened) {
                return rest.map(() => ({ ...rest[anchor] }));
            }
            if (hovered < 0) {
                return rest.map((point) => ({ ...point }));
            }
            const gap = spacing * cardWidth;
            const clearance = (neighbor) => cardWidth / 2 + rotatedHalfWidth(cardWidth, cardHeight, rest[neighbor].r) + spread * cardWidth - gap;
            const leftShift = hovered > 0 ? Math.max(0, clearance(hovered - 1)) : 0;
            const rightShift = hovered < count - 1 ? Math.max(0, clearance(hovered + 1)) : 0;
            return rest.map((point, index) => {
                if (index === hovered) {
                    return { x: point.x, y: point.y - lift, r: 0 };
                }
                return { ...point, x: point.x + (index < hovered ? -leftShift : rightShift) };
            });
        }

        function paint() {
            springs.forEach((spring, index) => {
                const card = cards[index];
                if (card) {
                    card.style.transform = `translate(${spring.x.toFixed(2)}px, ${spring.y.toFixed(2)}px) rotate(${spring.r.toFixed(2)}deg)`;
                }
            });
        }

        function paintOrder() {
            cards.forEach((card, index) => {
                if (card) {
                    card.style.zIndex = index === hovered ? count + 1 : baseZ(index);
                    card.classList.toggle('is-hovered', index === hovered);
                }
            });
        }

        function step(spring, target, dt) {
            const omega = (2 * Math.PI) / Math.max(spring.duration, 0.05);
            const stiffness = omega * omega;
            const damping = 2 * zeta * omega;
            let moving = false;
            for (const [key, velocity] of [['x', 'vx'], ['y', 'vy'], ['r', 'vr']]) {
                const acceleration = stiffness * (target[key] - spring[key]) - damping * spring[velocity];
                spring[velocity] += acceleration * dt;
                spring[key] += spring[velocity] * dt;
                if (Math.abs(target[key] - spring[key]) > SETTLED || Math.abs(spring[velocity]) > SETTLED) {
                    moving = true;
                } else {
                    spring[key] = target[key];
                    spring[velocity] = 0;
                }
            }
            return moving;
        }

        function tick(now) {
            const elapsed = last ? Math.min((now - last) / 1000, 0.05) : 0;
            last = now;
            let moving = false;
            const substeps = 2;
            springs.forEach((spring, index) => {
                if (spring.wait > 0) {
                    spring.wait -= elapsed;
                    moving = true;
                    return;
                }
                for (let i = 0; i < substeps; i++) {
                    moving = step(spring, targets[index], elapsed / substeps) || moving;
                }
            });
            paint();
            frame = moving ? requestAnimationFrame(tick) : null;
        }

        function retarget(duration, withStagger) {
            targets = computeTargets();
            springs.forEach((spring, index) => {
                spring.duration = duration;
                spring.wait = withStagger ? Math.abs(index - anchor) * stagger : 0;
            });
            if (reduceMotion) {
                springs.forEach((spring, index) => {
                    Object.assign(spring, targets[index], { vx: 0, vy: 0, vr: 0, wait: 0 });
                });
                paint();
                return;
            }
            if (frame === null) {
                last = 0;
                frame = requestAnimationFrame(tick);
            }
        }

        function setHovered(index) {
            if (index === hovered || !opened) {
                return;
            }
            hovered = index;
            onActiveRef.current?.(index);
            paintOrder();
            retarget(hoverSpeed, false);
        }

        function measure() {
            const extraTilt = cardHeight * Math.sin(tilt * (Math.PI / 180));
            const total = (count - 1) * spacing * cardWidth;
            const hoverRoom = canHover ? Math.max(0, cardWidth / 2 + rotatedHalfWidth(cardWidth, cardHeight, tilt) + spread * cardWidth - spacing * cardWidth) : 0;
            const width = total + cardWidth + extraTilt + hoverRoom * 2;
            const height = lift + cardHeight + curve * total + extraTilt / 2 + 24;
            scale = Math.min(1, wrap.clientWidth / width);
            stage.style.width = `${width}px`;
            stage.style.height = `${height}px`;
            stage.style.transform = `translateX(-50%) scale(${scale.toFixed(4)})`;
            wrap.style.height = `${(height * scale).toFixed(1)}px`;
            rect = null;
        }

        function open() {
            if (opened) {
                return;
            }
            opened = true;
            retarget(speed, true);
        }

        function close() {
            opened = false;
            hovered = -1;
            paintOrder();
            retarget(speed, false);
        }

        function onPointerMove(event) {
            if (!rect) {
                rect = stage.getBoundingClientRect();
            }
            const local = (event.clientX - rect.left - rect.width / 2) / scale;
            const slot = Math.round(local / (spacing * cardWidth) + (count - 1) / 2);
            setHovered(Math.min(Math.max(slot, 0), count - 1));
        }

        function onPointerLeave() {
            if (!stage.contains(document.activeElement)) {
                setHovered(-1);
            }
        }

        function onFocusIn(event) {
            const index = cards.indexOf(event.target);
            if (index >= 0) {
                setHovered(index);
            }
        }

        function onFocusOut(event) {
            if (!stage.contains(event.relatedTarget)) {
                setHovered(-1);
            }
        }

        function onKeyDown(event) {
            const index = cards.indexOf(document.activeElement);
            const moves = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: count - 1 };
            if (index < 0 || !(event.key in moves)) {
                return;
            }
            event.preventDefault();
            cards[Math.min(Math.max(moves[event.key], 0), count - 1)].focus();
        }

        function onScroll() {
            rect = null;
        }

        const resizeObserver = new ResizeObserver(measure);
        const triggerObserver = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                open();
                if (once) {
                    triggerObserver.disconnect();
                }
            } else if (!once) {
                close();
            }
        }, { rootMargin: `0px 0px -${100 - viewportStart}% 0px` });

        paintOrder();
        paint();
        resizeObserver.observe(wrap);
        if (trigger === 'scroll') {
            triggerObserver.observe(wrap);
        } else {
            open();
        }
        stage.addEventListener('pointermove', onPointerMove);
        stage.addEventListener('pointerleave', onPointerLeave);
        stage.addEventListener('focusin', onFocusIn);
        stage.addEventListener('focusout', onFocusOut);
        stage.addEventListener('keydown', onKeyDown);
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => {
            if (frame !== null) {
                cancelAnimationFrame(frame);
            }
            resizeObserver.disconnect();
            triggerObserver.disconnect();
            stage.removeEventListener('pointermove', onPointerMove);
            stage.removeEventListener('pointerleave', onPointerLeave);
            stage.removeEventListener('focusin', onFocusIn);
            stage.removeEventListener('focusout', onFocusOut);
            stage.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('scroll', onScroll);
        };
    }, [count, cardWidth, cardHeight, spacing, curve, tilt, lift, spread, stackFrom, speed, stagger, bounce, hoverSpeed, trigger, viewportStart, once]);

    return (
        <div ref={wrapRef} className="fg">
            <div ref={stageRef} className="fg-stage" style={{ '--fg-lift': `${lift}px` }}>
                {items.map((item, index) => (
                    <a
                        key={item.src}
                        ref={(element) => {
                            cardRefs.current[index] = element;
                        }}
                        className="fg-card"
                        href={item.href ?? '#'}
                        onClick={onSelect ? (event) => {
                            event.preventDefault();
                            onSelect(item);
                        } : undefined}
                        style={{ width: cardWidth, height: cardHeight, borderRadius: radius, marginLeft: -cardWidth / 2 }}
                    >
                        <img className="fg-image" src={item.src} alt={item.alt} loading="lazy" decoding="async" draggable="false" />
                        {item.name && (
                            <span className="fg-meta">
                                <strong>{item.name}</strong>
                                <span>{item.category}</span>
                            </span>
                        )}
                    </a>
                ))}
            </div>
        </div>
    );
}
