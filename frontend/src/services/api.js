import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true,
});

export const authAPI = {
  login: async (data) => API.post('/auth/login', data),
  signup: async (data) => API.post('/auth/signup', data),
  logout: async () => API.post('/auth/logout'),
};

export const login = async (data) => {
  return authAPI.login(data);
};

export const signup = async (data) => {
  return authAPI.signup(data);
};

export const logout = async () => {
  return authAPI.logout();
};

export const getMe = async () => {
  return API.get('/auth/me');
};


export const mlAPI = {
  uploadCSV: async (formData) =>
    API.post('/analysis/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),

  startAnalysis: async () =>
    API.post('/analysis/start'),

  scoreAll: async () =>
    API.post('/analysis/score-all'),
};

export const customersAPI = {
  getAll: async () => API.get('/customers'),

  uploadCustomers: async (formData) =>
    API.post('/customers/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),
};

export const getReports = async () => {
  return API.get('/reports');
};

export const scoreAll = async () => {
  return API.post('/analysis/score-all');
};


export const seedData = async () => {
  return API.post('/seed');
};

export const getAnalyticsOverview = async () => {
  return API.get('/analytics/overview');
};

export const getAnalyticsTrend = async () => {
  return API.get('/analytics/trend');
};

export const getAnalyticsBreakdown = async () => {
  return API.get('/analytics/breakdown');
};

export const riskAPI = {
  analyzeCustomer: async (data) =>
    API.post('/analysis/analyze', data),

  getRiskOverview: async () =>
    API.get('/analytics'),

  scoreAll: async () =>
    API.post('/analysis/score-all'),
};


export default API;
