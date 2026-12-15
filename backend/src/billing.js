const { prisma } = require('./db');
const { stripe } = require('./stripe');
const { ACTIVE_STATUSES } = require('./utils/plans');
const { enforcePlanLimits } = require('./utils/limits');
const { notifyLimitChanges } = require('./notifications');

function toDate(seconds) {
    return seconds ? new Date(seconds * 1000) : null;
}

function priceId(item) {
    return typeof item.price === 'string' ? item.price : item.price.id;
}

function readItems(items, plans) {
    const planItem = items.find((item) => plans.some((plan) => plan.stripe_price_id === priceId(item)));
    const extraItem = items.find((item) => priceId(item) === process.env.STRIPE_PRICE_EXTRA_PAGE);
    return {
        plan: planItem ? plans.find((p) => p.stripe_price_id === priceId(planItem)) : null,
        planItem,
        extraPages: extraItem ? extraItem.quantity : 0
    };
}

function scheduleId(sub) {
    if (!sub.schedule) {
        return null;
    }
    return typeof sub.schedule === 'string' ? sub.schedule : sub.schedule.id;
}

async function getOrCreateCustomer(user) {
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

async function readScheduled(sub, periodEnd, plans) {
    const id = scheduleId(sub);
    if (!id || !ACTIVE_STATUSES.includes(sub.status)) {
        return { scheduled_plan_id: null, scheduled_extra_pages: null, scheduled_at: null };
    }
    const schedule = await stripe.subscriptionSchedules.retrieve(id);
    const next = schedule.phases.find((phase) => phase.start_date >= periodEnd);
    const { plan, extraPages } = next ? readItems(next.items, plans) : {};
    if (!plan) {
        return { scheduled_plan_id: null, scheduled_extra_pages: null, scheduled_at: null };
    }
    return { scheduled_plan_id: plan.id, scheduled_extra_pages: extraPages, scheduled_at: toDate(next.start_date) };
}

async function syncCustomer(customerId) {
    const user = await prisma.users.findUnique({ where: { stripe_customer_id: customerId } });
    if (!user) {
        return;
    }

    const [plans, subscriptions] = await Promise.all([
        prisma.plans.findMany({ where: { stripe_price_id: { not: null } } }),
        stripe.subscriptions.list({ customer: customerId, status: 'all', limit: 20 })
    ]);

    for (const sub of subscriptions.data) {
        const { plan, planItem, extraPages } = readItems(sub.items.data, plans);
        if (!plan) {
            continue;
        }
        const periodEnd = toDate(planItem.current_period_end);

        const data = {
            user_id: user.id,
            plan_id: plan.id,
            status: sub.status,
            extra_pages: extraPages,
            current_period_end: periodEnd,
            cancel_at: sub.cancel_at ? toDate(sub.cancel_at) : sub.cancel_at_period_end ? periodEnd : null,
            ...(await readScheduled(sub, planItem.current_period_end, plans))
        };

        await prisma.subscriptions.upsert({
            where: { provider_subscription_id: sub.id },
            create: { ...data, provider_subscription_id: sub.id, created_at: toDate(sub.created) },
            update: data
        });
    }

    const changes = await enforcePlanLimits(user.id);
    notifyLimitChanges(user, changes)
        .catch((err) => console.error('Błąd wysyłania e-maila o limitach:', err));
}

async function scheduleChange(sub, items) {
    const id = scheduleId(sub);
    const schedule = id
        ? await stripe.subscriptionSchedules.retrieve(id)
        : await stripe.subscriptionSchedules.create({ from_subscription: sub.id });

    const now = Math.floor(Date.now() / 1000);
    const current = schedule.phases.find((phase) => phase.start_date <= now && phase.end_date > now);

    await stripe.subscriptionSchedules.update(schedule.id, {
        end_behavior: 'release',
        phases: [
            {
                items: current.items.map((item) => ({ price: priceId(item), quantity: item.quantity })),
                start_date: current.start_date,
                end_date: current.end_date
            },
            {
                items,
                duration: { interval: 'month', interval_count: 1 },
                proration_behavior: 'none'
            }
        ]
    });
}

async function releaseSchedule(sub) {
    const id = scheduleId(sub);
    if (id) {
        await stripe.subscriptionSchedules.release(id);
    }
}

async function cancelSubscriptions(userId) {
    const active = await prisma.subscriptions.findMany({
        where: { user_id: userId, status: { in: ACTIVE_STATUSES }, provider_subscription_id: { not: null } },
        select: { provider_subscription_id: true }
    });
    for (const sub of active) {
        try {
            await stripe.subscriptions.cancel(sub.provider_subscription_id);
        } catch (error) {
            if (error.code !== 'resource_missing') {
                throw error;
            }
        }
    }
}

module.exports = { getOrCreateCustomer, syncCustomer, scheduleChange, releaseSchedule, cancelSubscriptions };
