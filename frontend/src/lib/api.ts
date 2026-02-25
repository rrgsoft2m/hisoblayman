import axios from "axios";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const api = axios.create({
    baseURL: API_BASE,
});

// Add auth token to every request
api.interceptors.request.use((config) => {
    if (typeof window !== "undefined") {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

// Handle 401 responses
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            if (typeof window !== "undefined") {
                localStorage.removeItem("token");
                window.location.href = "/login";
            }
        }
        return Promise.reject(error);
    }
);

export default api;

// Auth API
export const authAPI = {
    login: async (username: string, password: string) => {
        const formData = new URLSearchParams();
        formData.append("username", username);
        formData.append("password", password);
        const res = await api.post("/api/auth/login", formData, {
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
        });
        return res.data;
    },
};

// Users API
export const usersAPI = {
    getAll: async (skip = 0, limit = 50) => {
        const res = await api.get(`/api/users?skip=${skip}&limit=${limit}`);
        return res.data;
    },
    getById: async (id: string) => {
        const res = await api.get(`/api/users/${id}`);
        return res.data;
    },
};

// Expenses API
export const expensesAPI = {
    getAll: async (skip = 0, limit = 50) => {
        const res = await api.get(`/api/expenses?skip=${skip}&limit=${limit}`);
        return res.data;
    },
    delete: async (id: string) => {
        const res = await api.delete(`/api/expenses/${id}`);
        return res.data;
    },
};

// Stats API
export const statsAPI = {
    getDashboard: async () => {
        const res = await api.get("/api/stats");
        return res.data;
    },
};

// Export API
export const exportAPI = {
    exportUser: (userId: string, period = "month") =>
        `${API_BASE}/api/export/${userId}?period=${period}`,
    exportAll: (period = "month") =>
        `${API_BASE}/api/export/all/export?period=${period}`,
};
