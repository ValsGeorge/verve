export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  profilePicture: string;
  boardOrder?: string[];
  createdAt: Date;
  updatedAt: Date;
}
