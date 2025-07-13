export interface User {
  id: string;
  username: string;
  email: string;
  profilePicture?: string;
}

export interface UserComplete {
  id: string;
  username: string;
  email: string;
  profilePicture: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  cookie: string;
  refreshToken?: string; // Optional - only present for React Native
  user: User;
}

export interface RefreshResponse {
  accessToken: string;
  user: User;
}

export interface ApiError {
  message: string;
  status: number;
}
