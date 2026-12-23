const express = require('express');
const { Prisma } = require('@prisma/client');
const { prisma } = require('../db');
const requireAuth = require('../middleware/requireAuth');
const { enforcePlanLimits } = require('../utils/limits');
const { parseId } = require('../utils/ids');
const { deleteFolder, getPageFolder } = require('../storage');
const { DRAFT_LIMIT, getCurrentPlan } = require('../utils/plans');
const { normalizeSlug, getSlugError } = require('../utils/slugs');
const { renderPublishedPage } = require('../render');

const router = express.Router();

const TITLE_MAX_LENGTH = 100;
const CONTENT_MAX_BYTES = 100 * 1024;
const PAGE_NOT_FOUND = { error: 'Nie znaleziono strony.' };

const EDITOR_PAGE_FIELDS = {
    id: true,
    title: true,
    slug: true,
    status: true,
    content: true,
    created_at: true,
    updated_at: true,
    templates: { select: { component_key: true, name: true } }
};

const PUBLISH_STATUS_FIELDS = { id: true, slug: true, status: true, published_at: true };

function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function getTitleError(title) {
    if (typeof title !== 'string' || !title.trim()) {
        return 'Podaj tytuł strony.';
    }
    if (title.trim().length > TITLE_MAX_LENGTH) {
        return `Tytuł może mieć najwyżej ${TITLE_MAX_LENGTH} znaków.`;
    }
    return null;
}

function getContentError(content) {
    if (!isPlainObject(content)) {
        return 'Nieprawidłowa treść strony.';
    }
    if (Buffer.byteLength(JSON.stringify(content), 'utf8') > CONTENT_MAX_BYTES) {
        return 'Treść strony jest za duża.';
    }
    return null;
}

router.use(requireAuth);

router.get('/my-projects', async (req, res) => {
    try {
        const userPages = await prisma.pages.findMany({
            where: { user_id: req.session.userId },
            orderBy: { updated_at: 'desc' },
            select: {
                id: true,
                title: true,
                slug: true,
                status: true,
                created_at: true,
                updated_at: true,
                pending_deletion_at: true,
                templates: { select: { name: true, thumbnail_url: true } }
            }
        });

        res.json(userPages);
    } catch (error) {
        console.error('Błąd pobierania projektów:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { templateKey, title, content = {} } = req.body ?? {};

        if (typeof templateKey !== 'string' || !templateKey) {
            return res.status(400).json({ error: 'Wybierz szablon.' });
        }

        const template = await prisma.templates.findUnique({
            where: { component_key: templateKey }
        });
        if (!template || !template.is_active) {
            return res.status(400).json({ error: 'Ten szablon nie jest dostępny.' });
        }

        const pageTitle = title === undefined ? template.name : title;
        const validationError = getTitleError(pageTitle) || getContentError(content);
        if (validationError) {
            return res.status(400).json({ error: validationError });
        }

        const draftCount = await prisma.pages.count({
            where: { user_id: req.session.userId, status: false }
        });
        if (draftCount >= DRAFT_LIMIT) {
            return res.status(403).json({
                error: `Możesz mieć najwyżej ${DRAFT_LIMIT} szkiców. Usuń któryś, aby utworzyć nowy.`
            });
        }

        const page = await prisma.pages.create({
            data: {
                user_id: req.session.userId,
                template_id: template.id,
                title: pageTitle.trim(),
                content: content
            },
            select: EDITOR_PAGE_FIELDS
        });

        res.status(201).json({ page });
    } catch (error) {
        console.error('Błąd tworzenia strony:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(404).json(PAGE_NOT_FOUND);
        }

        const page = await prisma.pages.findFirst({
            where: { id: id, user_id: req.session.userId },
            select: EDITOR_PAGE_FIELDS
        });
        if (!page) {
            return res.status(404).json(PAGE_NOT_FOUND);
        }

        res.json({ page });
    } catch (error) {
        console.error('Błąd pobierania strony:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

router.patch('/:id', async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(404).json(PAGE_NOT_FOUND);
        }

        const { title, content } = req.body ?? {};
        if (title === undefined && content === undefined) {
            return res.status(400).json({ error: 'Brak zmian do zapisania.' });
        }

        const changes = {};
        if (title !== undefined) {
            const titleError = getTitleError(title);
            if (titleError) return res.status(400).json({ error: titleError });
            changes.title = title.trim();
        }
        if (content !== undefined) {
            const contentError = getContentError(content);
            if (contentError) return res.status(400).json({ error: contentError });
            changes.content = content;
        }

        const page = await prisma.pages.update({
            where: { id: id, user_id: req.session.userId },
            data: changes,
            select: { id: true, title: true, updated_at: true }
        });

        res.json({ page });
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json(PAGE_NOT_FOUND);
        }
        console.error('Błąd zapisywania strony:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(404).json(PAGE_NOT_FOUND);
        }

        await prisma.pages.delete({
            where: { id: id, user_id: req.session.userId }
        });
        deleteFolder(getPageFolder(req.session.userId, id))
            .catch((error) => console.error('Błąd usuwania plików strony:', error));
        await enforcePlanLimits(req.session.userId);
        res.json({ message: 'Strona została usunięta.' });
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json(PAGE_NOT_FOUND);
        }
        console.error('Błąd usuwania strony:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

router.post('/:id/publish', async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(404).json(PAGE_NOT_FOUND);
        }

        const slug = normalizeSlug(req.body?.slug);
        const slugError = getSlugError(slug);
        if (slugError) {
            return res.status(400).json({ error: slugError });
        }

        const userId = req.session.userId;
        const publishResult = await prisma.$transaction(async (transaction) => {
            const page = await transaction.pages.findFirst({
                where: { id: id, user_id: userId },
                select: { status: true, title: true, content: true, templates: { select: { component_key: true } } }
            });
            if (!page) {
                return { status: 404, body: PAGE_NOT_FOUND };
            }

            if (!page.status) {
                const { limit } = await getCurrentPlan(userId, transaction);
                const publishedCount = await transaction.pages.count({ where: { user_id: userId, status: true } });
                if (publishedCount >= limit) {
                    return {
                        status: 403,
                        body: { error: 'Twój plan nie pozwala opublikować kolejnej strony.', code: 'PLAN_LIMIT' }
                    };
                }
            }

            const html = renderPublishedPage({
                templateKey: page.templates.component_key,
                content: page.content,
                title: page.title
            });

            const publishedPage = await transaction.pages.update({
                where: { id: id },
                data: {
                    slug: slug,
                    status: true,
                    published_content: page.content,
                    published_html: html,
                    published_at: new Date()
                },
                select: PUBLISH_STATUS_FIELDS
            });
            return { status: 200, body: { page: publishedPage } };
        }, { isolationLevel: 'Serializable' });

        res.status(publishResult.status).json(publishResult.body);
    } catch (error) {
        if (error.code === 'P2002') {
            return res.status(409).json({ error: 'Ten adres jest już zajęty.' });
        }
        if (error.code === 'P2034') {
            return res.status(409).json({ error: 'Strona jest właśnie zmieniana. Spróbuj ponownie.' });
        }
        console.error('Błąd publikacji strony:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

router.post('/:id/unpublish', async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(404).json(PAGE_NOT_FOUND);
        }
        const draftCount = await prisma.pages.count({
            where: { user_id: req.session.userId, status: false }
        });
        if (draftCount >= DRAFT_LIMIT) {
            return res.status(403).json({
                error: `Masz już ${DRAFT_LIMIT} szkiców. Usuń któryś, zanim wyłączysz tę stronę.`
            });
        }
        const page = await prisma.pages.update({
            where: { id: id, user_id: req.session.userId },
            data: { status: false, published_content: Prisma.DbNull, published_html: null, published_at: null },
            select: PUBLISH_STATUS_FIELDS
        });

        res.json({ page });
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json(PAGE_NOT_FOUND);
        }
        console.error('Błąd wyłączania strony:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

module.exports = router;
