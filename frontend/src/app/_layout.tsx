import React from 'react';
import { Stack, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ThemeProvider } from '../context/ThemeContext';
import { ThemeWrapper } from '../components/ThemeWrapper';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { useDeviceContext } from 'twrnc';
import tw from '../lib/tailwind';

function RouteGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // Only redirect to login if not authenticated
      // Let AuthContext handle specific redirects for login/register actions
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  // Show loading state while checking authentication
  if (isLoading) {
    return <LoadingSpinner text="Loading..." />;
  }

  return <>{children}</>;
}

export default function RootLayout() {
  // Enable device context for dark mode and responsive features
  useDeviceContext(tw);

  return (
    <AuthProvider>
      <ThemeProvider>
        <ToastProvider>
          <ErrorBoundary>
            <ThemeWrapper>
              <Stack>
                <Stack.Screen
                  name="auth"
                  options={{
                    headerShown: false,
                  }}
                />
                <Stack.Screen
                  name="(tabs)"
                  options={{
                    headerShown: false,
                  }}
                />
                <Stack.Screen
                  name="board"
                  options={{
                    headerShown: false,
                  }}
                />
              </Stack>
            </ThemeWrapper>
          </ErrorBoundary>
        </ToastProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}
