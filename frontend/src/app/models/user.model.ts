export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  profilePicture: string;
}

export interface UpdateUserBody {
  username?: string;
  email?: string;
  currentPassword?: string;
  password?: string;
  confirmPassword?: string;
}
