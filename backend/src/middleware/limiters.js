const { rateLimit } = require('express-rate-limit');

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const ONE_HOUR = 60 * 60 * 1000;

const loginLimiter = rateLimit({
    windowMs: FIFTEEN_MINUTES,
    limit: 20,
    skipSuccessfulRequests: true,
    message: { error: 'Zbyt wiele prób logowania. Spróbuj ponownie za 15 minut.' }
});

const registerLimiter = rateLimit({
    windowMs: ONE_HOUR,
    limit: 5,
    message: { error: 'Zbyt wiele rejestracji z tego adresu. Spróbuj za godzinę.' }
});

const uploadLimiter = rateLimit({
    windowMs: ONE_HOUR,
    limit: 100,
    message: { error: 'Zbyt wiele uploadów. Spróbuj ponownie za godzinę.' },
    keyGenerator: (req) => 'user:' + req.session.userId
});

module.exports = { loginLimiter, registerLimiter, uploadLimiter };
