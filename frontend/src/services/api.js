import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api' });

api.interceptors.request.use(config => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) useAuthStore.getState().logout();
    return Promise.reject(err);
  }
);

export const authAPI = {
  login:  (data) => api.post('/auth/login', data),
  signup: (data) => api.post('/auth/signup', data),
  me:     ()     => api.get('/auth/me'),
};

export const dashboardAPI = {
  stats: () => api.get('/dashboard/stats'),
};

export const customersAPI = {
  list:       ()             => api.get('/customers'),
  create:     (data)         => api.post('/customers', data),
  get:        (id)           => api.get(`/customers/${id}`),
  bulkImport: (customers)    => api.post('/customers/bulk-import', { customers }),
  uploadCSV:  (formData)     => api.post('/customers/upload-csv', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

export const riskAPI = {
  scoreCustomer: (id) => api.post(`/risk/${id}/score`),
  scoreAll:      ()   => api.post('/risk/score-all'),
  addTransaction: (customerId, data) => api.post(`/risk/${customerId}/transactions`, data),
};

export const alertsAPI = {
  list:    (params) => api.get('/alerts', { params }),
  resolve: (id)     => api.patch(`/alerts/${id}/resolve`),
};

export default api;
// ADD THIS at the bottom of your existing api.js

export const mlAPI = {
  analyzeCSV: (formData) => api.post('/analysis/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 120000,
  }),
};