import { useEffect } from 'react';
import { FONT_TEXT, PRESET_FONTS } from './simData';

const LINK_ID = 'lx-template-fonts';

// Loads the template typefaces once the browser is idle, subset to the
// characters the demo can show (Google Fonts `text=`), so they cost a few KB.
export default function useTemplateFonts() {
    useEffect(() => {
        if (document.getElementById(LINK_ID)) {
            return undefined;
        }
        const families = PRESET_FONTS.map((family) => `family=${family}`).join('&');
        const href = `https://fonts.googleapis.com/css2?${families}&display=swap&text=${encodeURIComponent(FONT_TEXT)}`;

        function inject() {
            if (document.getElementById(LINK_ID)) {
                return;
            }
            const link = document.createElement('link');
            link.id = LINK_ID;
            link.rel = 'stylesheet';
            link.href = href;
            document.head.appendChild(link);
        }

        if ('requestIdleCallback' in window) {
            const id = window.requestIdleCallback(inject, { timeout: 1500 });
            return () => window.cancelIdleCallback(id);
        }
        const timer = setTimeout(inject, 600);
        return () => clearTimeout(timer);
    }, []);
}
