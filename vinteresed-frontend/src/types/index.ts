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

export interface Comment {
  id: string;
  text: string;
  userId: string;
  username: string;
  pinId: string;
  createdAt: string;
}

export interface Pin {
  id: string;
  title: string;
  content?: string;
  imageUrl?: string;
  imageId?: string;
  userId: string;
  createdAt: string;
  comments?: Comment[];
}

export interface SavedPin {
  id: string;
  userId: string;
  pinId: string;
  createdAt: string;
  pin?: Pin;
}

export interface CreatePinDto {
  title: string;
  content?: string;
  imageUrl?: string;
  imageId?: string;
}

export interface CreateCommentDto {
  text: string;
  username: string;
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
