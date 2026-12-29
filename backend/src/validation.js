function fail(message, status = 400) {
    const error = new Error(message);
    error.status = status;
    throw error;
}

function id(value) {
    const number = Number(value);
    if (!Number.isSafeInteger(number) || number < 1 || number > 4294967295) fail('Invalid identifier.');
    return number;
}

function string(value, label, max) {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > max) fail(`Invalid ${label}.`);
    return value.trim();
}

function visibility(value) {
    if (!['Public', 'Private', 'Friends'].includes(value)) fail('Invalid visibility.');
    return value;
}

function email(value) {
    const result = string(value, 'email', 100).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result)) fail('Invalid email.');
    return result;
}

function password(value) {
    if (typeof value !== 'string' || value.length < 8 || value.length > 128) fail('Password must be between 8 and 128 characters.');
    return value;
}

function birthDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) fail('Invalid date of birth.');
    const date = new Date(value + 'T00:00:00Z');
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value || value < '1900-01-01' || date > new Date()) fail('Invalid date of birth.');
    return value;
}

module.exports = { fail, id, string, visibility, email, password, birthDate };
