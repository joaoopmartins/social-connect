const test = require('node:test');
const assert = require('node:assert/strict');
const { hashPassword, verifyPassword, recoveryCode, recoveryHash } = require('../src/security');
const { parseAvatar } = require('../src/avatar');
const v = require('../src/validation');

test('passwords use individual salts', async () => {
    const first = await hashPassword('password123');
    const second = await hashPassword('password123');
    assert.notEqual(first, second);
    assert.equal(await verifyPassword('password123', first), true);
    assert.equal(await verifyPassword('incorrect', first), false);
    assert.equal(await verifyPassword('password123', 'legacy'), false);
});

test('recovery codes use independent hashes', () => {
    const code = recoveryCode();
    assert.match(code, /^[a-f0-9]{48}$/);
    assert.match(recoveryHash(code), /^[a-f0-9]{64}$/);
    assert.notEqual(code, recoveryHash(code));
});

test('validation rejects invalid dates and visibility', () => {
    assert.equal(v.birthDate('2000-02-29'), '2000-02-29');
    assert.throws(() => v.birthDate('2001-02-29'));
    assert.throws(() => v.visibility('public'));
    assert.throws(() => v.id(-1));
});

test('profile photos require a supported format', () => {
    const png = Buffer.from('89504e470d0a1a0a', 'hex').toString('base64');
    assert.equal(parseAvatar('data:image/png;base64,' + png).type, 'image/png');
    assert.throws(() => parseAvatar('data:image/jpeg;base64,' + png));
    assert.throws(() => parseAvatar('data:image/svg+xml;base64,PHN2Zz4='));
});
