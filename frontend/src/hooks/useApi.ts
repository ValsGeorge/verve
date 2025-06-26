import { useState, useCallback } from 'react';
import { apiService } from '../services/api';

interface UseApiOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: Error) => void;
}

export const useApi = (options: UseApiOptions = {}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const makeRequest = useCallback(
    async <T>(requestFn: () => Promise<T>): Promise<T | null> => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await requestFn();
        options.onSuccess?.(result);
        return result;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'An error occurred';
        setError(errorMessage);
        options.onError?.(err as Error);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [options]
  );

  const get = useCallback(
    <T>(endpoint: string): Promise<T | null> => {
      return makeRequest(() => apiService.get<T>(endpoint));
    },
    [makeRequest]
  );

  const post = useCallback(
    <T>(endpoint: string, data?: any): Promise<T | null> => {
      return makeRequest(() => apiService.post<T>(endpoint, data));
    },
    [makeRequest]
  );

  const put = useCallback(
    <T>(endpoint: string, data?: any): Promise<T | null> => {
      return makeRequest(() => apiService.put<T>(endpoint, data));
    },
    [makeRequest]
  );

  const del = useCallback(
    <T>(endpoint: string): Promise<T | null> => {
      return makeRequest(() => apiService.delete<T>(endpoint));
    },
    [makeRequest]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    isLoading,
    error,
    clearError,
    get,
    post,
    put,
    delete: del,
  };
};
