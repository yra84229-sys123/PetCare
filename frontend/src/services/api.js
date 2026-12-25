import axios from 'axios';

export const API_BASE_URL = 'https://api.thonyoura.lol/api';

export const BACKEND_ORIGIN = 'https://api.thonyoura.lol';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('petcare_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
