import { useEffect } from 'react';
import { useReducedMotion } from 'motion/react';
import useMediaQuery, { FINE_POINTER } from './useMediaQuery';
import { usePerformanceTier } from './performance';
import { setLenis, useLenisInstance } from './lenisStore';
import 'lenis/dist/lenis.css';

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
