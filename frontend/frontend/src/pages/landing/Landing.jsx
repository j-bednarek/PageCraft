import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { LazyMotion, MotionConfig } from 'motion/react';
import './styles/tokens.css';
import './styles/base.css';
import { useAuth } from '../../context/AuthContext';
import SmoothScroll from './lib/SmoothScroll';
import useScrollTo from './lib/useScrollTo';
import { watchFrames } from './lib/performance';
import Nav from './components/Nav';
import Hero from './sections/hero/Hero';

// Only the navigation and the hero are in the first bundle. Everything below
// the fold, the footer and the login panel arrive as separate files; the
// sections start downloading as soon as the landing renders.
const TemplatesSection = lazy(() => import('./sections/templates/TemplatesSection'));
const ProcessSection = lazy(() => import('./sections/process/ProcessSection'));
const BentoSection = lazy(() => import('./sections/bento/BentoSection'));
const PricingSection = lazy(() => import('./sections/pricing/PricingSection'));
const Closing = lazy(() => import('./sections/closing/Closing'));
const Footer = lazy(() => import('./components/Footer'));
const AuthPanel = lazy(() => import('./components/AuthPanel'));

// Motion's animation features (domAnimation) load after the first render;
// m.* components only carry the small core until then.
const loadMotionFeatures = () => import('./lib/motionFeatures').then((module) => module.default);

const AUTH_MODES = ['login', 'register'];

function safePath(path) {
    return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') ? path : null;
}

// Links such as /#pricing from other pages land on the right section. The
// sections load separately, so it waits (up to 4 s) for the target to exist.
function HashScroll() {
    const { hash } = useLocation();
    const scrollTo = useScrollTo();

    useEffect(() => {
        if (!hash || hash.length < 2) {
            return undefined;
        }
        let tries = 0;
        let timer;
        function attempt() {
            if (document.getElementById(hash.slice(1))) {
                timer = setTimeout(() => scrollTo(hash), 120);
            } else if (tries < 40) {
                tries += 1;
                timer = setTimeout(attempt, 100);
            }
        }
        attempt();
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

    // Times the first frames after loading and switches to the lite tier if
    // this device cannot keep up (see lib/performance.js).
    useEffect(() => watchFrames(), []);

    return (
        <MotionConfig reducedMotion="user">
            <LazyMotion features={loadMotionFeatures} strict>
                <SmoothScroll paused={Boolean(authMode) || menuOpen}>
                    <HashScroll />
                    <div className="lx">
                        <div className="lx-grain" aria-hidden="true" />
                        <Nav onLogin={logIn} onStart={startFree} menuOpen={menuOpen} onMenuChange={setMenuOpen} />
                        <main>
                            <Hero onStart={startFree} onUseTemplate={startWithTemplate} />
                            <Suspense fallback={<div className="lx-pending" aria-hidden="true" />}>
                                <TemplatesSection onUseTemplate={startWithTemplate} />
                                <ProcessSection />
                                <BentoSection />
                                <PricingSection onChoose={choosePlan} />
                                <Closing onStart={startFree} />
                            </Suspense>
                        </main>
                        <Suspense fallback={null}>
                            <Footer onLogin={logIn} onRegister={startFree} />
                        </Suspense>
                    </div>
                    {authMode && (
                        <Suspense fallback={null}>
                            <AuthPanel mode={authMode} onModeChange={changeMode} onClose={closeAuth} onSuccess={finishAuth} />
                        </Suspense>
                    )}
                </SmoothScroll>
            </LazyMotion>
        </MotionConfig>
    );
}
