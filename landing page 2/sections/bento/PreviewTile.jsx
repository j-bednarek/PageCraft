import { useState } from 'react';
import { motion } from 'motion/react';
import { Monitor, Smartphone } from 'lucide-react';
import Tile, { TileHead } from './Tile';
import Segmented from './Segmented';
import { SPRING_SOFT } from '../../lib/motion';
import styles from './Bento.module.css';

const DEVICES = [
    { value: 'desktop', label: 'Desktop', icon: <Monitor size={14} strokeWidth={1.8} aria-hidden="true" /> },
    { value: 'mobile', label: 'Mobile', icon: <Smartphone size={14} strokeWidth={1.8} aria-hidden="true" /> },
];

// Copy from the Local Business template (Studio Fryzur Lena).
export default function PreviewTile({ compact = false }) {
    const [headline, setHeadline] = useState('Studio Fryzur Lena');
    const [device, setDevice] = useState('desktop');

    return (
        <Tile area="preview" className={styles.preview} labelledBy="bento-preview">
            <TileHead id="bento-preview" title="See each edit as you type">
                The preview follows every keystroke, on a desktop screen and on a phone.
            </TileHead>

            <div className={styles.previewControls}>
                <label className={styles.previewField}>
                    <span className="lx-label">Headline</span>
                    <input
                        className={styles.previewInput}
                        value={headline}
                        maxLength={40}
                        spellCheck={false}
                        onChange={(event) => setHeadline(event.target.value)}
                    />
                </label>
                {/* A phone already shows the narrow layout, so the size switch is left out there. */}
                {!compact && (
                    <Segmented label="Preview size" options={DEVICES} value={device} onChange={setDevice} layoutId="lx-preview-device" />
                )}
            </div>

            <div className={styles.previewStage}>
                <motion.div
                    className={styles.device}
                    data-device={device}
                    initial={false}
                    animate={{ width: compact || device === 'desktop' ? '100%' : '42%' }}
                    transition={SPRING_SOFT}
                >
                    <div className={styles.devicePage}>
                        <span className={styles.deviceTag}>Fryzjer damski i męski</span>
                        <p className={styles.deviceTitle}>
                            {headline || 'Your headline'}
                            <i className={styles.deviceCaret} aria-hidden="true" />
                        </p>
                        <p className={styles.deviceText}>Strzyżenie, koloryzacja i pielęgnacja włosów w spokojnej atmosferze.</p>
                        <span className={styles.deviceButton}>Zadzwoń i umów wizytę</span>
                    </div>
                </motion.div>
            </div>
        </Tile>
    );
}
