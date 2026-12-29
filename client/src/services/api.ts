import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
export const API_URL = API_BASE_URL ? `${API_BASE_URL}/api` : '/api';

export const IMAGE_BASE_URL = (
  import.meta.env.VITE_IMAGE_BASE_URL ||
  'http://localhost:4300/assets/img/imagenes'
).replace(/\/$/, '');

export const apiClient = axios;

export const setAuthHeader = (token: string) => {
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
};

export const clearAuthHeader = () => {
  delete axios.defaults.headers.common['Authorization'];
};

export const getAuthHeaders = (token: string | null) => {
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const setupAuthInterceptor = (onUnauthorized: () => void): (() => void) => {
  const interceptorId = apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error?.response?.status;
      const url: string = error?.config?.url || '';
      const isAuthEndpoint = url.includes('/auth/login') || url.includes('/auth/register');

      if (!isAuthEndpoint && (status === 401 || status === 403)) {
        onUnauthorized();
      }
      return Promise.reject(error);
    }
  );
  return () => apiClient.interceptors.response.eject(interceptorId);
};
