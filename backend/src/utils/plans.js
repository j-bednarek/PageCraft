const { prisma } = require('../db');

const DRAFT_LIMIT = 5;
const ACTIVE_STATUSES = ['active', 'trialing', 'past_due'];
const EXTRA_PAGE_PRICE_CENTS = 700;
const MAX_EXTRA_PAGES = 10;

const FREE_PLAN_FALLBACK = { id: null, name: 'free', price_cents: 0, max_active_pages: 0 };

function publicPlan(plan) {
    return {
        id: plan.id,
        name: plan.name,
        price_cents: plan.price_cents,
        max_active_pages: plan.max_active_pages
    };
}

async function getCurrentPlan(userId, db = prisma) {
    const subscription = await db.subscriptions.findFirst({
        where: { user_id: userId, status: { in: ACTIVE_STATUSES } },
        orderBy: { created_at: 'desc' },
        include: { plans: true }
    });

    if (subscription) {
        const scheduledPlan = subscription.scheduled_plan_id
            ? await db.plans.findUnique({ where: { id: subscription.scheduled_plan_id } })
            : null;
        return {
            plan: subscription.plans,
            limit: subscription.plans.max_active_pages + subscription.extra_pages,
            subscription: {
                status: subscription.status,
                current_period_end: subscription.current_period_end,
                cancel_at: subscription.cancel_at,
                extra_pages: subscription.extra_pages,
                scheduled: scheduledPlan
                    ? {
                        plan_name: scheduledPlan.name,
                        extra_pages: subscription.scheduled_extra_pages,
                        limit: scheduledPlan.max_active_pages + subscription.scheduled_extra_pages,
                        at: subscription.scheduled_at
                    }
                    : null
            }
        };
    }

    const freePlan = await db.plans.findUnique({ where: { name: 'free' } });
    const plan = freePlan || FREE_PLAN_FALLBACK;
    return { plan, limit: plan.max_active_pages, subscription: null };
}

module.exports = {
    DRAFT_LIMIT,
    ACTIVE_STATUSES,
    EXTRA_PAGE_PRICE_CENTS,
    MAX_EXTRA_PAGES,
    publicPlan,
    getCurrentPlan
};