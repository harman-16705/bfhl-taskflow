import axios from 'axios';

// Instantiate pre-configured Axios client pointing to backend API endpoint
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/bfhl',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Optional: Add global response interceptor for unified client-side error extraction
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Extract a structured server-provided error message if present
    const serverMessage = error.response?.data?.message || 'A network error occurred. Please try again.';
    error.customMessage = serverMessage;
    return Promise.reject(error);
  }
);

export default api;
