import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FanGallery from './FanGallery';
import { ArrowIcon } from './Icons';
import { templates } from '../data';

export default function TemplatesSection() {
    const [active, setActive] = useState(-1);
    const navigate = useNavigate();

    return (
        <section id="templates" className={active >= 0 ? 'lp-section lp-templates has-preview' : 'lp-section lp-templates'}>
            <div className="lp-templates-bg" aria-hidden="true">
                {templates.map((template, index) => (
                    <img key={template.src} src={template.src} alt="" loading="lazy" decoding="async" className={index === active ? 'is-active' : undefined} />
                ))}
            </div>
            <div className="lp-templates-veil" aria-hidden="true" />
            <div className="lp-container">
                <header className="lp-head lp-head-center">
                    <h2 className="lp-heading">Start from a template that fits</h2>
                    <p className="lp-lead">Five ready layouts for restaurants, local services, portfolios, CVs and events. Hover over a card to see it full size.</p>
                </header>
                <div className="lp-templates-fan">
                    <FanGallery
                        items={templates}
                        cardWidth={162}
                        aspectRatio={0.8}
                        spacing={0.69}
                        curve={0.14}
                        tilt={14.5}
                        lift={42}
                        spread={0.2}
                        stackFrom="left"
                        speed={0.7}
                        stagger={0.09}
                        bounce={0.35}
                        hoverSpeed={0.28}
                        radius={18}
                        trigger="scroll"
                        viewportStart={75}
                        once={true}
                        onActiveChange={setActive}
                        onSelect={() => navigate('/templates')}
                    />
                </div>
                <div className="lp-templates-cta">
                    <Link to="/templates" className="lp-button lp-button-dark">
                        Browse the template gallery
                        <ArrowIcon />
                    </Link>
                </div>
            </div>
        </section>
    );
}
