import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GOOGLE_FONTS_URL } from '../../assets/shared/fonts';

const BLANK_DOCUMENT = '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body></body></html>';

function handleLinkClick(event) {
    const link = event.target.closest?.('a[href]');
    if (!link || event.defaultPrevented) return;

    const href = link.getAttribute('href');
    const iframeDocument = link.ownerDocument;

    if (href.startsWith('#')) {
        event.preventDefault();
        const targetElement = href.length > 1 ? iframeDocument.getElementById(decodeURIComponent(href.slice(1))) : null;
        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
            iframeDocument.defaultView.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
    }

    if (link.protocol === 'http:' || link.protocol === 'https:') {
        event.preventDefault();
        window.open(link.href, '_blank', 'noopener,noreferrer');
    }
}

export default function PreviewFrame({ css, children }) {
    const iframeRef = useRef(null);
    const [mountNode, setMountNode] = useState(null);

    function handleLoad() {
        const iframeDocument = iframeRef.current?.contentDocument;
        if (!iframeDocument) return;

        let styleElement = iframeDocument.head.querySelector('#template-css');
        if (!styleElement) {
            styleElement = iframeDocument.createElement('style');
            styleElement.id = 'template-css';
            iframeDocument.head.appendChild(styleElement);
        }
        styleElement.textContent = css ?? '';

        if (!iframeDocument.head.querySelector('#template-fonts')) {
            const fontLink = iframeDocument.createElement('link');
            fontLink.id = 'template-fonts';
            fontLink.rel = 'stylesheet';
            fontLink.href = GOOGLE_FONTS_URL;
            iframeDocument.head.appendChild(fontLink);
        }

        iframeDocument.body.style.margin = '0';
        iframeDocument.removeEventListener('click', handleLinkClick, true);
        iframeDocument.addEventListener('click', handleLinkClick, true);
        setMountNode(iframeDocument.body);
    }

    useEffect(() => {
        if (!mountNode) return;
        const styleElement = mountNode.ownerDocument.head.querySelector('#template-css');
        if (styleElement) styleElement.textContent = css ?? '';
    }, [css, mountNode]);

    return (
        <iframe
            ref={iframeRef}
            title="Page preview"
            srcDoc={BLANK_DOCUMENT}
            onLoad={handleLoad}
            className="ed-iframe"
        >
            {mountNode && createPortal(children, mountNode)}
        </iframe>
    );
}
