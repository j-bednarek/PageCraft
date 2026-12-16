import { useCallback, useEffect, useState } from 'react';
import { currentPalette, schemeOf, toggleTheme } from './theme';

export function usePalette() {
    const [palette, setPaletteState] = useState(currentPalette);

    useEffect(() => {
        const sync = () => setPaletteState(currentPalette());
        window.addEventListener('lp-palette', sync);
        return () => window.removeEventListener('lp-palette', sync);
    }, []);

    const toggle = useCallback((origin) => toggleTheme(origin), []);

    return { palette, theme: schemeOf(palette), toggleTheme: toggle };
}

export default function useTheme() {
    const { theme, toggleTheme: toggle } = usePalette();
    return [theme, toggle];
}
