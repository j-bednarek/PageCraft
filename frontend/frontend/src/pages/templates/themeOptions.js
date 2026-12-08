import { fontStack } from '../../assets/shared/fonts';

export const THEME_OPTION_DEFAULTS = {
    radius: 'soft',
    motion: 'subtle',
    hover: 'lift',
};

const RADIUS_SCALE = { sharp: 0, soft: 1, round: 1.6 };

function channel(value) {
    const part = value / 255;
    return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
    const match = /^#?([\da-f]{6})$/i.exec(hex ?? '');
    if (!match) {
        return 0;
    }
    const value = parseInt(match[1], 16);
    return 0.2126 * channel((value >> 16) & 255) + 0.7152 * channel((value >> 8) & 255) + 0.0722 * channel(value & 255);
}

export function readableOn(color) {
    const level = luminance(color);
    const withWhite = 1.05 / (level + 0.05);
    const withDark = (level + 0.05) / 0.06;
    return withWhite >= withDark ? '#ffffff' : '#141414';
}

export function themeAttributes(theme) {
    return {
        style: {
            '--accent': theme.primaryColor,
            '--on-accent': readableOn(theme.primaryColor),
            '--bg': theme.backgroundColor,
            '--ink': theme.textColor,
            '--font': fontStack(theme.font),
            '--display': fontStack(theme.headingFont),
            '--rs': RADIUS_SCALE[theme.radius] ?? 1,
        },
        'data-motion': theme.motion ?? 'none',
        'data-hover': theme.hover ?? 'none',
    };
}

export const EFFECT_FIELDS = [
    {
        section: 'Effects',
        path: 'theme.radius',
        type: 'choice',
        label: 'Corners',
        options: [
            { value: 'sharp', label: 'Sharp' },
            { value: 'soft', label: 'Soft' },
            { value: 'round', label: 'Round' },
        ],
    },
    {
        section: 'Effects',
        path: 'theme.motion',
        type: 'choice',
        label: 'Animations',
        hint: 'Sections slide in as visitors scroll the page.',
        options: [
            { value: 'none', label: 'None' },
            { value: 'subtle', label: 'Subtle' },
            { value: 'lively', label: 'Lively' },
        ],
    },
    {
        section: 'Effects',
        path: 'theme.hover',
        type: 'choice',
        label: 'Hover effect',
        hint: 'How buttons and cards react to the mouse.',
        options: [
            { value: 'none', label: 'None' },
            { value: 'lift', label: 'Lift' },
            { value: 'glow', label: 'Glow' },
        ],
    },
];

export function presetField(presets) {
    return { section: 'Theme', path: 'theme', type: 'presets', label: 'Style', presets };
}
