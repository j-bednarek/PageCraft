const express = require('express');
const { prisma } = require('../db');
const { stripe } = require('../stripe');
const requireAuth = require('../middleware/requireAuth');
const { ACTIVE_STATUSES, getCurrentPlan } = require('../utils/plans');
const {
    getOrCreateStripeCustomer,
    syncStripeCustomer,
    scheduleSubscriptionChange,
    releaseSubscriptionSchedule
} = require('../billing');

const router = express.Router();
router.use(requireAuth);

async function findPaidPlan(name) {
    if (typeof name !== 'string') {
        return null;
    }
    const plan = await prisma.plans.findUnique({ where: { name } });
    return plan?.stripe_price_id ? plan : null;
}

function findActiveSubscription(userId) {
    return prisma.subscriptions.findFirst({
        where: { user_id: userId, status: { in: ACTIVE_STATUSES }, provider_subscription_id: { not: null } },
        orderBy: { created_at: 'desc' },
        include: { plans: true }
    });
}

router.post('/checkout', async (req, res) => {
    try {
        const plan = await findPaidPlan(req.body?.plan);
        if (!plan) {
            return res.status(400).json({ error: 'Wybierz płatny plan.' });
        }

        const user = await prisma.users.findUnique({ where: { id: req.session.userId } });
        const { subscription } = await getCurrentPlan(user.id);
        if (subscription) {
            return res.status(409).json({ error: 'Masz już aktywną subskrypcję. Zmień plan poniżej.' });
        }

        const customerId = await getOrCreateStripeCustomer(user);
        const checkoutSession = await stripe.checkout.sessions.create({
            mode: 'subscription',
            customer: customerId,
            client_reference_id: String(user.id),
            line_items: [{ price: plan.stripe_price_id, quantity: 1 }],
            success_url: `${process.env.APP_URL}/account?tab=plan&checkout=success`,
            cancel_url: `${process.env.APP_URL}/account?tab=plan&checkout=cancel`
        });

        res.json({ url: checkoutSession.url });
    } catch (error) {
        console.error('Błąd tworzenia płatności:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

router.put('/subscription', async (req, res) => {
    try {
        const newPlan = await findPaidPlan(req.body?.plan);
        if (!newPlan) {
            return res.status(400).json({ error: 'Wybierz płatny plan.' });
        }

        const user = await prisma.users.findUnique({ where: { id: req.session.userId } });
        const currentSubscription = await findActiveSubscription(user.id);
        if (!currentSubscription || !user.stripe_customer_id) {
            return res.status(409).json({ error: 'Nie masz aktywnej subskrypcji.' });
        }
        if (currentSubscription.cancel_at) {
            return res.status(409).json({ error: 'Subskrypcja kończy się z końcem okresu. Wznów ją w panelu płatności, żeby coś zmienić.' });
        }
        if (currentSubscription.plan_id === newPlan.id) {
            return res.status(400).json({ error: 'To jest Twój obecny plan.' });
        }

        const stripeSubscription = await stripe.subscriptions.retrieve(currentSubscription.provider_subscription_id);

        const isDowngrade = newPlan.max_active_pages < currentSubscription.plans.max_active_pages;
        if (isDowngrade) {
            await scheduleSubscriptionChange(stripeSubscription, [{ price: newPlan.stripe_price_id, quantity: 1 }]);
            await syncStripeCustomer(user.stripe_customer_id);
            return res.json({ message: 'Zmiana wejdzie od następnego okresu rozliczeniowego.', scheduled: true });
        }

        await releaseSubscriptionSchedule(stripeSubscription);
        const updatedSubscription = await stripe.subscriptions.update(stripeSubscription.id, {
            items: [{ id: stripeSubscription.items.data[0].id, price: newPlan.stripe_price_id }],
            proration_behavior: 'always_invoice',
            payment_behavior: 'pending_if_incomplete',
            expand: ['latest_invoice']
        });
        await syncStripeCustomer(user.stripe_customer_id);

        if (updatedSubscription.pending_update) {
            return res.status(402).json({
                error: 'Bank wymaga potwierdzenia płatności. Zmiana wejdzie po jej opłaceniu.',
                invoiceUrl: updatedSubscription.latest_invoice?.hosted_invoice_url ?? null
            });
        }

        res.json({ message: 'Subskrypcja została zmieniona.' });
    } catch (error) {
        console.error('Błąd zmiany subskrypcji:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

router.delete('/scheduled-change', async (req, res) => {
    try {
        const user = await prisma.users.findUnique({ where: { id: req.session.userId } });
        const currentSubscription = await findActiveSubscription(user.id);
        if (!currentSubscription?.scheduled_at) {
            return res.status(409).json({ error: 'Nie masz zaplanowanej zmiany.' });
        }

        const stripeSubscription = await stripe.subscriptions.retrieve(currentSubscription.provider_subscription_id);
        await releaseSubscriptionSchedule(stripeSubscription);
        await syncStripeCustomer(user.stripe_customer_id);
        res.json({ message: 'Zaplanowana zmiana została anulowana.' });
    } catch (error) {
        console.error('Błąd anulowania zaplanowanej zmiany:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

router.post('/portal', async (req, res) => {
    try {
        const user = await prisma.users.findUnique({ where: { id: req.session.userId } });
        if (!user.stripe_customer_id) {
            return res.status(409).json({ error: 'Nie masz jeszcze żadnych płatności.' });
        }
        const portalSession = await stripe.billingPortal.sessions.create({
            customer: user.stripe_customer_id,
            return_url: `${process.env.APP_URL}/account?tab=plan&portal=return`
        });
        res.json({ url: portalSession.url });
    } catch (error) {
        console.error('Błąd otwierania panelu płatności:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

router.post('/sync', async (req, res) => {
    try {
        const user = await prisma.users.findUnique({ where: { id: req.session.userId } });
        if (user.stripe_customer_id) {
            await syncStripeCustomer(user.stripe_customer_id);
        }
        res.json({ message: 'Zsynchronizowano.' });
    } catch (error) {
        console.error('Błąd synchronizacji płatności:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

module.exports = router;
