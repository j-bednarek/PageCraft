import { ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import RevealText from '../../components/RevealText';
import MagneticButton from '../../components/MagneticButton';
import { trackPointer } from '../../lib/motion';
import styles from './Closing.module.css';

export default function Closing({ onStart }) {
    const { t } = useTranslation('landing');
    return (
        <section className={styles.closing} aria-labelledby="closing-title" onPointerMove={trackPointer}>
            <div className={`lx-shell ${styles.inner}`}>
                <RevealText
                    id="closing-title"
                    text={t('closing.title')}
                    className={`lx-display ${styles.title}`}
                    stagger={0.07}
                />
                <p className={styles.lead}>{t('closing.lead')}</p>
                <div className={styles.actions}>
                    <MagneticButton size="lg" onClick={onStart} icon={<ArrowUpRight size={19} strokeWidth={2} />}>
                        {t('hero.start')}
                    </MagneticButton>
                    <MagneticButton size="lg" variant="ghost" to="/templates">
                        {t('closing.browse')}
                    </MagneticButton>
                </div>
            </div>
        </section>
    );
}
