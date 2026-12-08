import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import { getErrorMessage } from '../../api/errors';
import PlanCard from '../landing/components/PlanCard';
import { plans as landingPlans } from '../landing/data';
import { formatDate, formatPrice, planLabel } from './format';
import { LoadingStatus, Skeleton } from '../../assets/components/Skeleton';

const RETURN_NOTICES = {
    success: 'Payment received. Your plan is active.',
    cancel: 'Payment was cancelled. Nothing was charged.',
    portal: 'Billing details updated.',
};

const planDetails = Object.fromEntries(landingPlans.map((plan) => [plan.name.toLowerCase(), plan]));

function pagesLabel(count) {
    return `${count} published ${count === 1 ? 'page' : 'pages'}`;
}

export default function PlanTab({ currentPlan, subscription, usage, extras, onChange }) {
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
                setNotice(RETURN_NOTICES[returnedFrom] ?? '');
                setSearchParams({ tab: 'plan' }, { replace: true });
                onChange();
            })
            .catch((err) => { if (!ignore) setError(getErrorMessage(err)); });
        return () => { ignore = true; };
    }, [returnedFrom, setSearchParams, onChange]);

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
        return window.confirm(
            `From ${formatDate(subscription.current_period_end)} your limit will be ${pagesLabel(newLimit)}. ${lost} of your published pages will then go back to drafts. Continue?`
        );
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
                ? `Change scheduled for ${formatDate(subscription.current_period_end)}. Until then nothing changes.`
                : 'Your subscription has been updated.');
            setExtraDraft(null);
            onChange();
        });
    };

    const undoScheduled = () => run(async () => {
        await api.delete('/billing/scheduled-change');
        setNotice('The scheduled change was cancelled.');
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
                    <h2>Plan &amp; billing</h2>
                    <p className="acc-subtle">You pay for the number of published pages, not for features.</p>
                </div>
                {subscription && (
                    <button type="button" className="acc-btn acc-btn-secondary" onClick={openPortal} disabled={busy}>
                        Manage billing
                    </button>
                )}
            </div>

            <div className="acc-card acc-current-plan">
                <div>
                    <span className="acc-label">Current plan</span>
                    <div className="acc-current-plan-name">
                        <span className={`acc-plan-dot plan-${currentPlan.name}`}></span>
                        {planLabel(currentPlan.name)}
                    </div>
                    <p className="acc-subtle">
                        {usage.publishedLimit === 0
                            ? 'Drafts only - publishing needs a paid plan.'
                            : `Up to ${pagesLabel(usage.publishedLimit)}. You use ${usage.published}.`}
                    </p>
                </div>
                <div className="acc-current-plan-price">
                    <strong>{currentPlan.price_cents === 0 ? 'Free' : formatPrice(currentPlan.price_cents)}</strong>
                    {currentPlan.price_cents > 0 && <span>per month</span>}
                    {subscription?.current_period_end && (
                        <span className="acc-subtle">
                            {subscription.cancel_at
                                ? `Ends on ${formatDate(subscription.cancel_at)}`
                                : `Renews on ${formatDate(subscription.current_period_end)}`}
                        </span>
                    )}
                </div>
            </div>

            {scheduled && (
                <div className="acc-message acc-message-info acc-scheduled">
                    <span>
                        From {formatDate(scheduled.at)}: {planLabel(scheduled.plan_name)}
                        {scheduled.extra_pages > 0 && ` + ${scheduled.extra_pages} extra`}, up to {pagesLabel(scheduled.limit)}.
                        Until then nothing changes. To cancel your plan, undo this change first.
                    </span>
                    <button type="button" className="acc-btn acc-btn-secondary" onClick={undoScheduled} disabled={busy}>
                        Undo
                    </button>
                </div>
            )}
            {isEnding && (
                <div className="acc-message acc-message-info">
                    Your plan ends on {formatDate(subscription.cancel_at)}. To change it or your extra pages, resume it in Manage billing first.
                </div>
            )}
            {subscription?.status === 'past_due' && (
                <div className="acc-message acc-message-error">
                    Your last payment failed. Update your payment method in Manage billing to keep your pages online.
                </div>
            )}
            <div ref={feedbackRef} className="acc-feedback">
                {error && (
                    <div className="acc-message acc-message-error">
                        {error}
                        {invoiceUrl && <> <a href={invoiceUrl} target="_blank" rel="noreferrer">Confirm payment</a></>}
                    </div>
                )}
                {notice && <div className="acc-message acc-message-success">{notice}</div>}
            </div>

            {!plans && !error && (
                <LoadingStatus label="Loading plans" className="lp-plans acc-plans">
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
                        let label = isUpgrade ? 'Upgrade' : 'Downgrade';
                        if (isCurrent) label = 'Current plan';
                        else if (subscription && plan.price_cents === 0) label = 'Cancel in billing';
                        else if (isEnding) label = 'Resume in billing';
                        if (pendingPlan === plan.name) label = 'Opening…';
                        if (pendingPlan === plan.name && subscription && !isEnding && plan.price_cents > 0) label = isUpgrade ? 'Upgrading…' : 'Saving…';
                        return (
                            <PlanCard
                                key={plan.id}
                                index={index}
                                name={planLabel(plan.name)}
                                description={details?.description}
                                price={formatPrice(plan.price_cents)}
                                features={details?.features ?? [plan.max_active_pages === 0 ? 'Drafts only' : pagesLabel(plan.max_active_pages)]}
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
                        <h3>Extra published pages</h3>
                        <p className="acc-subtle">
                            {formatPrice(extras.pagePriceCents)} per page / month, on top of your plan. Up to {extras.maxPages}.
                        </p>
                        <p className="acc-subtle">
                            Added pages are charged now for the rest of the month. Removed pages stay until the end of the billing period.
                        </p>
                    </div>
                    <div className="acc-stepper" role="group" aria-label="Extra pages">
                        <button type="button" className="acc-btn acc-btn-secondary" onClick={() => changeExtra(-1)} disabled={busy || isEnding || extraPages === 0} aria-label="Fewer pages">−</button>
                        <strong>{extraPages}</strong>
                        <button type="button" className="acc-btn acc-btn-secondary" onClick={() => changeExtra(1)} disabled={busy || isEnding || extraPages === extras.maxPages} aria-label="More pages">+</button>
                    </div>
                    <button
                        type="button"
                        className="acc-btn acc-btn-primary"
                        disabled={busy || extraPages === currentExtra}
                        onClick={() => updateSubscription(currentPlan.name, extraPages, currentPlan.max_active_pages + extraPages)}
                    >
                        Save
                    </button>
                </div>
            )}
        </div>
    );
}