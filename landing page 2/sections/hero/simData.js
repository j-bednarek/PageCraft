import { templateImage } from '@app/pages/templates/assets';

// Content and styles come from the real template definitions
// (frontend/frontend/src/pages/templates/*/definition.js), trimmed to what
// fits in the demo window. Theme keys match themeAttributes() in themeOptions.js.

export const SIM_TEMPLATES = [
    {
        key: 'bistro',
        label: 'Bistro',
        editorKey: 'bistro',
        name: 'Bistro Pod Lipą',
        presets: [
            { name: 'Brick', theme: { primaryColor: '#9c3d2e', backgroundColor: '#fbf7f2', textColor: '#2b211c', font: 'Outfit', headingFont: 'Playfair Display', radius: 'soft' } },
            { name: 'Olive grove', theme: { primaryColor: '#5b6b2f', backgroundColor: '#f6f3e8', textColor: '#23261b', font: 'Manrope', headingFont: 'Fraunces', radius: 'round' } },
            { name: 'Evening', theme: { primaryColor: '#e0a458', backgroundColor: '#1c1714', textColor: '#f3e9dc', font: 'Outfit', headingFont: 'DM Serif Display', radius: 'soft' } },
            { name: 'Blue tile', theme: { primaryColor: '#1f4e8c', backgroundColor: '#f7f7f2', textColor: '#1b2330', font: 'Inter', headingFont: 'Cormorant Garamond', radius: 'sharp' } },
        ],
        content: {
            links: ['Menu', 'Gdzie jesteśmy'],
            tagline: 'Kuchnia sezonowa w centrum Łodzi',
            button: 'Zarezerwuj stolik',
            aboutHeading: 'Nasza kuchnia',
            about: 'Gotujemy z produktów od lokalnych dostawców, dlatego karta zmienia się razem z porami roku.',
            menuHeading: 'Menu',
            menu: [
                ['Żurek na zakwasie', '24 zł'],
                ['Pierogi ruskie', '32 zł'],
                ['Policzki wołowe', '58 zł'],
                ['Sernik baskijski', '22 zł'],
            ],
        },
    },
    {
        key: 'portfolio',
        label: 'Portfolio',
        editorKey: 'portfolio_minimal',
        name: 'Julia Kowalska',
        presets: [
            { name: 'Paper and copper', theme: { primaryColor: '#b15f2c', backgroundColor: '#f3f2ee', textColor: '#16212f', font: 'Onest', headingFont: 'Instrument Serif', radius: 'soft' } },
            { name: 'Monochrome', theme: { primaryColor: '#2b2b2b', backgroundColor: '#ffffff', textColor: '#111111', font: 'Inter', headingFont: 'DM Serif Display', radius: 'sharp' } },
            { name: 'Midnight ink', theme: { primaryColor: '#8fb3ff', backgroundColor: '#0f1420', textColor: '#e6e9f0', font: 'Onest', headingFont: 'Space Grotesk', radius: 'soft' } },
            { name: 'Sage', theme: { primaryColor: '#4f6f52', backgroundColor: '#f1f2ea', textColor: '#1f2a22', font: 'Manrope', headingFont: 'Cormorant Garamond', radius: 'round' } },
        ],
        content: {
            links: ['O mnie', 'Projekty', 'Kontakt'],
            eyebrow: 'Frontend Developer, Łódź',
            intro: 'Projektuję i buduję szybkie, dostępne strony oraz aplikacje internetowe.',
            button: 'Zobacz projekty',
            portrait: templateImage('portfolio_minimal/portrait.webp'),
            projectsHeading: 'Wybrane projekty',
            projects: [
                { title: 'Bistro Pod Lipą', meta: 'Strona restauracji', image: '/thumbnails/bistro.webp' },
                { title: 'Studio Fryzur Lena', meta: 'Wizytówka salonu', image: '/thumbnails/local_business.webp' },
                { title: 'Anna & Michał', meta: 'Zaproszenie ślubne', image: '/thumbnails/event_invite.webp' },
            ],
        },
    },
    {
        key: 'event',
        label: 'Event',
        editorKey: 'event_invite',
        name: 'Anna & Michał',
        presets: [
            { name: 'Forest', theme: { primaryColor: '#2f5d50', backgroundColor: '#f7f5f0', textColor: '#1e2a26', font: 'Onest', headingFont: 'Instrument Serif', radius: 'soft' } },
            { name: 'Blush', theme: { primaryColor: '#a5536d', backgroundColor: '#fbf4f3', textColor: '#3a2328', font: 'Manrope', headingFont: 'Cormorant Garamond', radius: 'round' } },
            { name: 'Navy and gold', theme: { primaryColor: '#c9a24a', backgroundColor: '#13203a', textColor: '#f3eee2', font: 'Onest', headingFont: 'DM Serif Display', radius: 'soft' } },
            { name: 'Lavender', theme: { primaryColor: '#6d5a9e', backgroundColor: '#f6f3fa', textColor: '#251f33', font: 'Outfit', headingFont: 'Fraunces', radius: 'round' } },
        ],
        content: {
            links: ['Plan dnia', 'Jak dojechać', 'Potwierdź obecność'],
            eyebrow: 'Zapraszamy na nasz ślub',
            date: '12 czerwca 2027, godz. 15:00',
            place: 'Dworek Pod Dębami',
            scheduleHeading: 'Plan dnia',
            schedule: [
                ['15:00', 'Ceremonia'],
                ['16:00', 'Życzenia i zdjęcia'],
                ['17:00', 'Obiad'],
                ['19:00', 'Pierwszy taniec'],
            ],
            button: 'Potwierdź obecność',
        },
    },
];

// Every family the presets use. Instrument Serif and Onest are already loaded by the app.
export const PRESET_FONTS = [
    'Playfair+Display:wght@600',
    'Fraunces:wght@600',
    'DM+Serif+Display',
    'Cormorant+Garamond:wght@600',
    'Space+Grotesk:wght@500;600',
    'Outfit:wght@400;600',
    'Manrope:wght@400;600',
    'Inter:wght@400;600',
];

function collectText(value, out) {
    if (typeof value === 'string') {
        out.push(value);
    } else if (Array.isArray(value)) {
        value.forEach((item) => collectText(item, out));
    } else if (value && typeof value === 'object') {
        Object.entries(value).forEach(([key, item]) => {
            if (key !== 'image' && key !== 'portrait') {
                collectText(item, out);
            }
        });
    }
    return out;
}

// Characters the fonts must cover: all demo copy plus anything a visitor may type.
export const FONT_TEXT = (() => {
    const copy = collectText(SIM_TEMPLATES.map((template) => [template.name, template.content]), []).join('');
    const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ąćęłńóśźżĄĆĘŁŃÓŚŹŻ &.,:;!?-–\'"()@/';
    return Array.from(new Set(`${copy}${alphabet}`)).sort().join('');
})();
