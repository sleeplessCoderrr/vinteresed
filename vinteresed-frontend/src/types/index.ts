export interface User {
  id: string;
  email: string;
  username: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface UserProfile {
  id: string;
  userId: string;
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Pin {
  id: string;
  title: string;
  content?: string;
  imageUrl: string;
  userId: string;
  createdAt: string;
}

export interface CreatePinDto {
  title: string;
  content?: string;
  imageUrl: string;
}

export interface RegisterDto {
  email: string;
  username: string;
  password: string;
}

export interface LoginDto {
  email: string;
  password: string;
}
