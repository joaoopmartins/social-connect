const { randomBytes, scrypt, timingSafeEqual, createHash } = require('node:crypto');
const { promisify } = require('node:util');
const jwt = require('jsonwebtoken');
const derive = promisify(scrypt);

async function hashPassword(password) {
    const salt = randomBytes(16).toString('hex');
    const hash = await derive(password, salt, 64);
    return `scrypt:${salt}:${hash.toString('hex')}`;
}

async function verifyPassword(password, stored) {
    const [scheme, salt, hex] = String(stored).split(':');
    if (scheme !== 'scrypt' || !salt || !hex || hex.length !== 128) return false;
    const hash = await derive(password, salt, 64);
    return timingSafeEqual(hash, Buffer.from(hex, 'hex'));
}

async function authenticate(req, res, next) {
    const match = /^Bearer ([^ ]+)$/.exec(req.get('Authorization') || '');
    if (!match) return res.status(401).json({ error: 'Authentication required.' });
    let payload;
    try {
        payload = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
        if (!Number.isSafeInteger(payload.id) || payload.id < 1) throw new Error();
    } catch {
        return res.status(401).json({ error: 'Invalid or expired session.' });
    }
    const db = require('./db');
    const [rows] = await db.execute('SELECT token_version FROM users WHERE user_id = ?', [payload.id]);
    if (!rows.length || rows[0].token_version !== payload.version) return res.status(401).json({ error: 'Invalid or expired session.' });
    req.userId = payload.id;
    next();
}

function issueToken(id, version) {
    return jwt.sign({ id, version }, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '1h' });
}

function recoveryCode() {
    return randomBytes(24).toString('hex');
}

function recoveryHash(code) {
    return createHash('sha256').update(code).digest('hex');
}

module.exports = { hashPassword, verifyPassword, authenticate, issueToken, recoveryCode, recoveryHash };
