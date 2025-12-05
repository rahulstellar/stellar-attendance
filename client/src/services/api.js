import axios from 'axios';

// Create axios instance with base URL
const API = axios.create({
    baseURL: 'http://localhost:5000/api'
});

// Add token to all requests
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('stellar_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Handle response errors
API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('stellar_token');
            localStorage.removeItem('stellar_user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth endpoints
export const authAPI = {
    login: (username, password, role) =>
        API.post('/auth/login', { username, password, role }),
    getMe: () =>
        API.get('/auth/me'),
    updatePassword: (currentPassword, newPassword) =>
        API.put('/auth/update-password', { currentPassword, newPassword })
};

// User endpoints
export const userAPI = {
    getAll: () =>
        API.get('/users'),
    create: (userData) =>
        API.post('/users', userData),
    update: (id, userData) =>
        API.put(`/users/${id}`, userData),
    delete: (id) =>
        API.delete(`/users/${id}`)
};

// Attendance endpoints
export const attendanceAPI = {
    getAll: () =>
        API.get('/attendance'),
    getStats: () =>
        API.get('/attendance/stats'),
    clockIn: (formData) =>
        API.post('/attendance/clockin', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        }),
    clockOut: (id, formData) =>
        API.put(`/attendance/${id}/clockout`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        })
};

// Request endpoints
export const requestAPI = {
    getAll: () =>
        API.get('/requests'),
    create: (requestData) =>
        API.post('/requests', requestData),
    update: (id, status) =>
        API.put(`/requests/${id}`, { status }),
    delete: (id) =>
        API.delete(`/requests/${id}`)
};

// Notice endpoints
export const noticeAPI = {
    getAll: () =>
        API.get('/notices'),
    create: (content) =>
        API.post('/notices', { content }),
    delete: (id) =>
        API.delete(`/notices/${id}`)
};

export default API;
