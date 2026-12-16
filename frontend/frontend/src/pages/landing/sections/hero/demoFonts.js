import { FONTS } from '../../../../assets/shared/fonts';

// Fonts of the template presets in the hero demo. The landing already loads
// Instrument Serif, Onest and Bricolage Grotesque; any other family is loaded
// the first time a preset that uses it is shown, as a small subset (Google
// Fonts `text=`) with only the letters the demo can contain.
const loaded = new Set(['Instrument Serif', 'Onest', 'Bricolage Grotesque']);

const TEXT = 'AĄBCĆDEĘFGHIJKLŁMNŃOÓPQRSŚTUVWXYZŹŻaąbcćdeęfghijklłmnńoópqrsśtuvwxyzźż0123456789 .,:;!?&·-–+()/@%\'"';

// `pairs` are "Heading font|Body font" strings, one per preset on show.
export function loadDemoFonts(pairs) {
    const families = pairs
        .flatMap((pair) => pair.split('|'))
        .filter((name, index, all) => all.indexOf(name) === index && !loaded.has(name));
    const queries = families
        .map((name) => FONTS.find((font) => font.name === name)?.query)
        .filter(Boolean);
    if (queries.length === 0) {
        return;
    }
    families.forEach((name) => loaded.add(name));
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?${queries.map((query) => `family=${query}`).join('&')}&display=swap&text=${encodeURIComponent(TEXT)}`;
    document.head.appendChild(link);
}
