const express = require('express');
const cors = require('cors');
const { stripeWebhook } = require('./routes/webhook');
const sessionMiddleware = require('./middleware/session');
const { notFound, errorHandler } = require('./middleware/errors');
const authRoutes = require('./routes/auth');
const accountRoutes = require('./routes/account');
const plansRoutes = require('./routes/plans');
const pagesRoutes = require('./routes/pages');
const billingRoutes = require('./routes/billing');
const templatesRoutes = require('./routes/templates');
const uploadsRoutes = require('./routes/uploads');
const slugsRoutes = require('./routes/slugs');
const siteRoutes = require('./routes/site');
const app = express();

if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.post('/api/billing/webhook', express.raw({ type: 'application/json' }), stripeWebhook);
app.use(express.json({ limit: '200kb' }));
app.use(sessionMiddleware);
app.use('/api/slugs', slugsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/account', accountRoutes);
app.use('/api/plans', plansRoutes);
app.use('/api/pages', pagesRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/templates', templatesRoutes);
app.use('/api/uploads', uploadsRoutes);
app.use('/api', notFound);
app.use(siteRoutes);
app.use(errorHandler);

module.exports = app;
