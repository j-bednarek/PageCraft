import { CheckIcon } from './Icons';
import './pricing.css';

// One plan on the Plan & billing tab of /account. Purely presentational: the
// button that changes the plan comes in as children from PlanTab.
export default function PlanCard({ name, description, price, features = [], featured = false, current = false, index = 0, children }) {
    const className = ['lp-plan', featured && 'lp-plan-featured', current && 'is-current'].filter(Boolean).join(' ');

    return (
        <article className={className} style={{ '--index': index }}>
            <div className="lp-plan-content">
                <div className="lp-plan-top">
                    <h3 className="lp-plan-name">{name}</h3>
                    {current && <span className="lp-plan-badge">Your plan</span>}
                </div>
                {description && <p className="lp-plan-text">{description}</p>}
                <p className="lp-plan-price">
                    <strong>{price}</strong>
                    <span>a month</span>
                </p>
                <ul className="lp-plan-features">
                    {features.map((feature) => (
                        <li key={feature}><CheckIcon />{feature}</li>
                    ))}
                </ul>
                {children}
            </div>
        </article>
    );
}
