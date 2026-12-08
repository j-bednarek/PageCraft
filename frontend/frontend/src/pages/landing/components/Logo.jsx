import { useId } from 'react';
import { ICON_MARKS, ICON_OUTLINE, TAGLINE, WORDMARK } from './logoPaths';
import './logo.css';

const ICON_BOX = '806 539 388 498';
const WORD_BOX = '300 1076 1404 194';
const MARKS = ICON_MARKS.map((mark, index) => ({
    ...mark,
    order: ICON_MARKS.slice(0, index).filter((item) => item.kind !== 'dot').length,
}));

function IconPaths() {
    return (
        <>
            <path d={ICON_OUTLINE} fillRule="evenodd" />
            {ICON_MARKS.map((mark, index) => <path key={index} d={mark.d} fillRule="evenodd" />)}
        </>
    );
}

export default function Logo({ className = '', inverted = false }) {
    return (
        <span className={`lp-logo${inverted ? ' is-inverted' : ''} ${className}`} role="img" aria-label="PageCraft">
            <svg className="lp-logo-mark" viewBox={ICON_BOX} fill="currentColor" aria-hidden="true">
                <IconPaths />
            </svg>
            <svg className="lp-logo-word" viewBox={WORD_BOX} fill="currentColor" aria-hidden="true">
                {WORDMARK.map((d, index) => <path key={index} d={d} fillRule="evenodd" />)}
            </svg>
        </span>
    );
}

export function AnimatedLogo({ tagline = false, className = '' }) {
    const maskId = `lp-logo-draw-${useId().replace(/:/g, '')}`;

    return (
        <svg
            className={`lp-logo-stacked ${className}`}
            viewBox={tagline ? '296 536 1412 900' : '296 536 1412 738'}
            fill="currentColor"
            role="img"
            aria-label="PageCraft"
        >
            <defs>
                <mask id={maskId} maskUnits="userSpaceOnUse" x="780" y="510" width="440" height="560">
                    <g fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
                        <path className="lg-draw lg-draw-page" pathLength="1" strokeWidth="40" d="M822 575 L1066 555 L1158 630 L1178 1010 L850 1022 Z" />
                        <path className="lg-draw lg-draw-fold" pathLength="1" strokeWidth="30" d="M1066 555 L1072 620 L1158 628" />
                        <path className="lg-draw lg-draw-curl" pathLength="1" strokeWidth="36" d="M1176 894 Q1112 942 1070 1014" />
                    </g>
                </mask>
            </defs>
            <g className="lg-icon">
                <path d={ICON_OUTLINE} fillRule="evenodd" mask={`url(#${maskId})`} />
                {MARKS.map((mark, index) => (
                    <path key={index} className={`lg-mark lg-${mark.kind}`} style={{ '--i': mark.order }} d={mark.d} fillRule="evenodd" />
                ))}
            </g>
            <g className="lg-word">
                {WORDMARK.map((d, index) => (
                    <path key={index} className="lg-char" style={{ '--i': index }} d={d} fillRule="evenodd" />
                ))}
            </g>
            {tagline && (
                <g className="lg-tagline">
                    {TAGLINE.map((d, index) => <path key={index} d={d} fillRule="evenodd" />)}
                </g>
            )}
        </svg>
    );
}
