import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import useMediaQuery, { FINE_POINTER } from '../lib/useMediaQuery';
import styles from './MagneticButton.module.css';

const MotionLink = motion.create(Link);
const SPRING = { stiffness: 220, damping: 15, mass: 0.55 };

// The button leans towards the cursor and the label follows a little further,
// which reads as depth. Touch screens and reduced motion get a plain button.
export default function MagneticButton({
    to,
    href,
    variant = 'primary',
    size = 'md',
    strength = 0.3,
    icon = null,
    className = '',
    children,
    ...props
}) {
    const ref = useRef(null);
    const finePointer = useMediaQuery(FINE_POINTER);
    const reduced = useReducedMotion();
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const springX = useSpring(x, SPRING);
    const springY = useSpring(y, SPRING);
    const labelX = useTransform(springX, (value) => value * 0.45);
    const labelY = useTransform(springY, (value) => value * 0.45);
    const magnetic = finePointer && !reduced;

    function onPointerMove(event) {
        if (!magnetic || !ref.current) {
            return;
        }
        const rect = ref.current.getBoundingClientRect();
        x.set((event.clientX - rect.left - rect.width / 2) * strength);
        y.set((event.clientY - rect.top - rect.height / 2) * strength);
    }

    function release() {
        x.set(0);
        y.set(0);
    }

    const Component = to ? MotionLink : href ? motion.a : motion.button;
    const target = to ? { to } : href ? { href } : { type: 'button' };
    const classes = [styles.button, styles[variant], styles[size], className].filter(Boolean).join(' ');

    return (
        <Component
            ref={ref}
            {...target}
            {...props}
            className={classes}
            style={{ x: springX, y: springY }}
            onPointerMove={onPointerMove}
            onPointerLeave={release}
        >
            <motion.span className={styles.label} style={{ x: labelX, y: labelY }}>
                {children}
                {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
            </motion.span>
        </Component>
    );
}
