import { m } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { readableOn } from '../../../templates/themeOptions';
import { fontStack } from '../../../../assets/shared/fonts';
import styles from './DemoPage.module.css';

const PAGE = {
    hidden: { opacity: 0, transition: { duration: 0.18 }, transitionEnd: { visibility: 'hidden' } },
    shown: (delay) => ({
        opacity: 1,
        visibility: 'visible',
        transition: { duration: 0.22, delayChildren: delay, staggerChildren: 0.07 },
    }),
};

const BLOCK = {
    hidden: { opacity: 0, y: 18, transition: { duration: 0.14 } },
    shown: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 240, damping: 24 } },
};

const RADIUS = { sharp: 0, soft: 1, round: 1.6 };

const SINGLE_WEIGHT = ['Instrument Serif', 'DM Serif Display'];

function Block({ label, className = '', children }) {
    const { t } = useTranslation('landing');
    return (
        <m.div data-block data-label={t(`blocks.${label}`)} className={`${styles.block} ${className}`} variants={BLOCK}>
            {children}
        </m.div>
    );
}

function Title({ name, className }) {
    const { t } = useTranslation('landing');
    return (
        <h3 className={className}>
            <span key={name} className={styles.flash}>{name || t('simulator.yourPage')}</span>
        </h3>
    );
}

function Photo({ src, load, className }) {
    return (
        <span className={`${styles.photo} ${className}`}>
            {load && <img src={src} alt="" decoding="async" />}
        </span>
    );
}

function Portfolio({ name, content, load }) {
    return (
        <>
            <Block label="navigation" className={styles.nav}>
                <span className={styles.brand}>{name}</span>
                <span className={styles.links}>
                    {content.links.map((link) => <span key={link}>{link}</span>)}
                </span>
            </Block>
            <Block label="hero" className={styles.folioHero}>
                <div>
                    <p className={styles.eyebrow}>{content.eyebrow}</p>
                    <Title name={name} className={styles.folioTitle} />
                    <p className={styles.lead}>{content.intro}</p>
                    <span className={styles.buttons}>
                        <span className={styles.button}>{content.buttons[0]}</span>
                        <span className={styles.buttonGhost}>{content.buttons[1]}</span>
                    </span>
                </div>
                <Photo src={content.portrait} load={load} className={styles.portrait} />
            </Block>
            <Block label="projects" className={styles.section}>
                <h4 className={styles.heading}>{content.projectsHeading}</h4>
                <div className={styles.projects}>
                    {content.projects.map((project) => (
                        <span key={project.title} className={styles.project}>
                            <Photo src={project.image} load={load} className={styles.projectImage} />
                            <span className={styles.caption}>{project.title}</span>
                        </span>
                    ))}
                </div>
            </Block>
        </>
    );
}

function Bistro({ name, content, load }) {
    return (
        <>
            <div className={styles.bistroTop}>
                <Photo src={content.image} load={load} className={styles.cover} />
                <Block label="navigation" className={`${styles.nav} ${styles.navOnPhoto}`}>
                    <span className={styles.brand}>{name}</span>
                    <span className={styles.links}>
                        {content.links.map((link) => <span key={link}>{link}</span>)}
                    </span>
                </Block>
                <Block label="hero" className={styles.bistroHero}>
                    <p className={styles.badge}>{content.tagline}</p>
                    <Title name={name} className={styles.bistroTitle} />
                    <span className={styles.buttonLight}>{content.button}</span>
                </Block>
            </div>
            <Block label="about" className={styles.bistroAbout}>
                <h4 className={styles.heading}>{content.aboutHeading}</h4>
                <p className={styles.text}>{content.about}</p>
            </Block>
        </>
    );
}

function Business({ name, content, load }) {
    return (
        <>
            <Block label="navigation" className={styles.nav}>
                <span className={styles.brand}>{name}</span>
                <span className={styles.links}>
                    {content.links.map((link) => <span key={link}>{link}</span>)}
                    <span className={styles.phone}>{content.phone}</span>
                </span>
            </Block>
            <Block label="hero" className={styles.bizHero}>
                <div>
                    <p className={styles.pill}>{content.tagline}</p>
                    <Title name={name} className={styles.bizTitle} />
                    <p className={styles.lead}>{content.intro}</p>
                    <span className={styles.buttons}>
                        <span className={styles.button}>{content.buttons[0]}</span>
                        <span className={styles.buttonGhost}>{content.buttons[1]}</span>
                    </span>
                </div>
                <Photo src={content.image} load={load} className={styles.bizImage} />
            </Block>
            <Block label="services" className={styles.section}>
                <h4 className={styles.heading}>{content.servicesHeading}</h4>
                <div className={styles.services}>
                    {content.services.map(([service, description, price]) => (
                        <span key={service} className={styles.service}>
                            <span>
                                <strong>{service}</strong>
                                <span className={styles.muted}>{description}</span>
                            </span>
                            <span className={styles.price}>{price}</span>
                        </span>
                    ))}
                </div>
            </Block>
        </>
    );
}

const VIEWS = { portfolio: Portfolio, bistro: Bistro, business: Business };

export default function DemoPage({ demo, theme, name, active, editing, delay, loadImages }) {
    const View = VIEWS[demo.key];
    const vars = {
        '--d-bg': theme.backgroundColor,
        '--d-ink': theme.textColor,
        '--d-accent': theme.primaryColor,
        '--d-on-accent': readableOn(theme.primaryColor),
        '--d-heading': fontStack(theme.headingFont),
        '--d-heading-weight': SINGLE_WEIGHT.includes(theme.headingFont) ? 400 : 650,
        '--d-body': fontStack(theme.font),
        '--d-r': RADIUS[theme.radius] ?? 1,
    };

    return (
        <m.div
            data-page={demo.key}
            data-editing={editing || undefined}
            className={styles.site}
            style={vars}
            variants={PAGE}
            custom={delay}
            initial="hidden"
            animate={active ? 'shown' : 'hidden'}
            aria-hidden="true"
        >
            <View name={name} content={demo.content} load={loadImages} />
        </m.div>
    );
}
