import ShaderGlow from './ShaderGlow';
import { CheckIcon } from './Icons';
import './pricing.css';

const MAX_TILT = 8;
const cardBounds = new WeakMap();

function startTilt(event) {
    cardBounds.set(event.currentTarget, event.currentTarget.getBoundingClientRect());
}

function trackPointer(event) {
    if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }
    const card = event.currentTarget;
    const bounds = cardBounds.get(card) ?? card.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const offsetX = x / bounds.width - 0.5;
    const offsetY = y / bounds.height - 0.5;
    card.style.setProperty('--mx', `${x}px`);
    card.style.setProperty('--my', `${y}px`);
    card.style.setProperty('--rx', `${(-offsetY * MAX_TILT * 2).toFixed(2)}deg`);
    card.style.setProperty('--ry', `${(offsetX * MAX_TILT * 2).toFixed(2)}deg`);
}

function stopTilt(event) {
    event.currentTarget.style.setProperty('--rx', '0deg');
    event.currentTarget.style.setProperty('--ry', '0deg');
}

export default function PlanCard({ name, description, price, features = [], featured = false, current = false, index = 0, children }) {
    const className = ['lp-plan', featured && 'lp-plan-featured', current && 'is-current'].filter(Boolean).join(' ');

    return (
        <article
            className={className}
            style={{ '--index': index }}
            onPointerEnter={startTilt}
            onPointerMove={trackPointer}
            onPointerLeave={stopTilt}
        >
            {featured && <ShaderGlow className="lp-plan-glow" tokens="pro" />}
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
