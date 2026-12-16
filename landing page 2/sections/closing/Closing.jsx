import { ArrowUpRight } from 'lucide-react';
import RevealText from '../../components/RevealText';
import MagneticButton from '../../components/MagneticButton';
import { trackPointer } from '../../lib/motion';
import styles from './Closing.module.css';

export default function Closing({ onStart }) {
    return (
        <section className={styles.closing} aria-labelledby="closing-title" onPointerMove={trackPointer}>
            <div className={`lx-shell ${styles.inner}`}>
                <RevealText
                    id="closing-title"
                    text="Your page could be online tonight."
                    className={`lx-display ${styles.title}`}
                    stagger={0.07}
                />
                <p className={styles.lead}>Pick a template now and publish it before the evening is over.</p>
                <div className={styles.actions}>
                    <MagneticButton size="lg" onClick={onStart} icon={<ArrowUpRight size={19} strokeWidth={2} />}>
                        Start for free
                    </MagneticButton>
                    <MagneticButton size="lg" variant="ghost" to="/templates">
                        Browse templates
                    </MagneticButton>
                </div>
            </div>
        </section>
    );
}
