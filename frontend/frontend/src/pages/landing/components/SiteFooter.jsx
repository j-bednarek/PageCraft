import { Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import Logo from './Logo';
import '../landing.css';
import './footer.css';

export default function SiteFooter() {
    const { user } = useAuth();

    return (
        <footer className="lp-shell lp-footer">
            <div className="lp-footer-inner">
                <div className="lp-footer-brand">
                    <Link to="/" className="lp-footer-logo" aria-label="PageCraft home">
                        <Logo />
                    </Link>
                    <p>One-page websites for small businesses, freelancers and events.</p>
                </div>
                <nav className="lp-footer-cols" aria-label="Footer">
                    <div>
                        <h2 className="lp-footer-title">Product</h2>
                        <ul>
                            <li><Link to="/#process">How it works</Link></li>
                            <li><Link to="/templates">Templates</Link></li>
                            <li><Link to="/#pricing">Pricing</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h2 className="lp-footer-title">Account</h2>
                        <ul>
                            {user ? (
                                <>
                                    <li><Link to="/account">My pages</Link></li>
                                    <li><Link to="/account?tab=plan">Plan and billing</Link></li>
                                    <li><Link to="/account?tab=settings">Settings</Link></li>
                                </>
                            ) : (
                                <>
                                    <li><Link to="/?auth=login">Log in</Link></li>
                                    <li><Link to="/?auth=register">Create account</Link></li>
                                </>
                            )}
                        </ul>
                    </div>
                </nav>
            </div>
            <div className="lp-footer-bottom">
                <span>© 2026 PageCraft</span>
                <span>Made in Łódź</span>
            </div>
        </footer>
    );
}
