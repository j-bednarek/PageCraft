import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import { getErrorMessage } from '../../api/errors';
import { useAuth } from '../../context/AuthContext';
import PagesTab from './PagesTab';
import PlanTab from './PlanTab';
import SettingsTab from './SettingsTab';
import { formatDate, planLabel } from './format';
import { LoadingStatus, Skeleton } from '../../assets/components/Skeleton';
import useIndicator from '../landing/lib/useIndicator';
import '../landing/landing.css';
import './account.css';
import { FileText, Gem, Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const TABS = [
    { key: 'pages', icon: FileText },
    { key: 'plan', icon: Gem },
    { key: 'settings', icon: Settings },
];

function AccountTabs({ activeTab, onSelect }) {
    const { t } = useTranslation('account');
    const tabsRef = useRef(null);
    useIndicator(tabsRef, TABS.findIndex((tab) => tab.key === activeTab), '.account-tab');

    return (
        <nav ref={tabsRef} className="account-tabs" role="tablist" aria-label={t('tabs.label')}>
            <span className="account-tab-pill" aria-hidden="true" />
            {TABS.map((tab) => (
                <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.key}
                    className={activeTab === tab.key ? 'account-tab active' : 'account-tab'}
                    onClick={() => onSelect(tab.key)}
                >
                    <tab.icon size="1.2em" />
                    {t(`tabs.${tab.key}`)}
                </button>
            ))}
        </nav>
    );
}

function AccountSkeleton({ activeTab, onSelect }) {
    const { t } = useTranslation('account');
    return (
        <div className="account-page lp-shell">
            <LoadingStatus label={t('loading')} className="account-shell">
                <header className="account-header">
                    <div className="acc-sk-head">
                        <Skeleton width="min(320px, 70vw)" height="clamp(3rem, 5.6vw, 4.5rem)" />
                        <Skeleton width="min(380px, 80vw)" line index={1} />
                    </div>
                    <Skeleton width={112} height={38} round index={2} />
                </header>
                <div className="account-body">
                    <AccountTabs activeTab={activeTab} onSelect={onSelect} />
                    <section className="account-panel acc-stack">
                        <div className="acc-sk-head">
                            <Skeleton width={220} height={40} />
                            <Skeleton width="min(360px, 70vw)" line index={1} />
                        </div>
                        {activeTab === 'pages' && (
                            <>
                                <div className="acc-usage-grid">
                                    <Skeleton height={168} className="acc-sk-card" index={2} />
                                    <Skeleton height={168} className="acc-sk-card" index={3} />
                                </div>
                                <Skeleton height={220} className="acc-sk-card" index={4} />
                            </>
                        )}
                        {activeTab === 'plan' && (
                            <>
                                <Skeleton height={156} className="acc-sk-card" index={2} />
                                <div className="lp-plans acc-plans">
                                    {[3, 4, 5].map((index) => (
                                        <Skeleton key={index} height={440} className="acc-sk-plan" index={index} />
                                    ))}
                                </div>
                            </>
                        )}
                        {activeTab === 'settings' && [240, 240, 300].map((height, index) => (
                            <Skeleton key={index} height={height} className="acc-sk-card" index={index + 2} />
                        ))}
                    </section>
                </div>
            </LoadingStatus>
        </div>
    );
}

export default function Account() {
    const { t } = useTranslation('account');
    const { login } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const requestedTab = searchParams.get('tab');
    const activeTab = TABS.some((tab) => tab.key === requestedTab) ? requestedTab : 'pages';
    const [reloadKey, setReloadKey] = useState(0);
    const [account, setAccount] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        document.body.classList.add('light-page');
        return () => document.body.classList.remove('light-page');
    }, []);

    useEffect(() => {
        let ignore = false;
        api.get('/account')
            .then((response) => { if (!ignore) setAccount(response.data); })
            .catch((err) => { if (!ignore) setError(getErrorMessage(err)); });
        return () => { ignore = true; };
    }, [reloadKey]);
    const reloadAccount = useCallback(() => setReloadKey((key) => key + 1), []);
    const handleUserUpdated = (user) => {
        setAccount((prev) => ({ ...prev, user }));
        login({ id: user.id, name: user.name, email: user.email });
    };

    if (error) {
        return (
            <div className="account-page lp-shell">
                <div className="account-shell">
                    <div className="acc-message acc-message-error">{error}</div>
                </div>
            </div>
        );
    }

    const selectTab = (key) => setSearchParams({ tab: key });

    if (!account) {
        return <AccountSkeleton activeTab={activeTab} onSelect={selectTab} />;
    }

    const { user, plan } = account;

    return (
        <div className="account-page lp-shell">
            <div className="account-shell">
                <header className="account-header">
                    <div>
                        <h1>{t('greeting', { name: user.name })}</h1>
                        <p className="acc-meta">
                            {t('memberSince', { email: user.email, date: formatDate(user.created_at) })}
                        </p>
                    </div>
                    <span className={`acc-plan-badge plan-${plan.name}`}>
                        {t('planBadge', { plan: planLabel(plan.name) })}
                    </span>
                </header>

                <div className="account-body">
                    <AccountTabs activeTab={activeTab} onSelect={selectTab} />

                    <section className="account-panel" role="tabpanel">
                        {activeTab === 'pages' && <PagesTab usage={account.usage} />}
                        {activeTab === 'plan' && (
                           <PlanTab
                                currentPlan={plan}
                                subscription={account.subscription}
                                usage={account.usage}
                                extras={account.extras}
                                onChange={reloadAccount}
                            />
                        )}
                        {activeTab === 'settings' && (
                            <SettingsTab user={user} onUserUpdated={handleUserUpdated} />
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}
