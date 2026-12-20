import { useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useInView } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../context/AuthContext';
import { AnimatedLogo } from './Logo';
import useScrollTo from '../lib/useScrollTo';
import styles from './Footer.module.css';

export default function Footer({ onLogin, onRegister }) {
    const { t } = useTranslation();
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
                    <p className={styles.tagline}>{t('footer.tagline')}</p>
                </div>

                <nav className={styles.columns} aria-label={t('footer.label')}>
                    <div>
                        <h2 className={styles.columnTitle}>{t('footer.product')}</h2>
                        <ul>
                            <li><a {...sectionLink('process')}>{t('nav.sections.process')}</a></li>
                            <li><Link to="/templates">{t('nav.sections.templates')}</Link></li>
                            <li><a {...sectionLink('pricing')}>{t('nav.sections.pricing')}</a></li>
                        </ul>
                    </div>
                    <div>
                        <h2 className={styles.columnTitle}>{t('footer.account')}</h2>
                        <ul>
                            {user ? (
                                <>
                                    <li><Link to="/account">{t('nav.myPages')}</Link></li>
                                    <li><Link to="/account?tab=plan">{t('footer.planAndBilling')}</Link></li>
                                    <li><Link to="/account?tab=settings">{t('footer.settings')}</Link></li>
                                </>
                            ) : (
                                <>
                                    <li><button type="button" onClick={onLogin}>{t('nav.logIn')}</button></li>
                                    <li><button type="button" onClick={onRegister}>{t('footer.createAccount')}</button></li>
                                </>
                            )}
                        </ul>
                    </div>
                </nav>
            </div>

            <div className={`lx-shell ${styles.bottom}`}>
                <span>{t('footer.copyright')}</span>
                <span>{t('footer.madeIn')}</span>
            </div>
        </footer>
    );
}
