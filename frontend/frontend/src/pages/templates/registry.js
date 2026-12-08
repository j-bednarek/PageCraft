import portfolioMinimal from './portfolioMinimal/definition';
import localBusiness from './localBusiness/definition';
import bistro from './bistro/definition';
import eventInvite from './eventInvite/definition';
import resumeClassic from './resumeClassic/definition';
import { SEO_DEFAULTS, SEO_FIELDS } from './seo';
import { EFFECT_FIELDS, THEME_OPTION_DEFAULTS, presetField } from './themeOptions';
import themeCss from './themeOptions.css?inline';

function withSeo(definition) {
    return {
        ...definition,
        defaultContent: { ...definition.defaultContent, seo: SEO_DEFAULTS },
        fields: [...definition.fields, ...SEO_FIELDS],
    };
}
function withThemeOptions(definition) {
    const fields = definition.presets ? [presetField(definition.presets), ...definition.fields] : definition.fields;
    return {
        ...definition,
        css: `${definition.css}\n${themeCss}`,
        defaultContent: {
            ...definition.defaultContent,
            theme: { ...THEME_OPTION_DEFAULTS, ...definition.defaultContent.theme },
        },
        fields: [...fields, ...EFFECT_FIELDS],
    };
}

function prepare(definition) {
    return withThemeOptions(withSeo(definition));
}

const templates = {
    [portfolioMinimal.key]: prepare(portfolioMinimal),
    [localBusiness.key]: prepare(localBusiness),
    [bistro.key]: prepare(bistro),
    [eventInvite.key]: prepare(eventInvite),
    [resumeClassic.key]: prepare(resumeClassic),
};

export function getTemplate(key) {
    return templates[key] ?? null;
}

export function getAllTemplates() {
    return Object.values(templates);
}
