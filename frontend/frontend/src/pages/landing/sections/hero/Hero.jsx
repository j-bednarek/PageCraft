import { lazy, Suspense, useRef } from 'react';
import { m, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { heroImages } from '../../data';
import HeroLight from './HeroLight';
import Simulator from './Simulator';
import RevealText from '../../components/RevealText';
import MagneticButton from '../../components/MagneticButton';
import useScrollTo from '../../lib/useScrollTo';
import useMediaQuery from '../../lib/useMediaQuery';
import { usePerformanceTier } from '../../lib/performance';
import { EASE_OUT } from '../../lib/motion';
import styles from './Hero.module.css';

// The flying template pages only exist on wide screens with the full tier.
// Loaded on demand, so phones and the lite tier never download the component
// or its five screenshots.
const DepthField = lazy(() => import('../../components/DepthField'));
const WIDE_HERO = '(min-width: 1081px)';

const enter = (delay) => ({
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.9, ease: EASE_OUT },
});

export default function Hero({ onStart, onUseTemplate }) {
    const ref = useRef(null);
    const scrollTo = useScrollTo();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
    const copyY = useTransform(scrollYProgress, [0, 1], ['0%', '24%']);
    const copyOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
    const depthScale = useTransform(scrollYProgress, [0, 1], [1, 1.18]);
    const wide = useMediaQuery(WIDE_HERO);
    const tier = usePerformanceTier();
    const showDepth = wide && tier === 'full';

    return (
        <section id="top" ref={ref} className={styles.hero} aria-labelledby="hero-title">
            <div className={styles.backdrop} aria-hidden="true">
                <HeroLight />
                {showDepth && (
                    <Suspense fallback={null}>
                        <m.div className={styles.depth} style={{ scale: depthScale }}>
                            <DepthField
                                images={heroImages}
                                showText={false}
                                background="transparent"
                                color="var(--lp-fg)"
                                height="100%"
                                count={24}
                                speed={3.2}
                                entryBurst={55}
                                entryDuration={2.6}
                                entryDelay={0.2}
                                scrollBoost={36}
                                rotationSpeed={5}
                                spread={15}
                                depth={110}
                                imageSize={3}
                                imageRadius={6}
                            />
                        </m.div>
                    </Suspense>
                )}
                <div className={styles.veil} />
            </div>

            <div className={`lx-shell ${styles.inner}`}>
                <m.div className={styles.copy} style={{ y: copyY, opacity: copyOpacity }}>
                    <RevealText
                        as="h1"
                        id="hero-title"
                        trigger="mount"
                        text="Your page, live tonight."
                        className={`lx-display ${styles.title}`}
                        delay={0.2}
                        stagger={0.08}
                        duration={1.05}
                    />
                    <m.p className={styles.lead} {...enter(0.7)}>
                        Pick a template made for your bistro, salon, portfolio or wedding, fill it in and publish it
                        at <span className={styles.url}>pg-craft.com/your-name</span>. Building is free; you pay only to go live.
                    </m.p>
                    <m.div className={styles.actions} {...enter(0.85)}>
                        <MagneticButton size="lg" onClick={onStart} icon={<ArrowUpRight size={19} strokeWidth={2} />}>
                            Start for free
                        </MagneticButton>
                        <a
                            href="#process"
                            className={styles.secondary}
                            onClick={(event) => {
                                event.preventDefault();
                                scrollTo('#process');
                            }}
                        >
                            See how it works
                        </a>
                    </m.div>
                    <m.p className={styles.note} {...enter(1)}>No card needed to start.</m.p>
                </m.div>

                <div className={styles.stage}>
                    <Simulator onUseTemplate={onUseTemplate} />
                </div>
            </div>
        </section>
    );
}
