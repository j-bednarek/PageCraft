import { useRef, useState } from 'react';
import { m, useScroll, useTransform } from 'motion/react';
import { Lock } from 'lucide-react';
import Tile, { TileHead } from './Tile';
import { SPRING_SNAPPY } from '../../lib/motion';
import { usePerformanceTier } from '../../lib/performance';
import styles from './Bento.module.css';

// Areas are percentages of the account screenshot (public/landing/account-pages*.webp),
// measured from the page layout when the screenshot was taken.
const SPOTS = [
    {
        id: 'pages',
        title: 'Page management',
        text: 'Every page in one list. Edit it, publish it or take it offline from the same row.',
        area: { x: 25.9, y: 64.6, w: 72.3, h: 33.4 },
    },
    {
        id: 'drafts',
        title: 'Drafts',
        text: 'Keep up to five drafts on any plan. A draft starts with your first edit.',
        area: { x: 62.1, y: 40.1, w: 36, h: 23.4 },
    },
    {
        id: 'plan',
        title: 'Plan',
        text: 'See what you pay and when it renews. Switch between Basic and Pro or add extra pages.',
        area: { x: 87.4, y: 11.3, w: 10.7, h: 6.9 },
    },
    {
        id: 'settings',
        title: 'Settings',
        text: 'Change your name, email or password, or delete the account together with its pages.',
        area: { x: 1.9, y: 40.6, w: 20.9, h: 8.1 },
    },
];

export default function AccountTile({ theme, compact = false }) {
    const [active, setActive] = useState('pages');
    const frameRef = useRef(null);
    const { scrollYProgress } = useScroll({ target: frameRef, offset: ['start end', 'end start'] });
    // The whole window drifts a few pixels against the tile. The screenshot
    // itself is never cropped, so the highlighted areas always line up.
    // On the lite tier the window stays put: without a GPU, moving it means
    // repainting the whole screenshot on every scrolled frame.
    const y = useTransform(scrollYProgress, [0, 1], [12, -12]);
    const lite = usePerformanceTier() === 'lite';
    const spot = SPOTS.find((item) => item.id === active);

    return (
        <Tile area="account" className={styles.account} labelledBy="bento-account">
            <TileHead id="bento-account" title="Manage every page from one list">
                Which pages are live, which are drafts and how much of your plan you use.
                {compact && ' Every plan keeps up to five drafts.'}
            </TileHead>

            <m.figure ref={frameRef} className={styles.shotFrame} style={lite ? undefined : { y }}>
                <div className={styles.shotBar}>
                    <Lock size={11} strokeWidth={2} aria-hidden="true" />
                    <span>pg-craft.com/account</span>
                </div>
                <div className={styles.shot}>
                    <img
                        src={theme === 'dark' ? '/landing/account-pages-dark.webp' : '/landing/account-pages.webp'}
                        alt="The My pages tab in the PageCraft account with one published page and two drafts"
                        width="1788"
                        height="1070"
                        loading="lazy"
                        decoding="async"
                    />
                    {!compact && (
                        <m.span
                            className={styles.highlight}
                            aria-hidden="true"
                            initial={false}
                            animate={{ left: `${spot.area.x}%`, top: `${spot.area.y}%`, width: `${spot.area.w}%`, height: `${spot.area.h}%` }}
                            transition={SPRING_SNAPPY}
                        />
                    )}
                </div>
            </m.figure>

            {!compact && <div className={styles.spotBar}>
                <div className={styles.spotList} role="group" aria-label="Parts of the account page">
                    {SPOTS.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            className={styles.spotButton}
                            aria-pressed={item.id === active}
                            onPointerEnter={() => setActive(item.id)}
                            onFocus={() => setActive(item.id)}
                            onClick={() => setActive(item.id)}
                        >
                            {item.title}
                        </button>
                    ))}
                </div>
                <p className={styles.spotText} aria-live="polite">{spot.text}</p>
            </div>}
        </Tile>
    );
}
