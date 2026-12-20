import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../api/client';
import { getErrorMessage } from '../../api/errors';
import PlanCard from '../landing/components/PlanCard';
import { plans as landingPlans } from '../landing/data';
import { formatDate, formatPrice, planLabel } from './format';
import { LoadingStatus, Skeleton } from '../../assets/components/Skeleton';

const RETURN_NOTICES = ['success', 'cancel', 'portal'];

const planDetails = Object.fromEntries(landingPlans.map((plan) => [plan.key, plan]));

export default function PlanTab({ currentPlan, subscription, usage, extras, onChange }) {
    const { t } = useTranslation('account');
    const pagesLabel = (count) => t('plan.pages', { count });
    const [plans, setPlans] = useState(null);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [invoiceUrl, setInvoiceUrl] = useState(null);
    const [busy, setBusy] = useState(false);
    const [extraDraft, setExtraDraft] = useState(null);
    const [pendingPlan, setPendingPlan] = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();
    const feedbackRef = useRef(null);

    const returnedFrom = searchParams.get('checkout') ?? (searchParams.get('portal') ? 'portal' : null);
    const currentExtra = subscription?.extra_pages ?? 0;
    const extraPages = extraDraft !== null ? extraDraft : currentExtra;
    const isEnding = Boolean(subscription?.cancel_at);
    const scheduled = subscription?.scheduled ?? null;

    useEffect(() => {
        let ignore = false;
        api.get('/plans')
            .then((response) => { if (!ignore) setPlans(response.data); })
            .catch((err) => { if (!ignore) setError(getErrorMessage(err)); });
        return () => { ignore = true; };
    }, []);

    useEffect(() => {
        if (!returnedFrom) return;
        let ignore = false;
        api.post('/billing/sync')
            .then(() => {
                if (ignore) return;
                setNotice(RETURN_NOTICES.includes(returnedFrom) ? t(`plan.notices.${returnedFrom}`) : '');
                setSearchParams({ tab: 'plan' }, { replace: true });
                onChange();
            })
            .catch((err) => { if (!ignore) setError(getErrorMessage(err)); });
        return () => { ignore = true; };
    }, [returnedFrom, setSearchParams, onChange, t]);

    useEffect(() => {
        if (error || notice) {
            feedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, [error, notice]);

    async function run(action) {
        setBusy(true);
        setError('');
        setNotice('');
        setInvoiceUrl(null);
        try {
            await action();
        } catch (err) {
            setError(getErrorMessage(err));
            setInvoiceUrl(err.response?.data?.invoiceUrl ?? null);
        } finally {
            setBusy(false);
            setPendingPlan(null);
        }
    }

    function confirmLimit(newLimit) {
        const lost = usage.published - newLimit;
        if (lost <= 0) return true;
        return window.confirm(t('plan.confirmLimit', {
            date: formatDate(subscription.current_period_end),
            pages: pagesLabel(newLimit),
            lost,
        }));
    }

    const startCheckout = (plan) => run(async () => {
        const response = await api.post('/billing/checkout', { plan: plan.name });
        window.location.assign(response.data.url);
    });

    const openPortal = () => run(async () => {
        const response = await api.post('/billing/portal');
        window.location.assign(response.data.url);
    });

    const updateSubscription = (planName, extra, newLimit) => {
        if (!confirmLimit(newLimit)) return;
        run(async () => {
            const response = await api.put('/billing/subscription', { plan: planName, extraPages: extra });
            setNotice(response.data.scheduled
                ? t('plan.notices.scheduled', { date: formatDate(subscription.current_period_end) })
                : t('plan.notices.updated'));
            setExtraDraft(null);
            onChange();
        });
    };

    const undoScheduled = () => run(async () => {
        await api.delete('/billing/scheduled-change');
        setNotice(t('plan.notices.undone'));
        onChange();
    });

    const handleChoose = (plan) => {
        setPendingPlan(plan.name);
        if (!subscription) {
            startCheckout(plan);
        } else if (plan.price_cents === 0 || isEnding) {
            openPortal();
        } else {
            updateSubscription(plan.name, currentExtra, plan.max_active_pages + currentExtra);
        }
    };

    const changeExtra = (delta) => {
        setExtraDraft(Math.min(extras.maxPages, Math.max(0, extraPages + delta)));
    };

    return (
        <div className="acc-stack">
            <div className="acc-section-head acc-section-head-row">
                <div>
                    <h2>{t('plan.title')}</h2>
                    <p className="acc-subtle">{t('plan.lead')}</p>
                </div>
                {subscription && (
                    <button type="button" className="acc-btn acc-btn-secondary" onClick={openPortal} disabled={busy}>
                        {t('plan.manage')}
                    </button>
                )}
            </div>

            <div className="acc-card acc-current-plan">
                <div>
                    <span className="acc-label">{t('plan.current')}</span>
                    <div className="acc-current-plan-name">
                        <span className={`acc-plan-dot plan-${currentPlan.name}`}></span>
                        {planLabel(currentPlan.name)}
                    </div>
                    <p className="acc-subtle">
                        {usage.publishedLimit === 0
                            ? t('plan.draftsOnlyNote')
                            : t('plan.upTo', { count: usage.publishedLimit, used: usage.published })}
                    </p>
                </div>
                <div className="acc-current-plan-price">
                    <strong>{currentPlan.price_cents === 0 ? t('plan.free') : formatPrice(currentPlan.price_cents)}</strong>
                    {currentPlan.price_cents > 0 && <span>{t('plan.perMonth')}</span>}
                    {subscription?.current_period_end && (
                        <span className="acc-subtle">
                            {subscription.cancel_at
                                ? t('plan.endsOn', { date: formatDate(subscription.cancel_at) })
                                : t('plan.renewsOn', { date: formatDate(subscription.current_period_end) })}
                        </span>
                    )}
                </div>
            </div>

            {scheduled && (
                <div className="acc-message acc-message-info acc-scheduled">
                    <span>
                        {t('plan.scheduled', {
                            date: formatDate(scheduled.at),
                            plan: planLabel(scheduled.plan_name),
                            extra: scheduled.extra_pages > 0 ? t('plan.scheduledExtra', { count: scheduled.extra_pages }) : '',
                            pages: pagesLabel(scheduled.limit),
                        })}
                    </span>
                    <button type="button" className="acc-btn acc-btn-secondary" onClick={undoScheduled} disabled={busy}>
                        {t('plan.undo')}
                    </button>
                </div>
            )}
            {isEnding && (
                <div className="acc-message acc-message-info">
                    {t('plan.ending', { date: formatDate(subscription.cancel_at) })}
                </div>
            )}
            {subscription?.status === 'past_due' && (
                <div className="acc-message acc-message-error">
                    {t('plan.pastDue')}
                </div>
            )}
            <div ref={feedbackRef} className="acc-feedback">
                {error && (
                    <div className="acc-message acc-message-error">
                        {error}
                        {invoiceUrl && <> <a href={invoiceUrl} target="_blank" rel="noreferrer">{t('plan.confirmPayment')}</a></>}
                    </div>
                )}
                {notice && <div className="acc-message acc-message-success">{notice}</div>}
            </div>

            {!plans && !error && (
                <LoadingStatus label={t('plan.loading')} className="lp-plans acc-plans">
                    {[0, 1, 2].map((card) => (
                        <Skeleton key={card} height={440} className="acc-sk-plan" index={card} />
                    ))}
                </LoadingStatus>
            )}

            {plans && plans.length > 0 && (
                <div className="lp-plans acc-plans is-visible">
                    {plans.map((plan, index) => {
                        const details = planDetails[plan.name];
                        const isCurrent = plan.name === currentPlan.name;
                        const isUpgrade = plan.price_cents > currentPlan.price_cents;
                        let label = isUpgrade ? t('plan.buttons.upgrade') : t('plan.buttons.downgrade');
                        if (isCurrent) label = t('plan.buttons.current');
                        else if (subscription && plan.price_cents === 0) label = t('plan.buttons.cancel');
                        else if (isEnding) label = t('plan.buttons.resume');
                        if (pendingPlan === plan.name) label = t('plan.buttons.opening');
                        if (pendingPlan === plan.name && subscription && !isEnding && plan.price_cents > 0) label = isUpgrade ? t('plan.buttons.upgrading') : t('plan.buttons.saving');
                        return (
                            <PlanCard
                                key={plan.id}
                                index={index}
                                name={planLabel(plan.name)}
                                description={details ? t(`pricing.plans.${plan.name}.description`, { ns: 'landing' }) : null}
                                price={formatPrice(plan.price_cents)}
                                features={details
                                    ? t(`pricing.plans.${plan.name}.features`, { ns: 'landing', returnObjects: true })
                                    : [plan.max_active_pages === 0 ? t('plan.draftsOnly') : pagesLabel(plan.max_active_pages)]}
                                featured={details?.featured}
                                current={isCurrent}
                            >
                                <button
                                    type="button"
                                    className={isUpgrade || isCurrent ? 'lp-plan-button' : 'lp-plan-button lp-plan-button-quiet'}
                                    disabled={isCurrent || busy || (scheduled && plan.price_cents === 0)}
                                    onClick={() => handleChoose(plan)}
                                >
                                    {label}
                                </button>
                            </PlanCard>
                        );
                    })}
                </div>
            )}

            {subscription && (
                <div className="acc-card acc-extras">
                    <div>
                        <h3>{t('plan.extras.title')}</h3>
                        <p className="acc-subtle">
                            {t('plan.extras.price', { price: formatPrice(extras.pagePriceCents), max: extras.maxPages })}
                        </p>
                        <p className="acc-subtle">{t('plan.extras.billing')}</p>
                    </div>
                    <div className="acc-stepper" role="group" aria-label={t('plan.extras.label')}>
                        <button type="button" className="acc-btn acc-btn-secondary" onClick={() => changeExtra(-1)} disabled={busy || isEnding || extraPages === 0} aria-label={t('plan.extras.fewer')}>−</button>
                        <strong>{extraPages}</strong>
                        <button type="button" className="acc-btn acc-btn-secondary" onClick={() => changeExtra(1)} disabled={busy || isEnding || extraPages === extras.maxPages} aria-label={t('plan.extras.more')}>+</button>
                    </div>
                    <button
                        type="button"
                        className="acc-btn acc-btn-primary"
                        disabled={busy || extraPages === currentExtra}
                        onClick={() => updateSubscription(currentPlan.name, extraPages, currentPlan.max_active_pages + extraPages)}
                    >
                        {t('plan.extras.save')}
                    </button>
                </div>
            )}
        </div>
    );
}