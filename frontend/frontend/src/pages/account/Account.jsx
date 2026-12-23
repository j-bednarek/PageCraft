import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import { getErrorMessage } from '../../api/errors';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../lang/lang';
import PagesTab from './PagesTab';
import PlanTab from './PlanTab';
import SettingsTab from './SettingsTab';
import { formatDate, planLabel } from './format';
import './account.css';

const TABS = ['pages', 'plan', 'settings'];

export default function Account() {
    const { t } = useLang();
    const { login } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const requestedTab = searchParams.get('tab');
    const activeTab = TABS.includes(requestedTab) ? requestedTab : 'pages';
    const [reloadCounter, setReloadCounter] = useState(0);
    const [account, setAccount] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        let isCancelled = false;
        api.get('/account')
            .then((response) => { if (!isCancelled) setAccount(response.data); })
            .catch((requestError) => { if (!isCancelled) setError(getErrorMessage(requestError)); });
        return () => { isCancelled = true; };
    }, [reloadCounter]);

    const reloadAccount = useCallback(() => setReloadCounter((counter) => counter + 1), []);

    function handleUserUpdated(user) {
        setAccount((previousAccount) => ({ ...previousAccount, user }));
        login({ id: user.id, name: user.name, email: user.email });
    }

    if (error) {
        return <div className="page"><p className="message message-error">{error}</p></div>;
    }
    if (!account) {
        return <div className="page"><p>{t('loading')}</p></div>;
    }

    const { user, plan } = account;

    return (
        <div className="page">
            <header className="account-header">
                <div>
                    <h1>{t('account.greeting', { name: user.name })}</h1>
                    <p className="muted">{t('account.memberSince', { email: user.email, date: formatDate(user.created_at) })}</p>
                </div>
                <span className="badge">{t('account.planBadge', { plan: planLabel(plan.name) })}</span>
            </header>

            <nav className="account-tabs">
                {TABS.map((tab) => (
                    <button
                        key={tab}
                        type="button"
                        className={activeTab === tab ? 'account-tab active' : 'account-tab'}
                        onClick={() => setSearchParams({ tab })}
                    >
                        {t(`account.tabs.${tab}`)}
                    </button>
                ))}
            </nav>

            {activeTab === 'pages' && <PagesTab usage={account.usage} />}
            {activeTab === 'plan' && (
                <PlanTab currentPlan={plan} subscription={account.subscription} usage={account.usage} onChange={reloadAccount} />
            )}
            {activeTab === 'settings' && <SettingsTab user={user} onUserUpdated={handleUserUpdated} />}
        </div>
    );
}
