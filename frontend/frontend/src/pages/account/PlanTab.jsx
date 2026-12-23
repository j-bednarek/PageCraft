import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import { getErrorMessage } from '../../api/errors';
import { useLang } from '../../lang/lang';
import { formatDate, formatPrice, planLabel } from './format';

const RETURN_NOTICES = ['success', 'cancel', 'portal'];

export default function PlanTab({ currentPlan, subscription, usage, onChange }) {
    const { t } = useLang();
    const [plans, setPlans] = useState(null);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [invoiceUrl, setInvoiceUrl] = useState(null);
    const [isBusy, setIsBusy] = useState(false);
    const [searchParams, setSearchParams] = useSearchParams();

    const returnedFrom = searchParams.get('checkout') ?? (searchParams.get('portal') ? 'portal' : null);
    const isEnding = Boolean(subscription?.cancel_at);
    const scheduledChange = subscription?.scheduled ?? null;

    useEffect(() => {
        api.get('/plans')
            .then((response) => setPlans(response.data))
            .catch((requestError) => setError(getErrorMessage(requestError)));
    }, []);

    useEffect(() => {
        if (!returnedFrom) return;
        api.post('/billing/sync')
            .then(() => {
                setNotice(RETURN_NOTICES.includes(returnedFrom) ? t(`account.plan.notices.${returnedFrom}`) : '');
                setSearchParams({ tab: 'plan' }, { replace: true });
                onChange();
            })
            .catch((requestError) => setError(getErrorMessage(requestError)));
    }, [returnedFrom, setSearchParams, onChange, t]);

    async function runAction(action) {
        setIsBusy(true);
        setError('');
        setNotice('');
        setInvoiceUrl(null);
        try {
            await action();
        } catch (requestError) {
            setError(getErrorMessage(requestError));
            setInvoiceUrl(requestError.response?.data?.invoiceUrl ?? null);
        } finally {
            setIsBusy(false);
        }
    }

    function redirectToStripe(path, body) {
        runAction(async () => {
            const response = await api.post(path, body);
            window.location.assign(response.data.url);
        });
    }

    function changePlan(plan) {
        const pagesOverLimit = usage.published - plan.max_active_pages;
        if (pagesOverLimit > 0 && !window.confirm(t('account.plan.confirmLimit', {
            date: formatDate(subscription.current_period_end),
            limit: plan.max_active_pages,
            lost: pagesOverLimit,
        }))) {
            return;
        }
        runAction(async () => {
            const response = await api.put('/billing/subscription', { plan: plan.name });
            setNotice(response.data.scheduled
                ? t('account.plan.notices.scheduled', { date: formatDate(subscription.current_period_end) })
                : t('account.plan.notices.updated'));
            onChange();
        });
    }

    function cancelScheduledChange() {
        runAction(async () => {
            await api.delete('/billing/scheduled-change');
            setNotice(t('account.plan.notices.undone'));
            onChange();
        });
    }

    function handleChoosePlan(plan) {
        if (!subscription) {
            redirectToStripe('/billing/checkout', { plan: plan.name });
        } else if (plan.price_cents === 0 || isEnding) {
            redirectToStripe('/billing/portal');
        } else {
            changePlan(plan);
        }
    }

    function getButtonLabel(plan) {
        if (plan.name === currentPlan.name) return t('account.plan.buttons.current');
        if (subscription && plan.price_cents === 0) return t('account.plan.buttons.cancel');
        if (isEnding) return t('account.plan.buttons.resume');
        return plan.price_cents > currentPlan.price_cents ? t('account.plan.buttons.upgrade') : t('account.plan.buttons.downgrade');
    }

    return (
        <section>
            <div className="section-head">
                <h2>{t('account.plan.title')}</h2>
                {subscription && (
                    <button type="button" className="btn btn-outline" onClick={() => redirectToStripe('/billing/portal')} disabled={isBusy}>
                        {t('account.plan.manage')}
                    </button>
                )}
            </div>

            <div className="card">
                <span className="muted">{t('account.plan.current')}</span>
                <h3>{planLabel(currentPlan.name)} · {currentPlan.price_cents === 0 ? t('account.plan.free') : `${formatPrice(currentPlan.price_cents)} ${t('plans.perMonth')}`}</h3>
                <p className="muted">
                    {usage.publishedLimit === 0
                        ? t('account.plan.draftsOnly')
                        : t('account.plan.upTo', { limit: usage.publishedLimit, used: usage.published })}
                </p>
                {subscription?.current_period_end && (
                    <p className="muted">
                        {isEnding
                            ? t('account.plan.endsOn', { date: formatDate(subscription.cancel_at) })
                            : t('account.plan.renewsOn', { date: formatDate(subscription.current_period_end) })}
                    </p>
                )}
            </div>

            {scheduledChange && (
                <p className="message">
                    {t('account.plan.scheduled', { date: formatDate(scheduledChange.at), plan: planLabel(scheduledChange.plan_name), limit: scheduledChange.limit })}{' '}
                    <button type="button" className="link-button" onClick={cancelScheduledChange} disabled={isBusy}>{t('account.plan.undo')}</button>
                </p>
            )}
            {isEnding && <p className="message">{t('account.plan.ending', { date: formatDate(subscription.cancel_at) })}</p>}
            {subscription?.status === 'past_due' && <p className="message message-error">{t('account.plan.pastDue')}</p>}
            {error && (
                <p className="message message-error">
                    {error}{' '}
                    {invoiceUrl && <a href={invoiceUrl} target="_blank" rel="noreferrer">{t('account.plan.confirmPayment')}</a>}
                </p>
            )}
            {notice && <p className="message message-success">{notice}</p>}

            {!plans && !error && <p>{t('loading')}</p>}
            {plans && (
                <div className="plans">
                    {plans.map((plan) => {
                        const isCurrent = plan.name === currentPlan.name;
                        const features = t(`pricing.${plan.name}`);
                        return (
                            <div key={plan.id} className={isCurrent ? 'card plan plan-current' : 'card plan'}>
                                <h3>{planLabel(plan.name)}</h3>
                                <p className="plan-price">
                                    {formatPrice(plan.price_cents)} <span>{t('plans.perMonth')}</span>
                                </p>
                                {Array.isArray(features) && (
                                    <ul>
                                        {features.map((feature) => <li key={feature}>{feature}</li>)}
                                    </ul>
                                )}
                                <button
                                    type="button"
                                    className="btn"
                                    disabled={isCurrent || isBusy || (scheduledChange && plan.price_cents === 0)}
                                    onClick={() => handleChoosePlan(plan)}
                                >
                                    {getButtonLabel(plan)}
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
