import PortfolioMinimal from './PortfolioMinimal';
import cssText from './portfolioMinimal.module.css?inline';
import { templateImage } from '../assets';

export default {
    key: 'portfolio_minimal',
    name: 'Portfolio Minimal',
    category: 'portfolio',
    version: 2,
    component: PortfolioMinimal,
    css: cssText,

    presets: [
        { name: 'Paper and copper', theme: { primaryColor: '#b15f2c', backgroundColor: '#f3f2ee', textColor: '#16212f', font: 'Onest', headingFont: 'Instrument Serif', radius: 'soft' } },
        { name: 'Monochrome', theme: { primaryColor: '#2b2b2b', backgroundColor: '#ffffff', textColor: '#111111', font: 'Inter', headingFont: 'DM Serif Display', radius: 'sharp' } },
        { name: 'Midnight ink', theme: { primaryColor: '#8fb3ff', backgroundColor: '#0f1420', textColor: '#e6e9f0', font: 'Onest', headingFont: 'Space Grotesk', radius: 'soft' } },
        { name: 'Sage', theme: { primaryColor: '#4f6f52', backgroundColor: '#f1f2ea', textColor: '#1f2a22', font: 'Manrope', headingFont: 'Cormorant Garamond', radius: 'round' } },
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
        { section: 'Theme', path: 'theme.primaryColor',    type: 'color', label: 'Accent color' },
        { section: 'Theme', path: 'theme.backgroundColor', type: 'color', label: 'Background' },
        { section: 'Theme', path: 'theme.textColor',       type: 'color', label: 'Text color' },
        { section: 'Theme', path: 'theme.headingFont',     type: 'font',  label: 'Heading font' },
        { section: 'Theme', path: 'theme.font',            type: 'font',  label: 'Body font' },

        { section: 'Hero', path: 'hero.eyebrow',    type: 'text',       label: 'Tagline' },
        { section: 'Hero', path: 'hero.title',      type: 'styledText', label: 'Your name' },
        { section: 'Hero', path: 'hero.intro',      type: 'textarea',   label: 'Intro' },
        { section: 'Hero', path: 'hero.image',      type: 'image',      label: 'Photo' },
        { section: 'Hero', path: 'hero.buttonText', type: 'text',       label: 'Button text' },
        { section: 'Hero', path: 'hero.buttonUrl',  type: 'url',        label: 'Button link' },

        { section: 'About me', path: 'about.heading', type: 'styledText', label: 'Heading' },
        { section: 'About me', path: 'about.text',    type: 'textarea',   label: 'Text' },

        { section: 'Projects', path: 'projects.heading', type: 'text', label: 'Heading' },
        {
            section: 'Projects',
            path: 'projects.items',
            type: 'list',
            label: 'Projects',
            itemLabel: 'Project',
            itemFields: [
                { key: 'title', label: 'Title', type: 'text' },
                { key: 'meta', label: 'Type and year', type: 'text' },
                { key: 'description', label: 'Short description', type: 'textarea' },
                { key: 'image', label: 'Image', type: 'image' },
                { key: 'url', label: 'Link', type: 'url' },
            ],
        },

        { section: 'Contact', path: 'contact.heading', type: 'text',     label: 'Heading' },
        { section: 'Contact', path: 'contact.text',    type: 'textarea', label: 'Text' },
        { section: 'Contact', path: 'contact.email',   type: 'email',    label: 'Email' },

        { section: 'Social media', path: 'socials', type: 'links', label: 'Links' },
    ],
};
