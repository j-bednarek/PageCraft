import { usePalette } from '@app/theme/useTheme';
import RevealText from '../../components/RevealText';
import AccountTile from './AccountTile';
import AddressTile from './AddressTile';
import PreviewTile from './PreviewTile';
import DraftsTile from './DraftsTile';
import EffectsTile from './EffectsTile';
import styles from './Bento.module.css';

export default function BentoSection() {
    const { theme } = usePalette();

    return (
        <section id="account" className={styles.section} aria-labelledby="account-title">
            <div className="lx-shell">
                <header className={styles.head}>
                    <RevealText id="account-title" text="Your pages, all in one place." className={`lx-display lx-h2 ${styles.heading}`} />
                    <p className="lx-lead">
                        One account holds every page you make, which ones are live and how much of your plan you use.
                    </p>
                </header>

                <div className={styles.grid}>
                    <AccountTile theme={theme} />
                    <AddressTile />
                    <PreviewTile />
                    <DraftsTile />
                    <EffectsTile />
                </div>
            </div>
        </section>
    );
}
