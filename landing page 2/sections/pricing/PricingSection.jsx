import { Check } from 'lucide-react';
import { plans } from '@app/pages/landing/data';
import RevealText from '../../components/RevealText';
import MagneticButton from '../../components/MagneticButton';
import { trackPointer } from '../../lib/motion';
import styles from './PricingSection.module.css';

function PriceCard({ plan, onChoose }) {
    const featured = Boolean(plan.featured);
    const titleId = `plan-${plan.name.toLowerCase()}`;

    return (
        <article
            className={`lx-spot ${styles.card}`}
            data-featured={featured || undefined}
            aria-labelledby={titleId}
            onPointerMove={trackPointer}
        >
            <header className={styles.cardHead}>
                <h3 id={titleId} className={styles.name}>{plan.name}</h3>
                {featured && <span className={styles.badge}>Recommended</span>}
            </header>
            <p className={styles.description}>{plan.description}</p>
            <p className={styles.price}>
                <span className={styles.amount}>{plan.price}</span>
                <span className={styles.unit}>
                    <b>zł</b>
                    a month
                </span>
            </p>
            <ul className={styles.features}>
                {plan.features.map((feature) => (
                    <li key={feature}>
                        <Check size={15} strokeWidth={2.4} aria-hidden="true" />
                        {feature}
                    </li>
                ))}
            </ul>
            <MagneticButton
                variant={featured ? 'primary' : 'ghost'}
                strength={0.18}
                className={styles.cta}
                onClick={() => onChoose(plan.name)}
            >
                {plan.cta}
            </MagneticButton>
        </article>
    );
}

export default function PricingSection({ onChoose }) {
    return (
        <section id="pricing" className={styles.section} aria-labelledby="pricing-title">
            <div className="lx-shell">
                <header className={styles.head}>
                    <RevealText id="pricing-title" text="Build for free. Pay when you publish." className={`lx-display lx-h2 ${styles.heading}`} />
                    <p className="lx-lead">
                        Building and previewing is free. Pick a plan when you want your page online, and cancel any time.
                    </p>
                </header>
                <div className={styles.plans}>
                    {plans.map((plan) => (
                        <PriceCard key={plan.name} plan={plan} onChoose={onChoose} />
                    ))}
                </div>
                <p className={styles.note}>Prices in złoty, billed monthly. Payments are handled by Stripe.</p>
            </div>
        </section>
    );
}
