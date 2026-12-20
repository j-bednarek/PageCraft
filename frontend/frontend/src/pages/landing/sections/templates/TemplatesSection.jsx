import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import useFieldText from '../../../../i18n/useFieldText';
import TemplateFan from './TemplateFan';
import { localizeTemplates } from './templateData';
import RevealText from '../../components/RevealText';
import MagneticButton from '../../components/MagneticButton';
import useMediaQuery, { WIDE } from '../../lib/useMediaQuery';
import { EASE_OUT } from '../../lib/motion';
import styles from './TemplatesSection.module.css';

function TemplateCarousel({ templates, selected, onSelect }) {
    const { t } = useTranslation('landing');
    const railRef = useRef(null);
    const cardRefs = useRef([]);
    const frame = useRef(0);
    const firstSelected = useRef(selected);
    const reduced = useReducedMotion();

    function offsetFor(index) {
        const rail = railRef.current;
        const card = cardRefs.current[index];
        return card.offsetLeft - (rail.clientWidth - card.offsetWidth) / 2;
    }

    useEffect(() => {
        const rail = railRef.current;
        const card = cardRefs.current[firstSelected.current];
        rail.scrollLeft = card.offsetLeft - (rail.clientWidth - card.offsetWidth) / 2;
        const pending = frame;
        return () => cancelAnimationFrame(pending.current);
    }, []);

    function nearestToCentre() {
        const rail = railRef.current;
        const centre = rail.scrollLeft + rail.clientWidth / 2;
        let nearest = 0;
        let smallest = Infinity;
        cardRefs.current.forEach((card, index) => {
            const distance = Math.abs(card.offsetLeft + card.offsetWidth / 2 - centre);
            if (distance < smallest) {
                smallest = distance;
                nearest = index;
            }
        });
        return nearest;
    }

    function onScroll() {
        if (frame.current) {
            return;
        }
        frame.current = requestAnimationFrame(() => {
            frame.current = 0;
            onSelect(nearestToCentre());
        });
    }

    function centre(index) {
        railRef.current.scrollTo({ left: offsetFor(index), behavior: reduced ? 'auto' : 'smooth' });
    }

    return (
        <div className={styles.carousel}>
            <div ref={railRef} className={styles.rail} onScroll={onScroll} aria-label={t('templates.label')}>
                {templates.map((template, index) => (
                    <button
                        key={template.key}
                        ref={(node) => {
                            cardRefs.current[index] = node;
                        }}
                        type="button"
                        className={styles.railCard}
                        data-active={index === selected || undefined}
                        aria-current={index === selected ? 'true' : undefined}
                        aria-label={`${template.name}, ${template.category}`}
                        onClick={() => centre(index)}
                    >
                        <img src={template.image} alt="" loading="lazy" decoding="async" draggable="false" />
                        <span className={styles.railName} aria-hidden="true">{template.name}</span>
                    </button>
                ))}
            </div>
            <div className={styles.dots}>
                {templates.map((template, index) => (
                    <button
                        key={template.key}
                        type="button"
                        className={styles.dot}
                        aria-label={t('templates.show', { name: template.name })}
                        aria-current={index === selected ? 'true' : undefined}
                        onClick={() => centre(index)}
                    />
                ))}
            </div>
        </div>
    );
}

function Details({ template, onUseTemplate }) {
    const { t } = useTranslation('landing');
    return (
        <div className={styles.details}>
            <AnimatePresence mode="wait" initial={false}>
                <m.div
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
                        <p className="lx-label">{t('templates.stylesIncluded')}</p>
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
                                    {preset.label}
                                </li>
                            ))}
                        </ul>
                    </div>
                </m.div>
            </AnimatePresence>
            <div className={styles.actions}>
                <MagneticButton onClick={() => onUseTemplate(template.key)}>{t('templates.use')}</MagneticButton>
                <Link to="/templates" className={styles.gallery}>{t('templates.openGallery')}</Link>
            </div>
        </div>
    );
}

export default function TemplatesSection({ onUseTemplate }) {
    const { t } = useTranslation('landing');
    const fieldText = useFieldText();
    const templates = localizeTemplates(t, fieldText);
    const sectionRef = useRef(null);
    const wide = useMediaQuery(WIDE);
    const [selected, setSelected] = useState(2);
    const template = templates[selected];

    return (
        <section id="templates" ref={sectionRef} className={styles.section} aria-labelledby="templates-title">
            <div className={styles.ambient} aria-hidden="true">
                {templates.map((item, index) => (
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
                    <RevealText id="templates-title" text={t('templates.title')} className={`lx-display lx-h2 ${styles.title}`} />
                    <p className={`lx-lead ${styles.lead}`}>
                        {t('templates.lead')}
                    </p>
                </header>

                <div className={styles.stage}>
                    {wide
                        ? <TemplateFan templates={templates} selected={selected} onSelect={setSelected} sectionRef={sectionRef} />
                        : <TemplateCarousel templates={templates} selected={selected} onSelect={setSelected} />}
                </div>

                <Details template={template} onUseTemplate={onUseTemplate} />
            </div>
        </section>
    );
}
