import { FONTS } from '../../../../assets/shared/fonts';

const loaded = new Set(['Instrument Serif', 'Onest', 'Bricolage Grotesque']);

const TEXT = 'AĄBCĆDEĘFGHIJKLŁMNŃOÓPQRSŚTUVWXYZŹŻaąbcćdeęfghijklłmnńoópqrsśtuvwxyzźż0123456789 .,:;!?&·-–+()/@%\'"';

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
