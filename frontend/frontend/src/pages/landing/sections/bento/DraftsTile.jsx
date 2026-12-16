import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus } from 'lucide-react';
import Tile, { TileHead } from './Tile';
import { SPRING_BOUNCY } from '../../lib/motion';
import styles from './Bento.module.css';

const LIMIT = 5;
const THUMBS = [
    '/thumbnails/bistro.webp',
    '/thumbnails/portfolio_minimal.webp',
    '/thumbnails/event_invite.webp',
    '/thumbnails/local_business.webp',
    '/thumbnails/resume_classic.webp',
];

export default function DraftsTile() {
    const [drafts, setDrafts] = useState(2);
    const full = drafts >= LIMIT;

    return (
        <Tile area="drafts" className={styles.drafts} labelledBy="bento-drafts">
            <TileHead id="bento-drafts" title="Up to five drafts">
                Available on every plan. A draft starts with your first edit, so browsing templates costs nothing.
            </TileHead>

            <ol className={styles.slots} aria-label={`${drafts} of ${LIMIT} drafts in use`}>
                {THUMBS.map((thumb, index) => (
                    <li key={thumb} className={styles.slot}>
                        <AnimatePresence>
                            {index < drafts && (
                                <motion.img
                                    src={thumb}
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                    className={styles.draft}
                                    initial={{ opacity: 0, y: 14, scale: 0.7, rotate: -6 }}
                                    animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                                    exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.18 } }}
                                    transition={SPRING_BOUNCY}
                                />
                            )}
                        </AnimatePresence>
                    </li>
                ))}
            </ol>

            <div className={styles.draftBar}>
                <span className={styles.draftCount}>
                    <b>{drafts}</b>/{LIMIT} in use
                </span>
                <div className={styles.draftActions}>
                    {drafts > 0 && (
                        <button type="button" className={styles.textButton} onClick={() => setDrafts(0)}>Clear</button>
                    )}
                    <button type="button" className={styles.smallButton} disabled={full} onClick={() => setDrafts((count) => Math.min(LIMIT, count + 1))}>
                        {!full && <Plus size={14} strokeWidth={2.2} aria-hidden="true" />}
                        {full ? 'All five in use' : 'New draft'}
                    </button>
                </div>
            </div>
        </Tile>
    );
}
