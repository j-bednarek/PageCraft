import { useId, useRef, useState } from 'react';
import { AnimatePresence, m, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { ArrowLeft, ArrowRight, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { processSteps } from '../../data';
import { usePalette } from '../../../../theme/useTheme';
import RevealText from '../../components/RevealText';
import useScrollTo from '../../lib/useScrollTo';
import useMediaQuery, { WIDE } from '../../lib/useMediaQuery';
import useTypedText from '../../lib/useTypedText';
import { EASE_OUT } from '../../lib/motion';
import styles from './ProcessSection.module.css';

const COUNT = processSteps.length;
const pad = (value) => String(value).padStart(2, '0');

const roll = {
    enter: (direction) => ({ y: direction > 0 ? '105%' : '-105%' }),
    center: { y: '0%' },
    exit: (direction) => ({ y: direction > 0 ? '-105%' : '105%' }),
};

function useSteps() {
    const { t, i18n } = useTranslation('landing');
    return processSteps.map((step) => ({
        ...step,
        language: i18n.language,
        title: t(`process.steps.${step.key}.title`),
        text: t(`process.steps.${step.key}.text`),
        alt: t(`process.steps.${step.key}.alt`),
        short: t(`process.steps.${step.key}.short`),
    }));
}

function screenFor(step, theme, language) {
    if (step.fixed) {
        return `/landing/process/${step.screen}.webp`;
    }
    const dark = theme === 'dark' ? '-dark' : '';
    const local = language === 'pl' ? '-pl' : '';
    return `/landing/process/${step.screen}${dark}${local}.webp`;
}

function Counter({ value, direction }) {
    const { t } = useTranslation('landing');
    return (
        <p className={styles.counter}>
            <span className="lx-sr">{t('process.stepOf', { value, count: COUNT })}</span>
            <span className={styles.digits} aria-hidden="true">
                <span className={styles.digitBox}>
                    <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                        <m.span
                            key={value}
                            custom={direction}
                            variants={roll}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.5, ease: EASE_OUT }}
                        >
                            {pad(value)}
                        </m.span>
                    </AnimatePresence>
                </span>
                <span className={styles.total}>/{pad(COUNT)}</span>
            </span>
        </p>
    );
}

function PinnedSteps({ theme }) {
    const steps = useSteps();
    const trackRef = useRef(null);
    const scrollTo = useScrollTo();
    const reduced = useReducedMotion();
    const [view, setView] = useState({ active: 0, direction: 1 });
    const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });
    const fill = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.0005 });

    useMotionValueEvent(scrollYProgress, 'change', (value) => {
        const next = Math.min(COUNT - 1, Math.max(0, Math.floor(value * COUNT)));
        setView((current) => (current.active === next ? current : { active: next, direction: next > current.active ? 1 : -1 }));
    });

    const step = steps[view.active];
    const url = useTypedText(step.url, { instant: reduced });

    function goTo(index) {
        const track = trackRef.current;
        const top = track.getBoundingClientRect().top + window.scrollY;
        const range = track.offsetHeight - window.innerHeight;
        scrollTo(top + ((index + 0.5) / COUNT) * range);
    }

    return (
        <div ref={trackRef} className={styles.track} style={{ '--steps': COUNT }}>
            <div className={styles.sticky}>
                <div className={`lx-shell ${styles.stage}`}>
                    <div className={styles.copy}>
                        <Counter value={view.active + 1} direction={view.direction} />
                        <div className={styles.titleBox}>
                            <AnimatePresence mode="popLayout" initial={false} custom={view.direction}>
                                <m.h3
                                    key={view.active}
                                    className={styles.title}
                                    custom={view.direction}
                                    variants={roll}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={{ duration: 0.55, ease: EASE_OUT }}
                                >
                                    {step.title}
                                </m.h3>
                            </AnimatePresence>
                        </div>
                        <AnimatePresence mode="wait" initial={false}>
                            <m.p
                                key={view.active}
                                className={styles.text}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.3, ease: EASE_OUT }}
                            >
                                {step.text}
                            </m.p>
                        </AnimatePresence>
                    </div>

                    <figure className={styles.window}>
                        <div className={styles.bar}>
                            <Lock size={11} strokeWidth={2} aria-hidden="true" />
                            <span className={styles.url}>
                                {url}
                                <i className={styles.caret} aria-hidden="true" />
                            </span>
                        </div>
                        <div className={styles.screens}>
                            {steps.map((item, index) => {
                                const state = index < view.active ? 'past' : index === view.active ? 'current' : 'next';
                                return (
                                    <div key={item.key} className={styles.screen} data-state={state} aria-hidden={state !== 'current'}>
                                        <img src={screenFor(item, theme, item.language)} alt={item.alt} width="2160" height="1350" loading="lazy" decoding="async" draggable="false" />
                                    </div>
                                );
                            })}
                        </div>
                    </figure>
                </div>

                <div className={`lx-shell ${styles.rail}`}>
                    <span className={styles.railLine} aria-hidden="true">
                        <m.span className={styles.railFill} style={{ scaleX: fill }} />
                    </span>
                    <ol className={styles.railSteps}>
                        {steps.map((item, index) => (
                            <li key={item.key}>
                                <button
                                    type="button"
                                    className={styles.railStep}
                                    data-state={index < view.active ? 'done' : index === view.active ? 'current' : undefined}
                                    aria-current={index === view.active ? 'step' : undefined}
                                    onClick={() => goTo(index)}
                                >
                                    <span className={styles.railTick} aria-hidden="true" />
                                    <span className={styles.railLabel}>{item.title}</span>
                                </button>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </div>
    );
}

const ARROWS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

const slide = {
    enter: (direction) => ({ opacity: 0, x: direction * 28 }),
    center: { opacity: 1, x: 0 },
    exit: (direction) => ({ opacity: 0, x: direction * -28 }),
};

function SteppedSteps({ theme }) {
    const { t } = useTranslation('landing');
    const steps = useSteps();
    const [view, setView] = useState({ active: 0, direction: 1 });
    const tabRefs = useRef([]);
    const panelId = useId();
    const step = steps[view.active];

    function go(index) {
        const next = Math.min(COUNT - 1, Math.max(0, index));
        setView((current) => (current.active === next ? current : { active: next, direction: next > current.active ? 1 : -1 }));
    }

    function onTileKey(event, index) {
        if (!(event.key in ARROWS)) {
            return;
        }
        event.preventDefault();
        const next = (index + ARROWS[event.key] + COUNT) % COUNT;
        go(next);
        tabRefs.current[next]?.focus();
    }

    return (
        <div className={`lx-shell ${styles.stepper}`}>
            <div className={styles.tiles} role="tablist" aria-label={t('process.stepsLabel')}>
                {steps.map((item, index) => {
                    const selected = index === view.active;
                    return (
                        <button
                            key={item.key}
                            ref={(node) => {
                                tabRefs.current[index] = node;
                            }}
                            id={`${panelId}-tab-${index}`}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            aria-controls={panelId}
                            tabIndex={selected ? 0 : -1}
                            className={styles.tile}
                            data-state={index < view.active ? 'done' : selected ? 'current' : undefined}
                            onClick={() => go(index)}
                            onKeyDown={(event) => onTileKey(event, index)}
                        >
                            <span className={styles.tileNumber}>{pad(index + 1)}</span>
                            <span className={styles.tileLabel}>{item.short}</span>
                        </button>
                    );
                })}
            </div>

            <div id={panelId} role="tabpanel" aria-labelledby={`${panelId}-tab-${view.active}`}>
                <AnimatePresence mode="wait" initial={false} custom={view.direction}>
                    <m.div
                        key={view.active}
                        custom={view.direction}
                        variants={slide}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: 0.3, ease: EASE_OUT }}
                    >
                        <h3 className={styles.panelTitle}>{step.title}</h3>
                        <p className={styles.panelText}>{step.text}</p>
                        <figure className={styles.panelWindow}>
                            <div className={styles.bar}>
                                <Lock size={11} strokeWidth={2} aria-hidden="true" />
                                <span className={styles.url}>{step.url}</span>
                            </div>
                            <img src={screenFor(step, theme, step.language)} alt={step.alt} width="2160" height="1350" decoding="async" />
                        </figure>
                    </m.div>
                </AnimatePresence>
            </div>

            <div className={styles.pager}>
                <button type="button" className={styles.pagerButton} aria-label={t('process.previous')} disabled={view.active === 0} onClick={() => go(view.active - 1)}>
                    <ArrowLeft size={18} strokeWidth={1.8} aria-hidden="true" />
                </button>
                <span className={styles.pagerCount}>
                    {pad(view.active + 1)}
                    <span>/{pad(COUNT)}</span>
                </span>
                <button type="button" className={styles.pagerButton} aria-label={t('process.next')} disabled={view.active === COUNT - 1} onClick={() => go(view.active + 1)}>
                    <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}

export default function ProcessSection() {
    const { t } = useTranslation('landing');
    const wide = useMediaQuery(WIDE);
    const { theme } = usePalette();

    return (
        <section id="process" className={styles.section} aria-labelledby="process-title">
            <header className={`lx-shell ${styles.head}`}>
                <RevealText id="process-title" text={t('process.title')} className={`lx-display lx-h2 ${styles.heading}`} />
                <p className="lx-lead">{t('process.lead')}</p>
            </header>
            {wide ? <PinnedSteps theme={theme} /> : <SteppedSteps theme={theme} />}
        </section>
    );
}
