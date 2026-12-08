import { useEffect, useRef, useState } from 'react';
import ProcessScreen from './ProcessScreens';
import { LockIcon } from './Icons';
import { processSteps } from '../data';
import './process.css';

export default function ProcessSection() {
    const sectionRef = useRef(null);
    const geometryRef = useRef({ top: 0, range: 1 });
    const [active, setActive] = useState(0);
    const count = processSteps.length;

    useEffect(() => {
        const section = sectionRef.current;
        const geometry = geometryRef.current;
        let frame = null;

        function update() {
            frame = null;
            const progress = Math.min(Math.max((window.scrollY - geometry.top) / geometry.range, 0), 1);
            section.style.setProperty('--progress', progress.toFixed(4));
            setActive(Math.min(Math.floor(progress * count), count - 1));
        }

        function measure() {
            geometry.top = section.getBoundingClientRect().top + window.scrollY;
            geometry.range = Math.max(section.offsetHeight - window.innerHeight, 1);
            update();
        }

        function onScroll() {
            if (frame === null) {
                frame = requestAnimationFrame(update);
            }
        }

        const resizeObserver = new ResizeObserver(measure);
        resizeObserver.observe(section);
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', measure);

        return () => {
            resizeObserver.disconnect();
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', measure);
            if (frame !== null) {
                cancelAnimationFrame(frame);
            }
        };
    }, [count]);

    function goTo(index) {
        const { top, range } = geometryRef.current;
        window.scrollTo({ top: top + ((index + 0.5) / count) * range, behavior: 'smooth' });
    }

    return (
        <section id="process" ref={sectionRef} className="lp-process" style={{ '--steps': count }}>
            <div className="lp-process-sticky">
                <div className="lp-container lp-process-grid">
                    <div className="lp-process-copy">
                        <h2 className="lp-heading">From first visit to a live page</h2>
                        <p className="lp-lead">Scroll through the whole journey. Most of it happens in a single evening.</p>
                        <ol className="lp-steps">
                            {processSteps.map((step, index) => (
                                <li key={step.title} className={index === active ? 'is-active' : index < active ? 'is-done' : undefined}>
                                    <button
                                        type="button"
                                        className="lp-step"
                                        onClick={() => goTo(index)}
                                        aria-current={index === active ? 'step' : undefined}
                                    >
                                        <span className="lp-step-number">{index + 1}</span>
                                        <span className="lp-step-body">
                                            <span className="lp-step-title">{step.title}</span>
                                            <span className="lp-step-text"><span>{step.text}</span></span>
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ol>
                    </div>

                    <div className="lp-window">
                        <div className="lp-window-bar">
                            <span className="lp-window-dots" aria-hidden="true"><i /><i /><i /></span>
                            <span className="lp-window-url">
                                <LockIcon />
                                {processSteps[active].url}
                            </span>
                        </div>
                        <div className="lp-window-body">
                            {processSteps.map((step, index) => (
                                <ProcessScreen key={step.title} index={index} active={index === active} />
                            ))}
                        </div>
                        <div className="lp-window-progress" aria-hidden="true"><span /></div>
                    </div>
                </div>
            </div>
        </section>
    );
}
