// growgo-frontend/src/utils/api.ts
// Import InternalAxiosRequestConfig and AxiosHeaders for correct type handling in interceptors
import axios, { InternalAxiosRequestConfig, AxiosHeaders } from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000/api',
});

api.interceptors.request.use(
  // Use InternalAxiosRequestConfig for the 'config' parameter
  (config: InternalAxiosRequestConfig) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

    // In Axios v1.x+, config.headers is guaranteed to be an instance of AxiosHeaders
    // by the time it reaches the interceptor. However, TypeScript might still
    // complain if it doesn't see it explicitly initialized in some edge cases.
    // The most correct way to handle it if it were ever truly missing is:
    if (!config.headers) {
      config.headers = new AxiosHeaders();
    }

    if (token) {
      // Use the .set() method of AxiosHeaders for setting headers
      config.headers.set('Authorization', `Bearer ${token}`);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;