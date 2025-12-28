import axios from 'axios';
import { toast } from '@/hooks/use-toast';

// const BASE_URL = 'http://localhost:5757';
export const BASE_URL = 'http://localhost:7878';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);

    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('authToken');
      window.location.href = '/login';
      toast({
        title: "Session Expired",
        description: "Please log in again.",
        variant: "destructive",
      });
    } else if (error.response?.status >= 500) {
      toast({
        title: "Server Error",
        description: "Something went wrong. Please try again later.",
        variant: "destructive",
      });
    } else if (error.response?.data?.message) {
      toast({
        title: "Error",
        description: error.response.data.message,
        variant: "destructive",
      });
    }

    return Promise.reject(error);
  }
);

export default apiClient;
