import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth
export const authApi = {
  register: (data: { name: string; email: string; password: string; password_confirmation: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
};

// Profile
export const profileApi = {
  update: (data: Record<string, unknown>) => api.put('/profile', data),
};

// Dashboard
export const dashboardApi = {
  get: () => api.get('/dashboard'),
};

// Income
export const incomeApi = {
  list: (params?: Record<string, unknown>) => api.get('/incomes', { params }),
  create: (data: Record<string, unknown>) => api.post('/incomes', data),
  update: (id: number, data: Record<string, unknown>) => api.put(`/incomes/${id}`, data),
  delete: (id: number) => api.delete(`/incomes/${id}`),
  categories: () => api.get('/income-categories'),
};

// Expenses
export const expenseApi = {
  list: (params?: Record<string, unknown>) => api.get('/expenses', { params }),
  create: (data: Record<string, unknown>) => api.post('/expenses', data),
  update: (id: number, data: Record<string, unknown>) => api.put(`/expenses/${id}`, data),
  delete: (id: number) => api.delete(`/expenses/${id}`),
  categories: () => api.get('/expense-categories'),
};

// Budgets
export const budgetApi = {
  list: (params?: Record<string, unknown>) => api.get('/budgets', { params }),
  create: (data: Record<string, unknown>) => api.post('/budgets', data),
  update: (id: number, data: Record<string, unknown>) => api.put(`/budgets/${id}`, data),
  delete: (id: number) => api.delete(`/budgets/${id}`),
};

// Goals
export const goalApi = {
  list: () => api.get('/goals'),
  create: (data: Record<string, unknown>) => api.post('/goals', data),
  update: (id: number, data: Record<string, unknown>) => api.put(`/goals/${id}`, data),
  delete: (id: number) => api.delete(`/goals/${id}`),
};

// Insights
export const insightsApi = {
  savings: () => api.get('/insights/savings'),
  investments: () => api.get('/insights/investments'),
};

// Notifications
export const notificationApi = {
  list: () => api.get('/notifications'),
  markRead: (id: number) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};

// Achievements
export const achievementApi = {
  list: () => api.get('/achievements'),
};

// AI
export const aiApi = {
  chat: (message: string, conversationId?: number) =>
    api.post('/ai/chat', { message, conversation_id: conversationId }),
  conversations: () => api.get('/ai/conversations'),
  messages: (id: number) => api.get(`/ai/conversations/${id}/messages`),
};
