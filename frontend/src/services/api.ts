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
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  private processQueue(error: any) {
    this.failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error);
      } else {
        resolve(null);
      }
    });

    this.failedQueue = [];
  }

  private async handleResponse<T>(
    response: Response,
    originalRequest?: () => Promise<T>
  ): Promise<T> {
    if (response.status === 401 && originalRequest) {
      // Token expired, try to refresh
      if (this.isRefreshing) {
        // If already refreshing, queue this request
        return new Promise((resolve, reject) => {
          this.failedQueue.push({ resolve, reject });
        }).then(() => originalRequest());
      }

      this.isRefreshing = true;

      try {
        // Try to refresh the token using callback
        if (this.refreshTokenCallback) {
          await this.refreshTokenCallback();
          console.log('Token refreshed successfully');
        }

        // Process queued requests
        this.processQueue(null);

        // Retry the original request
        return await originalRequest();
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        // Refresh failed, clear tokens and reject all queued requests
        this.processQueue(refreshError);
        if (this.logoutCallback) {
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
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`
      );
    }
    return response.json();
  }

  async get<T>(endpoint: string): Promise<T> {
    const headers = await this.getHeaders();
    const originalRequest = () => this.get<T>(endpoint);

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'GET',
      headers,
      credentials: 'include',
    });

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
