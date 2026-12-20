import { useRef, useState } from 'react';
import { m, useScroll, useTransform } from 'motion/react';
import { Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Tile, { TileHead } from './Tile';
import { SPRING_SNAPPY } from '../../lib/motion';
import { usePerformanceTier } from '../../lib/performance';
import styles from './Bento.module.css';

const SPOTS = [
    {
        id: 'pages',
        area: { x: 26, y: 63.9, w: 72.5, h: 33.5 },
    },
    {
        id: 'drafts',
        area: { x: 62.3, y: 39.5, w: 36.1, h: 23.3 },
    },
    {
        id: 'plan',
        area: { x: 87.5, y: 10.7, w: 10.9, h: 6.9 },
    },
    {
        id: 'settings',
        area: { x: 1.6, y: 39.9, w: 21.3, h: 8.1 },
    },
];

export default function AccountTile({ theme, compact = false }) {
    const { t, i18n } = useTranslation('landing');
    const [active, setActive] = useState('pages');
    const frameRef = useRef(null);
    const { scrollYProgress } = useScroll({ target: frameRef, offset: ['start end', 'end start'] });
    const y = useTransform(scrollYProgress, [0, 1], [12, -12]);
    const lite = usePerformanceTier() === 'lite';
    const spot = SPOTS.find((item) => item.id === active);
    const screenshot = `/landing/account-pages${theme === 'dark' ? '-dark' : ''}${i18n.language === 'pl' ? '-pl' : ''}.webp`;

    return (
        <Tile area="account" className={styles.account} labelledBy="bento-account">
            <TileHead id="bento-account" title={t('bento.account.title')}>
                {t('bento.account.text')}
                {compact && ` ${t('bento.account.compactNote')}`}
            </TileHead>

            <m.figure ref={frameRef} className={styles.shotFrame} style={lite ? undefined : { y }}>
                <div className={styles.shotBar}>
                    <Lock size={11} strokeWidth={2} aria-hidden="true" />
                    <span>pg-craft.com/account</span>
                </div>
                <div className={styles.shot}>
                    <img
                        src={screenshot}
                        alt={t('bento.account.alt')}
                        width="1721"
                        height="1047"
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
                <div className={styles.spotList} role="group" aria-label={t('bento.account.parts')}>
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
                            {t(`bento.account.spots.${item.id}.title`)}
                        </button>
                    ))}
                </div>
                <p className={styles.spotText} aria-live="polite">{t(`bento.account.spots.${spot.id}.text`)}</p>
            </div>}
        </Tile>
    );
}
