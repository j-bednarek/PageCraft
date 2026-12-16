import { useState } from 'react';
import { motion } from 'motion/react';
import Tile, { TileHead } from './Tile';
import Segmented from './Segmented';
import styles from './Bento.module.css';

// The same three choices the editor offers under "Effects"
// (EFFECT_FIELDS in src/pages/templates/themeOptions.js).
const GROUPS = [
    { key: 'radius', label: 'Corners', options: [['sharp', 'Sharp'], ['soft', 'Soft'], ['round', 'Round']] },
    { key: 'motion', label: 'Animations', options: [['none', 'None'], ['subtle', 'Subtle'], ['lively', 'Lively']] },
    { key: 'hover', label: 'Hover effect', options: [['none', 'None'], ['lift', 'Lift'], ['glow', 'Glow']] },
];

const ENTRANCE = {
    none: { initial: false },
    subtle: { initial: { opacity: 0, y: 12 }, step: 0.08, spring: { stiffness: 180, damping: 26 } },
    lively: { initial: { opacity: 0, y: 36, scale: 0.92 }, step: 0.12, spring: { stiffness: 260, damping: 15 } },
};

function Sample({ level }) {
    const entrance = ENTRANCE[level];
    const item = (index) => (entrance.initial === false
        ? {}
        : {
            initial: entrance.initial,
            animate: { opacity: 1, y: 0, scale: 1 },
            transition: { type: 'spring', ...entrance.spring, delay: index * entrance.step },
        });

    return (
        <div className={styles.sampleCard}>
            <motion.div className={styles.sampleImage} {...item(0)} />
            <motion.p className={styles.sampleTitle} {...item(1)}>Koloryzacja</motion.p>
            <motion.p className={styles.sampleText} {...item(2)}>Farbowanie jednolite z konsultacją koloru</motion.p>
            <motion.div className={styles.sampleRow} {...item(3)}>
                <span className={styles.samplePrice}>od 180 zł</span>
                <span className={styles.sampleButton}>Umów wizytę</span>
            </motion.div>
        </div>
    );
}

export default function EffectsTile() {
    const [effects, setEffects] = useState({ radius: 'soft', motion: 'lively', hover: 'lift' });
    const [replay, setReplay] = useState(0);

    function choose(group, value) {
        setEffects((current) => ({ ...current, [group]: value }));
        if (group === 'motion') {
            setReplay((count) => count + 1);
        }
    }

    return (
        <Tile area="effects" className={styles.effects} labelledBy="bento-effects">
            <div className={styles.effectsCopy}>
                <TileHead id="bento-effects" title="Corners, motion and hover">
                    Decide how sharp the corners are, how sections slide in and how buttons react to the mouse.
                </TileHead>
                <div className={styles.effectGroups}>
                    {GROUPS.map((group) => (
                        <div key={group.key} className={styles.effectGroup}>
                            <span className="lx-label">{group.label}</span>
                            <Segmented
                                label={group.label}
                                options={group.options.map(([value, label]) => ({ value, label }))}
                                value={effects[group.key]}
                                onChange={(value) => choose(group.key, value)}
                                layoutId={`lx-effect-${group.key}`}
                            />
                        </div>
                    ))}
                </div>
            </div>

            <div className={styles.sample} data-radius={effects.radius} data-hover={effects.hover}>
                <Sample key={`${effects.motion}-${replay}`} level={effects.motion} />
                <p className="lx-label">Hover the card</p>
            </div>
        </Tile>
    );
}
