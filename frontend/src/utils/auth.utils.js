import { jwtDecode } from 'jwt-decode';

export function getLoggedUserId() {
    try {
        const token = localStorage.getItem('token');
        if (!token) return null;
        const payload = jwtDecode(token);
        if (!payload.exp || payload.exp * 1000 <= Date.now()) {
            localStorage.removeItem('token');
            return null;
        }
        return payload.id || null;
    } catch {
        localStorage.removeItem('token');
        return null;
    }
}

export function logout() {
    localStorage.removeItem('token');
}
