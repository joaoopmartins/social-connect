function parseAvatar(value) {
    const match = typeof value === 'string' && /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
    function invalid() {
        const error = new Error('Invalid image. Use PNG, JPEG or WebP up to 1 MB.');
        error.status = 400;
        throw error;
    }
    if (!match) return invalid();
    const bytes = Buffer.from(match[2], 'base64');
    if (!bytes.length || bytes.length > 1024 * 1024) return invalid();
    const type = match[1];
    const png = bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'));
    const jpeg = bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
    const webp = bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
    if (!(type === 'image/png' && png || type === 'image/jpeg' && jpeg || type === 'image/webp' && webp)) return invalid();
    return { type, bytes };
}

function avatarData(row) {
    const { avatar_type, avatar_data, ...profile } = row;
    return { ...profile, avatar: avatar_type && avatar_data ? `data:${avatar_type};base64,${avatar_data.toString('base64')}` : null };
}

module.exports = { parseAvatar, avatarData };
