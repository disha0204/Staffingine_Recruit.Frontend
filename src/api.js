import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:8080/api',
});

// Request interceptor: attach JWT token
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response interceptor: auto-refresh JWT on 401
API.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // If 401 and we haven't already retried
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
                try {
                    const res = await axios.post('http://localhost:8080/api/auth/refresh', {
                        refreshToken: refreshToken
                    });

                    const { token, refreshToken: newRefreshToken, role } = res.data;
                    localStorage.setItem('token', token);
                    localStorage.setItem('refreshToken', newRefreshToken);
                    localStorage.setItem('role', role);

                    // Retry original request with new token
                    originalRequest.headers.Authorization = `Bearer ${token}`;
                    return API(originalRequest);
                } catch (refreshError) {
                    // Refresh failed — force logout
                    localStorage.clear();
                    window.location.reload();
                    return Promise.reject(refreshError);
                }
            }
        }

        return Promise.reject(error);
    }
);

export default API;