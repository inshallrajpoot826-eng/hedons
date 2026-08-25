import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
});

// Fallback: also attach bearer token from localStorage in case cross-site cookies
// are blocked by the browser (common when frontend/backend are on different domains).
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hedons_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
