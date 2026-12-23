import { getFontFamily } from '../../assets/shared/fonts';

export const THEME_OPTION_DEFAULTS = {
    radius: 'soft',
    motion: 'subtle',
    hover: 'lift',
};

const RADIUS_SCALE = { sharp: 0, soft: 1, round: 1.6 };

function toLinearChannel(value) {
    const part = value / 255;
    return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
}

function getLuminance(hexColor) {
    const match = /^#?([\da-f]{6})$/i.exec(hexColor ?? '');
    if (!match) {
        return 0;
    }
    const colorNumber = parseInt(match[1], 16);
    const red = (colorNumber >> 16) & 255;
    const green = (colorNumber >> 8) & 255;
    const blue = colorNumber & 255;
    return 0.2126 * toLinearChannel(red) + 0.7152 * toLinearChannel(green) + 0.0722 * toLinearChannel(blue);
}

export function getReadableTextColor(backgroundColor) {
    const luminance = getLuminance(backgroundColor);
    const contrastWithWhite = 1.05 / (luminance + 0.05);
    const contrastWithDark = (luminance + 0.05) / 0.06;
    return contrastWithWhite >= contrastWithDark ? '#ffffff' : '#141414';
}

export function themeAttributes(theme) {
    return {
        style: {
            '--accent': theme.primaryColor,
            '--on-accent': getReadableTextColor(theme.primaryColor),
            '--bg': theme.backgroundColor,
            '--ink': theme.textColor,
            '--font': getFontFamily(theme.font),
            '--display': getFontFamily(theme.headingFont),
            '--rs': RADIUS_SCALE[theme.radius] ?? 1,
        },
        'data-motion': theme.motion ?? 'none',
        'data-hover': theme.hover ?? 'none',
    };
}

export const EFFECT_FIELDS = [
    {
        section: 'Efekty',
        path: 'theme.radius',
        type: 'choice',
        label: 'Narożniki',
        options: [
            { value: 'sharp', label: 'Ostre' },
            { value: 'soft', label: 'Łagodne' },
            { value: 'round', label: 'Zaokrąglone' },
        ],
    },
    {
        section: 'Efekty',
        path: 'theme.motion',
        type: 'choice',
        label: 'Animacje',
        hint: 'Sekcje wsuwają się, gdy odwiedzający przewija stronę.',
        options: [
            { value: 'none', label: 'Brak' },
            { value: 'subtle', label: 'Subtelne' },
            { value: 'lively', label: 'Wyraziste' },
        ],
    },
    {
        section: 'Efekty',
        path: 'theme.hover',
        type: 'choice',
        label: 'Efekt po najechaniu',
        hint: 'Jak przyciski i karty reagują na kursor.',
        options: [
            { value: 'none', label: 'Brak' },
            { value: 'lift', label: 'Uniesienie' },
            { value: 'glow', label: 'Poświata' },
        ],
    },
];

export function presetField(presets) {
    return { section: 'Motyw', path: 'theme', type: 'presets', label: 'Styl', presets };
}
