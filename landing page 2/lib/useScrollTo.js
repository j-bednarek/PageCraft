import { useCallback } from 'react';
import { useLenis } from 'lenis/react';
import { useReducedMotion } from 'motion/react';

const EASE_OUT_QUART = (t) => 1 - (1 - t) ** 4;

function targetTop(target, offset) {
    if (typeof target === 'number') {
        return target + offset;
    }
    const element = typeof target === 'string' ? document.querySelector(target) : target;
    if (!element) {
        return null;
    }
    return element.getBoundingClientRect().top + window.scrollY + offset;
}

// Smooth scroll through Lenis when it runs; native scrolling otherwise
// (reduced motion, or before Lenis has started).
export default function useScrollTo() {
    const lenis = useLenis();
    const reduced = useReducedMotion();

    return useCallback((target, { offset = 0, immediate = false } = {}) => {
        if (lenis) {
            // force: the mobile menu may still hold Lenis stopped while it closes.
            lenis.scrollTo(target, { offset, immediate, force: true, duration: 1.3, easing: EASE_OUT_QUART });
            return;
        }
        const top = targetTop(target, offset);
        if (top !== null) {
            window.scrollTo({ top, behavior: immediate || reduced ? 'auto' : 'smooth' });
        }
    }, [lenis, reduced]);
}
