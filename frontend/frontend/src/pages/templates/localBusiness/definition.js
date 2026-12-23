import LocalBusiness from './LocalBusiness';
import templateCss from './localBusiness.module.css?inline';
import { templateImage } from '../assets';

export default {
    key: 'local_business',
    name: 'Lokalna firma',
    category: 'business',
    component: LocalBusiness,
    css: templateCss,

    presets: [
        { name: 'Świeża mięta', theme: { primaryColor: '#1f6f5c', backgroundColor: '#ffffff', textColor: '#18222d', font: 'Inter', headingFont: 'Outfit', radius: 'soft' } },
        { name: 'Pudrowy róż', theme: { primaryColor: '#b4566f', backgroundColor: '#fdf7f6', textColor: '#2a1d22', font: 'Manrope', headingFont: 'Fraunces', radius: 'round' } },
        { name: 'Grafit i złoto', theme: { primaryColor: '#e2b64a', backgroundColor: '#17191c', textColor: '#eef0f2', font: 'Inter', headingFont: 'Bricolage Grotesque', radius: 'soft' } },
        { name: 'Port', theme: { primaryColor: '#0f6c8c', backgroundColor: '#f4f8f9', textColor: '#14232b', font: 'Onest', headingFont: 'Space Grotesk', radius: 'sharp' } },
    ],

    defaultContent: {
        theme: {
            primaryColor: '#e2b64a',
            backgroundColor: '#17191c',
            textColor: '#eef0f2',
            font: 'Inter',
            headingFont: 'Bricolage Grotesque',
        },
        hero: {
            name: 'Studio Fryzur Lena',
            tagline: 'Fryzjer damski i męski · Łódź, Bałuty',
            intro: 'Strzyżenie, koloryzacja i pielęgnacja włosów w spokojnej atmosferze. Umów wizytę telefonicznie albo wpadnij bez zapisów w sobotę.',
            image: templateImage('local_business/hero.webp'),
            buttonText: 'Zadzwoń i umów wizytę',
        },
        services: {
            heading: 'Usługi i cennik',
            items: [
                { name: 'Strzyżenie damskie', description: 'Mycie, strzyżenie i modelowanie', price: 'od 90 zł' },
                { name: 'Strzyżenie męskie', description: 'Maszynka i nożyczki, mycie w cenie', price: '60 zł' },
                { name: 'Koloryzacja', description: 'Farbowanie jednolite z konsultacją koloru', price: 'od 180 zł' },
                { name: 'Pielęgnacja keratynowa', description: 'Regeneracja i wygładzenie włosów', price: 'od 220 zł' },
            ],
        },
        about: {
            heading: 'O nas',
            text: 'Salon prowadzimy od 2015 roku. Pracujemy na sprawdzonych kosmetykach i zawsze zaczynamy od rozmowy o tym, czego potrzebujesz. Bez pośpiechu i bez wciskania dodatkowych usług.',
        },
        hours: {
            heading: 'Godziny otwarcia',
            items: [
                { day: 'Poniedziałek – piątek', hours: '9:00 – 19:00' },
                { day: 'Sobota', hours: '9:00 – 15:00' },
                { day: 'Niedziela', hours: 'nieczynne' },
            ],
        },
        contact: {
            heading: 'Kontakt',
            address: 'ul. Zgierska 12, 91-002 Łódź',
            phone: '+48 600 123 456',
            email: 'kontakt@example.com',
            mapUrl: '',
        },
        socials: [
            { name: 'Facebook', url: 'https://facebook.com' },
            { name: 'Instagram', url: 'https://instagram.com' },
        ],
    },

    fields: [
        { section: 'Motyw', path: 'theme.primaryColor', type: 'color', label: 'Kolor akcentu' },
        { section: 'Motyw', path: 'theme.backgroundColor', type: 'color', label: 'Tło' },
        { section: 'Motyw', path: 'theme.textColor', type: 'color', label: 'Kolor tekstu' },
        { section: 'Motyw', path: 'theme.headingFont', type: 'font', label: 'Czcionka nagłówków' },
        { section: 'Motyw', path: 'theme.font', type: 'font', label: 'Czcionka tekstu' },

        { section: 'Sekcja główna', path: 'hero.name', type: 'text', label: 'Nazwa firmy' },
        { section: 'Sekcja główna', path: 'hero.tagline', type: 'text', label: 'Podtytuł' },
        { section: 'Sekcja główna', path: 'hero.intro', type: 'textarea', label: 'Wstęp' },
        { section: 'Sekcja główna', path: 'hero.image', type: 'image', label: 'Zdjęcie' },
        { section: 'Sekcja główna', path: 'hero.buttonText', type: 'text', label: 'Tekst przycisku „Zadzwoń”' },

        { section: 'Usługi', path: 'services.heading', type: 'text', label: 'Nagłówek' },
        {
            section: 'Usługi',
            path: 'services.items',
            type: 'list',
            label: 'Usługi',
            itemLabel: 'Usługa',
            addLabel: 'Dodaj usługę',
            itemFields: [
                { key: 'name', label: 'Nazwa', type: 'text' },
                { key: 'description', label: 'Opis', type: 'text' },
                { key: 'price', label: 'Cena', type: 'text' },
            ],
        },

        { section: 'O nas', path: 'about.heading', type: 'text', label: 'Nagłówek' },
        { section: 'O nas', path: 'about.text', type: 'textarea', label: 'Tekst' },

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
        { section: 'Kontakt', path: 'contact.phone', type: 'text', label: 'Telefon' },
        { section: 'Kontakt', path: 'contact.email', type: 'email', label: 'E-mail' },
        { section: 'Kontakt', path: 'contact.mapUrl', type: 'url', label: 'Link do mapy (opcjonalnie)' },

        { section: 'Media społecznościowe', path: 'socials', type: 'links', label: 'Linki' },
    ],
};
