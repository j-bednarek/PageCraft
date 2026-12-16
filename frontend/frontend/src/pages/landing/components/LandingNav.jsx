import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import Logo from './Logo';
import ThemeToggle from '../../../theme/ThemeToggle';
import AuthPanel from './AuthPanel';
import { useActiveSection } from '../hooks';
import '../landing.css';
import './nav.css';

// Same order as the landing's navigation (and its sections).
const links = [
    { id: 'templates', label: 'Templates', page: '/templates' },
    { id: 'process', label: 'How it works' },
    { id: 'account', label: 'Your account', page: '/account', private: true },
    { id: 'pricing', label: 'Pricing' },
];

const sectionIds = ['top', ...links.map((link) => link.id)];

export default function LandingNav({ onLogin, onRegister }) {
    const { user, logout } = useAuth();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const pillRef = useRef(null);
    const linkRefs = useRef([]);
    const [hovered, setHovered] = useState(-1);
    const [authMode, setAuthMode] = useState(null);
    const activeId = useActiveSection(sectionIds);
    const onLanding = pathname === '/';
    const activeIndex = onLanding
        ? links.findIndex((link) => link.id === activeId)
        : links.findIndex((link) => link.page === pathname);
    const target = hovered >= 0 ? hovered : activeIndex;

    useEffect(() => {
        const pill = pillRef.current;

        function place() {
            const link = linkRefs.current[target];
            if (!link) {
                pill.style.opacity = '0';
                return;
            }
            const hidden = pill.style.opacity !== '1';
            if (hidden) {
                pill.style.transition = 'opacity 0.25s ease';
            }
            pill.style.width = `${link.offsetWidth}px`;
            pill.style.transform = `translateX(${link.offsetLeft}px)`;
            pill.style.opacity = '1';
            if (hidden) {
                requestAnimationFrame(() => {
                    pill.style.transition = '';
                });
            }
        }

        place();
        window.addEventListener('resize', place);
        return () => window.removeEventListener('resize', place);
    }, [target]);

    function linkTarget(link) {
        if (onLanding) {
            return `#${link.id}`;
        }
        if (link.page && (!link.private || user)) {
            return link.page;
        }
        return `/#${link.id}`;
    }

    async function handleLogout() {
        await logout();
        navigate('/');
    }

    const openLogin = onLogin ?? (() => setAuthMode('login'));
    const openRegister = onRegister ?? (() => setAuthMode('register'));

    return (
        <header className="lp-shell lp-nav-wrap">
            <nav className="lp-nav" aria-label="Main">
                <Link to="/" className="lp-nav-logo" aria-label="PageCraft home">
                    <Logo />
                </Link>
                <div className="lp-nav-links" onPointerLeave={() => setHovered(-1)}>
                    <span ref={pillRef} className="lp-nav-pill" aria-hidden="true" />
                    <ul>
                        {links.map((link, index) => {
                            const to = linkTarget(link);
                            const props = {
                                ref: (element) => {
                                    linkRefs.current[index] = element;
                                },
                                'aria-current': index === activeIndex ? 'true' : undefined,
                                onPointerEnter: () => setHovered(index),
                                onFocus: () => setHovered(index),
                                onBlur: () => setHovered(-1),
                            };
                            return (
                                <li key={link.id}>
                                    {to.startsWith('#') ? <a href={to} {...props}>{link.label}</a> : <Link to={to} {...props}>{link.label}</Link>}
                                </li>
                            );
                        })}
                    </ul>
                </div>
                <div className="lp-nav-actions">
                    <ThemeToggle className="lp-nav-theme" />
                    {user ? (
                        <>
                            <button type="button" className="lp-nav-login" onClick={handleLogout}>Log out</button>
                            <Link to="/account" className="lp-nav-cta">My pages</Link>
                        </>
                    ) : (
                        <>
                            <button type="button" className="lp-nav-login" onClick={openLogin}>Log in</button>
                            <button type="button" className="lp-nav-cta" onClick={openRegister}>Start free</button>
                        </>
                    )}
                </div>
            </nav>
            {authMode && <AuthPanel mode={authMode} onModeChange={setAuthMode} onClose={() => setAuthMode(null)} />}
        </header>
    );
}
