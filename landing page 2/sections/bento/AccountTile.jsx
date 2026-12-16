import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import Tile, { TileHead } from './Tile';
import { SPRING_SNAPPY } from '../../lib/motion';
import styles from './Bento.module.css';

// Areas are percentages of the account screenshot (same values as the
// previous landing's AccountSection).
const SPOTS = [
    {
        id: 'pages',
        title: 'Page management',
        text: 'Every page in one list. Edit it, publish it or take it offline from the same row.',
        area: { x: 24.2, y: 63.9, w: 73.6, h: 32.3 },
    },
    {
        id: 'drafts',
        title: 'Drafts',
        text: 'Keep up to five drafts on any plan. A draft starts with your first edit.',
        area: { x: 61, y: 38.4, w: 36.8, h: 24 },
    },
    {
        id: 'plan',
        title: 'Plan',
        text: 'See what you pay and when it renews. Switch between Basic and Pro or add extra pages.',
        area: { x: 86.7, y: 11, w: 11.5, h: 6.8 },
    },
    {
        id: 'settings',
        title: 'Settings',
        text: 'Change your name, email or password, or delete the account together with its pages.',
        area: { x: 2.2, y: 38.4, w: 19.2, h: 7.7 },
    },
];

export default function AccountTile({ theme }) {
    const [active, setActive] = useState('pages');
    const frameRef = useRef(null);
    const { scrollYProgress } = useScroll({ target: frameRef, offset: ['start end', 'end start'] });
    const y = useTransform(scrollYProgress, [0, 1], ['-2.5%', '2.5%']);
    const spot = SPOTS.find((item) => item.id === active);

    return (
        <Tile area="account" className={styles.account} labelledBy="bento-account">
            <TileHead id="bento-account" title="Manage every page from one list">
                Which pages are live, which are drafts and how much of your plan you use.
            </TileHead>

            <div className={styles.spotBar}>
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
            </div>

            {/* The screenshot bleeds off the tile's bottom-right corner. */}
            <div ref={frameRef} className={styles.shot}>
                {/* Image and highlight move together, so the highlight stays on its spot. */}
                <motion.div className={styles.shotLayer} style={{ y, scale: 1.05 }}>
                    <img
                        src={theme === 'dark' ? '/landing/account-pages-dark.webp' : '/landing/account-pages.webp'}
                        alt="The My pages tab in the PageCraft account with one published page and two drafts"
                        width="1788"
                        height="1070"
                        loading="lazy"
                        decoding="async"
                    />
                    <motion.span
                        className={styles.highlight}
                        aria-hidden="true"
                        initial={false}
                        animate={{ left: `${spot.area.x}%`, top: `${spot.area.y}%`, width: `${spot.area.w}%`, height: `${spot.area.h}%` }}
                        transition={SPRING_SNAPPY}
                    />
                </motion.div>
            </div>
        </Tile>
    );
}
