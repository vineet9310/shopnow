import axios from 'axios';

// Set base endpoint resolver (Vite environment variables)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const axiosClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Configure automatic Authorization Bearer Header insertion interceptor
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('shopnow_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Unified error response handler wrapper
axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = 
      error.response && error.response.data && error.response.data.message
        ? error.response.data.message
        : error.message || 'An unexpected client connection failure occurred';
    
    // Create custom error wrapper
    const customError = new Error(message);
    customError.status = error.response ? error.response.status : 500;
    customError.response = error.response;
    
    return Promise.reject(customError);
  }
);

export default axiosClient;
