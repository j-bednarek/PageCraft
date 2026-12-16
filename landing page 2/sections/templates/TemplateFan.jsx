import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { trackPointer } from '../../lib/motion';
import styles from './TemplateFan.module.css';

// Cards left of the centre share one angle and cards right of it share the
// mirrored angle, each step further back. Planes on one side stay parallel,
// so the cards overlap without ever cutting through each other in 3D.
const SIDE_ANGLE = 26;
const SPACING = 0.58;
const DEPTH = 80;
const BASE_TILT = 8;
const LIFT = { stiffness: 260, damping: 26, mass: 0.8 };
const PUSH = { stiffness: 220, damping: 28 };
const TILT = { stiffness: 150, damping: 18 };
const ARROWS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

// Positions come from motion values (spread, card width, lift, push), so
// scrolling and hovering move the cards without re-rendering React.
function FanCard({ template, index, count, spread, cardWidth, width, selected, onSelect, register }) {
    const offset = index - (count - 1) / 2;
    const side = Math.sign(offset);
    const isSelected = selected === index;
    const lift = useSpring(0, LIFT);
    const push = useSpring(0, PUSH);
    const tiltX = useSpring(0, TILT);
    const tiltY = useSpring(0, TILT);

    useEffect(() => {
        lift.set(isSelected ? 1 : 0);
        push.set(selected === null || isSelected ? 0 : Math.sign(index - selected) * width * 0.12);
    }, [isSelected, selected, index, width, lift, push]);

    const x = useTransform([spread, cardWidth, push], ([s, w, p]) => offset * SPACING * w * s + p);
    // The lifted card always ends at the same depth in front of the fan, also
    // the outermost ones; otherwise a tilted neighbour could cut through them.
    const z = useTransform([spread, lift], ([s, l]) => -Math.abs(offset) * (DEPTH * s + 10 * (1 - s)) * (1 - l) + l * 170);
    const y = useTransform([spread, lift], ([s, l]) => Math.abs(offset) * 6 * (1 - s) - l * 24);
    const rotateY = useTransform([spread, lift], ([s, l]) => -side * SIDE_ANGLE * s * (1 - l));
    const rotateZ = useTransform([spread, lift], ([s, l]) => offset * 2.6 * (1 - s) * (1 - l));
    const scale = useTransform(lift, (l) => 1 + l * 0.05);

    function onPointerMove(event) {
        trackPointer(event);
        const rect = event.currentTarget.getBoundingClientRect();
        tiltY.set(((event.clientX - rect.left) / rect.width - 0.5) * 14);
        tiltX.set(-((event.clientY - rect.top) / rect.height - 0.5) * 11);
    }

    function onPointerLeave() {
        tiltX.set(0);
        tiltY.set(0);
    }

    return (
        <motion.button
            ref={register}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={`${template.name}, ${template.category}`}
            tabIndex={isSelected ? 0 : -1}
            className={styles.card}
            style={{ x, y, z, rotateY, rotateZ, scale, width, marginLeft: -width / 2 }}
            onPointerEnter={() => onSelect(index)}
            onFocus={() => onSelect(index)}
            onClick={() => onSelect(index)}
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
        >
            <motion.span className={styles.sheet} style={{ rotateX: tiltX, rotateY: tiltY }} data-selected={isSelected || undefined}>
                <img src={template.image} alt="" loading="lazy" decoding="async" draggable="false" />
                <span className={styles.glare} aria-hidden="true" />
                <span className={styles.caption} aria-hidden="true">{template.name}</span>
            </motion.span>
        </motion.button>
    );
}

export default function TemplateFan({ templates, selected, onSelect, sectionRef }) {
    const stageRef = useRef(null);
    const cardRefs = useRef([]);
    const [width, setWidth] = useState(300);
    const cardWidth = useMotionValue(300);
    const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'center center'] });
    const rawSpread = useTransform(scrollYProgress, [0.25, 0.95], [0, 1], { clamp: true });
    const spread = useSpring(rawSpread, { stiffness: 80, damping: 20 });
    const tiltX = useSpring(BASE_TILT, TILT);
    const tiltY = useSpring(0, TILT);

    useEffect(() => {
        const observer = new ResizeObserver(([entry]) => {
            const next = Math.round(Math.min(360, Math.max(220, entry.contentRect.width * 0.27)));
            setWidth(next);
            cardWidth.set(next);
        });
        observer.observe(stageRef.current);
        return () => observer.disconnect();
    }, [cardWidth]);

    function onPointerMove(event) {
        const rect = stageRef.current.getBoundingClientRect();
        tiltY.set(((event.clientX - rect.left) / rect.width - 0.5) * 12);
        tiltX.set(BASE_TILT - ((event.clientY - rect.top) / rect.height - 0.5) * 7);
    }

    function onPointerLeave() {
        tiltX.set(BASE_TILT);
        tiltY.set(0);
    }

    function onKeyDown(event) {
        if (!(event.key in ARROWS)) {
            return;
        }
        event.preventDefault();
        const current = selected ?? 0;
        const next = (current + ARROWS[event.key] + templates.length) % templates.length;
        onSelect(next);
        cardRefs.current[next]?.focus();
    }

    return (
        <div
            ref={stageRef}
            className={styles.stage}
            style={{ '--card-w': `${width}px` }}
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
        >
            <motion.div
                className={styles.fan}
                style={{ rotateX: tiltX, rotateY: tiltY }}
                role="radiogroup"
                aria-label="Templates"
                onKeyDown={onKeyDown}
            >
                {templates.map((template, index) => (
                    <FanCard
                        key={template.key}
                        template={template}
                        index={index}
                        count={templates.length}
                        spread={spread}
                        cardWidth={cardWidth}
                        width={width}
                        selected={selected}
                        onSelect={onSelect}
                        register={(node) => {
                            cardRefs.current[index] = node;
                        }}
                    />
                ))}
            </motion.div>
        </div>
    );
}
