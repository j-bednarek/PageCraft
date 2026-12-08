import { useRef } from 'react';
import PlanCard from './PlanCard';
import { plans } from '../data';
import { useInView } from '../hooks';

export default function PricingSection({ onChoose }) {
    const gridRef = useRef(null);
    const inView = useInView(gridRef);

    return (
        <section id="pricing" className="lp-section lp-pricing">
            <div className="lp-container">
                <header className="lp-head lp-head-center">
                    <h2 className="lp-heading">Simple plans. Pay when you publish.</h2>
                    <p className="lp-lead">Building and previewing is free. Pick a plan when you want your page online, and cancel any time.</p>
                </header>
                <div ref={gridRef} className={inView ? 'lp-plans is-visible' : 'lp-plans'}>
                    {plans.map((plan, index) => (
                        <PlanCard
                            key={plan.name}
                            index={index}
                            name={plan.name}
                            description={plan.description}
                            price={`${plan.price} zł`}
                            features={plan.features}
                            featured={plan.featured}
                        >
                            <button type="button" className="lp-plan-button" onClick={() => onChoose?.(plan.name)}>{plan.cta}</button>
                        </PlanCard>
                    ))}
                </div>
                <p className="lp-plans-note">Prices in złoty, billed monthly. Payments are handled by Stripe.</p>
            </div>
        </section>
    );
}
