export const FONTS = [
    { name: 'Onest', stack: "'Onest', system-ui, sans-serif", query: 'Onest:wght@400;500;600;700' },
    { name: 'Instrument Serif', stack: "'Instrument Serif', Georgia, serif", query: 'Instrument+Serif:ital@0;1' },
    { name: 'Inter', stack: "'Inter', system-ui, sans-serif", query: 'Inter:wght@400;500;600;700' },
    { name: 'Outfit', stack: "'Outfit', system-ui, sans-serif", query: 'Outfit:wght@400;500;600;700' },
    { name: 'Space Grotesk', stack: "'Space Grotesk', system-ui, sans-serif", query: 'Space+Grotesk:wght@400;500;700' },
    { name: 'Playfair Display', stack: "'Playfair Display', Georgia, serif", query: 'Playfair+Display:wght@400;600;700' },
    { name: 'DM Mono', stack: "'DM Mono', ui-monospace, monospace", query: 'DM+Mono:wght@400;500' },
    { name: 'Manrope', stack: "'Manrope', system-ui, sans-serif", query: 'Manrope:wght@400;500;600;700' },
    { name: 'Bricolage Grotesque', stack: "'Bricolage Grotesque', system-ui, sans-serif", query: 'Bricolage+Grotesque:wght@400;500;600;700' },
    { name: 'Fraunces', stack: "'Fraunces', Georgia, serif", query: 'Fraunces:wght@400;500;600;700' },
    { name: 'DM Serif Display', stack: "'DM Serif Display', Georgia, serif", query: 'DM+Serif+Display' },
    { name: 'Cormorant Garamond', stack: "'Cormorant Garamond', Georgia, serif", query: 'Cormorant+Garamond:wght@400;500;600;700' },
];

export const GOOGLE_FONTS_URL =
    'https://fonts.googleapis.com/css2?' +
    FONTS.map((font) => `family=${font.query}`).join('&') +
    '&display=swap';

export function getFontFamily(fontName) {
    const font = FONTS.find((oneFont) => oneFont.name === fontName);
    return font ? font.stack : undefined;
}
