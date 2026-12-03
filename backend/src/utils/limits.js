const { Prisma } = require('@prisma/client');
const { prisma } = require('../db');
const { DRAFT_LIMIT, getCurrentPlan } = require('./plans');

const DELETION_GRACE_DAYS = 14;
const DAY = 24 * 60 * 60 * 1000;

async function enforcePlanLimits(userId) {
    return prisma.$transaction(async (tx) => {
        const { limit } = await getCurrentPlan(userId, tx);

        const published = await tx.pages.findMany({
            where: { user_id: userId, status: true },
            orderBy: { published_at: 'asc' },
            select: { id: true, title: true }
        });
        const unpublished = published.slice(limit);
        if (unpublished.length > 0) {
            await tx.pages.updateMany({
                where: { id: { in: unpublished.map((page) => page.id) } },
                data: { status: false, published_content: Prisma.DbNull, published_html: null, published_at: null }
            });
        }

        const drafts = await tx.pages.findMany({
            where: { user_id: userId, status: false },
            orderBy: { updated_at: 'desc' },
            select: { id: true, title: true, pending_deletion_at: true }
        });
        const toKeep = drafts.slice(0, DRAFT_LIMIT).filter((page) => page.pending_deletion_at).map((page) => page.id);
        const marked = drafts.slice(DRAFT_LIMIT).filter((page) => !page.pending_deletion_at);
        const toMark = marked.map((page) => page.id);
        const deleteAt = new Date(Date.now() + DELETION_GRACE_DAYS * DAY);

        if (toKeep.length > 0) {
            await tx.$executeRaw`UPDATE pages SET pending_deletion_at = NULL WHERE id = ANY(${toKeep})`;
        }
        if (toMark.length > 0) {
            await tx.$executeRaw`UPDATE pages SET pending_deletion_at = ${deleteAt} WHERE id = ANY(${toMark})`;
        }

        return { unpublished, marked, deleteAt };
    }, { isolationLevel: 'Serializable' });
}

module.exports = { enforcePlanLimits };