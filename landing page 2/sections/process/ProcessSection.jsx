import { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { Lock } from 'lucide-react';
import { processSteps } from '@app/pages/landing/data';
import { usePalette } from '@app/theme/useTheme';
import RevealText from '../../components/RevealText';
import useScrollTo from '../../lib/useScrollTo';
import useMediaQuery, { WIDE } from '../../lib/useMediaQuery';
import useTypedText from '../../lib/useTypedText';
import { EASE_OUT } from '../../lib/motion';
import styles from './ProcessSection.module.css';

const COUNT = processSteps.length;
const pad = (value) => String(value).padStart(2, '0');

// Content slides out in the direction of travel: up when scrolling down, down when scrolling back.
const roll = {
    enter: (direction) => ({ y: direction > 0 ? '105%' : '-105%' }),
    center: { y: '0%' },
    exit: (direction) => ({ y: direction > 0 ? '-105%' : '105%' }),
};

function screenFor(step, theme) {
    return theme === 'dark' ? step.imageDark : step.image;
}

function Counter({ value, direction }) {
    return (
        <p className={styles.counter}>
            <span className="lx-sr">{`Step ${value} of ${COUNT}`}</span>
            <span className={styles.digits} aria-hidden="true">
                <span className={styles.digitBox}>
                    <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                        <motion.span
                            key={value}
                            custom={direction}
                            variants={roll}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.65, ease: EASE_OUT }}
                        >
                            {pad(value)}
                        </motion.span>
                    </AnimatePresence>
                </span>
                <span className={styles.total}>/{pad(COUNT)}</span>
            </span>
        </p>
    );
}

function PinnedSteps({ theme }) {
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

    const step = processSteps[view.active];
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
                                <motion.h3
                                    key={view.active}
                                    className={styles.title}
                                    custom={view.direction}
                                    variants={roll}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={{ duration: 0.7, ease: EASE_OUT }}
                                >
                                    {step.title}
                                </motion.h3>
                            </AnimatePresence>
                        </div>
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.p
                                key={view.active}
                                className={styles.text}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.3, ease: EASE_OUT }}
                            >
                                {step.text}
                            </motion.p>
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
                            {processSteps.map((item, index) => {
                                const state = index < view.active ? 'past' : index === view.active ? 'current' : 'next';
                                return (
                                    <div key={item.title} className={styles.screen} data-state={state} aria-hidden={state !== 'current'}>
                                        <img src={screenFor(item, theme)} alt={item.alt} width="2160" height="1350" loading="lazy" decoding="async" draggable="false" />
                                    </div>
                                );
                            })}
                        </div>
                    </figure>
                </div>

                <div className={`lx-shell ${styles.rail}`}>
                    <span className={styles.railLine} aria-hidden="true">
                        <motion.span className={styles.railFill} style={{ scaleX: fill }} />
                    </span>
                    <ol className={styles.railSteps}>
                        {processSteps.map((item, index) => (
                            <li key={item.title}>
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

function StackedSteps({ theme }) {
    return (
        <ol className={`lx-shell ${styles.stack}`}>
            {processSteps.map((step, index) => (
                <li key={step.title} className={styles.stackItem}>
                    <p className={styles.stackCount}>
                        {pad(index + 1)}
                        <span>/{pad(COUNT)}</span>
                    </p>
                    <h3 className={styles.stackTitle}>{step.title}</h3>
                    <p className={styles.stackText}>{step.text}</p>
                    <figure className={styles.stackWindow}>
                        <div className={styles.bar}>
                            <Lock size={11} strokeWidth={2} aria-hidden="true" />
                            <span className={styles.url}>{step.url}</span>
                        </div>
                        <img src={screenFor(step, theme)} alt={step.alt} width="2160" height="1350" loading="lazy" decoding="async" />
                    </figure>
                </li>
            ))}
        </ol>
    );
}

export default function ProcessSection() {
    const wide = useMediaQuery(WIDE);
    const { theme } = usePalette();

    return (
        <section id="process" className={styles.section} aria-labelledby="process-title">
            <header className={`lx-shell ${styles.head}`}>
                <RevealText id="process-title" text="From first visit to a live page." className={`lx-display lx-h2 ${styles.heading}`} />
                <p className="lx-lead">Six steps, screen by screen. Most of it fits into a single evening.</p>
            </header>
            {wide ? <PinnedSteps theme={theme} /> : <StackedSteps theme={theme} />}
        </section>
    );
}
