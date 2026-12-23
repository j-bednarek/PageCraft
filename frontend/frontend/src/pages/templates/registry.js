import portfolioMinimal from './portfolioMinimal/definition';
import localBusiness from './localBusiness/definition';
import bistro from './bistro/definition';
import eventInvite from './eventInvite/definition';
import resumeClassic from './resumeClassic/definition';
import { SEO_DEFAULTS, SEO_FIELDS } from './seo';
import { EFFECT_FIELDS, THEME_OPTION_DEFAULTS, presetField } from './themeOptions';
import themeOptionsCss from './themeOptions.css?inline';

function addSeoFields(definition) {
    return {
        ...definition,
        defaultContent: { ...definition.defaultContent, seo: SEO_DEFAULTS },
        fields: [...definition.fields, ...SEO_FIELDS],
    };
}

function addThemeOptions(definition) {
    const fields = definition.presets ? [presetField(definition.presets), ...definition.fields] : definition.fields;
    return {
        ...definition,
        css: `${definition.css}\n${themeOptionsCss}`,
        defaultContent: {
            ...definition.defaultContent,
            theme: { ...THEME_OPTION_DEFAULTS, ...definition.defaultContent.theme },
        },
        fields: [...fields, ...EFFECT_FIELDS],
    };
}

function prepareTemplate(definition) {
    return addThemeOptions(addSeoFields(definition));
}

const templates = {
    [portfolioMinimal.key]: prepareTemplate(portfolioMinimal),
    [localBusiness.key]: prepareTemplate(localBusiness),
    [bistro.key]: prepareTemplate(bistro),
    [eventInvite.key]: prepareTemplate(eventInvite),
    [resumeClassic.key]: prepareTemplate(resumeClassic),
};

export function getTemplate(templateKey) {
    return templates[templateKey] ?? null;
}
