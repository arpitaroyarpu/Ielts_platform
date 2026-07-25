import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    // Ensure proper headers for FormData uploads
    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
        // Let the browser set the correct multipart boundary
        if (config.headers && config.headers['Content-Type']) {
            delete config.headers['Content-Type'];
        }
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Don't redirect if it's the auth check call
            if (!error.config.url.includes('/auth/me')) {
                localStorage.removeItem('token');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
