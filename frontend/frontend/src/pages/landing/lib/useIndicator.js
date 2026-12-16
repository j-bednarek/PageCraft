import { useLayoutEffect } from 'react';

// Places a sliding indicator (a pill or a dot) on the active item of a group.
// It writes the item's box into CSS variables on the container
// (--ind-x, --ind-y, --ind-w, --ind-h, --ind-o) and CSS does the gliding.
// This replaces Motion's layoutId, so the landing only needs Motion's small
// domAnimation feature set. The container must be position: relative.
export default function useIndicator(containerRef, activeIndex, selector) {
    useLayoutEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return undefined;
        }

        function place() {
            const item = container.querySelectorAll(selector)[activeIndex];
            if (!item) {
                container.style.setProperty('--ind-o', '0');
                return;
            }
            container.style.setProperty('--ind-x', `${item.offsetLeft}px`);
            container.style.setProperty('--ind-y', `${item.offsetTop}px`);
            container.style.setProperty('--ind-w', `${item.offsetWidth}px`);
            container.style.setProperty('--ind-h', `${item.offsetHeight}px`);
            container.style.setProperty('--ind-o', '1');
        }

        place();
        // Transitions switch on after the first placement, so the indicator
        // does not slide in from the corner when the page loads.
        const frame = requestAnimationFrame(() => {
            container.dataset.indReady = 'true';
        });
        const observer = new ResizeObserver(place);
        observer.observe(container);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    }, [containerRef, activeIndex, selector]);
}
