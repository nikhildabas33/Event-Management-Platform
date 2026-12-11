import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('eventra_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('eventra_token');
      localStorage.removeItem('eventra_user');
      if (!window.location.pathname.startsWith('/login')) {
        window.dispatchEvent(new Event('eventra:unauthorized'));
      }
    }
    const message =
      err.response?.data?.message ||
      err.response?.data?.errors?.[0] ||
      err.message ||
      'Something went wrong';
    return Promise.reject(Object.assign(err, { friendlyMessage: message }));
  }
);

export default api;
