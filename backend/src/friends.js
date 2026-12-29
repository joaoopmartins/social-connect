const router = require('express').Router();
const db = require('./db');
const v = require('./validation');

router.get('/friends', async (req, res) => {
    const [rows] = await db.execute(`
        SELECT f.friendship_id, f.user_id, f.friend_id,
               f.friendship_status, u.user_id,
               u.first_name, u.last_name
        FROM friendships f
        JOIN users u ON u.user_id = CASE
            WHEN f.user_id = :me THEN f.friend_id
            ELSE f.user_id
        END
        WHERE (f.user_id = :me OR f.friend_id = :me)
          AND f.friendship_status = 'Aceito'
    `, { me: req.userId });

    res.json(rows);
});

router.get('/friends/relationships', async (req, res) => {
    const [rows] = await db.execute(`
        SELECT friendship_id, user_id, friend_id, friendship_status
        FROM friendships
        WHERE user_id = :me OR friend_id = :me
    `, { me: req.userId });

    res.json(rows);
});

router.get('/friends/requests', async (req, res) => {
    const [rows] = await db.execute(`
        SELECT f.friendship_id, f.user_id, f.friend_id,
               f.friendship_status, u.user_id AS sender_id,
               u.first_name, u.last_name
        FROM friendships f
        JOIN users u ON u.user_id = f.user_id
        WHERE f.friend_id = ?
          AND f.friendship_status = 'Pendente'
        ORDER BY f.requested_at DESC, f.friendship_id DESC
    `, [req.userId]);

    res.json(rows);
});

router.get('/friends/sent', async (req, res) => {
    const [rows] = await db.execute(`
        SELECT f.friendship_id, f.user_id, f.friend_id,
               f.friendship_status, u.user_id AS receiver_id,
               u.first_name, u.last_name
        FROM friendships f
        JOIN users u ON u.user_id = f.friend_id
        WHERE f.user_id = ?
          AND f.friendship_status = 'Pendente'
        ORDER BY f.requested_at DESC, f.friendship_id DESC
    `, [req.userId]);

    res.json(rows);
});

router.get('/friends/status/:id', async (req, res) => {
    const id = v.id(req.params.id);

    const [rows] = await db.execute(`
        SELECT friendship_id, user_id, friend_id, friendship_status
        FROM friendships
        WHERE (user_id = :me AND friend_id = :id)
           OR (friend_id = :me AND user_id = :id)
    `, {
        me: req.userId,
        id
    });

    res.json(rows[0] || null);
});

router.post('/friends/:id', async (req, res) => {
    const id = v.id(req.params.id);

    if (id === req.userId) {
        v.fail('You cannot add yourself as a friend.');
    }

    const [users] = await db.execute(
        'SELECT user_id FROM users WHERE user_id = ?',
        [id]
    );

    if (!users.length) {
        v.fail('User not found.', 404);
    }

    const [updated] = await db.execute(`
        UPDATE friendships
        SET user_id = ?,
            friend_id = ?,
            friendship_status = 'Pendente',
            requested_at = CURRENT_TIMESTAMP
        WHERE pair_low = ?
          AND pair_high = ?
          AND friendship_status = 'Recusado'
    `, [
        req.userId,
        id,
        Math.min(req.userId, id),
        Math.max(req.userId, id)
    ]);

    if (updated.affectedRows) {
        return res.status(201).json({
            message: 'Request sent.'
        });
    }

    try {
        await db.execute(`
            INSERT INTO friendships
                (user_id, friend_id, pair_low, pair_high)
            VALUES (?, ?, ?, ?)
        `, [
            req.userId,
            id,
            Math.min(req.userId, id),
            Math.max(req.userId, id)
        ]);
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            v.fail('A request or friendship already exists.', 409);
        }

        throw error;
    }

    res.status(201).json({
        message: 'Request sent.'
    });
});

router.put('/friends/requests/:id', async (req, res) => {
    const id = v.id(req.params.id);
    const status = req.body?.status;

    if (!['Aceito', 'Recusado'].includes(status)) {
        v.fail('Invalid status.');
    }

    const [result] = await db.execute(`
        UPDATE friendships
        SET friendship_status = ?
        WHERE friendship_id = ?
          AND friend_id = ?
          AND friendship_status = 'Pendente'
    `, [
        status,
        id,
        req.userId
    ]);

    if (!result.affectedRows) {
        v.fail('Request unavailable.', 404);
    }

    res.json({
        message: status === 'Aceito'
            ? 'Request accepted.'
            : 'Request declined.'
    });
});

router.delete('/friends/requests/:id', async (req, res) => {
    const id = v.id(req.params.id);

    const [result] = await db.execute(`
        DELETE FROM friendships
        WHERE friendship_id = ?
          AND user_id = ?
          AND friendship_status = 'Pendente'
    `, [
        id,
        req.userId
    ]);

    if (!result.affectedRows) {
        v.fail('Request unavailable.', 404);
    }

    res.json({
        message: 'Request cancelled.'
    });
});

router.delete('/friends/:id', async (req, res) => {
    const id = v.id(req.params.id);

    const [result] = await db.execute(`
        DELETE FROM friendships
        WHERE friendship_status = 'Aceito'
          AND (
              (user_id = :me AND friend_id = :id)
              OR
              (friend_id = :me AND user_id = :id)
          )
    `, {
        me: req.userId,
        id
    });

    if (!result.affectedRows) {
        v.fail('Friendship unavailable.', 404);
    }

    res.json({
        message: 'Friendship removed.'
    });
});

module.exports = router;