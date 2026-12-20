import './pricing.css';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function PlanCard({ name, description, price, features = [], featured = false, current = false, index = 0, children }) {
    const { t } = useTranslation();
    const className = ['lp-plan', featured && 'lp-plan-featured', current && 'is-current'].filter(Boolean).join(' ');

    return (
        <article className={className} style={{ '--index': index }}>
            <div className="lp-plan-content">
                <div className="lp-plan-top">
                    <h3 className="lp-plan-name">{name}</h3>
                    {current && <span className="lp-plan-badge">{t('plans.yourPlan')}</span>}
                </div>
                {description && <p className="lp-plan-text">{description}</p>}
                <p className="lp-plan-price">
                    <strong>{price}</strong>
                    <span>{t('plans.perMonth')}</span>
                </p>
                <ul className="lp-plan-features">
                    {features.map((feature) => (
                        <li key={feature}><Check size={16} strokeWidth={2.2} />{feature}</li>
                    ))}
                </ul>
                {children}
            </div>
        </article>
    );
}
