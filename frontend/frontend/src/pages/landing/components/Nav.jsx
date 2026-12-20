import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, m, useMotionValueEvent, useScroll, useSpring } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../context/AuthContext';
import Logo from './Logo';
import ThemeToggle from '../../../theme/ThemeToggle';
import LanguageToggle from '../../../i18n/LanguageToggle';
import MagneticButton from './MagneticButton';
import useScrollTo from '../lib/useScrollTo';
import useActiveSection from '../lib/useActiveSection';
import useIndicator from '../lib/useIndicator';
import { EASE_IN_OUT, EASE_OUT } from '../lib/motion';
import styles from './Nav.module.css';

const SECTIONS = [
    { id: 'templates', page: '/templates' },
    { id: 'process' },
    { id: 'account', page: '/account', private: true },
    { id: 'pricing' },
];

const OBSERVED = ['top', ...SECTIONS.map((section) => section.id)];
const NONE = [];

export default function Nav({ onLogin, onStart, menuOpen, onMenuChange }) {
    const { t } = useTranslation();
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const onLanding = pathname === '/';
    const scrollTo = useScrollTo();
    const visible = useActiveSection(onLanding ? OBSERVED : NONE);
    const active = onLanding ? visible : SECTIONS.find((section) => section.page === pathname)?.id;
    const { scrollY, scrollYProgress } = useScroll();
    const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 36, restDelta: 0.0005 });
    const [scrolled, setScrolled] = useState(false);
    const menuButtonRef = useRef(null);
    const sheetRef = useRef(null);
    const linksRef = useRef(null);
    const wasOpen = useRef(false);
    useIndicator(linksRef, SECTIONS.findIndex((section) => section.id === active), 'a');

    useMotionValueEvent(scrollY, 'change', (current) => {
        setScrolled(current > 24);
    });

    useEffect(() => {
        if (!menuOpen) {
            if (wasOpen.current) {
                menuButtonRef.current?.focus();
            }
            wasOpen.current = false;
            return undefined;
        }
        wasOpen.current = true;
        sheetRef.current?.querySelector('a, button')?.focus();
        function onKeyDown(event) {
            if (event.key === 'Escape') {
                onMenuChange(false);
            }
        }
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [menuOpen, onMenuChange]);

    function hrefFor(section) {
        if (onLanding) {
            return `#${section.id}`;
        }
        if (section.page && (!section.private || user)) {
            return section.page;
        }
        return `/#${section.id}`;
    }

    function follow(href) {
        return (event) => {
            event.preventDefault();
            onMenuChange(false);
            if (href === '#top') {
                scrollTo(0);
            } else if (href.startsWith('#')) {
                scrollTo(href);
            } else {
                navigate(href);
            }
        };
    }

    async function handleLogout() {
        onMenuChange(false);
        await logout();
        navigate('/');
    }

    function openFromMenu(action) {
        onMenuChange(false);
        action();
    }

    return (
        <header className={styles.wrap} data-scrolled={scrolled || menuOpen || undefined}>
            <div className={styles.bar}>
                <nav className={`lx-shell ${styles.nav}`} aria-label={t('nav.main')}>
                    <a
                        href={onLanding ? '#top' : '/'}
                        className={styles.logo}
                        aria-label={onLanding ? t('nav.backToTop') : t('nav.home')}
                        onClick={follow(onLanding ? '#top' : '/')}
                    >
                        <Logo />
                    </a>

                    <div ref={linksRef} className={styles.links}>
                        <ul>
                            {SECTIONS.map((section) => (
                                <li key={section.id}>
                                    <a
                                        href={hrefFor(section)}
                                        className={styles.link}
                                        aria-current={active === section.id ? 'true' : undefined}
                                        onClick={follow(hrefFor(section))}
                                    >
                                        {t(`nav.sections.${section.id}`)}
                                    </a>
                                </li>
                            ))}
                        </ul>
                        <span className={styles.dot} aria-hidden="true" />
                    </div>

                    <div className={styles.actions}>
                        <ThemeToggle className={styles.theme} />
                        <LanguageToggle className={`${styles.theme} ${styles.lang}`} />
                        {user ? (
                            <>
                                <button type="button" className={styles.text} onClick={handleLogout}>{t('nav.logOut')}</button>
                                <MagneticButton to="/account" size="sm" variant="solid" className={styles.cta}>{t('nav.myPages')}</MagneticButton>
                            </>
                        ) : (
                            <>
                                <button type="button" className={styles.text} onClick={onLogin}>{t('nav.logIn')}</button>
                                <MagneticButton size="sm" className={styles.cta} onClick={onStart}>{t('nav.startFree')}</MagneticButton>
                            </>
                        )}
                        <button
                            ref={menuButtonRef}
                            type="button"
                            className={styles.menuButton}
                            aria-expanded={menuOpen}
                            aria-controls="lx-menu"
                            aria-label={menuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
                            onClick={() => onMenuChange(!menuOpen)}
                        >
                            {menuOpen ? <X size={19} strokeWidth={1.75} aria-hidden="true" /> : <Menu size={19} strokeWidth={1.75} aria-hidden="true" />}
                        </button>
                    </div>
                </nav>
                {onLanding && <m.span className={styles.progress} style={{ scaleX: progress }} aria-hidden="true" />}
            </div>

            <AnimatePresence>
                {menuOpen && (
                    <m.div
                        id="lx-menu"
                        ref={sheetRef}
                        className={styles.sheet}
                        initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
                        animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                        exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
                        transition={{ duration: 0.6, ease: EASE_IN_OUT }}
                    >
                        <ul className={styles.sheetLinks}>
                            {SECTIONS.map((section, index) => (
                                <li key={section.id} className={styles.sheetItem}>
                                    <m.a
                                        href={hrefFor(section)}
                                        onClick={follow(hrefFor(section))}
                                        initial={{ y: '110%' }}
                                        animate={{ y: '0%' }}
                                        exit={{ y: '110%' }}
                                        transition={{ delay: 0.14 + index * 0.06, duration: 0.6, ease: EASE_OUT }}
                                    >
                                        {t(`nav.sections.${section.id}`)}
                                    </m.a>
                                </li>
                            ))}
                        </ul>
                        <div className={styles.sheetActions}>
                            {user ? (
                                <>
                                    <MagneticButton to="/account" variant="solid" size="lg" onClick={() => onMenuChange(false)}>{t('nav.myPages')}</MagneticButton>
                                    <button type="button" className={styles.sheetText} onClick={handleLogout}>{t('nav.logOut')}</button>
                                </>
                            ) : (
                                <>
                                    <MagneticButton size="lg" onClick={() => openFromMenu(onStart)}>{t('nav.startForFree')}</MagneticButton>
                                    <button type="button" className={styles.sheetText} onClick={() => openFromMenu(onLogin)}>{t('nav.logIn')}</button>
                                </>
                            )}
                        </div>
                    </m.div>
                )}
            </AnimatePresence>
        </header>
    );
}
