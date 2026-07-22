import axios from 'axios';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

// In-memory session manager for the current MCP session
let currentJwt = null;
let cachedClients = [];

export const sessionManager = {
  setToken: (token) => {
    currentJwt = token;
  },
  getToken: () => currentJwt,
  clearToken: () => {
    currentJwt = null;
    cachedClients = [];
  },
  isAuthenticated: () => !!currentJwt,
  setClients: (clients) => {
    cachedClients = clients;
  },
  getClients: () => cachedClients,
  clearClients: () => {
    cachedClients = [];
  }
};

// Create a reusable Axios instance
export const apiClient = axios.create({
  baseURL: env.API_BASE_URL,
});
// Request interceptor to attach JWT
apiClient.interceptors.request.use(
  (config) => {
    const token = sessionManager.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for logging/error tracking
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      logger.error('JWT expired or unauthorized access');
      sessionManager.clearToken();
    }
    return Promise.reject(error);
  }
);
