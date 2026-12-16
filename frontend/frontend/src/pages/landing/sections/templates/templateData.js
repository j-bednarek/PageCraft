// The five templates and their four style presets, as defined in
// frontend/frontend/src/pages/templates/*/definition.js. `key` is the
// template key the editor route expects: /editor/new/:templateKey.
export const TEMPLATES = [
    {
        key: 'bistro',
        name: 'Bistro',
        category: 'Restaurants and cafés',
        image: '/thumbnails/bistro.webp',
        blurb: 'A seasonal menu with prices, a photo gallery, opening hours and directions.',
        presets: [
            { name: 'Brick', bg: '#fbf7f2', accent: '#9c3d2e', ink: '#2b211c' },
            { name: 'Olive grove', bg: '#f6f3e8', accent: '#5b6b2f', ink: '#23261b' },
            { name: 'Evening', bg: '#1c1714', accent: '#e0a458', ink: '#f3e9dc' },
            { name: 'Blue tile', bg: '#f7f7f2', accent: '#1f4e8c', ink: '#1b2330' },
        ],
    },
    {
        key: 'local_business',
        name: 'Local Business',
        category: 'Salons and services',
        image: '/thumbnails/local_business.webp',
        blurb: 'Services with prices, a few words about you, opening hours and contact details.',
        presets: [
            { name: 'Fresh mint', bg: '#ffffff', accent: '#1f6f5c', ink: '#18222d' },
            { name: 'Powder rose', bg: '#fdf7f6', accent: '#b4566f', ink: '#2a1d22' },
            { name: 'Graphite gold', bg: '#17191c', accent: '#e2b64a', ink: '#eef0f2' },
            { name: 'Harbour', bg: '#f4f8f9', accent: '#0f6c8c', ink: '#14232b' },
        ],
    },
    {
        key: 'portfolio_minimal',
        name: 'Portfolio Minimal',
        category: 'Designers and freelancers',
        image: '/thumbnails/portfolio_minimal.webp',
        blurb: 'A short introduction, selected projects with pictures and a way to get in touch.',
        presets: [
            { name: 'Paper and copper', bg: '#f3f2ee', accent: '#b15f2c', ink: '#16212f' },
            { name: 'Monochrome', bg: '#ffffff', accent: '#2b2b2b', ink: '#111111' },
            { name: 'Midnight ink', bg: '#0f1420', accent: '#8fb3ff', ink: '#e6e9f0' },
            { name: 'Sage', bg: '#f1f2ea', accent: '#4f6f52', ink: '#1f2a22' },
        ],
    },
    {
        key: 'event_invite',
        name: 'Event Invite',
        category: 'Weddings and parties',
        image: '/thumbnails/event_invite.webp',
        blurb: 'The plan of the day, directions and RSVP details, all behind one link for your guests.',
        presets: [
            { name: 'Forest', bg: '#f7f5f0', accent: '#2f5d50', ink: '#1e2a26' },
            { name: 'Blush', bg: '#fbf4f3', accent: '#a5536d', ink: '#3a2328' },
            { name: 'Navy and gold', bg: '#13203a', accent: '#c9a24a', ink: '#f3eee2' },
            { name: 'Lavender', bg: '#f6f3fa', accent: '#6d5a9e', ink: '#251f33' },
        ],
    },
    {
        key: 'resume_classic',
        name: 'Resume',
        category: 'Job seekers',
        image: '/thumbnails/resume_classic.webp',
        blurb: 'Experience, education and skills on one page you can send instead of a PDF.',
        presets: [
            { name: 'Classic blue', bg: '#ffffff', accent: '#1f4e79', ink: '#1d2733' },
            { name: 'Bottle green', bg: '#fbfbf8', accent: '#1f5f4a', ink: '#1c2621' },
            { name: 'Burgundy', bg: '#ffffff', accent: '#7a2234', ink: '#231a1c' },
            { name: 'Night mode', bg: '#12161c', accent: '#7cc4ff', ink: '#e8edf2' },
        ],
    },
];
