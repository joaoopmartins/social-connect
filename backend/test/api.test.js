const test = require('node:test');
const assert = require('node:assert/strict');
process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-characters';
process.env.DB_USER = 'test';
process.env.DB_PASSWORD = 'test';
const db = require('../src/db');
const { issueToken } = require('../src/security');
const calls = [];
db.execute = async (sql, params) => {
    calls.push({ sql, params });
    if (sql.includes('SELECT token_version')) return [[{ token_version: 0 }]];
    if (sql.includes('SELECT author_id')) return [[{ author_id: 2 }]];
    if (sql.includes('INSERT INTO posts')) return [{ insertId: 7 }];
    return [[]];
};
const app = require('../src/app');

test('API protects routes and assigns authorship to the session', async t => {
    const server = app.listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    t.after(() => new Promise(resolve => server.close(resolve)));
    const base = 'http://127.0.0.1:' + server.address().port;
    const token = issueToken(1, 0);
    const headers = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token };
    const unauthorized = await fetch(base + '/api/posts');
    assert.equal(unauthorized.status, 401);
    const created = await fetch(base + '/api/posts', {
        method: 'POST', headers, body: JSON.stringify({ author_id: 2, content: 'Hello', visibility: 'Public' })
    });
    assert.equal(created.status, 201);
    const insert = calls.find(call => call.sql.includes('INSERT INTO posts'));
    assert.equal(insert.params[0], 1);
    const edited = await fetch(base + '/api/posts/7', {
        method: 'PUT', headers, body: JSON.stringify({ content: 'Test', visibility: 'Public' })
    });
    assert.equal(edited.status, 403);
});
