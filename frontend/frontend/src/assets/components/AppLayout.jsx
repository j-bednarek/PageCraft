import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import LandingNav from '../../pages/landing/components/LandingNav';
import SiteFooter from '../../pages/landing/components/SiteFooter';
import PageLoader from './PageLoader';

export default function AppLayout() {
    return (
        <>
            <LandingNav />
            <Suspense fallback={<PageLoader />}>
                <Outlet />
            </Suspense>
            <SiteFooter />
        </>
    );
}
