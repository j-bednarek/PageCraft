import { useTranslation } from 'react-i18next';
import { usePalette } from '../../../../theme/useTheme';
import RevealText from '../../components/RevealText';
import useMediaQuery, { COMPACT } from '../../lib/useMediaQuery';
import AccountTile from './AccountTile';
import AddressTile from './AddressTile';
import PreviewTile from './PreviewTile';
import DraftsTile from './DraftsTile';
import EffectsTile from './EffectsTile';
import styles from './Bento.module.css';

export default function BentoSection() {
    const { t } = useTranslation('landing');
    const { theme } = usePalette();
    const compact = useMediaQuery(COMPACT);

    return (
        <section id="account" className={styles.section} aria-labelledby="account-title">
            <div className="lx-shell">
                <header className={styles.head}>
                    <RevealText id="account-title" text={t('bento.title')} className={`lx-display lx-h2 ${styles.heading}`} />
                    <p className="lx-lead">{t('bento.lead')}</p>
                </header>

                <div className={styles.grid}>
                    <AccountTile theme={theme} compact={compact} />
                    <AddressTile compact={compact} />
                    <PreviewTile compact={compact} />
                    {!compact && <DraftsTile />}
                    {!compact && <EffectsTile />}
                </div>
            </div>
        </section>
    );
}
