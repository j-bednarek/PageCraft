import { useSyncExternalStore } from 'react';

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
