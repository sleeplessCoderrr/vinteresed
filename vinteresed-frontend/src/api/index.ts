import axios from 'axios';
import type { AuthResponse, Pin, CreatePinDto, RegisterDto, LoginDto, UserProfile, Comment, CreateCommentDto, SavedPin } from '@/types';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  register: (data: RegisterDto) => api.post<AuthResponse>('/auth/register', data),
  login: (data: LoginDto) => api.post<AuthResponse>('/auth/login', data),
};

export interface ImageUploadResponse {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
  url: string;
}

export const imagesApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post<ImageUploadResponse>('/images/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  getUrl: (imageId: string) => `/api/images/${imageId}`,
};

export const pinsApi = {
  getAll: (userId?: string) => api.get<Pin[]>('/pins', { params: userId ? { userId } : {} }),
  getOne: (id: string) => api.get<Pin>(`/pins/${id}`),
  create: (data: CreatePinDto) => api.post<Pin>('/pins', data),
  update: (id: string, data: Partial<CreatePinDto>) => api.put<Pin>(`/pins/${id}`, data),
  delete: (id: string) => api.delete(`/pins/${id}`),
  search: (query: string) => api.get<Pin[]>('/pins/search', { params: { q: query } }),
};

export const commentsApi = {
  getAll: (pinId: string) => api.get<Comment[]>(`/pins/${pinId}/comments`),
  create: (pinId: string, data: CreateCommentDto) => api.post<Comment>(`/pins/${pinId}/comments`, data),
  delete: (commentId: string) => api.delete(`/pins/comments/${commentId}`),
};

export const savedPinsApi = {
  save: (pinId: string) => api.post<SavedPin>(`/pins/${pinId}/save`),
  unsave: (pinId: string) => api.delete(`/pins/${pinId}/save`),
  getSaved: (userId: string) => api.get<SavedPin[]>(`/pins/saved/${userId}`),
  getUserPins: (userId: string) => api.get<Pin[]>(`/pins/user/${userId}`),
  isSaved: (pinId: string) => api.get<{ saved: boolean }>(`/pins/${pinId}/is-saved`),
};


export interface UserSearchResult {
  id: string;
  email: string;
  username: string;
}

export const usersApi = {
  search: (query: string) => api.get<UserSearchResult[]>('/auth/search', { params: { q: query } }),
  getProfile: (userId: string) => api.get<UserProfile>(`/users/${userId}`),
  updateProfile: (userId: string, data: Partial<UserProfile>) => api.put<UserProfile>(`/users/${userId}`, data),
};

export default api;
