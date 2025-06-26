import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiService } from './api';
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  RefreshResponse,
  User,
} from '../types/auth';

class AuthService {
  private readonly ACCESS_TOKEN_KEY = 'accessToken';
  private readonly REFRESH_TOKEN_KEY = 'refreshToken';
  private readonly USER_KEY = 'user';

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await apiService.post<AuthResponse>(
        '/auth/login',
        credentials
      );

      // Extract token from cookie string
      const tokenMatch = response.cookie.match(/Authorization=([^;]+)/);
      if (tokenMatch) {
        await AsyncStorage.setItem(this.ACCESS_TOKEN_KEY, tokenMatch[1]);
      }

      // Store user data
      await AsyncStorage.setItem(this.USER_KEY, JSON.stringify(response.user));

      return response;
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Login failed');
    }
  }

  async register(userData: RegisterRequest): Promise<User> {
    try {
      const response = await apiService.post<User>('/auth/register', userData);
      return response;
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : 'Registration failed'
      );
    }
  }

  async logout(): Promise<void> {
    try {
      await apiService.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage regardless of API call success
      await this.clearTokens();
    }
  }

  async refreshToken(): Promise<RefreshResponse> {
    try {
      const response = await apiService.post<RefreshResponse>('/auth/refresh');

      // Store new access token
      await AsyncStorage.setItem(this.ACCESS_TOKEN_KEY, response.accessToken);

      // Update user data
      await AsyncStorage.setItem(this.USER_KEY, JSON.stringify(response.user));

      return response;
    } catch (error) {
      // If refresh fails, clear tokens and throw error
      await this.clearTokens();
      throw new Error('Token refresh failed');
    }
  }

  async getAccessToken(): Promise<string | null> {
    return AsyncStorage.getItem(this.ACCESS_TOKEN_KEY);
  }

  async getRefreshToken(): Promise<string | null> {
    return AsyncStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  async getUser(): Promise<User | null> {
    try {
      const userData = await AsyncStorage.getItem(this.USER_KEY);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await this.getAccessToken();
    return !!token;
  }

  async checkTokenExpiry(): Promise<boolean> {
    try {
      const token = await this.getAccessToken();
      if (!token) return false;

      // Simple check - if token exists, assume it's valid
      // The API service will handle 401 errors and trigger refresh
      return true;
    } catch (error) {
      console.error('Error checking token expiry:', error);
      return false;
    }
  }

  private async clearTokens(): Promise<void> {
    await AsyncStorage.multiRemove([
      this.ACCESS_TOKEN_KEY,
      this.REFRESH_TOKEN_KEY,
      this.USER_KEY,
    ]);
  }
}

export const authService = new AuthService();
