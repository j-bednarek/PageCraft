import { useCallback, useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import './landing.css';
import { useAuth } from '../../context/AuthContext';
import DepthField from './components/DepthField';
import { AnimatedLogo } from './components/Logo';
import LandingNav from './components/LandingNav';
import SiteFooter from './components/SiteFooter';
import AuthPanel from './components/AuthPanel';
import ProcessSection from './components/ProcessSection';
import TemplatesSection from './components/TemplatesSection';
import AccountSection from './components/AccountSection';
import PricingSection from './components/PricingSection';
import { heroImages } from './data';

const AUTH_MODES = ['login', 'register'];

function safePath(path) {
    return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') ? path : null;
}

export default function Landing() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams, setSearchParams] = useSearchParams();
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
        const html = document.documentElement;
        html.style.scrollBehavior = 'smooth';
        document.body.classList.add('light-page');
        return () => {
            html.style.scrollBehavior = '';
            document.body.classList.remove('light-page');
        };
    }, []);

    useEffect(() => {
        if (!location.hash) {
            return undefined;
        }
        const timer = setTimeout(() => {
            document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
        return () => clearTimeout(timer);
    }, [location.hash]);

    return (
        <div className="lp">
            <LandingNav onLogin={logIn} onRegister={startFree} />
            <div id="top">
                <DepthField
                    images={heroImages}
                    textAlign="center"
                    title={<AnimatedLogo />}
                    subtitle="One-page websites for small businesses. Pick a template, fill it in and publish it tonight."
                    buttonText="Start for free"
                    buttonHref="/templates"
                    onButtonClick={(event) => {
                        event.preventDefault();
                        startFree();
                    }}
                    secondaryButtonText="See how it works"
                    secondaryButtonHref="#process"
                    background="var(--lp-bg)"
                    color="var(--lp-fg)"
                    fontSize="clamp(2.5rem, 6.5cqw, 5.75rem)"
                    speed={5}
                    entryBurst={70}
                    entryDuration={2.8}
                    entryDelay={0}
                    scrollBoost={50}
                    rotationSpeed={11}
                    rotationDirection="counterclockwise"
                    spread={12}
                    depth={96}
                    count={36}
                    imageSize={3.8}
                    imageRadius={0}
                    paused={false}
                    showText={true}
                    imageOrigin="center"
                    height="100svh"
                />
            </div>
            <ProcessSection />
            <TemplatesSection />
            <AccountSection />
            <PricingSection onChoose={choosePlan} />
            <SiteFooter />
            {authMode && <AuthPanel mode={authMode} onModeChange={changeMode} onClose={closeAuth} onSuccess={finishAuth} />}
        </div>
    );
}
