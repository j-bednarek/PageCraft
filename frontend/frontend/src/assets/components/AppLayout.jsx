import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../lang/lang';
import LangButton from '../../lang/LangButton';

function Logo() {
    return (
        <Link to="/" className="logo">
            <img src="/logo.svg" alt="" />
            PageCraft
        </Link>
    );
}

function Navbar() {
    const { user, logout } = useAuth();
    const { t } = useLang();
    const navigate = useNavigate();

    async function handleLogout() {
        await logout();
        navigate('/');
    }

    return (
        <header className="navbar">
            <Logo />
            <nav className="navbar-links">
                <NavLink to="/templates">{t('nav.templates')}</NavLink>
                {user ? (
                    <>
                        <NavLink to="/account">{t('nav.myPages')}</NavLink>
                        <button type="button" className="link-button" onClick={handleLogout}>{t('nav.logOut')}</button>
                    </>
                ) : (
                    <>
                        <NavLink to="/login">{t('nav.logIn')}</NavLink>
                        <Link to="/register" className="btn btn-small">{t('nav.register')}</Link>
                    </>
                )}
                <LangButton />
            </nav>
        </header>
    );
}

function Footer() {
    const { user } = useAuth();
    const { t } = useLang();

    return (
        <footer>
            <div className="footer">
                <div className="footer-left">
                    <Logo />
                    <p>{t('footer.text')}</p>
                </div>
                <div className="footer-links">
                    <Link to="/templates">{t('nav.templates')}</Link>
                    <Link to="/#pricing">{t('footer.pricing')}</Link>
                    <Link to={user ? '/account' : '/login'}>{user ? t('nav.myPages') : t('nav.logIn')}</Link>
                </div>
            </div>
            <div className="bottom">
                <span>© {new Date().getFullYear()} PageCraft</span>
                <span>{t('footer.made')}</span>
            </div>
        </footer>
    );
}

export default function AppLayout() {
    return (
        <div className="layout">
            <Navbar />
            <main className="main">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}
