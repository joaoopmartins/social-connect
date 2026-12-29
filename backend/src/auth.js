const router = require('express').Router();
const db = require('./db');
const v = require('./validation');
const { hashPassword, verifyPassword, issueToken, recoveryCode, recoveryHash } = require('./security');
const attempts = new Map();

router.post('/register', async (req, res) => {
    const data = req.body || {};
    const first = v.string(data.first_name, 'first name', 50);
    const last = v.string(data.last_name, 'last name', 50);
    const birth = v.birthDate(data.birth_date);
    if (!['Masculino', 'Feminino', 'Outro'].includes(data.gender)) v.fail('Invalid gender.');
    const email = v.email(data.email);
    const hash = await hashPassword(v.password(data.password));
    const code = recoveryCode();
    try {
        await db.execute('INSERT INTO users (first_name,last_name,birth_date,gender,email,user_password,recovery_hash) VALUES (?,?,?,?,?,?,?)',
            [first, last, birth, data.gender, email, hash, recoveryHash(code)]);
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') v.fail('This email is already registered.', 409);
        throw error;
    }
    res.status(201).json({ message: 'Account created.', recovery_code: code });
});

router.post('/login', async (req, res) => {
    const key = req.ip;
    const now = Date.now();
    const entry = attempts.get(key);
    if (entry && entry.until > now && entry.count >= 10) return res.status(429).json({ error: 'Too many attempts. Please try again later.' });
    if (entry && entry.until <= now) attempts.delete(key);
    const email = v.email(req.body?.email);
    const password = req.body?.password;
    if (typeof password !== 'string' || password.length > 128) v.fail('Invalid credentials.', 401);
    const [rows] = await db.execute('SELECT user_id, user_password, token_version FROM users WHERE email = ?', [email]);
    if (!rows.length || !await verifyPassword(password, rows[0].user_password)) {
        const current = attempts.get(key) || { count: 0, until: now + 15 * 60 * 1000 };
        current.count++;
        attempts.set(key, current);
        return res.status(401).json({ error: 'Invalid credentials.' });
    }
    attempts.delete(key);
    res.json({ token: issueToken(rows[0].user_id, rows[0].token_version) });
});

router.post('/recover', async (req, res) => {
    const key = 'recover:' + req.ip;
    const now = Date.now();
    const entry = attempts.get(key);
    if (entry && entry.until > now && entry.count >= 10) return res.status(429).json({ error: 'Too many attempts.' });
    if (entry && entry.until <= now) attempts.delete(key);
    const current = attempts.get(key) || { count: 0, until: now + 15 * 60 * 1000 };
    current.count++;
    attempts.set(key, current);
    const email = v.email(req.body?.email);
    const code = req.body?.recovery_code;
    if (typeof code !== 'string' || !/^[a-f0-9]{48}$/.test(code)) v.fail('Invalid recovery details.');
    const password = await hashPassword(v.password(req.body?.password));
    const nextCode = recoveryCode();
    const [result] = await db.execute(`UPDATE users SET user_password = ?, recovery_hash = ?, token_version = token_version + 1
        WHERE email = ? AND recovery_hash = ?`, [password, recoveryHash(nextCode), email, recoveryHash(code)]);
    if (!result.affectedRows) v.fail('Invalid recovery details.');
    attempts.delete(key);
    res.json({ recovery_code: nextCode });
});

setInterval(() => {
    for (const [key, value] of attempts) if (value.until <= Date.now()) attempts.delete(key);
}, 60000).unref();

module.exports = router;
