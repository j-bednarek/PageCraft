import { useLayoutEffect } from 'react';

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
