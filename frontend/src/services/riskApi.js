import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 120000,
});

export const riskApi = {
  /**
   * Upload CSV file for ML analysis
   */
  async analyzeCSV(file, onProgress) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/api/analysis/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        if (onProgress) {
          const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(pct);
        }
      },
    });

    return response.data;
  },

  /**
   * Predict from JSON data
   */
  async predictJSON(customers) {
    const response = await api.post('/api/analysis/predict', { customers });
    return response.data;
  },

  /**
   * Get ML health status
   */
  async getHealth() {
    const response = await api.get('/api/analysis/health');
    return response.data;
  },

  /**
   * Get model info
   */
  async getModelInfo() {
    const response = await api.get('/api/analysis/model-info');
    return response.data;
  },

  /**
   * Retrain models
   */
  async retrain() {
    const response = await api.post('/api/analysis/retrain');
    return response.data;
  },
};

export default riskApi;