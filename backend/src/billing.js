// https://docs.stripe.com/api/customers
// https://docs.stripe.com/api/subscription_schedules
// https://docs.stripe.com/api/idempotent_requests
// https://docs.stripe.com/api/subscriptions


const { prisma } = require('./db');
const { stripe } = require('./stripe');
const { ACTIVE_STATUSES } = require('./utils/plans');
const { enforcePlanLimits } = require('./utils/limits');

function secondsToDate(seconds) {
    return seconds ? new Date(seconds * 1000) : null;
}

function getPriceId(item) {
    return typeof item.price === 'string' ? item.price : item.price.id;
}

function findPlanItem(items, plans) {
    const planItem = items.find((item) => plans.some((plan) => plan.stripe_price_id === getPriceId(item)));
    if (!planItem) {
        return { plan: null, planItem };
    }
    const plan = plans.find((onePlan) => onePlan.stripe_price_id === getPriceId(planItem));
    return { plan, planItem };
}

function getScheduleId(stripeSubscription) {
    if (!stripeSubscription.schedule) {
        return null;
    }
    if (typeof stripeSubscription.schedule === 'string') {
        return stripeSubscription.schedule;
    }
    return stripeSubscription.schedule.id;
}

async function getOrCreateStripeCustomer(user) {
    if (user.stripe_customer_id) {
        return user.stripe_customer_id;
    }
    const customer = await stripe.customers.create(
        {
            email: user.email,
            name: `${user.name} ${user.surname}`,
            metadata: { userId: String(user.id) }
        },
        { idempotencyKey: `customer-${user.id}-${user.created_at.getTime()}` }
    );
    await prisma.users.update({
        where: { id: user.id },
        data: { stripe_customer_id: customer.id }
    });
    return customer.id;
}

async function getScheduledChange(stripeSubscription, periodEndSeconds, plans) {
    const noChange = { scheduled_plan_id: null, scheduled_at: null };
    const scheduleId = getScheduleId(stripeSubscription);
    if (!scheduleId) {
        return noChange;
    }
    if (!ACTIVE_STATUSES.includes(stripeSubscription.status)) {
        return noChange;
    }
    const schedule = await stripe.subscriptionSchedules.retrieve(scheduleId);
    const nextPhase = schedule.phases.find((phase) => phase.start_date >= periodEndSeconds);
    if (!nextPhase) {
        return noChange;
    }
    const { plan } = findPlanItem(nextPhase.items, plans);
    if (!plan) {
        return noChange;
    }
    return { scheduled_plan_id: plan.id, scheduled_at: secondsToDate(nextPhase.start_date) };
}

async function syncStripeCustomer(customerId) {
    const user = await prisma.users.findUnique({ where: { stripe_customer_id: customerId } });
    if (!user) {
        return;
    }

    const [plans, stripeSubscriptions] = await Promise.all([
        prisma.plans.findMany({ where: { stripe_price_id: { not: null } } }),
        stripe.subscriptions.list({ customer: customerId, status: 'all', limit: 20 })
    ]);

    for (const stripeSubscription of stripeSubscriptions.data) {
        const { plan, planItem } = findPlanItem(stripeSubscription.items.data, plans);
        if (!plan) {
            continue;
        }
        const periodEnd = secondsToDate(planItem.current_period_end);

        let cancelAt = null;
        if (stripeSubscription.cancel_at) {
            cancelAt = secondsToDate(stripeSubscription.cancel_at);
        } else if (stripeSubscription.cancel_at_period_end) {
            cancelAt = periodEnd;
        }

        const scheduledChange = await getScheduledChange(stripeSubscription, planItem.current_period_end, plans);

        const subscriptionData = {
            user_id: user.id,
            plan_id: plan.id,
            status: stripeSubscription.status,
            current_period_end: periodEnd,
            cancel_at: cancelAt,
            scheduled_plan_id: scheduledChange.scheduled_plan_id,
            scheduled_at: scheduledChange.scheduled_at
        };

        await prisma.subscriptions.upsert({
            where: { provider_subscription_id: stripeSubscription.id },
            create: {
                ...subscriptionData,
                provider_subscription_id: stripeSubscription.id,
                created_at: secondsToDate(stripeSubscription.created)
            },
            update: subscriptionData
        });
    }

    await enforcePlanLimits(user.id);
}

async function scheduleSubscriptionChange(stripeSubscription, newItems) {
    const existingScheduleId = getScheduleId(stripeSubscription);
    let schedule;
    if (existingScheduleId) {
        schedule = await stripe.subscriptionSchedules.retrieve(existingScheduleId);
    } else {
        schedule = await stripe.subscriptionSchedules.create({ from_subscription: stripeSubscription.id });
    }

    const nowInSeconds = Math.floor(Date.now() / 1000);
    const currentPhase = schedule.phases.find(
        (phase) => phase.start_date <= nowInSeconds && phase.end_date > nowInSeconds
    );

    await stripe.subscriptionSchedules.update(schedule.id, {
        end_behavior: 'release',
        phases: [
            {
                items: currentPhase.items.map((item) => ({ price: getPriceId(item), quantity: item.quantity })),
                start_date: currentPhase.start_date,
                end_date: currentPhase.end_date
            },
            {
                items: newItems,
                duration: { interval: 'month', interval_count: 1 },
                proration_behavior: 'none'
            }
        ]
    });
}

async function releaseSubscriptionSchedule(stripeSubscription) {
    const scheduleId = getScheduleId(stripeSubscription);
    if (scheduleId) {
        await stripe.subscriptionSchedules.release(scheduleId);
    }
}

async function cancelSubscriptions(userId) {
    const activeSubscriptions = await prisma.subscriptions.findMany({
        where: { user_id: userId, status: { in: ACTIVE_STATUSES }, provider_subscription_id: { not: null } },
        select: { provider_subscription_id: true }
    });
    for (const subscription of activeSubscriptions) {
        try {
            await stripe.subscriptions.cancel(subscription.provider_subscription_id);
        } catch (error) {
            if (error.code !== 'resource_missing') {
                throw error;
            }
        }
    }
}

module.exports = {
    getOrCreateStripeCustomer,
    syncStripeCustomer,
    scheduleSubscriptionChange,
    releaseSubscriptionSchedule,
    cancelSubscriptions
};
