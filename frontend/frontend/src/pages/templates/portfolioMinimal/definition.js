import PortfolioMinimal from './PortfolioMinimal';
import templateCss from './portfolioMinimal.module.css?inline';
import { templateImage } from '../assets';

export default {
    key: 'portfolio_minimal',
    name: 'Portfolio Minimal',
    category: 'portfolio',
    component: PortfolioMinimal,
    css: templateCss,

    presets: [
        { name: 'Papier i miedź', theme: { primaryColor: '#b15f2c', backgroundColor: '#f3f2ee', textColor: '#16212f', font: 'Onest', headingFont: 'Instrument Serif', radius: 'soft' } },
        { name: 'Monochromatyczny', theme: { primaryColor: '#2b2b2b', backgroundColor: '#ffffff', textColor: '#111111', font: 'Inter', headingFont: 'DM Serif Display', radius: 'sharp' } },
        { name: 'Nocny atrament', theme: { primaryColor: '#8fb3ff', backgroundColor: '#0f1420', textColor: '#e6e9f0', font: 'Onest', headingFont: 'Space Grotesk', radius: 'soft' } },
        { name: 'Szałwia', theme: { primaryColor: '#4f6f52', backgroundColor: '#f1f2ea', textColor: '#1f2a22', font: 'Manrope', headingFont: 'Cormorant Garamond', radius: 'round' } },
    ],

    defaultContent: {
        theme: {
            primaryColor: '#2b2b2b',
            backgroundColor: '#ffffff',
            textColor: '#111111',
            font: 'Inter',
            headingFont: 'DM Serif Display',
            radius: 'sharp',
            motion: 'none',
        },
        hero: {
            eyebrow: 'Frontend Developer · Łódź',
            title: { text: 'Julia Kowalska', font: null, color: null },
            intro: 'Projektuję i buduję szybkie, dostępne strony oraz aplikacje internetowe. Lubię prosty kod, czytelne interfejsy i dopracowane detale.',
            image: templateImage('portfolio_minimal/portrait.webp'),
            buttonText: 'Zobacz projekty',
            buttonUrl: 'https://github.com',
        },
        about: {
            heading: { text: 'O mnie', font: null, color: null },
            text: 'Od trzech lat tworzę interfejsy w React i TypeScript. Pracowałam przy sklepach internetowych, panelach administracyjnych i stronach dla małych firm. Najbardziej lubię momenty, w których projekt z makiety zaczyna naprawdę działać.',
        },
        projects: {
            heading: 'Wybrane projekty',
            items: [
                {
                    title: 'Bistro Pod Lipą',
                    meta: 'Strona restauracji · 2026',
                    description: 'Sezonowe menu, galeria i rezerwacja stolika jednym telefonem. Strona ładuje się w niecałą sekundę także na komórce.',
                    image: templateImage('portfolio_minimal/projekt-bistro.webp'),
                    url: 'https://example.com',
                },
                {
                    title: 'Studio Fryzur Lena',
                    meta: 'Wizytówka salonu · 2026',
                    description: 'Cennik usług, godziny otwarcia i szybki kontakt. Ciemny motyw ze złotym akcentem, dopasowany do wnętrza salonu.',
                    image: templateImage('portfolio_minimal/projekt-salon.webp'),
                    url: 'https://example.com',
                },
                {
                    title: 'Anna & Michał',
                    meta: 'Zaproszenie ślubne online · 2027',
                    description: 'Plan dnia, dojazd i potwierdzanie obecności w jednym linku. Goście nie muszą szukać papierowego zaproszenia.',
                    image: templateImage('portfolio_minimal/projekt-wesele.webp'),
                    url: 'https://example.com',
                },
            ],
        },
        contact: {
            heading: 'Porozmawiajmy',
            text: 'Masz pomysł na projekt albo szukasz kogoś do zespołu? Napisz — odpowiadam zwykle w ciągu jednego dnia.',
            email: 'julia.kowalska@example.com',
        },
        socials: [
            { name: 'GitHub', url: 'https://github.com' },
            { name: 'LinkedIn', url: 'https://linkedin.com' },
            { name: 'Instagram', url: 'https://instagram.com' },
        ],
    },

    fields: [
        { section: 'Motyw', path: 'theme.primaryColor',    type: 'color', label: 'Kolor akcentu' },
        { section: 'Motyw', path: 'theme.backgroundColor', type: 'color', label: 'Tło' },
        { section: 'Motyw', path: 'theme.textColor',       type: 'color', label: 'Kolor tekstu' },
        { section: 'Motyw', path: 'theme.headingFont',     type: 'font',  label: 'Czcionka nagłówków' },
        { section: 'Motyw', path: 'theme.font',            type: 'font',  label: 'Czcionka tekstu' },

        { section: 'Sekcja główna', path: 'hero.eyebrow',    type: 'text',       label: 'Podtytuł' },
        { section: 'Sekcja główna', path: 'hero.title',      type: 'styledText', label: 'Imię i nazwisko' },
        { section: 'Sekcja główna', path: 'hero.intro',      type: 'textarea',   label: 'Wstęp' },
        { section: 'Sekcja główna', path: 'hero.image',      type: 'image',      label: 'Zdjęcie' },
        { section: 'Sekcja główna', path: 'hero.buttonText', type: 'text',       label: 'Tekst przycisku' },
        { section: 'Sekcja główna', path: 'hero.buttonUrl',  type: 'url',        label: 'Link przycisku' },

        { section: 'O mnie', path: 'about.heading', type: 'styledText', label: 'Nagłówek' },
        { section: 'O mnie', path: 'about.text',    type: 'textarea',   label: 'Tekst' },

        { section: 'Projekty', path: 'projects.heading', type: 'text', label: 'Nagłówek' },
        {
            section: 'Projekty',
            path: 'projects.items',
            type: 'list',
            label: 'Projekty',
            itemLabel: 'Projekt',
            addLabel: 'Dodaj projekt',
            itemFields: [
                { key: 'title', label: 'Tytuł', type: 'text' },
                { key: 'meta', label: 'Rodzaj i rok', type: 'text' },
                { key: 'description', label: 'Krótki opis', type: 'textarea' },
                { key: 'image', label: 'Obrazek', type: 'image' },
                { key: 'url', label: 'Link', type: 'url' },
            ],
        },

        { section: 'Kontakt', path: 'contact.heading', type: 'text',     label: 'Nagłówek' },
        { section: 'Kontakt', path: 'contact.text',    type: 'textarea', label: 'Tekst' },
        { section: 'Kontakt', path: 'contact.email',   type: 'email',    label: 'E-mail' },

        { section: 'Media społecznościowe', path: 'socials', type: 'links', label: 'Linki' },
    ],
};
