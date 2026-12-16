import { useCallback } from 'react';
import { useReducedMotion } from 'motion/react';
import { useLenisInstance } from './lenisStore';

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
    const lenis = useLenisInstance();
    const reduced = useReducedMotion();

    return useCallback((target, { offset = 0, immediate = false } = {}) => {
        if (lenis) {
            // The mobile menu keeps Lenis stopped while it is open. Starting it
            // here matters: when React restarts it a moment later, start()
            // resets Lenis and would cancel this scroll. Already running, that
            // later call does nothing.
            if (lenis.isStopped) {
                lenis.start();
            }
            // Lenis re-measures the page 250 ms after it changes size. Sections
            // that have just loaded may not be counted yet, and Lenis never
            // scrolls past the height it knows, so measure now.
            if (!lenis.isScrolling) {
                lenis.resize();
            }
            lenis.scrollTo(target, { offset, immediate, force: true, duration: 1.3, easing: EASE_OUT_QUART });
            return;
        }
        const top = targetTop(target, offset);
        if (top !== null) {
            window.scrollTo({ top, behavior: immediate || reduced ? 'auto' : 'smooth' });
        }
    }, [lenis, reduced]);
}
