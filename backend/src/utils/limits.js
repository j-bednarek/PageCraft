//limity dla planow, uzywamy transaction aby wyeliminowac sytuacje gdzie jedna zmiana przechodzi a druga nie co rozwalałoby całą logikę, sprawdzanie ktore strony są do wyłączenia i wyłączanie ich
//uzywa billing.js zeby sprawdzic bo plan mogl sie zmienic oraz routes/pages.js przy delete bo usuniecie szkicu moze zoribc miejsce na nowy - idsToUnmark
const { Prisma } = require('@prisma/client');
const { prisma } = require('../db');
const { DRAFT_LIMIT, getCurrentPlan } = require('./plans');

const DELETION_GRACE_DAYS = 14;
const ONE_DAY = 24 * 60 * 60 * 1000;

async function enforcePlanLimits(userId) {
    await prisma.$transaction(async (transaction) => {
        const { limit } = await getCurrentPlan(userId, transaction);
        const publishedPages = await transaction.pages.findMany({
            where: { user_id: userId, status: true },
            orderBy: { published_at: 'asc' },
            select: { id: true }
        });
        const pagesOverLimit = publishedPages.slice(limit);
        if (pagesOverLimit.length > 0) {
            await transaction.pages.updateMany({
                where: { id: { in: pagesOverLimit.map((page) => page.id) } },
                data: { status: false, published_content: Prisma.DbNull, published_html: null, published_at: null }
            });
        }
        const drafts = await transaction.pages.findMany({
            where: { user_id: userId, status: false },
            orderBy: { updated_at: 'desc' },
            select: { id: true, pending_deletion_at: true }
        });
        const keptDrafts = drafts.slice(0, DRAFT_LIMIT);
        const extraDrafts = drafts.slice(DRAFT_LIMIT);
        const idsToUnmark = keptDrafts.filter((page) => page.pending_deletion_at).map((page) => page.id);
        if (idsToUnmark.length > 0) {
            await transaction.$executeRaw`UPDATE pages SET pending_deletion_at = NULL WHERE id = ANY(${idsToUnmark})`;
        }
        const idsToMark = extraDrafts.filter((page) => !page.pending_deletion_at).map((page) => page.id);
        const deletionDate = new Date(Date.now() + DELETION_GRACE_DAYS * ONE_DAY);

        if (idsToMark.length > 0) {
            await transaction.$executeRaw`UPDATE pages SET pending_deletion_at = ${deletionDate} WHERE id = ANY(${idsToMark})`;
        }
    }, { isolationLevel: 'Serializable' });
}

module.exports = { enforcePlanLimits };
