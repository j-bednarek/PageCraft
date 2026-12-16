import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import TemplateFan from './TemplateFan';
import { TEMPLATES } from './templateData';
import RevealText from '../../components/RevealText';
import MagneticButton from '../../components/MagneticButton';
import useMediaQuery, { WIDE } from '../../lib/useMediaQuery';
import { EASE_OUT } from '../../lib/motion';
import styles from './TemplatesSection.module.css';

// On narrow screens the fan becomes a row of cards you swipe through.
function TemplateRail({ selected, onSelect }) {
    return (
        <div className={styles.rail} role="radiogroup" aria-label="Templates">
            {TEMPLATES.map((template, index) => (
                <button
                    key={template.key}
                    type="button"
                    role="radio"
                    aria-checked={selected === index}
                    className={styles.railCard}
                    onClick={() => onSelect(index)}
                >
                    <img src={template.image} alt="" loading="lazy" decoding="async" draggable="false" />
                    <span className={styles.railName}>{template.name}</span>
                </button>
            ))}
        </div>
    );
}

function Details({ template, onUseTemplate }) {
    return (
        <div className={styles.details}>
            <AnimatePresence mode="wait" initial={false}>
                <motion.div
                    key={template.key}
                    className={styles.detailsGrid}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: EASE_OUT }}
                >
                    <div className={styles.identity}>
                        <h3 className={styles.name}>{template.name}</h3>
                        <p className="lx-label">{template.category}</p>
                    </div>
                    <p className={styles.blurb}>{template.blurb}</p>
                    <div className={styles.presets}>
                        <p className="lx-label">Styles included</p>
                        <ul>
                            {template.presets.map((preset) => (
                                <li key={preset.name}>
                                    <span
                                        className={styles.chip}
                                        aria-hidden="true"
                                        style={{ '--chip-bg': preset.bg, '--chip-accent': preset.accent, '--chip-ink': preset.ink }}
                                    >
                                        <i />
                                        <i />
                                        <i />
                                    </span>
                                    {preset.name}
                                </li>
                            ))}
                        </ul>
                    </div>
                </motion.div>
            </AnimatePresence>
            <div className={styles.actions}>
                <MagneticButton onClick={() => onUseTemplate(template.key)}>Use this template</MagneticButton>
                <Link to="/templates" className={styles.gallery}>Open the gallery</Link>
            </div>
        </div>
    );
}

export default function TemplatesSection({ onUseTemplate }) {
    const sectionRef = useRef(null);
    const wide = useMediaQuery(WIDE);
    const [selected, setSelected] = useState(2);
    const template = TEMPLATES[selected];

    return (
        <section id="templates" ref={sectionRef} className={styles.section} aria-labelledby="templates-title">
            <div className={styles.ambient} aria-hidden="true">
                {TEMPLATES.map((item, index) => (
                    <img
                        key={item.key}
                        src={item.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        data-active={index === selected || undefined}
                    />
                ))}
            </div>

            <div className="lx-shell">
                <header className={styles.head}>
                    <RevealText id="templates-title" text="Start from a template that fits." className={`lx-display lx-h2 ${styles.title}`} />
                    <p className={`lx-lead ${styles.lead}`}>
                        Five layouts for restaurants, local services, portfolios, CVs and events. Each one comes with four
                        colour and font styles you can switch in a click.
                    </p>
                </header>

                <div className={styles.stage}>
                    {wide
                        ? <TemplateFan templates={TEMPLATES} selected={selected} onSelect={setSelected} sectionRef={sectionRef} />
                        : <TemplateRail selected={selected} onSelect={setSelected} />}
                </div>

                <Details template={template} onUseTemplate={onUseTemplate} />
            </div>
        </section>
    );
}
