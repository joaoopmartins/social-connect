import axios from 'axios';
import { API_CONFIG } from '../config/api.config';

export const apiClient = axios.create({
    baseURL: API_CONFIG.BASE_URL
});

apiClient.interceptors.request.use(config => {
    const token = localStorage.getItem('token');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

apiClient.interceptors.response.use(
    response => response,
    error => {
        if (
            error.response?.status === 401 &&
            !error.config?.url?.startsWith('/auth/')
        ) {
            localStorage.removeItem('token');
            window.dispatchEvent(new Event('session-expired'));
        }

        return Promise.reject(error);
    }
);

const data = promise => promise.then(response => response.data);

export const authService = {
    login: (email, password) =>
        data(apiClient.post('/auth/login', {
            email,
            password
        })),

    register: user =>
        data(apiClient.post('/auth/register', user)),

    recover: values =>
        data(apiClient.post('/auth/recover', values))
};

export const userService = {
    me: () =>
        data(apiClient.get('/me')),

    update: user =>
        data(apiClient.put('/me', user)),

    search: (q = '') =>
        data(apiClient.get('/users', {
            params: { q }
        })),

    get: id =>
        data(apiClient.get(`/users/${id}`)),

    friends: id =>
        data(apiClient.get(`/users/${id}/friends`)),

    avatar: image =>
        data(apiClient.put('/me/avatar', {
            image
        })),

    removeAvatar: () =>
        data(apiClient.delete('/me/avatar'))
};

export const postService = {
    list: author =>
        data(apiClient.get('/posts', {
            params: { author }
        })),

    create: post =>
        data(apiClient.post('/posts', post)),

    update: (id, post) =>
        data(apiClient.put(`/posts/${id}`, post)),

    remove: id =>
        data(apiClient.delete(`/posts/${id}`)),

    like: (id, liked) =>
        data(
            liked
                ? apiClient.put(`/posts/${id}/like`)
                : apiClient.delete(`/posts/${id}/like`)
        ),

    comments: id =>
        data(apiClient.get(`/posts/${id}/comments`)),

    comment: (id, content) =>
        data(apiClient.post(`/posts/${id}/comments`, {
            content
        })),

    removeComment: id =>
        data(apiClient.delete(`/comments/${id}`)),

    likeComment: (id, liked) =>
        data(
            liked
                ? apiClient.put(`/comments/${id}/like`)
                : apiClient.delete(`/comments/${id}/like`)
        )
};

export const friendService = {
    list: () =>
        data(apiClient.get('/friends')),

    requests: () =>
        data(apiClient.get('/friends/requests')),

    sent: () =>
        data(apiClient.get('/friends/sent')),

    relationships: () =>
        data(apiClient.get('/friends/relationships')),

    status: id =>
        data(apiClient.get(`/friends/status/${id}`)),

    add: id =>
        data(apiClient.post(`/friends/${id}`)),

    respond: (id, status) =>
        data(apiClient.put(`/friends/requests/${id}`, {
            status
        })),

    cancel: id =>
        data(apiClient.delete(`/friends/requests/${id}`)),

    remove: id =>
        data(apiClient.delete(`/friends/${id}`))
};

export const errorMessage = error =>
    error.response?.data?.error ||
    'Unable to complete the request. Please try again.';