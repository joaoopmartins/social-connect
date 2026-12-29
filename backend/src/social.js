const router = require('express').Router();
const { avatarData, parseAvatar } = require('./avatar');
const db = require('./db');
const v = require('./validation');

const friendExists = `EXISTS (SELECT 1 FROM friendships f WHERE f.friendship_status = 'Aceito'
    AND ((f.user_id = :me AND f.friend_id = u.user_id) OR (f.friend_id = :me AND f.user_id = u.user_id)))`;
const visible = `(p.author_id = :me OR ((p.visibility = 'Public' OR (p.visibility = 'Friends' AND ${friendExists}))
    AND (u.user_privacy = 'Public' OR (u.user_privacy = 'Friends' AND ${friendExists}))))`;
const postSelect = `SELECT p.*, u.first_name, u.last_name,
    (SELECT COUNT(*) FROM posts_likes l WHERE l.post_id = p.post_id) AS likes_count,
    EXISTS (SELECT 1 FROM posts_likes l WHERE l.post_id = p.post_id AND l.user_id = :me) AS liked
    FROM posts p JOIN users u ON u.user_id = p.author_id`;

async function requirePost(postId, me) {
    const [rows] = await db.execute(`SELECT p.post_id FROM posts p JOIN users u ON u.user_id = p.author_id
        WHERE p.post_id = :id AND ${visible}`, { id: postId, me });
    if (!rows.length) v.fail('Post unavailable.', 404);
}

async function requireComment(commentId, me) {
    const [rows] = await db.execute('SELECT post_id FROM comments WHERE comment_id = ?', [commentId]);
    if (!rows.length) v.fail('Comment unavailable.', 404);
    await requirePost(rows[0].post_id, me);
}

router.get('/me', async (req, res) => {
    const [rows] = await db.execute(`SELECT user_id,first_name,last_name,birth_date,gender,email,user_privacy,avatar_type,avatar_data
        FROM users WHERE user_id = ?`, [req.userId]);
    if (!rows.length) v.fail('Account unavailable.', 404);
    res.json(avatarData(rows[0]));
});

router.put('/me', async (req, res) => {
    const first = v.string(req.body?.first_name, 'first name', 50);
    const last = v.string(req.body?.last_name, 'last name', 50);
    const privacy = v.visibility(req.body?.user_privacy);
    await db.execute('UPDATE users SET first_name = ?, last_name = ?, user_privacy = ? WHERE user_id = ?',
        [first, last, privacy, req.userId]);
    res.json({ message: 'Profile updated.' });
});

router.put('/me/avatar', async (req, res) => {
    const { type, bytes } = parseAvatar(req.body?.image);
    await db.execute('UPDATE users SET avatar_type = ?, avatar_data = ? WHERE user_id = ?', [type, bytes, req.userId]);
    res.json({ message: 'Photo updated.' });
});

router.delete('/me/avatar', async (req, res) => {
    await db.execute('UPDATE users SET avatar_type = NULL, avatar_data = NULL WHERE user_id = ?', [req.userId]);
    res.json({ message: 'Photo removed.' });
});

router.get('/users', async (req, res) => {
    const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
    const [rows] = await db.execute(`SELECT user_id,first_name,last_name,user_privacy FROM users
        WHERE user_id <> ? AND CONCAT(first_name,' ',last_name) LIKE ? ORDER BY first_name,last_name LIMIT 100`,
        [req.userId, '%' + query + '%']);
    res.json(rows);
});

router.get('/users/:id', async (req, res) => {
    const id = v.id(req.params.id);
    const [rows] = await db.execute(`SELECT u.user_id,u.first_name,u.last_name,u.user_privacy,u.avatar_type,u.avatar_data,
        (u.user_id = :me OR u.user_privacy = 'Public' OR (u.user_privacy = 'Friends' AND ${friendExists})) AS can_view
        FROM users u WHERE u.user_id = :id`, { id, me: req.userId });
    if (!rows.length) v.fail('User not found.', 404);
    const profile = rows[0];
    if (!profile.can_view) { profile.avatar_data = null; profile.avatar_type = null; }
    res.json(avatarData(profile));
});

router.get('/users/:id/friends', async (req, res) => {
    const id = v.id(req.params.id);
    const [allowed] = await db.execute(`SELECT u.user_id FROM users u WHERE u.user_id = :id
        AND (u.user_id = :me OR u.user_privacy = 'Public' OR (u.user_privacy = 'Friends' AND ${friendExists}))`,
        { id, me: req.userId });
    if (!allowed.length) return res.json([]);
    const [rows] = await db.execute(`SELECT u.user_id,u.first_name,u.last_name FROM friendships f
        JOIN users u ON u.user_id = CASE WHEN f.user_id = :id THEN f.friend_id ELSE f.user_id END
        WHERE (f.user_id = :id OR f.friend_id = :id) AND f.friendship_status = 'Aceito'`, { id });
    res.json(rows);
});

router.get('/posts', async (req, res) => {
    const me = req.userId;
    const author = req.query.author ? v.id(req.query.author) : null;
    const [rows] = await db.execute(`${postSelect} WHERE ${visible}
        AND (:author IS NULL OR p.author_id = :author) ORDER BY p.posted_at DESC, p.post_id DESC LIMIT 100`, { me, author });
    res.json(rows);
});

router.post('/posts', async (req, res) => {
    const content = v.string(req.body?.content, 'post text', 5000);
    const visibility = v.visibility(req.body?.visibility || 'Public');
    const [result] = await db.execute('INSERT INTO posts (author_id,content,visibility) VALUES (?,?,?)',
        [req.userId, content, visibility]);
    res.status(201).json({ post_id: result.insertId });
});

router.put('/posts/:id', async (req, res) => {
    const id = v.id(req.params.id);
    const content = v.string(req.body?.content, 'post text', 5000);
    const visibility = v.visibility(req.body?.visibility);
    const [rows] = await db.execute('SELECT author_id FROM posts WHERE post_id = ?', [id]);
    if (!rows.length) v.fail('Post not found.', 404);
    if (rows[0].author_id !== req.userId) v.fail('Permission denied.', 403);
    await db.execute('UPDATE posts SET content = ?, visibility = ? WHERE post_id = ? AND author_id = ?',
        [content, visibility, id, req.userId]);
    res.json({ message: 'Post updated.' });
});

router.delete('/posts/:id', async (req, res) => {
    const id = v.id(req.params.id);
    const [result] = await db.execute('DELETE FROM posts WHERE post_id = ? AND author_id = ?', [id, req.userId]);
    if (!result.affectedRows) v.fail('Post unavailable.', 404);
    res.json({ message: 'Post removed.' });
});

router.put('/posts/:id/like', async (req, res) => {
    const id = v.id(req.params.id);
    await requirePost(id, req.userId);
    await db.execute('INSERT IGNORE INTO posts_likes (post_id,user_id) VALUES (?,?)', [id, req.userId]);
    res.json({ liked: true });
});

router.delete('/posts/:id/like', async (req, res) => {
    const id = v.id(req.params.id);
    await requirePost(id, req.userId);
    await db.execute('DELETE FROM posts_likes WHERE post_id = ? AND user_id = ?', [id, req.userId]);
    res.json({ liked: false });
});

router.get('/posts/:id/comments', async (req, res) => {
    const id = v.id(req.params.id);
    await requirePost(id, req.userId);
    const [rows] = await db.execute(`SELECT c.*,u.first_name,u.last_name,
        (SELECT COUNT(*) FROM comments_likes l WHERE l.comment_id = c.comment_id) AS likes_count,
        EXISTS (SELECT 1 FROM comments_likes l WHERE l.comment_id = c.comment_id AND l.user_id = :me) AS liked
        FROM comments c JOIN users u ON u.user_id = c.author_id WHERE c.post_id = :id
        ORDER BY c.commented_at,c.comment_id`, { id, me: req.userId });
    res.json(rows);
});

router.post('/posts/:id/comments', async (req, res) => {
    const id = v.id(req.params.id);
    await requirePost(id, req.userId);
    const content = v.string(req.body?.content, 'comment', 2000);
    const parent = req.body?.parent_comment_id ? v.id(req.body.parent_comment_id) : null;
    if (parent) {
        const [rows] = await db.execute('SELECT comment_id FROM comments WHERE comment_id = ? AND post_id = ?', [parent, id]);
        if (!rows.length) v.fail('Invalid parent comment.');
    }
    const [result] = await db.execute('INSERT INTO comments (post_id,author_id,content,parent_comment_id) VALUES (?,?,?,?)',
        [id, req.userId, content, parent]);
    res.status(201).json({ comment_id: result.insertId });
});

router.delete('/comments/:id', async (req, res) => {
    const [result] = await db.execute('DELETE FROM comments WHERE comment_id = ? AND author_id = ?', [v.id(req.params.id), req.userId]);
    if (!result.affectedRows) v.fail('Comment unavailable.', 404);
    res.json({ message: 'Comment removed.' });
});

router.put('/comments/:id/like', async (req, res) => {
    const id = v.id(req.params.id);
    await requireComment(id, req.userId);
    await db.execute('INSERT IGNORE INTO comments_likes (comment_id,user_id) VALUES (?,?)', [id, req.userId]);
    res.json({ liked: true });
});

router.delete('/comments/:id/like', async (req, res) => {
    const id = v.id(req.params.id);
    await requireComment(id, req.userId);
    await db.execute('DELETE FROM comments_likes WHERE comment_id = ? AND user_id = ?', [id, req.userId]);
    res.json({ liked: false });
});

module.exports = router;
