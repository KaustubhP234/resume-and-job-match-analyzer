import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('om_token');
      window.location.href = '/auth';
    }
    return Promise.reject(err);
  }
);

export default api;
