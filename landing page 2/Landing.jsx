import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import './styles/tokens.css';
import './styles/base.css';
import { useAuth } from '@app/context/AuthContext';
import AuthPanel from '@app/pages/landing/components/AuthPanel';
import SmoothScroll from './lib/SmoothScroll';
import useScrollTo from './lib/useScrollTo';
import Nav from './components/Nav';
import Footer from './components/Footer';
import Hero from './sections/hero/Hero';
import TemplatesSection from './sections/templates/TemplatesSection';
import ProcessSection from './sections/process/ProcessSection';
import BentoSection from './sections/bento/BentoSection';
import PricingSection from './sections/pricing/PricingSection';
import Closing from './sections/closing/Closing';

const AUTH_MODES = ['login', 'register'];

function safePath(path) {
    return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') ? path : null;
}

// Links such as /#pricing from other pages land on the right section.
function HashScroll() {
    const { hash } = useLocation();
    const scrollTo = useScrollTo();

    useEffect(() => {
        if (!hash || hash.length < 2) {
            return undefined;
        }
        const timer = setTimeout(() => scrollTo(hash), 120);
        return () => clearTimeout(timer);
    }, [hash, scrollTo]);

    return null;
}

export default function Landing() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const [menuOpen, setMenuOpen] = useState(false);
    const authParam = searchParams.get('auth');
    const nextPath = safePath(searchParams.get('next'));
    const authMode = !user && AUTH_MODES.includes(authParam) ? authParam : null;

    const openAuth = useCallback((mode, next) => {
        setSearchParams(next ? { auth: mode, next } : { auth: mode }, { replace: true });
    }, [setSearchParams]);

    const closeAuth = useCallback(() => {
        setSearchParams({}, { replace: true });
    }, [setSearchParams]);

    const changeMode = useCallback((mode) => {
        openAuth(mode, nextPath);
    }, [openAuth, nextPath]);

    const startFree = useCallback(() => {
        if (user) {
            navigate('/templates');
        } else {
            openAuth('register', '/templates');
        }
    }, [user, navigate, openAuth]);

    const startWithTemplate = useCallback((templateKey) => {
        const next = `/editor/new/${templateKey}`;
        if (user) {
            navigate(next);
        } else {
            openAuth('register', next);
        }
    }, [user, navigate, openAuth]);

    const logIn = useCallback(() => openAuth('login', '/account'), [openAuth]);

    const choosePlan = useCallback((planName) => {
        const next = planName === 'Free' ? '/templates' : '/account?tab=plan';
        if (user) {
            navigate(next);
        } else {
            openAuth('register', next);
        }
    }, [user, navigate, openAuth]);

    const finishAuth = useCallback(() => {
        navigate(nextPath ?? (authParam === 'login' ? '/account' : '/templates'), { replace: true });
    }, [navigate, nextPath, authParam]);

    useEffect(() => {
        document.body.classList.add('light-page', 'lx-page');
        return () => document.body.classList.remove('light-page', 'lx-page');
    }, []);

    return (
        <MotionConfig reducedMotion="user">
            <SmoothScroll paused={Boolean(authMode) || menuOpen}>
                <HashScroll />
                <div className="lx">
                    <div className="lx-grain" aria-hidden="true" />
                    <Nav onLogin={logIn} onStart={startFree} menuOpen={menuOpen} onMenuChange={setMenuOpen} />
                    <main>
                        <Hero onStart={startFree} onUseTemplate={startWithTemplate} />
                        <TemplatesSection onUseTemplate={startWithTemplate} />
                        <ProcessSection />
                        <BentoSection />
                        <PricingSection onChoose={choosePlan} />
                        <Closing onStart={startFree} />
                    </main>
                    <Footer onLogin={logIn} onRegister={startFree} />
                </div>
                {authMode && <AuthPanel mode={authMode} onModeChange={changeMode} onClose={closeAuth} onSuccess={finishAuth} />}
            </SmoothScroll>
        </MotionConfig>
    );
}
