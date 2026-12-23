import ResumeClassic from './ResumeClassic';
import templateCss from './resumeClassic.module.css?inline';
import { templateImage } from '../assets';

export default {
    key: 'resume_classic',
    name: 'CV',
    category: 'resume',
    component: ResumeClassic,
    css: templateCss,

    presets: [
        { name: 'Klasyczny granat', theme: { primaryColor: '#1f4e79', backgroundColor: '#ffffff', textColor: '#1d2733', font: 'Inter', headingFont: 'Space Grotesk', radius: 'soft' } },
        { name: 'Butelkowa zieleń', theme: { primaryColor: '#1f5f4a', backgroundColor: '#fbfbf8', textColor: '#1c2621', font: 'Manrope', headingFont: 'Fraunces', radius: 'soft' } },
        { name: 'Burgund', theme: { primaryColor: '#7a2234', backgroundColor: '#ffffff', textColor: '#231a1c', font: 'Inter', headingFont: 'DM Serif Display', radius: 'sharp' } },
        { name: 'Tryb nocny', theme: { primaryColor: '#7cc4ff', backgroundColor: '#12161c', textColor: '#e8edf2', font: 'Onest', headingFont: 'Bricolage Grotesque', radius: 'soft' } },
    ],

    defaultContent: {
        theme: {
            primaryColor: '#7a2234',
            backgroundColor: '#ffffff',
            textColor: '#231a1c',
            font: 'Inter',
            headingFont: 'DM Serif Display',
            radius: 'sharp',
        },
        profile: {
            name: 'Katarzyna Nowak',
            role: 'Specjalistka ds. marketingu internetowego',
            summary: 'Od pięciu lat planuję i prowadzę kampanie online dla firm usługowych i sklepów internetowych. Łączę analizę danych z pisaniem treści, a najlepiej czuję się tam, gdzie wyniki da się zmierzyć.',
            photo: templateImage('resume_classic/photo.webp'),
        },
        contact: {
            email: 'k.nowak@example.com',
            phone: '+48 500 000 000',
            location: 'Łódź',
            website: '',
        },
        experience: {
            heading: 'Doświadczenie',
            items: [
                { role: 'Specjalistka ds. marketingu', company: 'Agencja reklamowa, Łódź', period: '2023 – obecnie', description: 'Kampanie Google Ads i Meta Ads dla kilkunastu klientów, raporty miesięczne, współpraca z grafikami i copywriterami.' },
                { role: 'Młodsza specjalistka ds. e-commerce', company: 'Sklep internetowy z wyposażeniem wnętrz', period: '2021 – 2023', description: 'Opisy produktów, newslettery i kampanie sezonowe. Wdrożenie Google Analytics 4.' },
                { role: 'Stażystka w dziale marketingu', company: 'Firma szkoleniowa', period: '2020 – 2021', description: 'Prowadzenie profili w mediach społecznościowych i przygotowanie materiałów na wydarzenia.' },
            ],
        },
        education: {
            heading: 'Wykształcenie',
            items: [
                { school: 'Uniwersytet Łódzki', degree: 'Marketing i komunikacja rynkowa, studia magisterskie', period: '2019 – 2021' },
                { school: 'Uniwersytet Łódzki', degree: 'Zarządzanie, studia licencjackie', period: '2016 – 2019' },
            ],
        },
        skills: {
            heading: 'Umiejętności',
            items: [
                { name: 'Google Ads, Meta Ads' },
                { name: 'Google Analytics 4, Looker Studio' },
                { name: 'Copywriting i content marketing' },
                { name: 'Canva, Figma (podstawy)' },
                { name: 'Język angielski: C1' },
            ],
        },
        links: [
            { name: 'LinkedIn', url: 'https://linkedin.com' },
        ],
    },

    fields: [
        { section: 'Motyw', path: 'theme.primaryColor', type: 'color', label: 'Kolor akcentu' },
        { section: 'Motyw', path: 'theme.backgroundColor', type: 'color', label: 'Tło' },
        { section: 'Motyw', path: 'theme.textColor', type: 'color', label: 'Kolor tekstu' },
        { section: 'Motyw', path: 'theme.headingFont', type: 'font', label: 'Czcionka nagłówków' },
        { section: 'Motyw', path: 'theme.font', type: 'font', label: 'Czcionka tekstu' },

        { section: 'Profil', path: 'profile.name', type: 'text', label: 'Imię i nazwisko' },
        { section: 'Profil', path: 'profile.role', type: 'text', label: 'Stanowisko' },
        { section: 'Profil', path: 'profile.summary', type: 'textarea', label: 'O mnie' },
        { section: 'Profil', path: 'profile.photo', type: 'image', label: 'Zdjęcie' },

        { section: 'Kontakt', path: 'contact.email', type: 'email', label: 'E-mail' },
        { section: 'Kontakt', path: 'contact.phone', type: 'text', label: 'Telefon' },
        { section: 'Kontakt', path: 'contact.location', type: 'text', label: 'Miasto' },
        { section: 'Kontakt', path: 'contact.website', type: 'url', label: 'Strona internetowa' },

        { section: 'Doświadczenie', path: 'experience.heading', type: 'text', label: 'Nagłówek' },
        {
            section: 'Doświadczenie',
            path: 'experience.items',
            type: 'list',
            label: 'Miejsca pracy',
            itemLabel: 'Miejsce pracy',
            addLabel: 'Dodaj miejsce pracy',
            itemFields: [
                { key: 'role', label: 'Stanowisko', type: 'text' },
                { key: 'company', label: 'Firma', type: 'text' },
                { key: 'period', label: 'Okres', type: 'text' },
                { key: 'description', label: 'Zakres obowiązków', type: 'textarea' },
            ],
        },

        { section: 'Wykształcenie', path: 'education.heading', type: 'text', label: 'Nagłówek' },
        {
            section: 'Wykształcenie',
            path: 'education.items',
            type: 'list',
            label: 'Szkoły',
            itemLabel: 'Szkoła',
            addLabel: 'Dodaj szkołę',
            itemFields: [
                { key: 'school', label: 'Szkoła', type: 'text' },
                { key: 'degree', label: 'Kierunek i stopień', type: 'text' },
                { key: 'period', label: 'Okres', type: 'text' },
            ],
        },

        { section: 'Umiejętności', path: 'skills.heading', type: 'text', label: 'Nagłówek' },
        {
            section: 'Umiejętności',
            path: 'skills.items',
            type: 'list',
            label: 'Umiejętności',
            itemLabel: 'Umiejętność',
            addLabel: 'Dodaj umiejętność',
            itemFields: [
                { key: 'name', label: 'Umiejętność', type: 'text' },
            ],
        },

        { section: 'Linki', path: 'links', type: 'links', label: 'Linki' },
    ],
};
