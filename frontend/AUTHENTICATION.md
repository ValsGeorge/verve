# Authentication Implementation

This document describes the authentication system implemented in the Verve frontend application.

## Overview

The authentication system provides:

- User registration and login
- JWT token management (access and refresh tokens)
- **Event-driven token refresh** (no more 10-minute intervals!)
- Persistent authentication state
- Route protection based on authentication status

## Architecture

### Components

1. **AuthContext** (`src/context/AuthContext.tsx`)

   - Manages authentication state throughout the app
   - Provides login, register, logout functions
   - **App state-aware token refresh** (triggers when app becomes active)

2. **AuthService** (`src/services/auth.service.ts`)

   - Handles API calls for authentication
   - Manages token storage using AsyncStorage
   - **No more automatic intervals** - uses event-driven refresh

3. **ApiService** (`src/services/api.ts`)
   - Base service for making HTTP requests
   - **Automatically handles 401 errors and token refresh**
   - Queues failed requests during token refresh
   - Retries requests after successful token refresh

### Types

- **User**: User data structure
- **LoginRequest**: Login form data
- **RegisterRequest**: Registration form data
- **AuthResponse**: Login response with tokens
- **RefreshResponse**: Token refresh response

## Features

### User Registration

- Form validation (email, password strength, password confirmation)
- Automatic login after successful registration
- Error handling and user feedback

### User Login

- Username/password authentication
- Token storage and management
- Error handling for invalid credentials

### **Event-Driven Token Management** 🚀

- **No more 10-minute intervals!**
- **401 Error Handling**: Automatically refresh tokens when API calls fail
- **Request Queuing**: Failed requests are queued during token refresh
- **Automatic Retry**: Requests are retried after successful token refresh
- **App State Awareness**: Check tokens when app becomes active
- **Efficient**: Only refresh when actually needed

### Route Protection

- Unauthenticated users redirected to login
- Authenticated users redirected to home
- Loading states during authentication checks

### Logout

- Invalidates tokens on the server
- Clears local storage
- Redirects to login

## API Endpoints

The frontend communicates with these backend endpoints:

- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `POST /auth/refresh` - Token refresh

## How Event-Driven Token Refresh Works

### 1. **API Call Fails with 401**

```typescript
// User makes an API call
const userProfile = await apiService.get('/user/profile');
// If token is expired, API service automatically:
// 1. Detects 401 error
// 2. Attempts token refresh
// 3. Retries original request
// 4. User never knows it happened!
```

### 2. **Request Queuing**

```typescript
// If multiple requests fail simultaneously:
// - First request triggers token refresh
// - Other requests are queued
// - After refresh, all queued requests are retried
// - No duplicate refresh attempts
```

### 3. **App State Awareness**

```typescript
// When user returns to app:
// - App state changes to 'active'
// - Check if authentication is still valid
// - Refresh user data if needed
```

## Usage

### Using the Auth Context

```typescript
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, login, logout } = useAuth();

  // Check if user is authenticated
  if (isAuthenticated) {
    return <Text>Welcome, {user?.username}!</Text>;
  }

  return <Text>Please log in</Text>;
}
```

### Making Authenticated API Calls

```typescript
import { apiService } from '../services/api';

// The API service automatically handles token refresh!
const data = await apiService.get('/user/profile');
// If token expires, it's automatically refreshed and retried
```

### Using the useApi Hook

```typescript
import { useApi } from '../hooks/useApi';

function MyComponent() {
  const { get, post, isLoading, error } = useApi({
    onSuccess: (data) => console.log('Success:', data),
    onError: (error) => console.error('Error:', error),
  });

  const fetchData = async () => {
    const result = await get('/user/profile');
    // Token refresh is handled automatically!
  };
}
```

## Security Features

1. **Event-Driven Refresh**: Only refresh when needed, not on a timer
2. **Request Queuing**: Handle multiple simultaneous failed requests
3. **Automatic Retry**: Failed requests are retried after token refresh
4. **App State Awareness**: Check authentication when app becomes active
5. **Error Handling**: Graceful handling of authentication failures
6. **Route Protection**: Prevents unauthorized access to protected routes
7. **Logout Cleanup**: Proper cleanup of tokens and user data

## Benefits of Event-Driven Approach

### **Performance**

- ✅ No unnecessary API calls every 10 minutes
- ✅ No background processing when app is idle
- ✅ Better battery life on mobile devices
- ✅ Reduced server load

### **User Experience**

- ✅ Seamless token refresh - users never see 401 errors
- ✅ No interruptions during app usage
- ✅ Automatic retry of failed requests
- ✅ Works consistently across web and mobile

### **Reliability**

- ✅ Handles network interruptions gracefully
- ✅ Queues requests during token refresh
- ✅ Prevents race conditions
- ✅ Robust error handling

## Error Handling

The system handles various error scenarios:

- Network errors
- Invalid credentials
- Token expiration (handled automatically)
- Server errors
- Validation errors

All errors are displayed to the user with appropriate messages.

## Future Enhancements

Potential improvements:

- Biometric authentication
- Social login (Google, Facebook, etc.)
- Two-factor authentication
- Password reset functionality
- Remember me functionality
- Session management
- Offline support with request queuing
