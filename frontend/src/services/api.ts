import AsyncStorage from '@react-native-async-storage/async-storage';
import { tokenManager } from './tokenManager';

import { Platform } from 'react-native';

// You can update this IP if your network changes
// Check your Expo dev server output for the correct IP
const NETWORK_IP = '192.168.178.24';

const getApiBaseUrl = () => {
  if (!__DEV__) {
    return 'https://verve-iie4.onrender.com';
  }

  // In development mode
  if (Platform.OS === 'android') {
    // Android simulator uses 10.0.2.2 to reach host machine's localhost
    return 'http://10.0.2.2:8000';
  } else if (Platform.OS === 'ios') {
    // iOS simulator - use the network IP from Expo dev server
    // Update NETWORK_IP constant above if your IP changes
    return `http://${NETWORK_IP}:8000`;
  } else {
    // Web can use localhost
    return 'http://localhost:8000';
  }
};

const API_BASE_URL = getApiBaseUrl();

class ApiService {
  private baseURL: string;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value: any) => void;
    reject: (error: any) => void;
  }> = [];
  private refreshTokenCallback?: () => Promise<any>;
  private logoutCallback?: () => Promise<void>;

  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Set callbacks to break circular dependency
  setCallbacks(refreshToken: () => Promise<any>, logout: () => Promise<void>) {
    this.refreshTokenCallback = refreshToken;
    this.logoutCallback = logout;
  }

  private async getHeaders(): Promise<HeadersInit> {
    const token = await tokenManager.getAccessToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    // Add platform identifier for React Native
    if (Platform.OS === 'android' || Platform.OS === 'ios') {
      headers['x-platform'] = 'react-native';
    }

    return headers;
  }

  private async handleResponse<T>(
    response: Response,
    originalRequest?: () => Promise<T>
  ): Promise<T> {
    if (response.status === 401 && originalRequest) {
      console.log('🔄 Received 401, attempting token refresh...');

      // Token expired, try to refresh
      if (this.isRefreshing) {
        console.log('⏳ Already refreshing, queueing request...');
        // If already refreshing, queue this request
        return new Promise((resolve, reject) => {
          this.failedQueue.push({
            resolve: () => resolve(originalRequest()),
            reject,
          });
        });
      }

      this.isRefreshing = true;

      try {
        // Check if we have a refresh token before attempting refresh
        const refreshToken = await tokenManager.getRefreshToken();
        if (!refreshToken) {
          console.log('❌ No refresh token available, cannot refresh');
          throw new Error('No refresh token available');
        }

        // Try to refresh the token using callback
        if (this.refreshTokenCallback) {
          console.log('🔧 Calling refresh token callback...');
          await this.refreshTokenCallback();
          console.log('✅ Token refreshed successfully');
        } else {
          console.log('❌ No refresh callback available');
          throw new Error('No refresh callback available');
        }

        // Process queued requests
        this.processQueue(null);

        // Retry the original request
        console.log('🔄 Retrying original request...');
        return await originalRequest();
      } catch (refreshError) {
        console.error('❌ Token refresh failed:', refreshError);
        // Refresh failed, clear tokens and reject all queued requests
        this.processQueue(refreshError);

        // Clear tokens to ensure clean state
        await tokenManager.clearTokens();

        if (this.logoutCallback) {
          console.log('🚪 Calling logout callback...');
          await this.logoutCallback();
        }
        throw new Error('Authentication failed. Please log in again.');
      } finally {
        this.isRefreshing = false;
      }
    }

    if (!response.ok) {
      const errorData = await response
        .json()
        .catch(() => ({ message: 'Network error' }));
      console.error('❌ API Error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorData,
      });
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`
      );
    }
    return response.json();
  }

  private processQueue(error: any) {
    console.log(
      `📢 Processing ${this.failedQueue.length} queued requests. Error: ${error ? 'Yes' : 'No'}`
    );
    this.failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        console.log('❌ Rejecting queued request due to refresh failure');
        reject(error);
      } else {
        console.log('✅ Resolving queued request after successful refresh');
        resolve(null);
      }
    });

    this.failedQueue = [];
  }

  async get<T>(endpoint: string): Promise<T> {
    const headers = await this.getHeaders();
    const originalRequest = () => this.get<T>(endpoint);

    console.log(`📡 API GET: ${this.baseURL}${endpoint}`);

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'GET',
      headers,
      credentials: 'include',
    });

    console.log(`📡 Response: ${response.status} ${response.statusText}`);
    return this.handleResponse<T>(response, originalRequest);
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    const headers = await this.getHeaders();
    const originalRequest = () => this.post<T>(endpoint, data);

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'POST',
      headers,
      credentials: 'include',
      body: data ? JSON.stringify(data) : undefined,
    });

    return this.handleResponse<T>(response, originalRequest);
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    const headers = await this.getHeaders();
    const originalRequest = () => this.put<T>(endpoint, data);

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'PUT',
      headers,
      credentials: 'include',
      body: data ? JSON.stringify(data) : undefined,
    });

    return this.handleResponse<T>(response, originalRequest);
  }

  async delete<T>(endpoint: string): Promise<T> {
    const headers = await this.getHeaders();
    const originalRequest = () => this.delete<T>(endpoint);

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'DELETE',
      headers,
      credentials: 'include',
    });

    return this.handleResponse<T>(response, originalRequest);
  }
}

export const apiService = new ApiService();
