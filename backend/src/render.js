
const path = require('path');
const SSR_BUNDLE_PATH = path.join(__dirname, '..', 'ssr', 'renderPage.cjs');
function renderPublishedPage({ templateKey, content, title }) {
    const { renderPage } = require(SSR_BUNDLE_PATH);
    return renderPage({ templateKey, content, title });
}

module.exports = { renderPublishedPage };
