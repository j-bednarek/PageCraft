export const heroImages = [
    '/thumbnails/bistro.webp',
    '/thumbnails/local_business.webp',
    '/thumbnails/portfolio_minimal.webp',
    '/thumbnails/event_invite.webp',
    '/thumbnails/resume_classic.webp',
];

export const templates = [
    { src: '/thumbnails/bistro.webp', alt: 'Bistro template preview', name: 'Bistro', category: 'Restaurants and cafés', href: '/templates' },
    { src: '/thumbnails/local_business.webp', alt: 'Local Business template preview', name: 'Local Business', category: 'Salons and services', href: '/templates' },
    { src: '/thumbnails/portfolio_minimal.webp', alt: 'Portfolio Minimal template preview', name: 'Portfolio Minimal', category: 'Designers and freelancers', href: '/templates' },
    { src: '/thumbnails/event_invite.webp', alt: 'Event Invite template preview', name: 'Event Invite', category: 'Weddings and parties', href: '/templates' },
    { src: '/thumbnails/resume_classic.webp', alt: 'Resume template preview', name: 'Resume', category: 'Job seekers', href: '/templates' },
];

export const processSteps = [
    { title: 'Visit PageCraft', text: 'Open pg-craft.com and press Start free. You don’t need a card to begin.', url: 'pg-craft.com', image: '/landing/process/visit.webp', imageDark: '/landing/process/visit-dark.webp', alt: 'PageCraft home page' },
    { title: 'Create an account', text: 'Sign up with your name, email and a password. You are logged in straight away.', url: 'pg-craft.com', image: '/landing/process/register.webp', imageDark: '/landing/process/register-dark.webp', alt: 'PageCraft sign-up form' },
    { title: 'Pick a template', text: 'Choose one of five layouts made for different kinds of business.', url: 'pg-craft.com/templates', image: '/landing/process/templates.webp', imageDark: '/landing/process/templates-dark.webp', alt: 'PageCraft template gallery' },
    { title: 'Make it yours', text: 'Fill in your text, colours, fonts and photos. The preview updates as you type.', url: 'pg-craft.com/editor', image: '/landing/process/editor.webp', imageDark: '/landing/process/editor-dark.webp', alt: 'PageCraft editor with a live preview of the Bistro page' },
    { title: 'Choose a plan', text: 'Pick Basic or Pro in your account and pay by card. You can cancel any time.', url: 'pg-craft.com/account', image: '/landing/process/plan.webp', imageDark: '/landing/process/plan-dark.webp', alt: 'Plan and billing tab in the PageCraft account' },
    { title: 'Go live', text: 'Choose your address and publish. Your page is online straight away.', url: 'pg-craft.com/bistro-pod-lipa', image: '/landing/process/live.webp', imageDark: '/landing/process/live.webp', alt: 'Published Bistro Pod Lipą page' },
];

export const plans = [
    {
        name: 'Free',
        price: 0,
        description: 'Try the editor and build drafts.',
        cta: 'Start for free',
        features: ['Up to 5 drafts', 'All templates', 'Editor with live preview'],
    },
    {
        name: 'Basic',
        price: 9,
        description: 'One live page for your business.',
        cta: 'Choose Basic',
        features: ['1 published page', 'Your address at pg-craft.com', 'Up to 5 drafts', 'Extra pages for 7 zł a month'],
    },
    {
        name: 'Pro',
        price: 29,
        description: 'Three live pages for more projects.',
        cta: 'Choose Pro',
        featured: true,
        features: ['3 published pages', 'Your address at pg-craft.com', 'Up to 5 drafts', 'Extra pages for 7 zł a month'],
    },
];
