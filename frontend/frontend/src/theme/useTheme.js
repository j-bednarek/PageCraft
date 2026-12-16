import { useCallback, useEffect, useState } from 'react';
import { PALETTES, applyPalette, currentPalette, schemeOf, toggleTheme } from './theme';

export function usePalette() {
    const [palette, setPaletteState] = useState(currentPalette);

    useEffect(() => {
        const sync = () => setPaletteState(currentPalette());
        window.addEventListener('lp-palette', sync);
        return () => window.removeEventListener('lp-palette', sync);
    }, []);

    const setPalette = useCallback((id, origin) => applyPalette(id, { origin }), []);
    const toggle = useCallback((origin) => toggleTheme(origin), []);

    return { palette, theme: schemeOf(palette), palettes: PALETTES, setPalette, toggleTheme: toggle };
}

// Older components only need to know whether the page is light or dark.
export default function useTheme() {
    const { theme, toggleTheme: toggle } = usePalette();
    return [theme, toggle];
}
