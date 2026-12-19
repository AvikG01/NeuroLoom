import axios from 'axios';

const BACKEND_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5555';

const api = axios.create({
  baseURL: BACKEND_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Response interceptor for consistent error extraction
api.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = 'An unexpected network error occurred.';
    if (error.response?.data?.message) {
      message = error.response.data.message;
    } else if (typeof error.response?.data === 'string') {
      message = error.response.data;
    } else if (error.message) {
      message = error.message;
    }
    return Promise.reject(new Error(message));
  }
);

export const apiClient = {
  baseURL: BACKEND_BASE_URL,

  // Authentication
  async signup(username, password) {
    const res = await api.post('/signup', { username, password });
    return res.data;
  },

  async login(username, password) {
    const res = await api.post('/login', { username, password });
    return res.data;
  },

  // Assessments
  async getAssessments(userId) {
    const res = await api.get(`/assessment/${userId}`);
    return res.data?.assessments || [];
  },

  async saveAssessment(userId, payload) {
    const res = await api.post(`/assessment/${userId}`, payload);
    return res.data?.assessment;
  },

  async deleteAssessments(userId) {
    const res = await api.delete(`/assessment/${userId}`);
    return res.data;
  },

  // Treatments
  async getTreatments(userId) {
    try {
      const res = await api.get(`/treatment/${userId}`);
      return res.data?.treatments || [];
    } catch (err) {
      // 404 means no treatments recorded yet; return empty list
      if (err.message?.includes('404') || err.message?.toLowerCase().includes('not found')) {
        return [];
      }
      throw err;
    }
  },

  async saveTreatment(payload) {
    const res = await api.post('/treatment/save', payload);
    return res.data?.treatment;
  },

  // Cascade Reset
  async clearAllUserData(userId) {
    const res = await api.delete(`/clearAllUserData/${userId}`);
    return res.data;
  },
};

export default apiClient;
