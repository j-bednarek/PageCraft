const express = require('express');
const { prisma } = require('../db');
const { stripe } = require('../stripe');
const requireAuth = require('../middleware/requireAuth');
const { billingLimiter } = require('../middleware/limiters');
const { ACTIVE_STATUSES, MAX_EXTRA_PAGES, getCurrentPlan } = require('../utils/plans');
const { getOrCreateCustomer, syncCustomer, scheduleChange, releaseSchedule } = require('../billing');

const router = express.Router();
router.use(requireAuth);
router.use(billingLimiter);

async function findPaidPlan(name) {
    if (typeof name !== 'string') {
        return null;
    }
    const plan = await prisma.plans.findUnique({ where: { name } });
    return plan?.stripe_price_id ? plan : null;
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

        const customerId = await getOrCreateCustomer(user);
        const session = await stripe.checkout.sessions.create({
            mode: 'subscription',
            customer: customerId,
            client_reference_id: String(user.id),
            line_items: [{ price: plan.stripe_price_id, quantity: 1 }],
            success_url: `${process.env.APP_URL}/account?tab=plan&checkout=success`,
            cancel_url: `${process.env.APP_URL}/account?tab=plan&checkout=cancel`
        });

        res.json({ url: session.url });
    } catch (error) {
        console.error('Błąd tworzenia płatności:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

router.put('/subscription', async (req, res) => {
    try {
        const plan = await findPaidPlan(req.body?.plan);
        const extraPages = req.body?.extraPages;
        if (!plan) {
            return res.status(400).json({ error: 'Wybierz płatny plan.' });
        }
        if (!Number.isInteger(extraPages) || extraPages < 0 || extraPages > MAX_EXTRA_PAGES) {
            return res.status(400).json({ error: `Możesz dokupić od 0 do ${MAX_EXTRA_PAGES} stron.` });
        }

        const user = await prisma.users.findUnique({ where: { id: req.session.userId } });
        const current = await prisma.subscriptions.findFirst({
            where: { user_id: user.id, status: { in: ACTIVE_STATUSES }, provider_subscription_id: { not: null } },
            orderBy: { created_at: 'desc' }
        });
        if (!current || !user.stripe_customer_id) {
            return res.status(409).json({ error: 'Nie masz aktywnej subskrypcji.' });
        }
        if (current.cancel_at) {
            return res.status(409).json({ error: 'Subskrypcja kończy się z końcem okresu. Wznów ją w panelu płatności, żeby coś zmienić.' });
        }
        if (current.plan_id === plan.id && current.extra_pages === extraPages) {
            return res.status(400).json({ error: 'Nic się nie zmieniło.' });
        }

        const sub = await stripe.subscriptions.retrieve(current.provider_subscription_id);
        const extraPrice = process.env.STRIPE_PRICE_EXTRA_PAGE;
        const currentPlan = await prisma.plans.findUnique({ where: { id: current.plan_id } });
        const currentLimit = currentPlan.max_active_pages + current.extra_pages;
        const newLimit = plan.max_active_pages + extraPages;

        if (newLimit < currentLimit) {
            const nextItems = [{ price: plan.stripe_price_id, quantity: 1 }];
            if (extraPages > 0) {
                nextItems.push({ price: extraPrice, quantity: extraPages });
            }
            await scheduleChange(sub, nextItems);
            await syncCustomer(user.stripe_customer_id);
            return res.json({ message: 'Zmiana wejdzie od następnego okresu rozliczeniowego.', scheduled: true });
        }

        await releaseSchedule(sub);
        const planItem = sub.items.data.find((item) => item.price.id !== extraPrice);
        const extraItem = sub.items.data.find((item) => item.price.id === extraPrice);

        const items = [{ id: planItem.id, price: plan.stripe_price_id }];
        if (extraItem) {
            items.push({ id: extraItem.id, quantity: extraPages });
        } else if (extraPages > 0) {
            items.push({ price: extraPrice, quantity: extraPages });
        }

        const updated = await stripe.subscriptions.update(sub.id, {
            items,
            proration_behavior: 'always_invoice',
            payment_behavior: 'pending_if_incomplete',
            expand: ['latest_invoice']
        });
        await syncCustomer(user.stripe_customer_id);

        if (updated.pending_update) {
            return res.status(402).json({
                error: 'Bank wymaga potwierdzenia płatności. Zmiana wejdzie po jej opłaceniu.',
                invoiceUrl: updated.latest_invoice?.hosted_invoice_url ?? null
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
        const current = await prisma.subscriptions.findFirst({
            where: { user_id: user.id, status: { in: ACTIVE_STATUSES }, provider_subscription_id: { not: null } },
            orderBy: { created_at: 'desc' }
        });
        if (!current?.scheduled_at) {
            return res.status(409).json({ error: 'Nie masz zaplanowanej zmiany.' });
        }

        const sub = await stripe.subscriptions.retrieve(current.provider_subscription_id);
        await releaseSchedule(sub);
        await syncCustomer(user.stripe_customer_id);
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
        const session = await stripe.billingPortal.sessions.create({
            customer: user.stripe_customer_id,
            return_url: `${process.env.APP_URL}/account?tab=plan&portal=return`
        });
        res.json({ url: session.url });
    } catch (error) {
        console.error('Błąd otwierania panelu płatności:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

router.post('/sync', async (req, res) => {
    try {
        const user = await prisma.users.findUnique({ where: { id: req.session.userId } });
        if (user.stripe_customer_id) {
            await syncCustomer(user.stripe_customer_id);
        }
        res.json({ message: 'Zsynchronizowano.' });
    } catch (error) {
        console.error('Błąd synchronizacji płatności:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

module.exports = router;