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
import { Platform } from 'react-native';

class AuthService {
  constructor() {
    // Set up callbacks to break circular dependency
    apiService.setCallbacks(
      () => this.refreshToken(),
      () => this.logout()
    );
  }

  private getApiBaseUrl(): string {
    if (!__DEV__) {
      return 'https://verve-iie4.onrender.com';
    }

    // In development mode
    if (Platform.OS === 'android') {
      return 'http://10.0.2.2:8000';
    } else if (Platform.OS === 'ios') {
      return 'http://192.168.178.24:8000';
    } else {
      return 'http://localhost:8000';
    }
  }

  private isReactNative(): boolean {
    return Platform.OS === 'android' || Platform.OS === 'ios';
  }

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const headers: any = {
        'Content-Type': 'application/json',
      };

      // Add platform identifier for React Native
      if (this.isReactNative()) {
        headers['x-platform'] = 'react-native';
      }

      const response = await fetch(`${this.getApiBaseUrl()}/auth/login`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ message: 'Login failed' }));
        throw new Error(errorData.message || 'Login failed');
      }

      const data = await response.json();

      // Extract access token from cookie string
      const tokenMatch = data.cookie.match(/Authorization=([^;]+)/);
      if (tokenMatch) {
        await tokenManager.setAccessToken(tokenMatch[1]);
        console.log('Access token stored successfully');
      }

      // Store refresh token only for React Native (web uses HttpOnly cookies)
      if (this.isReactNative() && data.refreshToken) {
        await tokenManager.setRefreshToken(data.refreshToken);
        console.log('Refresh token stored successfully (React Native)');
      } else if (this.isReactNative()) {
        console.warn('No refresh token received from server (React Native)');
      } else {
        console.log('Using HttpOnly cookies for refresh token (Web)');
      }

      // Store user data
      await tokenManager.setUser(data.user);

      return data;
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
      if (this.isReactNative()) {
        // React Native: Use stored refresh token in request body
        return await this.refreshTokenReactNative();
      } else {
        // Web: Use HttpOnly cookies (more secure)
        return await this.refreshTokenWeb();
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
      // If refresh fails, clear tokens and throw error
      await tokenManager.clearTokens();
      throw new Error(
        error instanceof Error ? error.message : 'Token refresh failed'
      );
    }
  }

  private async refreshTokenReactNative(): Promise<RefreshResponse> {
    const refreshToken = await tokenManager.getRefreshToken();

    console.log(
      'Refreshing token (React Native)... refreshToken available:',
      !!refreshToken
    );

    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await fetch(`${this.getApiBaseUrl()}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-platform': 'react-native',
      },
      credentials: 'include',
      body: JSON.stringify({ refreshToken }),
    });

    console.log('Refresh token response status:', response.status);

    if (!response.ok) {
      const errorData = await response
        .json()
        .catch(() => ({ message: 'Token refresh failed' }));
      console.error('Refresh token error:', errorData);
      throw new Error(errorData.message || 'Token refresh failed');
    }

    const data = await response.json();

    // Store new access token
    await tokenManager.setAccessToken(data.accessToken);

    // Update user data
    await tokenManager.setUser(data.user);

    console.log('Token refreshed successfully (React Native)');
    return data;
  }

  private async refreshTokenWeb(): Promise<RefreshResponse> {
    console.log('Refreshing token (Web)... using HttpOnly cookies');

    // Use apiService which automatically handles cookies
    const data = await apiService.post<RefreshResponse>('/auth/refresh');

    // Store new access token
    await tokenManager.setAccessToken(data.accessToken);

    // Update user data
    await tokenManager.setUser(data.user);

    console.log('Token refreshed successfully (Web)');
    return data;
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
