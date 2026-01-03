import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance with interceptor
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('dayflow_token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

const apiService = {
    // Attendance
    checkIn: async () => {
        try {
            const response = await api.post('/attendance/check-in');
            return response.data;
        } catch (error: any) {
            throw error.response?.data || { message: 'Network error' };
        }
    },

    checkOut: async () => {
        try {
            const response = await api.post('/attendance/check-out');
            return response.data;
        } catch (error: any) {
            throw error.response?.data || { message: 'Network error' };
        }
    },

    getAttendance: async () => {
        try {
            const response = await api.get('/attendance/my-attendance');
            return response.data;
        } catch (error: any) {
            throw error.response?.data || { message: 'Network error' };
        }
    },

    // Leave
    applyLeave: async (leaveData: any) => {
        try {
            const response = await api.post('/leave/apply', leaveData);
            return response.data;
        } catch (error: any) {
            throw error.response?.data || { message: 'Network error' };
        }
    },

    getLeaves: async () => {
        try {
            const response = await api.get('/leave/my-leaves');
            return response.data;
        } catch (error: any) {
            throw error.response?.data || { message: 'Network error' };
        }
    },

    // Payroll
    getPayslips: async () => {
        try {
            const response = await api.get('/payroll/my-slips');
            return response.data;
        } catch (error: any) {
            throw error.response?.data || { message: 'Network error' };
        }
    },

    // Profile
    getProfile: async () => {
        try {
            const response = await api.get('/profile/me');
            return response.data;
        } catch (error: any) {
            throw error.response?.data || { message: 'Network error' };
        }
    },

    updateProfile: async (profileData: any) => {
        try {
            const response = await api.put('/profile/me', profileData);
            return response.data;
        } catch (error: any) {
            throw error.response?.data || { message: 'Network error' };
        }
    }
};

export default apiService;
