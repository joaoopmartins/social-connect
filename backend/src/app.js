const express = require('express');
const cors = require('cors');
const db = require('./db');
const { authenticate } = require('./security');
const auth = require('./auth');
const social = require('./social');
const friends = require('./friends');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || !process.env.DB_USER || !process.env.DB_PASSWORD) {
    throw new Error('Configure JWT_SECRET with at least 32 characters and set the database credentials.');
}

const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '1500kb' }));
app.get('/api/health', async (req, res) => {
    await db.query('SELECT 1');
    res.json({ status: 'ok' });
});
app.use('/api/auth', auth);
app.use('/api', authenticate, social, friends);
app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));
app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = error.status || 500;
    if (status >= 500) console.error('Internal error:', error.code || error.name);
    res.status(status).json({ error: status < 500 ? error.message : 'Internal server error.' });
});

module.exports = app;
