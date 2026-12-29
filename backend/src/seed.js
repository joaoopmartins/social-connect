const db = require('./db');
const { hashPassword } = require('./security');

async function seed() {
    if (!process.env.DEMO_PASSWORD || process.env.DEMO_PASSWORD.length < 8) throw new Error('Set DEMO_PASSWORD to at least 8 characters.');
    const hash = await hashPassword(process.env.DEMO_PASSWORD);
    const samples = [
        ['João', 'Martins', '2000-05-12', 'Masculino', 'joao@example.test'],
        ['Ana', 'Silva', '2001-03-08', 'Feminino', 'ana@example.test'],
        ['Rui', 'Costa', '2000-09-20', 'Masculino', 'rui@example.test']
    ];
    for (const [first, last, birth, gender, email] of samples) {
        await db.execute('INSERT IGNORE INTO users (first_name,last_name,birth_date,gender,email,user_password) VALUES (?,?,?,?,?,?)',
            [first, last, birth, gender, email, hash]);
    }
    const [users] = await db.execute('SELECT user_id,email FROM users WHERE email IN (?,?,?)', samples.map(s => s[4]));
    const ids = Object.fromEntries(users.map(u => [u.email, u.user_id]));
    const pairs = [
        [ids['joao@example.test'], ids['ana@example.test'], 'Aceito'],
        [ids['rui@example.test'], ids['joao@example.test'], 'Pendente']
    ];
    for (const [sender, receiver, status] of pairs) {
        await db.execute('INSERT IGNORE INTO friendships (user_id,friend_id,pair_low,pair_high,friendship_status) VALUES (?,?,?,?,?)',
            [sender, receiver, Math.min(sender, receiver), Math.max(sender, receiver), status]);
    }
    for (const user of users) {
        const content = 'Hello! Welcome to Social Connect.';
        const [existing] = await db.execute('SELECT post_id FROM posts WHERE author_id = ? AND content = ? LIMIT 1', [user.user_id, content]);
        if (!existing.length) await db.execute('INSERT INTO posts (author_id,content,visibility) VALUES (?,?,?)', [user.user_id, content, 'Public']);
    }
    console.log('Demo data ready.');
}

seed().catch(error => {
    console.error('Error creating demo data:', error.code || error.message);
    process.exitCode = 1;
}).finally(() => db.end());
