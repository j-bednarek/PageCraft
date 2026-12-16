import { useCallback, useEffect, useState } from 'react';
import { currentPalette, schemeOf, toggleTheme } from './theme';

// The current palette ('ember' or 'harvest') and its scheme ('dark' or
// 'light'). Components re-render when the theme switch changes it.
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

// Components that only need to know whether the page is light or dark.
export default function useTheme() {
    const { theme, toggleTheme: toggle } = usePalette();
    return [theme, toggle];
}
