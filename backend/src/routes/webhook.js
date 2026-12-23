const { stripe } = require('../stripe');
const { syncStripeCustomer } = require('../billing');

const EVENTS_TO_SYNC = new Set([
    'checkout.session.completed',
    'customer.subscription.created',
    'customer.subscription.updated',
    'customer.subscription.deleted',
    'customer.subscription.paused',
    'customer.subscription.resumed',
    'invoice.paid',
    'invoice.payment_failed',
    'subscription_schedule.updated',
    'subscription_schedule.released',
    'subscription_schedule.canceled',
    'subscription_schedule.completed'
]);

async function handleStripeWebhook(req, res) {
    let event;
    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            req.headers['stripe-signature'],
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch {
        return res.status(400).json({ error: 'Nieprawidłowy podpis.' });
    }

    const customerId = event.data.object.customer;
    if (EVENTS_TO_SYNC.has(event.type) && typeof customerId === 'string') {
        try {
            await syncStripeCustomer(customerId);
        } catch (error) {
            console.error('Błąd obsługi webhooka Stripe:', error);
            return res.status(500).json({ error: 'Wystąpił błąd serwera.' });
        }
    }

    res.json({ received: true });
}

module.exports = { handleStripeWebhook };
