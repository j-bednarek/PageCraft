import { useEffect, useState } from 'react';
import { applyTheme, currentTheme, savedTheme } from './theme';

export default function useTheme() {
    const [theme, setTheme] = useState(currentTheme);

    useEffect(() => {
        const sync = () => setTheme(currentTheme());
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const followSystem = (event) => {
            if (!savedTheme()) {
                applyTheme(event.matches ? 'dark' : 'light', false);
            }
        };
        window.addEventListener('lp-palette', sync);
        media.addEventListener('change', followSystem);
        return () => {
            window.removeEventListener('lp-palette', sync);
            media.removeEventListener('change', followSystem);
        };
    }, []);

    const toggle = () => applyTheme(theme === 'dark' ? 'light' : 'dark');

    return [theme, toggle];
}
