import { useEffect } from 'react';
import { useReducedMotion } from 'motion/react';
import useMediaQuery, { FINE_POINTER } from './useMediaQuery';
import { usePerformanceTier } from './performance';
import { setLenis, useLenisInstance } from './lenisStore';
import 'lenis/dist/lenis.css';

// Lenis smooths wheel scrolling on desktops. It is loaded on demand and only
// where it helps: a mouse or trackpad, full performance tier and no reduced
// motion. Touch screens scroll natively, and the page itself never remounts
// when Lenis comes or goes, because it is not a wrapper element.
export default function SmoothScroll({ paused = false, children }) {
    const reduced = useReducedMotion();
    const finePointer = useMediaQuery(FINE_POINTER);
    const tier = usePerformanceTier();
    const enabled = !reduced && finePointer && tier === 'full';
    const lenis = useLenisInstance();

    useEffect(() => {
        if (!enabled) {
            return undefined;
        }
        let instance = null;
        let cancelled = false;
        import('lenis').then(({ default: Lenis }) => {
            if (cancelled) {
                return;
            }
            instance = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1, allowNestedScroll: true, stopInertiaOnNavigate: true, autoRaf: true });
            setLenis(instance);
        });
        return () => {
            cancelled = true;
            instance?.destroy();
            setLenis(null);
        };
    }, [enabled]);

    useEffect(() => {
        if (!lenis) {
            return;
        }
        if (paused) {
            lenis.stop();
        } else {
            lenis.start();
        }
    }, [lenis, paused]);

    return children;
}
