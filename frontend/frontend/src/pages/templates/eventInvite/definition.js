import EventInvite from './EventInvite';
import templateCss from './eventInvite.module.css?inline';
import { templateImage } from '../assets';

export default {
    key: 'event_invite',
    name: 'Zaproszenie',
    category: 'event',
    component: EventInvite,
    css: templateCss,

    presets: [
        { name: 'Las', theme: { primaryColor: '#2f5d50', backgroundColor: '#f7f5f0', textColor: '#1e2a26', font: 'Onest', headingFont: 'Instrument Serif', radius: 'soft' } },
        { name: 'Róż', theme: { primaryColor: '#a5536d', backgroundColor: '#fbf4f3', textColor: '#3a2328', font: 'Manrope', headingFont: 'Cormorant Garamond', radius: 'round' } },
        { name: 'Granat i złoto', theme: { primaryColor: '#c9a24a', backgroundColor: '#13203a', textColor: '#f3eee2', font: 'Onest', headingFont: 'DM Serif Display', radius: 'soft' } },
        { name: 'Lawenda', theme: { primaryColor: '#6d5a9e', backgroundColor: '#f6f3fa', textColor: '#251f33', font: 'Outfit', headingFont: 'Fraunces', radius: 'round' } },
    ],

    defaultContent: {
        theme: {
            primaryColor: '#2f5d50',
            backgroundColor: '#f7f5f0',
            textColor: '#1e2a26',
            font: 'Onest',
            headingFont: 'Instrument Serif',
        },
        hero: {
            eyebrow: 'Zapraszamy na nasz ślub',
            title: 'Anna & Michał',
            date: '12 czerwca 2027, godz. 15:00',
            place: 'Dworek Pod Dębami, okolice Łodzi',
            image: templateImage('event_invite/hero.webp'),
        },
        intro: {
            heading: 'Drodzy Goście',
            text: 'Z radością zapraszamy Was na dzień, na który czekaliśmy długo. Poniżej znajdziecie plan dnia, dojazd i informacje o potwierdzeniu obecności. Do zobaczenia!',
        },
        schedule: {
            heading: 'Plan dnia',
            items: [
                { time: '15:00', title: 'Ceremonia', description: 'W ogrodzie dworku, przy dobrej pogodzie pod gołym niebem.' },
                { time: '16:00', title: 'Życzenia i zdjęcia', description: 'Lampka wina i wspólne zdjęcie wszystkich gości.' },
                { time: '17:00', title: 'Obiad', description: 'Rosół z domowym makaronem, a na drugie danie polędwiczka w sosie kurkowym z młodymi ziemniakami i bukietem surówek.' },
                { time: '19:00', title: 'Pierwszy taniec', description: 'A potem zabawa do białego rana.' },
            ],
        },
        location: {
            heading: 'Jak dojechać',
            name: 'Dworek Pod Dębami',
            address: 'ul. Leśna 5, 95-070 Aleksandrów Łódzki',
            note: 'Na miejscu jest bezpłatny parking. Dla gości z daleka mamy zarezerwowane pokoje.',
            mapUrl: '',
        },
        rsvp: {
            heading: 'Potwierdź obecność',
            text: 'Prosimy o potwierdzenie do 1 maja 2027 r. Daj znać, czy będziesz z osobą towarzyszącą i czy masz specjalne wymagania dotyczące jedzenia.',
            buttonText: 'Potwierdź przez e-mail',
            email: 'anna.michal@example.com',
            phone: '+48 500 000 000',
        },
    },

    fields: [
        { section: 'Motyw', path: 'theme.primaryColor', type: 'color', label: 'Kolor akcentu' },
        { section: 'Motyw', path: 'theme.backgroundColor', type: 'color', label: 'Tło' },
        { section: 'Motyw', path: 'theme.textColor', type: 'color', label: 'Kolor tekstu' },
        { section: 'Motyw', path: 'theme.headingFont', type: 'font', label: 'Czcionka nagłówków' },
        { section: 'Motyw', path: 'theme.font', type: 'font', label: 'Czcionka tekstu' },

        { section: 'Sekcja główna', path: 'hero.eyebrow', type: 'text', label: 'Mały tekst nad tytułem' },
        { section: 'Sekcja główna', path: 'hero.title', type: 'text', label: 'Tytuł' },
        { section: 'Sekcja główna', path: 'hero.date', type: 'text', label: 'Data i godzina' },
        { section: 'Sekcja główna', path: 'hero.place', type: 'text', label: 'Miejsce' },
        { section: 'Sekcja główna', path: 'hero.image', type: 'image', label: 'Zdjęcie' },

        { section: 'Powitanie', path: 'intro.heading', type: 'text', label: 'Nagłówek' },
        { section: 'Powitanie', path: 'intro.text', type: 'textarea', label: 'Tekst' },

        { section: 'Plan dnia', path: 'schedule.heading', type: 'text', label: 'Nagłówek' },
        {
            section: 'Plan dnia',
            path: 'schedule.items',
            type: 'list',
            label: 'Program',
            itemLabel: 'Punkt',
            addLabel: 'Dodaj punkt',
            itemFields: [
                { key: 'time', label: 'Godzina', type: 'text' },
                { key: 'title', label: 'Tytuł', type: 'text' },
                { key: 'description', label: 'Opis', type: 'textarea' },
            ],
        },

        { section: 'Miejsce', path: 'location.heading', type: 'text', label: 'Nagłówek' },
        { section: 'Miejsce', path: 'location.name', type: 'text', label: 'Nazwa miejsca' },
        { section: 'Miejsce', path: 'location.address', type: 'text', label: 'Adres' },
        { section: 'Miejsce', path: 'location.note', type: 'textarea', label: 'Uwaga' },
        { section: 'Miejsce', path: 'location.mapUrl', type: 'url', label: 'Link do mapy (opcjonalnie)' },

        { section: 'Potwierdzenie obecności', path: 'rsvp.heading', type: 'text', label: 'Nagłówek' },
        { section: 'Potwierdzenie obecności', path: 'rsvp.text', type: 'textarea', label: 'Tekst' },
        { section: 'Potwierdzenie obecności', path: 'rsvp.buttonText', type: 'text', label: 'Tekst przycisku' },
        { section: 'Potwierdzenie obecności', path: 'rsvp.email', type: 'email', label: 'E-mail do odpowiedzi' },
        { section: 'Potwierdzenie obecności', path: 'rsvp.phone', type: 'text', label: 'Telefon' },
    ],
};
