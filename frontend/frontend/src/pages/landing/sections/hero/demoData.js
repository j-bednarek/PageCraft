import { templateImage } from '../../../templates/assets';

// The hero demo shows three of PageCraft's real templates, trimmed to what
// fits in the demo window. Texts, colours, fonts and corner styles come from
// their definitions (src/pages/templates/*/definition.js); each example has
// three of its presets. Until one is picked, an example starts with
// `lightStyle` (the first preset if not set) on the light landing theme and
// `darkStyle` on the dark one. Portfolio starts in Monochrome in both, the
// template's own default look.
//
// `editorKey` opens the same template in the editor (/editor/new/:templateKey).

export const DEMOS = [
    {
        key: 'portfolio',
        label: 'Portfolio',
        editorKey: 'portfolio_minimal',
        name: 'Julia Kowalska',
        lightStyle: 1,
        darkStyle: 1,
        styles: [
            { name: 'Paper and copper', theme: { primaryColor: '#b15f2c', backgroundColor: '#f3f2ee', textColor: '#16212f', font: 'Onest', headingFont: 'Instrument Serif', radius: 'soft' } },
            { name: 'Monochrome', theme: { primaryColor: '#2b2b2b', backgroundColor: '#ffffff', textColor: '#111111', font: 'Inter', headingFont: 'DM Serif Display', radius: 'sharp' } },
            { name: 'Midnight ink', theme: { primaryColor: '#8fb3ff', backgroundColor: '#0f1420', textColor: '#e6e9f0', font: 'Onest', headingFont: 'Space Grotesk', radius: 'soft' } },
        ],
        content: {
            links: ['O mnie', 'Wybrane projekty', 'Porozmawiajmy'],
            eyebrow: 'Frontend Developer · Łódź',
            intro: 'Projektuję i buduję szybkie, dostępne strony oraz aplikacje internetowe.',
            buttons: ['Zobacz projekty', 'Porozmawiajmy'],
            portrait: templateImage('portfolio_minimal/portrait.webp'),
            projectsHeading: 'Wybrane projekty',
            projects: [
                { title: 'Bistro Pod Lipą', image: '/thumbnails/bistro.webp' },
                { title: 'Studio Fryzur Lena', image: '/thumbnails/local_business.webp' },
                { title: 'Anna & Michał', image: '/thumbnails/event_invite.webp' },
            ],
        },
    },
    {
        key: 'bistro',
        label: 'Bistro',
        editorKey: 'bistro',
        name: 'Bistro Pod Lipą',
        darkStyle: 2,
        styles: [
            { name: 'Brick', theme: { primaryColor: '#9c3d2e', backgroundColor: '#fbf7f2', textColor: '#2b211c', font: 'Outfit', headingFont: 'Playfair Display', radius: 'soft' } },
            { name: 'Olive grove', theme: { primaryColor: '#5b6b2f', backgroundColor: '#f6f3e8', textColor: '#23261b', font: 'Manrope', headingFont: 'Fraunces', radius: 'round' } },
            { name: 'Evening', theme: { primaryColor: '#e0a458', backgroundColor: '#1c1714', textColor: '#f3e9dc', font: 'Outfit', headingFont: 'DM Serif Display', radius: 'soft' } },
        ],
        content: {
            links: ['Menu', 'Gdzie jesteśmy'],
            tagline: 'Kuchnia sezonowa w centrum Łodzi',
            button: 'Zarezerwuj stolik',
            image: templateImage('bistro/hero.webp'),
            aboutHeading: 'Nasza kuchnia',
            about: 'Gotujemy z produktów od lokalnych dostawców, dlatego karta zmienia się razem z porami roku.',
        },
    },
    {
        key: 'business',
        label: 'Local business',
        editorKey: 'local_business',
        name: 'Studio Fryzur Lena',
        darkStyle: 2,
        styles: [
            { name: 'Fresh mint', theme: { primaryColor: '#1f6f5c', backgroundColor: '#ffffff', textColor: '#18222d', font: 'Inter', headingFont: 'Outfit', radius: 'soft' } },
            { name: 'Powder rose', theme: { primaryColor: '#b4566f', backgroundColor: '#fdf7f6', textColor: '#2a1d22', font: 'Manrope', headingFont: 'Fraunces', radius: 'round' } },
            { name: 'Graphite gold', theme: { primaryColor: '#e2b64a', backgroundColor: '#17191c', textColor: '#eef0f2', font: 'Inter', headingFont: 'Bricolage Grotesque', radius: 'soft' } },
        ],
        content: {
            links: ['Usługi', 'Godziny', 'Kontakt'],
            phone: '+48 600 123 456',
            tagline: 'Fryzjer damski i męski · Łódź, Bałuty',
            intro: 'Strzyżenie, koloryzacja i pielęgnacja włosów w spokojnej atmosferze.',
            buttons: ['Zadzwoń i umów wizytę', 'Usługi i cennik'],
            image: templateImage('local_business/hero.webp'),
            servicesHeading: 'Usługi i cennik',
            services: [
                ['Strzyżenie damskie', 'Mycie, strzyżenie i modelowanie', 'od 90 zł'],
                ['Strzyżenie męskie', 'Maszynka i nożyczki, mycie w cenie', '60 zł'],
            ],
        },
    },
];

// The preset a page shows: the one picked in the demo, otherwise the
// example's starting preset for the current landing theme.
export function styleIndex(demo, picked, mode) {
    if (picked !== null) {
        return picked;
    }
    return mode === 'dark' ? demo.darkStyle : (demo.lightStyle ?? 0);
}
