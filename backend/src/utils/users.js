//wszystkie funkcje o uzytkownikach i hasłach robimy sesje, wykonujemy operacje na bazie oraz zapytania sql oraz walidacje, dzieki fakehash nikt nie porowna czasow odpowiedz i nie sprawdzi ktore adresy email isteja w bazie
const bcrypt = require('bcrypt');
const { prisma, pool } = require('../db');
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_BYTES = 72;
const BCRYPT_ROUNDS = 12;
const FAKE_PASSWORD_HASH = bcrypt.hashSync('dummy-password-for-timing', BCRYPT_ROUNDS);
function normalizeEmail(email) {
    return email.trim().toLowerCase();
}
function startSession(req, userId, rememberMe) {
    return new Promise((resolve, reject) => {
        req.session.regenerate((error) => { //regenerate nadpisuje stara sesje - eliminacja session fixation
            if (error) return reject(error);
            req.session.userId = userId; // id uzytkownika sesji
            if (!rememberMe) {
                req.session.cookie.expires = false;
            }
            req.session.save((saveError) => { 
                if (saveError) {
                reject(saveError);
                } else {
                resolve();
            }});
                    });
                });
}
async function destroyUserSessions(userId, sessionIdToKeep = '') {
    await pool.query(
        `DELETE FROM "session" WHERE (sess->>'userId')::int = $1 AND sid <> $2`,
        [userId, sessionIdToKeep]
    );
}
function toPublicUser(user) {//publiczne
    return {
        id: user.id,
        name: user.name,
        email: user.email
    };
}

function toAccountUser(user) { //do ustawien konta
    return {
        id: user.id,
        name: user.name,
        surname: user.surname,
        email: user.email,
        created_at: user.created_at
    };
}

function validateNewPassword(password) {
        if (typeof password !== 'string' || password.length < PASSWORD_MIN_LENGTH) {
        return `Hasło musi mieć co najmniej ${PASSWORD_MIN_LENGTH} znaków.`;
    }


        if (Buffer.byteLength(password, 'utf8') > PASSWORD_MAX_BYTES) {
        return 'Hasło jest za długie.';
    }

    return null;
}

async function verifyCurrentPassword(userId, password) {
    if (typeof password !== 'string' || !password ||
        Buffer.byteLength(password, 'utf8') > PASSWORD_MAX_BYTES) {
        return null;
    }
    const user = await prisma.users.findUnique({ where: { id: userId } });
    if (!user) return null;
    const isPasswordCorrect = await bcrypt.compare(password, user.password_hash);
    return isPasswordCorrect ? user : null;
}

module.exports = {
    EMAIL_PATTERN,
    PASSWORD_MAX_BYTES,
    BCRYPT_ROUNDS,
    FAKE_PASSWORD_HASH,
    normalizeEmail,
    startSession,
    destroyUserSessions,
    toPublicUser,
    toAccountUser,
    validateNewPassword,
    verifyCurrentPassword,
    PASSWORD_MIN_LENGTH
};
