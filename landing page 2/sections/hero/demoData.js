// Example pages made only for the hero demo. They are not copies of the real
// templates: the art is drawn in CSS and the fonts are the ones the landing
// already loads, so the demo downloads nothing extra. Every style has a light
// and a dark version that follows the landing's theme.
//
// `editorKey` is the real template closest to each example; the ticket after
// publishing opens the editor with it (/editor/new/:templateKey).

export const FONT_STACKS = {
    serif: "'Instrument Serif', Georgia, serif",
    grotesk: "'Bricolage Grotesque', 'Onest', system-ui, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, monospace",
};

export const DEMOS = [
    {
        key: 'bakery',
        label: 'Bakery',
        editorKey: 'bistro',
        name: 'Piekarnia Zakwas',
        styles: [
            {
                name: 'Rye',
                heading: 'serif',
                radius: 1,
                light: { bg: '#f7efe3', ink: '#2a1d14', accent: '#b4532a', soft: '#ead9c3' },
                dark: { bg: '#1b1410', ink: '#f3e6d6', accent: '#e8925a', soft: '#2e231b' },
            },
            {
                name: 'Oven',
                heading: 'grotesk',
                radius: 0.4,
                light: { bg: '#fdf6ee', ink: '#1f1a17', accent: '#d2452a', soft: '#f6dccd' },
                dark: { bg: '#141110', ink: '#f6eee6', accent: '#ff6b3d', soft: '#2a1d17' },
            },
            {
                name: 'Market',
                heading: 'mono',
                radius: 1.6,
                light: { bg: '#eef1e6', ink: '#1e2419', accent: '#4f6b2c', soft: '#dde4cf' },
                dark: { bg: '#11150e', ink: '#e7eedb', accent: '#a7c66d', soft: '#1f2718' },
            },
        ],
        content: {
            links: ['Pieczywo', 'Godziny', 'Kontakt'],
            tagline: 'Chleb na zakwasie, pieczony co rano',
            button: 'Zamów na jutro',
            menuHeading: 'Dziś w piecu',
            menu: [
                ['Żytni razowy', '14 zł'],
                ['Pszenny z ziołami', '16 zł'],
                ['Bułki maślane', '3 zł'],
                ['Drożdżówka z serem', '7 zł'],
            ],
            hours: 'Pon–sob 7:00–15:00',
            address: 'ul. Wschodnia 12, Łódź',
        },
    },
    {
        key: 'portfolio',
        label: 'Portfolio',
        editorKey: 'portfolio_minimal',
        name: 'Ola Nowicka',
        styles: [
            {
                name: 'Ink',
                heading: 'grotesk',
                radius: 0.6,
                light: { bg: '#f4f2ee', ink: '#151515', accent: '#e2483d', soft: '#e7e3dc' },
                dark: { bg: '#121212', ink: '#f1efe9', accent: '#ff5a4e', soft: '#232220' },
            },
            {
                name: 'Gallery',
                heading: 'serif',
                radius: 1.2,
                light: { bg: '#f6f4fb', ink: '#1d1b2e', accent: '#4a3ec4', soft: '#e6e2f5' },
                dark: { bg: '#0f0e1a', ink: '#ecebf8', accent: '#9d93ff', soft: '#1f1c33' },
            },
            {
                name: 'Sketch',
                heading: 'mono',
                radius: 0,
                light: { bg: '#fffdf5', ink: '#1f1f1f', accent: '#1f7a6d', soft: '#efeadb' },
                dark: { bg: '#101413', ink: '#e8efec', accent: '#5fd0bd', soft: '#1c2321' },
            },
        ],
        content: {
            links: ['Prace', 'O mnie', 'Kontakt'],
            role: 'Ilustratorka, Łódź',
            intro: 'Rysuję okładki, plakaty i etykiety dla małych marek.',
            button: 'Zobacz prace',
            worksHeading: 'Ostatnie prace',
            works: [
                { title: 'Okładka płyty', art: 'record' },
                { title: 'Plakat festiwalu', art: 'poster' },
                { title: 'Etykiety kawy', art: 'labels' },
            ],
        },
    },
    {
        key: 'event',
        label: 'Event',
        editorKey: 'event_invite',
        name: 'Koncert w ogrodzie',
        styles: [
            {
                name: 'Garden',
                heading: 'serif',
                radius: 1.2,
                light: { bg: '#f1f4ec', ink: '#1b2a1e', accent: '#2f7d4f', soft: '#dfe8d6' },
                dark: { bg: '#0e1610', ink: '#e4efe5', accent: '#62c58b', soft: '#1a281d' },
            },
            {
                name: 'Night',
                heading: 'grotesk',
                radius: 0.5,
                light: { bg: '#fbf2f8', ink: '#2a1230', accent: '#c2187a', soft: '#f2dceb' },
                dark: { bg: '#140a18', ink: '#f6e8f3', accent: '#ff4fb8', soft: '#28132f' },
            },
            {
                name: 'Gold',
                heading: 'mono',
                radius: 0,
                light: { bg: '#f8f5ee', ink: '#22201b', accent: '#a87b1d', soft: '#ece5d3' },
                dark: { bg: '#12110d', ink: '#f2ecdd', accent: '#e3b448', soft: '#24211a' },
            },
        ],
        content: {
            links: ['Program', 'Dojazd', 'Zapisy'],
            eyebrow: 'Lato w parku, wieczór trzeci',
            day: '14',
            month: 'czerwca',
            time: '19:00',
            place: 'Park Źródliska, Łódź',
            scheduleHeading: 'Program',
            schedule: [
                ['19:00', 'Otwarcie bram'],
                ['19:30', 'Kwartet smyczkowy'],
                ['21:00', 'Jazz pod gwiazdami'],
            ],
            button: 'Zapisz się',
        },
    },
];
