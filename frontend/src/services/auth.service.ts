import { apiService } from './api';
import { tokenManager } from './tokenManager';
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  RefreshResponse,
  User,
  UserComplete,
} from '../types/auth';

class AuthService {
  constructor() {
    // Set up callbacks to break circular dependency
    apiService.setCallbacks(
      () => this.refreshToken(),
      () => this.logout()
    );
  }

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await apiService.post<AuthResponse>(
        '/auth/login',
        credentials
      );

      // Extract token from cookie string
      const tokenMatch = response.cookie.match(/Authorization=([^;]+)/);
      if (tokenMatch) {
        await tokenManager.setAccessToken(tokenMatch[1]);
      }

      // Store user data
      await tokenManager.setUser(response.user);

      return response;
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Login failed');
    }
  }

  async register(userData: RegisterRequest): Promise<UserComplete> {
    try {
      const response = await apiService.post<UserComplete>(
        '/auth/register',
        userData
      );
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
      await tokenManager.clearTokens();
    }
  }

  async refreshToken(): Promise<RefreshResponse> {
    try {
      const response = await apiService.post<RefreshResponse>('/auth/refresh');

      // Store new access token
      await tokenManager.setAccessToken(response.accessToken);

      // Update user data
      await tokenManager.setUser(response.user);

      return response;
    } catch (error) {
      // If refresh fails, clear tokens and throw error
      await tokenManager.clearTokens();
      throw new Error('Token refresh failed');
    }
  }

  async getAccessToken(): Promise<string | null> {
    return tokenManager.getAccessToken();
  }

  async getRefreshToken(): Promise<string | null> {
    return tokenManager.getRefreshToken();
  }

  async getUser(): Promise<User | null> {
    return tokenManager.getUser();
  }

  async isAuthenticated(): Promise<boolean> {
    return tokenManager.isAuthenticated();
  }

  async checkTokenExpiry(): Promise<boolean> {
    try {
      const token = await tokenManager.getAccessToken();
      if (!token) return false;

      // Simple check - if token exists, assume it's valid
      // The API service will handle 401 errors and trigger refresh
      return true;
    } catch (error) {
      console.error('Error checking token expiry:', error);
      return false;
    }
  }
}

export const authService = new AuthService();
