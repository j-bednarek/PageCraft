// logika planow supskrypcji - pobieranie informacji o aktualnej i ew. o zaplanowanej zmianie w supskrypcji

// routes/plans.js uzywa - publicPlan
// routes/account.js uzywa - getCurrentPlan, publicPlan, DRAFT_LIMIT
// routes/pages.js uzywa - DRAFT_LIMIT, getCurrentPlan
// routes/billing.js uzywa - getCurrentPlan, ACTIVE_STATUSES
// utils/limits.js uzywa - DRAFT_LIMIT, getCurrentPlan
// billing.js uzywa - ACTIVE_STATUSES
// jobs.js uzywa - ACTIVE_STATUSES
const { prisma } = require('../db');

const DRAFT_LIMIT = 5;
const ACTIVE_STATUSES = ['active', 'trialing', 'past_due'];

const FREE_PLAN_FALLBACK = { id: null, name: 'free', price_cents: 0, max_active_pages: 0 };

function toPublicPlan(plan) { //obekt planu publiczny 
    return {
        id: plan.id,
        name: plan.name,
        price_cents: plan.price_cents,
        max_active_pages: plan.max_active_pages
    };
}

async function getCurrentPlan(userId, database = prisma) {
    const subscription = await database.subscriptions.findFirst({
        where: { user_id: userId, status: { in: ACTIVE_STATUSES } },
        orderBy: { created_at: 'desc' },
        include: { plans: true } //dołączamy szczegóły planu tej subskrypcji
    });

    if (!subscription) {
        const freePlan = await database.plans.findUnique({
             where: { name: 'free' } 
            });
        const plan = freePlan || FREE_PLAN_FALLBACK;
        return {
                plan,
                limit: plan.max_active_pages,
                subscription: null
            };
    }
    let scheduledChange = null;
    if (subscription.scheduled_plan_id) {
        const scheduledPlan = await database.plans.findUnique({ where: { id: subscription.scheduled_plan_id } });
        if (scheduledPlan) {
            scheduledChange = {
                plan_name: scheduledPlan.name,
                limit: scheduledPlan.max_active_pages,
                at: subscription.scheduled_at
            };
        }
    }

    return {
        plan: subscription.plans,
        limit: subscription.plans.max_active_pages,
        subscription: {
            status: subscription.status,
            current_period_end: subscription.current_period_end,
            cancel_at: subscription.cancel_at,
            scheduled: scheduledChange
        }
    };
}

module.exports = {
    DRAFT_LIMIT,
    ACTIVE_STATUSES,
    toPublicPlan,
    getCurrentPlan
};
