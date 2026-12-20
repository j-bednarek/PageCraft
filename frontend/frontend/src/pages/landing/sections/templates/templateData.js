export const TEMPLATES = [
    {
        key: 'bistro',
        image: '/thumbnails/bistro.webp',
        presets: [
            { name: 'Brick', bg: '#fbf7f2', accent: '#9c3d2e', ink: '#2b211c' },
            { name: 'Olive grove', bg: '#f6f3e8', accent: '#5b6b2f', ink: '#23261b' },
            { name: 'Evening', bg: '#1c1714', accent: '#e0a458', ink: '#f3e9dc' },
            { name: 'Blue tile', bg: '#f7f7f2', accent: '#1f4e8c', ink: '#1b2330' },
        ],
    },
    {
        key: 'local_business',
        image: '/thumbnails/local_business.webp',
        presets: [
            { name: 'Fresh mint', bg: '#ffffff', accent: '#1f6f5c', ink: '#18222d' },
            { name: 'Powder rose', bg: '#fdf7f6', accent: '#b4566f', ink: '#2a1d22' },
            { name: 'Graphite gold', bg: '#17191c', accent: '#e2b64a', ink: '#eef0f2' },
            { name: 'Harbour', bg: '#f4f8f9', accent: '#0f6c8c', ink: '#14232b' },
        ],
    },
    {
        key: 'portfolio_minimal',
        image: '/thumbnails/portfolio_minimal.webp',
        presets: [
            { name: 'Paper and copper', bg: '#f3f2ee', accent: '#b15f2c', ink: '#16212f' },
            { name: 'Monochrome', bg: '#ffffff', accent: '#2b2b2b', ink: '#111111' },
            { name: 'Midnight ink', bg: '#0f1420', accent: '#8fb3ff', ink: '#e6e9f0' },
            { name: 'Sage', bg: '#f1f2ea', accent: '#4f6f52', ink: '#1f2a22' },
        ],
    },
    {
        key: 'event_invite',
        image: '/thumbnails/event_invite.webp',
        presets: [
            { name: 'Forest', bg: '#f7f5f0', accent: '#2f5d50', ink: '#1e2a26' },
            { name: 'Blush', bg: '#fbf4f3', accent: '#a5536d', ink: '#3a2328' },
            { name: 'Navy and gold', bg: '#13203a', accent: '#c9a24a', ink: '#f3eee2' },
            { name: 'Lavender', bg: '#f6f3fa', accent: '#6d5a9e', ink: '#251f33' },
        ],
    },
    {
        key: 'resume_classic',
        image: '/thumbnails/resume_classic.webp',
        presets: [
            { name: 'Classic blue', bg: '#ffffff', accent: '#1f4e79', ink: '#1d2733' },
            { name: 'Bottle green', bg: '#fbfbf8', accent: '#1f5f4a', ink: '#1c2621' },
            { name: 'Burgundy', bg: '#ffffff', accent: '#7a2234', ink: '#231a1c' },
            { name: 'Night mode', bg: '#12161c', accent: '#7cc4ff', ink: '#e8edf2' },
        ],
    },
];

export function localizeTemplates(t, fieldText) {
    return TEMPLATES.map((template) => ({
        ...template,
        name: t(`templates.items.${template.key}.name`),
        category: t(`templates.items.${template.key}.category`),
        blurb: t(`templates.items.${template.key}.blurb`),
        presets: template.presets.map((preset) => ({ ...preset, label: fieldText(preset.name) })),
    }));
}
