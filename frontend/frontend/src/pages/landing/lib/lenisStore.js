import { useSyncExternalStore } from 'react';

// Holds the Lenis instance once it has been loaded, so any component can use
// it without a provider around the page (which would remount the page when
// Lenis is switched on or off).
let lenis = null;
const listeners = new Set();

export function setLenis(instance) {
    lenis = instance;
    listeners.forEach((listener) => listener());
}

function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function useLenisInstance() {
    return useSyncExternalStore(subscribe, () => lenis, () => null);
}
