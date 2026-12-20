import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { plans } from '../../data';
import RevealText from '../../components/RevealText';
import MagneticButton from '../../components/MagneticButton';
import { trackPointer } from '../../lib/motion';
import styles from './PricingSection.module.css';

function PriceCard({ plan, onChoose }) {
    const { t } = useTranslation('landing');
    const featured = Boolean(plan.featured);
    const titleId = `plan-${plan.key}`;
    const features = t(`pricing.plans.${plan.key}.features`, { returnObjects: true });

    return (
        <article
            className={`lx-spot ${styles.card}`}
            data-featured={featured || undefined}
            aria-labelledby={titleId}
            onPointerMove={trackPointer}
        >
            <header className={styles.cardHead}>
                <h3 id={titleId} className={styles.name}>{t(`plans.names.${plan.key}`, { ns: 'common' })}</h3>
                {featured && <span className={styles.badge}>{t('pricing.recommended')}</span>}
            </header>
            <p className={styles.description}>{t(`pricing.plans.${plan.key}.description`)}</p>
            <p className={styles.price}>
                <span className={styles.amount}>{plan.price}</span>
                <span className={styles.unit}>
                    <b>zł</b>
                    {t('plans.perMonth', { ns: 'common' })}
                </span>
            </p>
            <ul className={styles.features}>
                {features.map((feature) => (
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
                onClick={() => onChoose(plan.key)}
            >
                {t(`pricing.plans.${plan.key}.cta`)}
            </MagneticButton>
        </article>
    );
}

export default function PricingSection({ onChoose }) {
    const { t } = useTranslation('landing');
    return (
        <section id="pricing" className={styles.section} aria-labelledby="pricing-title">
            <div className="lx-shell">
                <header className={styles.head}>
                    <RevealText id="pricing-title" text={t('pricing.title')} className={`lx-display lx-h2 ${styles.heading}`} />
                    <p className="lx-lead">{t('pricing.lead')}</p>
                </header>
                <div className={styles.plans}>
                    {plans.map((plan) => (
                        <PriceCard key={plan.key} plan={plan} onChoose={onChoose} />
                    ))}
                </div>
                <p className={styles.note}>{t('pricing.note')}</p>
            </div>
        </section>
    );
}
