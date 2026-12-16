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

export default function useScrollTo() {
    const lenis = useLenisInstance();
    const reduced = useReducedMotion();

    return useCallback((target, { offset = 0, immediate = false } = {}) => {
        if (lenis) {
            if (lenis.isStopped) {
                lenis.start();
            }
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
