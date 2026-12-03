const { prisma } = require('./db');
const { removePrefix, pagePrefix } = require('./storage');
const { ACTIVE_STATUSES } = require('./utils/plans');
const { syncCustomer } = require('./billing');

const ONE_HOUR = 60 * 60 * 1000;

async function resyncStaleSubscriptions() {
    const stale = await prisma.subscriptions.findMany({
        where: {
            status: { in: ACTIVE_STATUSES },
            current_period_end: { lt: new Date(Date.now() - ONE_HOUR) }
        },
        select: { users: { select: { stripe_customer_id: true } } }
    });
    const customers = new Set(stale.map((sub) => sub.users.stripe_customer_id).filter(Boolean));
    for (const customerId of customers) {
        await syncCustomer(customerId);
    }
}

async function deleteExpiredPages() {
    const now = new Date();
    const expired = await prisma.pages.findMany({
        where: { pending_deletion_at: { lte: now } },
        select: { id: true, user_id: true }
    });
    for (const page of expired) {
        const { count } = await prisma.pages.deleteMany({
            where: { id: page.id, pending_deletion_at: { lte: now } }
        });
        if (count > 0) {
            removePrefix(pagePrefix(page.user_id, page.id))
                .catch((err) => console.error('Błąd usuwania plików strony:', err));
        }
    }
}

async function runJobs() {
    try {
        await resyncStaleSubscriptions();
        await deleteExpiredPages();
    } catch (error) {
        console.error('Błąd zadań okresowych:', error);
    }
}

function startJobs() {
    runJobs();
    setInterval(runJobs, ONE_HOUR);
}

module.exports = { startJobs, runJobs };