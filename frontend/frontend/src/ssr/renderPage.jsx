import { renderToStaticMarkup } from 'react-dom/server';
import { getTemplate } from '../pages/templates/registry';
import { mergeWithDefaults } from '../pages/editor/contentState';
import { FONTS } from '../assets/shared/fonts';

function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

function collectUsedFonts(value, fontNames) {
    if (Array.isArray(value)) {
        value.forEach((item) => collectUsedFonts(item, fontNames));
    } else if (value && typeof value === 'object') {
        for (const [key, item] of Object.entries(value)) {
            if ((key === 'font' || key === 'headingFont') && typeof item === 'string') {
                fontNames.add(item);
            } else {
                collectUsedFonts(item, fontNames);
            }
        }
    }
    return fontNames;
}

function createFontsLinkTag(content) {
    const usedFonts = collectUsedFonts(content, new Set());
    const families = FONTS.filter((font) => usedFonts.has(font.name)).map((font) => `family=${font.query}`);
    if (families.length === 0) {
        return '';
    }
    const href = `https://fonts.googleapis.com/css2?${families.join('&')}&display=swap`;
    return `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${escapeHtml(href)}">`;
}

export function renderPage({ templateKey, content, title }) {
    const template = getTemplate(templateKey);
    if (!template) {
        throw new Error(`Unknown template: ${templateKey}`);
    }

    const pageContent = mergeWithDefaults(template.defaultContent, content);
    const TemplateComponent = template.component;
    const bodyHtml = renderToStaticMarkup(<TemplateComponent content={pageContent} />);

    const seo = pageContent.seo ?? {};
    const pageTitle = seo.title || title || template.name;
    const metaTags = [
        `<title>${escapeHtml(pageTitle)}</title>`,
        `<meta property="og:title" content="${escapeHtml(pageTitle)}">`,
        '<meta property="og:type" content="website">',
    ];
    if (seo.description) {
        metaTags.push(`<meta name="description" content="${escapeHtml(seo.description)}">`);
        metaTags.push(`<meta property="og:description" content="${escapeHtml(seo.description)}">`);
    }
    if (seo.image) {
        metaTags.push(`<meta property="og:image" content="${escapeHtml(seo.image)}">`);
    }

    return [
        '<!DOCTYPE html>',
        '<html lang="pl">',
        '<head>',
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1">',
        ...metaTags,
        createFontsLinkTag(pageContent),
        `<style>body{margin:0}${template.css}</style>`,
        '</head>',
        `<body>${bodyHtml}</body>`,
        '</html>',
    ].join('\n');
}
