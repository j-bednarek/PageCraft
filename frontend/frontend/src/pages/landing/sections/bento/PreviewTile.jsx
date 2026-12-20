import { useState } from 'react';
import { m } from 'motion/react';
import { Monitor, Smartphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Tile, { TileHead } from './Tile';
import Segmented from './Segmented';
import { SPRING_SOFT } from '../../lib/motion';
import styles from './Bento.module.css';

const DEVICES = [
    { value: 'desktop', icon: <Monitor size={14} strokeWidth={1.8} aria-hidden="true" /> },
    { value: 'mobile', icon: <Smartphone size={14} strokeWidth={1.8} aria-hidden="true" /> },
];

export default function PreviewTile({ compact = false }) {
    const { t } = useTranslation('landing');
    const [headline, setHeadline] = useState('Studio Fryzur Lena');
    const devices = DEVICES.map((item) => ({ ...item, label: t(`bento.preview.${item.value}`) }));
    const [device, setDevice] = useState('desktop');

    return (
        <Tile area="preview" className={styles.preview} labelledBy="bento-preview">
            <TileHead id="bento-preview" title={t('bento.preview.title')}>
                {t('bento.preview.text')}
            </TileHead>

            <div className={styles.previewControls}>
                <label className={styles.previewField}>
                    <span className="lx-label">{t('bento.preview.headline')}</span>
                    <input
                        className={styles.previewInput}
                        value={headline}
                        maxLength={40}
                        spellCheck={false}
                        onChange={(event) => setHeadline(event.target.value)}
                    />
                </label>
                {!compact && (
                    <Segmented label={t('bento.preview.size')} options={devices} value={device} onChange={setDevice} />
                )}
            </div>

            <div className={styles.previewStage}>
                <m.div
                    className={styles.device}
                    data-device={device}
                    initial={false}
                    animate={{ width: compact || device === 'desktop' ? '100%' : '42%' }}
                    transition={SPRING_SOFT}
                >
                    <div className={styles.devicePage}>
                        <span className={styles.deviceTag}>Fryzjer damski i męski</span>
                        <p className={styles.deviceTitle}>
                            {headline || t('bento.preview.placeholder')}
                            <i className={styles.deviceCaret} aria-hidden="true" />
                        </p>
                        <p className={styles.deviceText}>Strzyżenie, koloryzacja i pielęgnacja włosów w spokojnej atmosferze.</p>
                        <span className={styles.deviceButton}>Zadzwoń i umów wizytę</span>
                    </div>
                </m.div>
            </div>
        </Tile>
    );
}
