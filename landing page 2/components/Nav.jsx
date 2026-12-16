import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { useAuth } from '@app/context/AuthContext';
import Logo from '@app/pages/landing/components/Logo';
import ThemeDock from '@app/theme/ThemeDock';
import MagneticButton from './MagneticButton';
import useScrollTo from '../lib/useScrollTo';
import useActiveSection from '../lib/useActiveSection';
import { EASE_IN_OUT, EASE_OUT, SPRING_SNAPPY } from '../lib/motion';
import styles from './Nav.module.css';

const SECTIONS = [
    { id: 'templates', label: 'Templates' },
    { id: 'process', label: 'How it works' },
    { id: 'account', label: 'Your account' },
    { id: 'pricing', label: 'Pricing' },
];

const OBSERVED = ['top', ...SECTIONS.map((section) => section.id)];

export default function Nav({ onLogin, onStart, menuOpen, onMenuChange }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const scrollTo = useScrollTo();
    const active = useActiveSection(OBSERVED);
    const { scrollY, scrollYProgress } = useScroll();
    const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 36, restDelta: 0.0005 });
    const [hidden, setHidden] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const menuButtonRef = useRef(null);
    const sheetRef = useRef(null);
    const wasOpen = useRef(false);

    useMotionValueEvent(scrollY, 'change', (current) => {
        const previous = scrollY.getPrevious() ?? current;
        setScrolled(current > 24);
        if (Math.abs(current - previous) > 2) {
            setHidden(current > previous && current > 360);
        }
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

    function jumpTo(id) {
        return (event) => {
            event.preventDefault();
            onMenuChange(false);
            scrollTo(id === 'top' ? 0 : `#${id}`);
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
            <motion.div
                className={styles.bar}
                animate={{ y: hidden && !menuOpen ? '-110%' : '0%' }}
                transition={{ duration: 0.5, ease: EASE_OUT }}
            >
                <nav className={`lx-shell ${styles.nav}`} aria-label="Main">
                    <a href="#top" className={styles.logo} aria-label="PageCraft, back to the top" onClick={jumpTo('top')}>
                        <Logo />
                    </a>

                    <ul className={styles.links}>
                        {SECTIONS.map((section) => (
                            <li key={section.id}>
                                <a
                                    href={`#${section.id}`}
                                    className={styles.link}
                                    aria-current={active === section.id ? 'true' : undefined}
                                    onClick={jumpTo(section.id)}
                                >
                                    {section.label}
                                    {active === section.id && (
                                        <motion.span layoutId="lx-nav-active" className={styles.dot} transition={SPRING_SNAPPY} />
                                    )}
                                </a>
                            </li>
                        ))}
                    </ul>

                    <div className={styles.actions}>
                        <ThemeDock className={styles.dock} />
                        {user ? (
                            <>
                                <button type="button" className={styles.text} onClick={handleLogout}>Log out</button>
                                <MagneticButton to="/account" size="sm" variant="solid" className={styles.cta}>My pages</MagneticButton>
                            </>
                        ) : (
                            <>
                                <button type="button" className={styles.text} onClick={onLogin}>Log in</button>
                                <MagneticButton size="sm" className={styles.cta} onClick={onStart}>Start free</MagneticButton>
                            </>
                        )}
                        <button
                            ref={menuButtonRef}
                            type="button"
                            className={styles.menuButton}
                            aria-expanded={menuOpen}
                            aria-controls="lx-menu"
                            aria-label={menuOpen ? 'Close the menu' : 'Open the menu'}
                            onClick={() => onMenuChange(!menuOpen)}
                        >
                            {menuOpen ? <X size={19} strokeWidth={1.75} aria-hidden="true" /> : <Menu size={19} strokeWidth={1.75} aria-hidden="true" />}
                        </button>
                    </div>
                </nav>
                <motion.span className={styles.progress} style={{ scaleX: progress }} aria-hidden="true" />
            </motion.div>

            <AnimatePresence>
                {menuOpen && (
                    <motion.div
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
                                    <motion.a
                                        href={`#${section.id}`}
                                        onClick={jumpTo(section.id)}
                                        initial={{ y: '110%' }}
                                        animate={{ y: '0%' }}
                                        exit={{ y: '110%' }}
                                        transition={{ delay: 0.14 + index * 0.06, duration: 0.6, ease: EASE_OUT }}
                                    >
                                        {section.label}
                                    </motion.a>
                                </li>
                            ))}
                        </ul>
                        <div className={styles.sheetActions}>
                            {user ? (
                                <>
                                    <MagneticButton to="/account" variant="solid" size="lg" onClick={() => onMenuChange(false)}>My pages</MagneticButton>
                                    <button type="button" className={styles.sheetText} onClick={handleLogout}>Log out</button>
                                </>
                            ) : (
                                <>
                                    <MagneticButton size="lg" onClick={() => openFromMenu(onStart)}>Start for free</MagneticButton>
                                    <button type="button" className={styles.sheetText} onClick={() => openFromMenu(onLogin)}>Log in</button>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
