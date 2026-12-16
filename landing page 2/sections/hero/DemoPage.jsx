import { motion } from 'motion/react';
import { readableOn } from '@app/pages/templates/themeOptions';
import { FONT_STACKS } from './demoData';
import styles from './DemoPage.module.css';

// All three example pages stay mounted and cross-fade. Switching only changes
// the animation target, so fast clicking can never leave the preview empty.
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

// One section of the page. In a draft, hovering it shows an outline and its
// name, the way sections look in the real editor.
function Block({ label, className = '', children }) {
    return (
        <motion.div data-block data-label={label} className={`${styles.block} ${className}`} variants={BLOCK}>
            {children}
        </motion.div>
    );
}

// The name flashes when it changes, to show the field and the page are linked.
function Title({ name, className }) {
    return (
        <h3 className={className}>
            <span key={name} className={styles.flash}>{name || 'Your page'}</span>
        </h3>
    );
}

function Nav({ name, links, centred = false }) {
    return (
        <Block label="Navigation" className={centred ? `${styles.nav} ${styles.navCentred}` : styles.nav}>
            {!centred && <span className={styles.brand}>{name}</span>}
            <span className={styles.links}>
                {links.map((link) => <span key={link}>{link}</span>)}
            </span>
        </Block>
    );
}

function Bakery({ name, content }) {
    return (
        <>
            <Nav name={name} links={content.links} />
            <Block label="Hero" className={styles.split}>
                <div>
                    <p className={styles.kicker}>{content.tagline}</p>
                    <Title name={name} className={styles.title} />
                    <span className={styles.button}>{content.button}</span>
                </div>
                <div className={styles.loafArt}>
                    <i className={styles.board} />
                    <i className={styles.loaf} />
                </div>
            </Block>
            <Block label="Products" className={styles.section}>
                <h4 className={styles.heading}>{content.menuHeading}</h4>
                <ul className={styles.menu}>
                    {content.menu.map(([item, price]) => (
                        <li key={item}>
                            <span>{item}</span>
                            <i />
                            <span>{price}</span>
                        </li>
                    ))}
                </ul>
            </Block>
            <Block label="Contact" className={styles.info}>
                <span>{content.hours}</span>
                <span>{content.address}</span>
            </Block>
        </>
    );
}

function Portfolio({ name, content }) {
    return (
        <>
            <Nav name={name} links={content.links} />
            <Block label="Hero" className={styles.intro}>
                <p className={styles.kicker}>{content.role}</p>
                <Title name={name} className={`${styles.title} ${styles.titleLarge}`} />
                <p className={styles.lead}>{content.intro}</p>
                <span className={styles.button}>{content.button}</span>
            </Block>
            <Block label="Work" className={styles.section}>
                <h4 className={styles.heading}>{content.worksHeading}</h4>
                <div className={styles.works}>
                    {content.works.map((work) => (
                        <div key={work.title} className={styles.work}>
                            <span className={styles.art} data-art={work.art}>
                                <i />
                                <i />
                                <i />
                            </span>
                            <span className={styles.caption}>{work.title}</span>
                        </div>
                    ))}
                </div>
            </Block>
        </>
    );
}

function Event({ name, content }) {
    return (
        <>
            <Nav name={name} links={content.links} centred />
            <Block label="Hero" className={styles.eventHero}>
                <span className={styles.rings}>
                    <i />
                    <i />
                    <i />
                </span>
                <div className={styles.date}>
                    <span className={styles.day}>{content.day}</span>
                    <span className={styles.month}>{content.month}</span>
                </div>
                <div>
                    <p className={styles.kicker}>{content.eyebrow}</p>
                    <Title name={name} className={styles.title} />
                    <p className={styles.meta}>{content.time}, {content.place}</p>
                </div>
            </Block>
            <Block label="Programme" className={styles.section}>
                <h4 className={styles.heading}>{content.scheduleHeading}</h4>
                <ul className={styles.schedule}>
                    {content.schedule.map(([time, item]) => (
                        <li key={time}>
                            <span className={styles.time}>{time}</span>
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>
            </Block>
            <Block label="Sign-up" className={styles.rsvp}>
                <span className={styles.button}>{content.button}</span>
            </Block>
        </>
    );
}

const VIEWS = { bakery: Bakery, portfolio: Portfolio, event: Event };

export default function DemoPage({ demo, style, mode, name, active, editing, delay }) {
    const colors = style[mode === 'dark' ? 'dark' : 'light'];
    const View = VIEWS[demo.key];
    const vars = {
        '--d-bg': colors.bg,
        '--d-ink': colors.ink,
        '--d-accent': colors.accent,
        '--d-soft': colors.soft,
        '--d-on-accent': readableOn(colors.accent),
        '--d-heading': FONT_STACKS[style.heading],
        '--d-heading-stretch': style.heading === 'grotesk' ? '82%' : '100%',
        '--d-heading-weight': style.heading === 'serif' ? 400 : style.heading === 'mono' ? 600 : 720,
        '--d-heading-tracking': style.heading === 'serif' ? '-0.01em' : '-0.025em',
        '--d-r': style.radius,
    };

    return (
        <motion.div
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
            <View name={name} content={demo.content} />
        </motion.div>
    );
}
