import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true
});

// Request interceptor for auth token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for token refresh
api.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const res = await api.post('/refresh-token');
        localStorage.setItem('token', res.data.token);
        return api(originalRequest);
      } catch (err) {
        localStorage.clear();
        window.location = '/login?session=expired';
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;
