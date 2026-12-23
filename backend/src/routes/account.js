const express = require('express');
const bcrypt = require('bcrypt');
const { prisma } = require('../db');
const requireAuth = require('../middleware/requireAuth');
const { deleteFolder, getUserFolder } = require('../storage');
const { DRAFT_LIMIT, toPublicPlan, getCurrentPlan } = require('../utils/plans');
const { cancelSubscriptions } = require('../billing');
const {
    EMAIL_PATTERN,
    BCRYPT_ROUNDS,
    normalizeEmail,
    startSession,
    destroyUserSessions,
    toAccountUser,
    validateNewPassword,
    verifyCurrentPassword
} = require('../utils/users');

const router = express.Router();

router.use(requireAuth);

router.get('/', async (req, res) => {
    try {
        const userId = req.session.userId;

        const user = await prisma.users.findUnique({ where: { id: userId } });
        if (!user) {
            return res.status(401).json({ error: 'Nie zalogowano.' });
        }

        const { plan, limit, subscription } = await getCurrentPlan(userId);

        const [publishedCount, totalCount] = await Promise.all([
            prisma.pages.count({ where: { user_id: userId, status: true } }),
            prisma.pages.count({ where: { user_id: userId } })
        ]);

        res.json({
            user: toAccountUser(user),
            plan: toPublicPlan(plan),
            subscription,
            usage: {
                published: publishedCount,
                publishedLimit: limit,
                drafts: totalCount - publishedCount,
                draftLimit: DRAFT_LIMIT
            }
        });
    } catch (error) {
        console.error('Błąd pobierania konta:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

router.patch('/profile', async (req, res) => {
    try {
        const { name, surname } = req.body ?? {};
        if (typeof name !== 'string' || typeof surname !== 'string') {
            return res.status(400).json({ error: 'Wypełnij wszystkie pola!' });
        }
        const cleanName = name.trim();
        const cleanSurname = surname.trim();
        if (!cleanName || !cleanSurname) {
            return res.status(400).json({ error: 'Wypełnij wszystkie pola!' });
        }
        if (cleanName.length > 100 || cleanSurname.length > 100) {
            return res.status(400).json({ error: 'Któreś z pól jest za długie.' });
        }

        const user = await prisma.users.update({
            where: { id: req.session.userId },
            data: { name: cleanName, surname: cleanSurname }
        });

        res.json({ message: 'Zapisano zmiany.', user: toAccountUser(user) });
    } catch (error) {
        console.error('Błąd zmiany profilu:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

router.patch('/email', async (req, res) => {
    try {
        const { newEmail, currentPassword } = req.body ?? {};

        const user = await verifyCurrentPassword(req.session.userId, currentPassword);
        if (!user) {
            return res.status(401).json({ error: 'Nieprawidłowe hasło.' });
        }

        if (typeof newEmail !== 'string') {
            return res.status(400).json({ error: 'Podaj poprawny adres email.' });
        }
        const cleanEmail = normalizeEmail(newEmail);
        if (!EMAIL_PATTERN.test(cleanEmail) || cleanEmail.length > 255) {
            return res.status(400).json({ error: 'Podaj poprawny adres email.' });
        }
        if (cleanEmail === user.email) {
            return res.status(400).json({ error: 'To jest Twój obecny adres email.' });
        }

        const updatedUser = await prisma.users.update({
            where: { id: user.id },
            data: { email: cleanEmail }
        });

        res.json({ message: 'Adres email został zmieniony.', user: toAccountUser(updatedUser) });
    } catch (error) {
        if (error.code === 'P2002') {
            return res.status(409).json({ error: 'Ten adres email jest już zajęty.' });
        }
        console.error('Błąd zmiany emaila:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

router.patch('/password', async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body ?? {};

        const user = await verifyCurrentPassword(req.session.userId, currentPassword);
        if (!user) {
            return res.status(401).json({ error: 'Nieprawidłowe obecne hasło.' });
        }

        const passwordError = validateNewPassword(newPassword);
        if (passwordError) {
            return res.status(400).json({ error: passwordError });
        }
        if (await bcrypt.compare(newPassword, user.password_hash)) {
            return res.status(400).json({ error: 'Nowe hasło musi różnić się od obecnego.' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
        await prisma.users.update({
            where: { id: user.id },
            data: { password_hash: hashedPassword }
        });

        const rememberMe = typeof req.session.cookie.maxAge === 'number';
        await destroyUserSessions(user.id, req.sessionID);
        await startSession(req, user.id, rememberMe);

        res.json({ message: 'Hasło zostało zmienione. Inne urządzenia zostały wylogowane.' });
    } catch (error) {
        console.error('Błąd zmiany hasła:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

router.delete('/', async (req, res) => {
    try {
        const { password } = req.body ?? {};

        const user = await verifyCurrentPassword(req.session.userId, password);
        if (!user) {
            return res.status(401).json({ error: 'Nieprawidłowe hasło.' });
        }
        try {
            await cancelSubscriptions(user.id);
        } catch (error) {
            console.error('Błąd anulowania subskrypcji:', error);
            return res.status(502).json({ error: 'Nie udało się anulować subskrypcji. Spróbuj ponownie za chwilę.' });
        }
        await prisma.$transaction([
            prisma.pages.deleteMany({ where: { user_id: user.id } }),
            prisma.subscriptions.deleteMany({ where: { user_id: user.id } }),
            prisma.users.delete({ where: { id: user.id } })
        ]);
        await deleteFolder(getUserFolder(user.id))
            .catch((error) => console.error('Błąd usuwania plików konta:', error));
        await destroyUserSessions(user.id);
        req.session.destroy(() => {
            res.clearCookie('connect.sid');
            res.json({ message: 'Konto zostało usunięte.' });
        });
    } catch (error) {
        console.error('Błąd usuwania konta:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});

module.exports = router;
