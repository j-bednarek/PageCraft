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
    const { theme } = usePalette();
    // On phones the section keeps three simpler tiles; the drafts limit moves
    // into the account tile's text and the effects demo is left out.
    const compact = useMediaQuery(COMPACT);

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
