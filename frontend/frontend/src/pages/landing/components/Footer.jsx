import { useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useInView } from 'motion/react';
import { useAuth } from '../../../context/AuthContext';
import { AnimatedLogo } from './Logo';
import useScrollTo from '../lib/useScrollTo';
import styles from './Footer.module.css';

export default function Footer({ onLogin, onRegister }) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const onLanding = useLocation().pathname === '/';
    const scrollTo = useScrollTo();
    const logoRef = useRef(null);
    const logoInView = useInView(logoRef, { once: true, margin: '0px 0px -10% 0px' });

    function sectionLink(id) {
        return {
            href: onLanding ? `#${id}` : `/#${id}`,
            onClick: (event) => {
                event.preventDefault();
                if (onLanding) {
                    scrollTo(`#${id}`);
                } else {
                    navigate(`/#${id}`);
                }
            },
        };
    }

    return (
        <footer className={styles.footer}>
            <div className={`lx-shell ${styles.inner}`}>
                <div ref={logoRef} className={styles.brand}>
                    {logoInView ? <AnimatedLogo className={styles.logo} /> : <span className={styles.logoSpace} aria-hidden="true" />}
                    <p className={styles.tagline}>One-page websites for small businesses, freelancers and events.</p>
                </div>

                <nav className={styles.columns} aria-label="Footer">
                    <div>
                        <h2 className={styles.columnTitle}>Product</h2>
                        <ul>
                            <li><a {...sectionLink('process')}>How it works</a></li>
                            <li><Link to="/templates">Templates</Link></li>
                            <li><a {...sectionLink('pricing')}>Pricing</a></li>
                        </ul>
                    </div>
                    <div>
                        <h2 className={styles.columnTitle}>Account</h2>
                        <ul>
                            {user ? (
                                <>
                                    <li><Link to="/account">My pages</Link></li>
                                    <li><Link to="/account?tab=plan">Plan and billing</Link></li>
                                    <li><Link to="/account?tab=settings">Settings</Link></li>
                                </>
                            ) : (
                                <>
                                    <li><button type="button" onClick={onLogin}>Log in</button></li>
                                    <li><button type="button" onClick={onRegister}>Create account</button></li>
                                </>
                            )}
                        </ul>
                    </div>
                </nav>
            </div>

            <div className={`lx-shell ${styles.bottom}`}>
                <span>© 2026 PageCraft</span>
                <span>Made in Łódź</span>
            </div>
        </footer>
    );
}
