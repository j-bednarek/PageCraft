import { useEffect } from 'react';
import { ReactLenis, useLenis } from 'lenis/react';
import { useReducedMotion } from 'motion/react';
import 'lenis/dist/lenis.css';

function PauseWhen({ paused }) {
    const lenis = useLenis();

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

    return null;
}

// Lenis drives the window scroll, so native scroll events, position: sticky and
// Motion's useScroll keep working. With reduced motion the page scrolls natively.
export default function SmoothScroll({ paused = false, children }) {
    const reduced = useReducedMotion();

    if (reduced) {
        return children;
    }

    return (
        <ReactLenis
            root
            options={{ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1, allowNestedScroll: true, stopInertiaOnNavigate: true, autoRaf: true }}
        >
            <PauseWhen paused={paused} />
            {children}
        </ReactLenis>
    );
}
