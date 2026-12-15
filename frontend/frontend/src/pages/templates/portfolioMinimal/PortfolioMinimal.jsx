import styles from './portfolioMinimal.module.css';
import { fontStack } from '../../../assets/shared/fonts';
import { themeAttributes } from '../themeOptions';

function initials(name = '') {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('');
}

export default function PortfolioMinimal({ content }) {
    const { theme, hero, about, projects, contact, socials } = content;
    const name = hero.title.text;
    const hasProjects = projects.items.length > 0;

    return (
        <div
            className={styles.page}
            {...themeAttributes(theme)}
        >
            <header className={styles.topbar}>
                <span className={styles.brand}>{name}</span>
                <nav className={styles.nav}>
                    <a href="#about">{about.heading.text}</a>
                    {hasProjects && <a href="#projects">{projects.heading}</a>}
                    <a href="#contact">{contact.heading}</a>
                </nav>
            </header>

            <section className={styles.hero}>
                <div className={styles.heroText}>
                    {hero.eyebrow && (
                        <p className={styles.eyebrow}>
                            <span className={styles.dot} aria-hidden="true"></span>
                            {hero.eyebrow}
                        </p>
                    )}
                    <h1
                        className={styles.title}
                        style={{
                            fontFamily: fontStack(hero.title.font),
                            color: hero.title.color ?? undefined,
                        }}
                    >
                        {name}
                    </h1>
                    {hero.intro && <p className={styles.intro}>{hero.intro}</p>}
                    <div className={styles.actions}>
                        {hero.buttonText && hero.buttonUrl && (
                            <a className={styles.buttonPrimary} data-ui="button" href={hero.buttonUrl} target="_blank" rel="noreferrer">
                                {hero.buttonText}
                            </a>
                        )}
                        <a className={styles.buttonGhost} data-ui="button" href="#contact">
                            {contact.heading}
                        </a>
                    </div>
                </div>

                <div className={styles.photoCard} data-ui="card">
                    {hero.image ? (
                        <img className={styles.photo} src={hero.image} alt={name} />
                    ) : (
                        <div className={styles.photoPlaceholder} aria-hidden="true">
                            {initials(name)}
                        </div>
                    )}
                </div>
            </section>

            <section id="about" className={styles.about}>
                <div className={styles.sectionLabel}>01</div>
                <h2
                    className={styles.sectionTitle}
                    style={{
                        fontFamily: fontStack(about.heading.font),
                        color: about.heading.color ?? undefined,
                    }}
                >
                    {about.heading.text}
                </h2>
                <p className={styles.aboutText}>{about.text}</p>
            </section>

            {hasProjects && (
                <section id="projects" className={styles.projects}>
                    <div className={styles.sectionLabel}>02</div>
                    <h2 className={styles.sectionTitle}>{projects.heading}</h2>
                    {projects.items.map((project, index) => (
                        <article className={styles.project} key={index}>
                            <div className={styles.projectMedia}>
                                {project.image ? (
                                    <img src={project.image} alt={project.title} loading="lazy" decoding="async" />
                                ) : (
                                    <span className={styles.projectPlaceholder}>{project.title}</span>
                                )}
                            </div>
                            <div className={styles.projectBody}>
                                {project.meta && <p className={styles.projectMeta}>{project.meta}</p>}
                                <h3 className={styles.projectTitle}>{project.title}</h3>
                                {project.description && <p className={styles.projectText}>{project.description}</p>}
                                {project.url && (
                                    <a className={styles.projectLink} href={project.url} target="_blank" rel="noreferrer">
                                        Zobacz projekt <span aria-hidden="true">↗</span>
                                    </a>
                                )}
                            </div>
                        </article>
                    ))}
                </section>
            )}

            <section id="contact" className={styles.contact}>
                <div className={styles.sectionLabel}>{hasProjects ? '03' : '02'}</div>
                <h2 className={styles.contactTitle}>{contact.heading}</h2>
                {contact.text && <p className={styles.contactText}>{contact.text}</p>}
                {contact.email && (
                    <a className={styles.email} href={`mailto:${contact.email}`}>
                        {contact.email}
                    </a>
                )}
                {socials.length > 0 && (
                    <ul className={styles.socials}>
                        {socials.map((link, index) => (
                            <li key={index}>
                                <a href={link.url} target="_blank" rel="noreferrer" data-ui="button">
                                    {link.name}
                                    <span aria-hidden="true">↗</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <footer className={styles.footer}>
                <span>© {new Date().getFullYear()} {name}</span>
                <a href="#top" onClick={(e) => { e.preventDefault(); e.currentTarget.ownerDocument.defaultView.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                    Do góry ↑
                </a>
            </footer>
        </div>
    );
}
