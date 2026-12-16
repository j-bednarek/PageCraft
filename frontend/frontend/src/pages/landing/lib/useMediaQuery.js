import { useCallback, useSyncExternalStore } from 'react';

export default function useMediaQuery(query) {
    const subscribe = useCallback((notify) => {
        const media = window.matchMedia(query);
        media.addEventListener('change', notify);
        return () => media.removeEventListener('change', notify);
    }, [query]);

    return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

export const FINE_POINTER = '(hover: hover) and (pointer: fine)';
export const WIDE = '(min-width: 960px)';
// Phones: sections show less detail.
export const COMPACT = '(max-width: 760px)';
