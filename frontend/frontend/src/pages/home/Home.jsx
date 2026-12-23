import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../lang/lang';
import { formatPrice, planLabel } from '../account/format';
import './home.css';

const TAG_COLORS = ['green', 'purple', 'orange', 'cyan', 'yellow'];
const PLAN_COLORS = ['', 'orange', 'purple'];

export default function Home() {
    const { user } = useAuth();
    const { t } = useLang();
    const location = useLocation();
    const [plans, setPlans] = useState([]);
    const [templates, setTemplates] = useState([]);
    const [category, setCategory] = useState('all');

    useEffect(() => {
        api.get('/plans').then((response) => setPlans(response.data)).catch(() => setPlans([]));
        api.get('/templates').then((response) => setTemplates(response.data)).catch(() => setTemplates([]));
    }, []);

    useEffect(() => {
        if (location.hash === '#pricing' && plans.length > 0) {
            document.getElementById('pricing').scrollIntoView();
        }
    }, [location.hash, plans]);

    function planLink(plan) {
        const target = plan.price_cents === 0 ? '/templates' : '/account?tab=plan';
        return user ? target : `/register?next=${encodeURIComponent(target)}`;
    }

    const categories = ['all', ...new Set(templates.map((item) => item.category))];
    const visible = templates.filter((item) => category === 'all' || item.category === category);

    return (
        <div className="home">
            <section className="hero">
                <p className="hero-badge"><span className="dot"></span>{t('home.badge')}</p>
                <h1>
                    {t('home.title')}<br />
                    <span className="gradient1">{t('home.titleAccent')}</span>
                </h1>
                <p className="lead">{t('home.lead')}</p>
                <div className="hero-buttons">
                    <Link to={user ? '/templates' : '/register'} className="btn">{t('home.start')}</Link>
                    <Link to="/templates" className="btn btn-outline">{t('home.browse')}</Link>
                </div>
                <div className="hero-stats">
                    <div>
                        <p className="stat-number gradient2">{templates.length}</p>
                        <p className="label">{t('home.stats.templates')}</p>
                    </div>
                    <div>
                        <p className="stat-number gradient2">{plans.length}</p>
                        <p className="label">{t('home.stats.plans')}</p>
                    </div>
                    <div>
                        <p className="stat-number gradient2">2</p>
                        <p className="label">{t('home.stats.languages')}</p>
                    </div>
                </div>
            </section>

            <section className="home-section">
                <p className="label">{t('home.editor.label')}</p>
                <h2>{t('home.editor.title')} <span className="gradient1">{t('home.editor.accent')}</span></h2>
                <p className="lead">{t('home.editor.text')}</p>
                <img src="/home/editor.webp" alt="" width="1440" height="900" className="screenshot green-glow" />
            </section>

            <section className="home-section">
                <p className="label">{t('home.templates.label')}</p>
                <h2>{t('home.templates.title')} <span className="gradient2">{t('home.templates.accent')}</span></h2>
                <p className="lead">{t('home.templates.text')}</p>
                <div className="categories">
                    {categories.map((item) => (
                        <button
                            key={item}
                            type="button"
                            className={item === category ? 'active' : ''}
                            onClick={() => setCategory(item)}
                        >
                            {t(`gallery.categories.${item}`)}
                        </button>
                    ))}
                </div>
                <div className="examples">
                    {visible.map((template, index) => (
                        <Link key={template.id} to="/templates" className="example">
                            <img src={template.thumbnail_url} alt="" width="1280" height="800" loading="lazy" />
                            <p>{template.name}</p>
                            <span className={`tag ${TAG_COLORS[index % TAG_COLORS.length]}`}>
                                {t(`gallery.categories.${template.category}`)}
                            </span>
                        </Link>
                    ))}
                </div>
                <Link to="/templates" className="btn btn-outline">{t('home.templates.all')}</Link>
            </section>

            <section className="home-section">
                <p className="label">{t('home.dashboard.label')}</p>
                <h2>{t('home.dashboard.title')} <span className="gradient3">{t('home.dashboard.accent')}</span></h2>
                <p className="lead">{t('home.dashboard.text')}</p>
                <img src="/home/account.webp" alt="" width="1440" height="900" className="screenshot purple-glow" />
            </section>

            <section className="home-section" id="pricing">
                <p className="label">{t('home.pricing.label')}</p>
                <h2>{t('home.pricing.title')} <span className="gradient1">{t('home.pricing.accent')}</span></h2>
                <p className="lead">{t('home.pricing.text')}</p>
                <div className="price-cards">
                    {plans.map((plan, index) => {
                        const color = PLAN_COLORS[index] ?? '';
                        const features = t(`pricing.${plan.name}`);
                        const isLast = index === plans.length - 1;
                        return (
                            <div key={plan.id} className={`price-card ${color}`}>
                                <div className="price-card-head">
                                    <h3>{planLabel(plan.name)}</h3>
                                    <span className="circle">{plan.max_active_pages}</span>
                                </div>
                                <p className="price">
                                    {formatPrice(plan.price_cents)} <span>{t('plans.perMonth')}</span>
                                </p>
                                <p className="note">{t('home.pricing.pages', { count: plan.max_active_pages })}</p>
                                {Array.isArray(features) && (
                                    <ul>
                                        {features.map((feature) => (
                                            <li key={feature}><Check size={14} />{feature}</li>
                                        ))}
                                    </ul>
                                )}
                                <Link to={planLink(plan)} className={isLast ? 'btn btn-purple' : 'btn btn-outline'}>
                                    {t('home.choose')}
                                </Link>
                            </div>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}
