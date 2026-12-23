import Bistro from './Bistro';
import templateCss from './bistro.module.css?inline';
import { templateImage } from '../assets';

export default {
    key: 'bistro',
    name: 'Bistro',
    category: 'food',
    component: Bistro,
    css: templateCss,

    presets: [
        { name: 'Cegła', theme: { primaryColor: '#9c3d2e', backgroundColor: '#fbf7f2', textColor: '#2b211c', font: 'Outfit', headingFont: 'Playfair Display', radius: 'soft' } },
        { name: 'Gaj oliwny', theme: { primaryColor: '#5b6b2f', backgroundColor: '#f6f3e8', textColor: '#23261b', font: 'Manrope', headingFont: 'Fraunces', radius: 'round' } },
        { name: 'Wieczór', theme: { primaryColor: '#e0a458', backgroundColor: '#1c1714', textColor: '#f3e9dc', font: 'Outfit', headingFont: 'DM Serif Display', radius: 'soft' } },
        { name: 'Niebieskie kafle', theme: { primaryColor: '#1f4e8c', backgroundColor: '#f7f7f2', textColor: '#1b2330', font: 'Inter', headingFont: 'Cormorant Garamond', radius: 'sharp' } },
    ],

    defaultContent: {
        theme: {
            primaryColor: '#9c3d2e',
            backgroundColor: '#fbf7f2',
            textColor: '#2b211c',
            font: 'Outfit',
            headingFont: 'Playfair Display',
        },
        hero: {
            name: 'Bistro Pod Lipą',
            tagline: 'Kuchnia sezonowa w centrum Łodzi',
            image: templateImage('bistro/hero.webp'),
            buttonText: 'Zarezerwuj stolik',
        },
        about: {
            heading: 'Nasza kuchnia',
            text: 'Gotujemy z produktów od lokalnych dostawców, dlatego karta zmienia się razem z porami roku. W tygodniu zapraszamy na lunch, w weekendy na dłuższe kolacje w ogródku.',
        },
        menu: {
            heading: 'Menu',
            note: 'Karta zmienia się sezonowo. Zapytaj obsługę o danie dnia.',
            items: [
                { name: 'Żurek na zakwasie', description: 'z białą kiełbasą i jajkiem', price: '24 zł' },
                { name: 'Pierogi ruskie', description: '8 sztuk, okrasa z cebulki', price: '32 zł' },
                { name: 'Sałatka z kozim serem', description: 'pieczone buraki, orzechy włoskie, miód', price: '36 zł' },
                { name: 'Policzki wołowe', description: 'purée z pieczonego selera, sos z czerwonego wina', price: '58 zł' },
                { name: 'Sernik baskijski', description: 'z sosem wiśniowym', price: '22 zł' },
                { name: 'Lemoniada domowa', description: 'cytryna, mięta, imbir', price: '14 zł' },
            ],
        },
        gallery: {
            heading: 'Zajrzyj do nas',
            items: [
                { url: templateImage('bistro/sala.webp'), alt: 'Sala' },
                { url: templateImage('bistro/danie-dnia.webp'), alt: 'Danie dnia' },
                { url: templateImage('bistro/ogrodek.webp'), alt: 'Ogródek' },
            ],
        },
        hours: {
            heading: 'Godziny otwarcia',
            items: [
                { day: 'Poniedziałek', hours: 'nieczynne' },
                { day: 'Wtorek – czwartek', hours: '12:00 – 22:00' },
                { day: 'Piątek – sobota', hours: '12:00 – 23:00' },
                { day: 'Niedziela', hours: '12:00 – 20:00' },
            ],
        },
        contact: {
            heading: 'Gdzie jesteśmy',
            address: 'ul. Piotrkowska 120, 90-006 Łódź',
            phone: '+48 42 123 45 67',
            email: 'rezerwacje@example.com',
            mapUrl: '',
        },
        socials: [
            { name: 'Instagram', url: 'https://instagram.com' },
            { name: 'Facebook', url: 'https://facebook.com' },
        ],
    },

    fields: [
        { section: 'Motyw', path: 'theme.primaryColor', type: 'color', label: 'Kolor akcentu' },
        { section: 'Motyw', path: 'theme.backgroundColor', type: 'color', label: 'Tło' },
        { section: 'Motyw', path: 'theme.textColor', type: 'color', label: 'Kolor tekstu' },
        { section: 'Motyw', path: 'theme.headingFont', type: 'font', label: 'Czcionka nagłówków' },
        { section: 'Motyw', path: 'theme.font', type: 'font', label: 'Czcionka tekstu' },

        { section: 'Sekcja główna', path: 'hero.name', type: 'text', label: 'Nazwa restauracji' },
        { section: 'Sekcja główna', path: 'hero.tagline', type: 'text', label: 'Podtytuł' },
        { section: 'Sekcja główna', path: 'hero.image', type: 'image', label: 'Zdjęcie w tle' },
        { section: 'Sekcja główna', path: 'hero.buttonText', type: 'text', label: 'Tekst przycisku rezerwacji' },

        { section: 'O nas', path: 'about.heading', type: 'text', label: 'Nagłówek' },
        { section: 'O nas', path: 'about.text', type: 'textarea', label: 'Tekst' },

        { section: 'Menu', path: 'menu.heading', type: 'text', label: 'Nagłówek' },
        {
            section: 'Menu',
            path: 'menu.items',
            type: 'list',
            label: 'Dania',
            itemLabel: 'Danie',
            addLabel: 'Dodaj danie',
            itemFields: [
                { key: 'name', label: 'Nazwa', type: 'text' },
                { key: 'description', label: 'Opis', type: 'text' },
                { key: 'price', label: 'Cena', type: 'text' },
            ],
        },
        { section: 'Menu', path: 'menu.note', type: 'text', label: 'Notka pod menu' },

        { section: 'Galeria', path: 'gallery.heading', type: 'text', label: 'Nagłówek' },
        {
            section: 'Galeria',
            path: 'gallery.items',
            type: 'list',
            label: 'Zdjęcia',
            itemLabel: 'Zdjęcie',
            addLabel: 'Dodaj zdjęcie',
            itemFields: [
                { key: 'alt', label: 'Podpis', type: 'text' },
                { key: 'url', label: 'Zdjęcie', type: 'image' },
            ],
        },

        { section: 'Godziny otwarcia', path: 'hours.heading', type: 'text', label: 'Nagłówek' },
        {
            section: 'Godziny otwarcia',
            path: 'hours.items',
            type: 'list',
            label: 'Godziny',
            itemLabel: 'Dzień',
            addLabel: 'Dodaj dzień',
            itemFields: [
                { key: 'day', label: 'Dni', type: 'text' },
                { key: 'hours', label: 'Godziny', type: 'text' },
            ],
        },

        { section: 'Kontakt', path: 'contact.heading', type: 'text', label: 'Nagłówek' },
        { section: 'Kontakt', path: 'contact.address', type: 'text', label: 'Adres' },
        { section: 'Kontakt', path: 'contact.phone', type: 'text', label: 'Telefon do rezerwacji' },
        { section: 'Kontakt', path: 'contact.email', type: 'email', label: 'E-mail' },
        { section: 'Kontakt', path: 'contact.mapUrl', type: 'url', label: 'Link do mapy (opcjonalnie)' },

        { section: 'Media społecznościowe', path: 'socials', type: 'links', label: 'Linki' },
    ],
};
