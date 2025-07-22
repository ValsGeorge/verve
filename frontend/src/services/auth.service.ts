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
      }

      // Store refresh token only for React Native (web uses HttpOnly cookies)
      if (this.isReactNative() && data.refreshToken) {
        await tokenManager.setRefreshToken(data.refreshToken);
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
      console.log('🚪 Attempting to logout...');

      // Try to notify the server about logout
      try {
        await apiService.post('/auth/logout');
        console.log('✅ Server notified about logout');
      } catch (error) {
        console.log('⚠️  Server logout failed (continuing anyway):', error);
        // Continue with local logout even if server logout fails
      }

      // Always clear local tokens
      await tokenManager.clearTokens();
      console.log('✅ Local tokens cleared');
    } catch (error) {
      console.error('❌ Logout error:', error);

      // Even if logout fails, clear local tokens
      try {
        await tokenManager.clearTokens();
        console.log('✅ Local tokens cleared after error');
      } catch (clearError) {
        console.error('❌ Failed to clear tokens:', clearError);
      }
    }
  }

  async refreshToken(): Promise<RefreshResponse> {
    try {
      console.log('🔄 Attempting to refresh tokens...');

      if (this.isReactNative()) {
        console.log('📱 Using React Native refresh method');
        return await this.refreshTokenReactNative();
      } else {
        console.log('🌐 Using Web refresh method');
        return await this.refreshTokenWeb();
      }
    } catch (error) {
      console.error('❌ Token refresh failed:', error);

      // Clear tokens if refresh fails
      await tokenManager.clearTokens();

      // Re-throw the error with a more user-friendly message
      const message =
        error instanceof Error ? error.message : 'Token refresh failed';
      throw new Error(message);
    }
  }

  private async refreshTokenReactNative(): Promise<RefreshResponse> {
    const refreshToken = await tokenManager.getRefreshToken();

    if (!refreshToken) {
      console.log('❌ No refresh token available for React Native');
      throw new Error('No refresh token available');
    }

    console.log('🔄 Making refresh request to server...');
    const response = await fetch(`${this.getApiBaseUrl()}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-platform': 'react-native',
      },
      credentials: 'include',
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      const errorData = await response
        .json()
        .catch(() => ({ message: 'Token refresh failed' }));

      console.error('❌ Refresh token request failed:', {
        status: response.status,
        error: errorData,
      });

      // If refresh token is invalid/expired, clear it
      if (response.status === 401 || response.status === 403) {
        console.log('🧹 Clearing expired refresh token');
        await tokenManager.clearTokens();
      }

      throw new Error(errorData.message || 'Token refresh failed');
    }

    const data = await response.json();
    console.log('✅ Token refresh successful');

    // Store new access token
    await tokenManager.setAccessToken(data.accessToken);

    // Store new refresh token if provided (token rotation)
    if (data.refreshToken) {
      await tokenManager.setRefreshToken(data.refreshToken);
    }

    // Update user data
    await tokenManager.setUser(data.user);

    return data;
  }

  private async refreshTokenWeb(): Promise<RefreshResponse> {
    try {
      console.log('🔄 Making web refresh request...');

      // Use apiService which automatically handles cookies
      const data = await apiService.post<RefreshResponse>('/auth/refresh');

      console.log('✅ Web token refresh successful');

      // Store new access token
      await tokenManager.setAccessToken(data.accessToken);

      // Update user data
      await tokenManager.setUser(data.user);

      return data;
    } catch (error) {
      console.error('❌ Web token refresh failed:', error);

      // Clear tokens if refresh fails
      await tokenManager.clearTokens();

      throw error;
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

  async validateAndRefreshUser(): Promise<User | null> {
    try {
      console.log('🔄 Validating user tokens and refreshing data...');

      // First, try to get current user data from server without forcing refresh
      try {
        console.log('👤 Attempting to get current user from server...');
        const userData = await apiService.get<User>('/user/details');

        if (userData) {
          console.log('✅ User data validated successfully');
          await tokenManager.setUser(userData);
          return userData;
        }
      } catch (error) {
        console.log('⚠️  Direct user fetch failed, trying token refresh...');

        // If direct fetch fails, try to refresh tokens
        await this.refreshToken();

        // Return the updated user data from refresh
        const userData = await tokenManager.getUser();
        console.log('✅ User data validated after token refresh');
        return userData;
      }

      return null;
    } catch (error) {
      console.error('❌ Token validation failed:', error);
      // If validation fails, clear tokens
      await tokenManager.clearTokens();
      throw error;
    }
  }

  async isAuthenticated(): Promise<boolean> {
    return tokenManager.isAuthenticated();
  }

  async checkTokenExpiry(): Promise<boolean> {
    try {
      const token = await tokenManager.getAccessToken();
      if (!token) {
        return false;
      }

      // Make a simple API call to test if token is valid
      // This will trigger automatic refresh if needed
      const response = await fetch(`${this.getApiBaseUrl()}/auth/refresh`, {
        method: 'HEAD', // Just check if endpoint is accessible
        headers: {
          Authorization: `Bearer ${token}`,
          'x-platform': this.isReactNative() ? 'react-native' : 'web',
        },
      });

      return response.status !== 401;
    } catch (error) {
      return false;
    }
  }
}

export const authService = new AuthService();
