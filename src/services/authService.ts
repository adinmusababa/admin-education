
import apiClient from './apiClient';
import { toast } from '@/hooks/use-toast';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  token: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  class: string;
  birthday: string;
  role: string;
  profile_url: string;
  created_at: string;
  updated_at: string;
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      const response = await apiClient.post('/api/v1/auth/login', credentials);
      const { token } = response.data;

      if (token) {
        localStorage.setItem('authToken', token);
      }

      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  async getProfile(): Promise<User> {
    try {
      const response = await apiClient.get('/api/v1/users/profile');
      return response.data;
    } catch (error) {
      console.error('Get profile error:', error);
      throw error;
    }
  },

  async updateProfile(profileData: FormData | Partial<User>): Promise<User> {
    try {
      const isFormData = profileData instanceof FormData;
      const response = await apiClient.put('/api/v1/users/profile', profileData, {
        headers: {
          ...(isFormData ? { 'Content-Type': 'multipart/form-data' } : {}),
        },
      });
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
      return response.data;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  },

  logout(): void {
    localStorage.removeItem('authToken');
    window.location.href = '/login';
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('authToken');
  },

  getToken(): string | null {
    return localStorage.getItem('authToken');
  }
};
