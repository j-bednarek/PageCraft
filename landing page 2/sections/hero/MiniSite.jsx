import { createContext, useContext } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { themeAttributes } from '@app/pages/templates/themeOptions';
import styles from './MiniSite.module.css';

const DelayContext = createContext(0);
const BLOCK_SPRING = { type: 'spring', stiffness: 230, damping: 24 };
const TITLE_SPRING = { type: 'spring', stiffness: 260, damping: 32 };

// Each section of the mini page is a block. Blocks enter one after another,
// and the Publish sequence in Simulator re-stamps them through [data-block].
function Block({ index, className, children }) {
    const delay = useContext(DelayContext);
    return (
        <motion.div
            data-block
            className={className}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...BLOCK_SPRING, delay: delay + index * 0.08 }}
        >
            {children}
        </motion.div>
    );
}

// The site name keeps its identity across templates, so switching the template
// slides it to its new place instead of cutting.
function Title({ name, className }) {
    return (
        <motion.h3 layoutId="mini-title" layout="position" className={className} transition={TITLE_SPRING}>
            {name || 'Your page'}
        </motion.h3>
    );
}

function Bistro({ name, content }) {
    return (
        <>
            <Block index={0} className={`${styles.nav} ${styles.onAccent}`}>
                <span className={styles.brand}>{name}</span>
                <span className={styles.navLinks}>
                    {content.links.map((link) => <span key={link}>{link}</span>)}
                </span>
            </Block>
            <Block index={1} className={`${styles.bistroHero} ${styles.onAccent}`}>
                <p className={styles.tagline}>{content.tagline}</p>
                <Title name={name} className={styles.bistroTitle} />
                <span className={`${styles.button} ${styles.buttonInverse}`}>{content.button}</span>
            </Block>
            <Block index={2} className={styles.bistroBody}>
                <div>
                    <h4 className={styles.heading}>{content.aboutHeading}</h4>
                    <p className={styles.text}>{content.about}</p>
                </div>
                <div>
                    <h4 className={styles.heading}>{content.menuHeading}</h4>
                    <ul className={styles.menu}>
                        {content.menu.map(([dish, price]) => (
                            <li key={dish}>
                                <span>{dish}</span>
                                <i aria-hidden="true" />
                                <span>{price}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </Block>
        </>
    );
}

function Portfolio({ name, content }) {
    const initials = (name || 'J K').split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
    return (
        <>
            <Block index={0} className={styles.nav}>
                <span className={styles.brand}>{name}</span>
                <span className={styles.navLinks}>
                    {content.links.map((link) => <span key={link}>{link}</span>)}
                </span>
            </Block>
            <Block index={1} className={styles.portfolioHero}>
                <div>
                    <p className={styles.eyebrow}>{content.eyebrow}</p>
                    <Title name={name} className={styles.portfolioTitle} />
                    <p className={styles.intro}>{content.intro}</p>
                    <span className={styles.button}>{content.button}</span>
                </div>
                <div className={styles.portrait}>
                    <span className={styles.monogram} aria-hidden="true">{initials}</span>
                    <img
                        src={content.portrait}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        draggable="false"
                        onError={(event) => {
                            event.currentTarget.hidden = true;
                        }}
                    />
                </div>
            </Block>
            <Block index={2} className={styles.projects}>
                <h4 className={styles.heading}>{content.projectsHeading}</h4>
                <ul className={styles.projectGrid}>
                    {content.projects.map((project) => (
                        <li key={project.title} className={styles.project}>
                            <img src={project.image} alt="" loading="lazy" decoding="async" draggable="false" />
                            <span className={styles.projectTitle}>{project.title}</span>
                            <span className={styles.projectMeta}>{project.meta}</span>
                        </li>
                    ))}
                </ul>
            </Block>
        </>
    );
}

function Event({ name, content }) {
    return (
        <>
            <Block index={0} className={`${styles.nav} ${styles.eventNav}`}>
                {content.links.map((link) => <span key={link}>{link}</span>)}
            </Block>
            <Block index={1} className={styles.eventHero}>
                <p className={styles.eventEyebrow}>{content.eyebrow}</p>
                <Title name={name} className={styles.eventTitle} />
                <p className={styles.eventMeta}>
                    <span>{content.date}</span>
                    <i aria-hidden="true" />
                    <span>{content.place}</span>
                </p>
            </Block>
            <Block index={2} className={styles.schedule}>
                <h4 className={`${styles.heading} ${styles.centered}`}>{content.scheduleHeading}</h4>
                <ul>
                    {content.schedule.map(([time, item]) => (
                        <li key={time}>
                            <span className={styles.time}>{time}</span>
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>
            </Block>
            <Block index={3} className={styles.rsvp}>
                <span className={styles.button}>{content.button}</span>
            </Block>
        </>
    );
}

const VIEWS = { bistro: Bistro, portfolio: Portfolio, event: Event };

export default function MiniSite({ template, preset, name, delay = 0 }) {
    const { style } = themeAttributes(preset.theme);
    const View = VIEWS[template.key];

    return (
        <div className={styles.site} style={style}>
            <DelayContext.Provider value={delay}>
                <AnimatePresence mode="popLayout" initial={true}>
                    <motion.div
                        key={template.key}
                        className={styles.page}
                        exit={{ opacity: 0, y: -12, transition: { duration: 0.22, ease: 'easeIn' } }}
                    >
                        <View name={name} content={template.content} />
                    </motion.div>
                </AnimatePresence>
            </DelayContext.Provider>
        </div>
    );
}
