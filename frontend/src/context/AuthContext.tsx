import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useRouter } from 'expo-router';
import { authService } from '../services/auth.service';
import { User, LoginRequest, RegisterRequest } from '../types/auth';
import { Platform } from 'react-native';
import { logNetworkDiagnostics } from '../utils/networkStatus';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (userData: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const refreshUser = async () => {
    try {
      console.log('🔄 Refreshing user data from server...');
      const userData = await authService.validateAndRefreshUser();
      setUser(userData);
    } catch (error) {
      console.error('❌ Failed to refresh user data:', error);
      setUser(null);
      throw error;
    }
  };

  const handleAppStateChange = async (nextAppState: AppStateStatus) => {
    if (nextAppState === 'active') {
      console.log('📱 App became active, validating authentication...');

      // Check if we have tokens before attempting validation
      const accessToken = await authService.getAccessToken();
      const refreshToken = await authService.getRefreshToken();

      // For React Native, we need both tokens
      // For Web, refresh token is in HttpOnly cookies (not accessible via JS)
      const isWeb = Platform.OS === 'web';
      const tokenRequirement = isWeb
        ? !!accessToken // Web: only check access token
        : !!(accessToken && refreshToken); // Mobile: check both tokens

      if (!tokenRequirement) {
        console.log('❌ No required tokens found, user needs to login');
        setUser(null);
        return;
      }

      try {
        // Validate tokens and refresh user data
        await refreshUser();
        console.log('✅ Authentication validated on app resume');
      } catch (error) {
        console.error(
          '❌ Authentication validation failed on app resume:',
          error
        );
        setUser(null);
        // Clear tokens since validation failed
        await authService.logout();
      }
    }
  };

  const login = async (credentials: LoginRequest) => {
    try {
      setIsLoading(true);
      await authService.login(credentials);
      await refreshUser();
      // Redirect to home after successful login
      router.replace('/');
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: RegisterRequest) => {
    try {
      setIsLoading(true);
      await authService.register(userData);
      // After successful registration, redirect to login
      router.replace('/login');
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      await authService.logout();
      setUser(null);
      // Redirect to login after logout
      router.replace('/login');
    } catch (error) {
      // Even if logout fails, clear local state
      setUser(null);
      router.replace('/login');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        console.log('🔄 Initializing authentication...');

        // Run network diagnostics in development
        if (__DEV__) {
          await logNetworkDiagnostics();
        }

        // Check if we have tokens stored
        const accessToken = await authService.getAccessToken();
        const refreshToken = await authService.getRefreshToken();

        console.log('🔍 Checking stored tokens:', {
          hasAccessToken: !!accessToken,
          hasRefreshToken: !!refreshToken,
        });

        // For React Native, we need both tokens
        // For Web, refresh token is in HttpOnly cookies (not accessible via JS)
        const isWeb = Platform.OS === 'web';
        const tokenRequirement = isWeb
          ? !!accessToken // Web: only check access token
          : !!(accessToken && refreshToken); // Mobile: check both tokens

        if (!tokenRequirement) {
          console.log('❌ Missing required tokens, user needs to login');
          setUser(null);
          setIsLoading(false);
          return;
        }

        // Get cached user data first for fast startup
        const cachedUser = await authService.getUser();
        if (cachedUser) {
          console.log('✅ Using cached user data for fast startup');
          setUser(cachedUser);
        }

        // Try to validate tokens and refresh user data from server
        try {
          console.log('🔄 Validating tokens and refreshing user data...');
          await refreshUser();
          console.log('✅ Authentication validated successfully');
        } catch (error) {
          console.error('❌ Authentication validation failed:', error);

          // If we had cached data but validation failed, clear everything
          if (cachedUser) {
            console.log(
              '🧹 Clearing cached user data due to validation failure'
            );
            setUser(null);
          }

          // Logout to clear any remaining tokens
          await authService.logout();
        }
      } catch (error) {
        console.error('❌ Auth initialization failed:', error);
        setUser(null);
        // Clear any potentially corrupted tokens
        await authService.logout();
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  useEffect(() => {
    // Set up app state listener for token refresh
    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange
    );

    return () => {
      subscription?.remove();
    };
  }, []);

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
