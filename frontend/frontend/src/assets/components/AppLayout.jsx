import { Suspense, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { LazyMotion, MotionConfig } from 'motion/react';
import Nav from '../../pages/landing/components/Nav';
import Footer from '../../pages/landing/components/Footer';
import AuthPanel from '../../pages/landing/components/AuthPanel';
import PageLoader from './PageLoader';
import '../../pages/landing/styles/base.css';

const loadMotionFeatures = () => import('../../pages/landing/lib/motionFeatures').then((module) => module.default);

export default function AppLayout() {
    const [authMode, setAuthMode] = useState(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const openLogin = () => setAuthMode('login');
    const openRegister = () => setAuthMode('register');

    return (
        <MotionConfig reducedMotion="user">
            <LazyMotion features={loadMotionFeatures} strict>
                <div className="lx lx-chrome">
                    <Nav onLogin={openLogin} onStart={openRegister} menuOpen={menuOpen} onMenuChange={setMenuOpen} />
                </div>
                <Suspense fallback={<PageLoader />}>
                    <Outlet />
                </Suspense>
                <div className="lx lx-chrome">
                    <Footer onLogin={openLogin} onRegister={openRegister} />
                </div>
                {authMode && <AuthPanel mode={authMode} onModeChange={setAuthMode} onClose={() => setAuthMode(null)} />}
            </LazyMotion>
        </MotionConfig>
    );
}
