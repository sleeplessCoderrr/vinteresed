import axios from 'axios';
import type { AuthResponse, Pin, CreatePinDto, RegisterDto, LoginDto, UserProfile } from '@/types';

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

export const pinsApi = {
  getAll: (userId?: string) => api.get<Pin[]>('/pins', { params: userId ? { userId } : {} }),
  getOne: (id: string) => api.get<Pin>(`/pins/${id}`),
  create: (data: CreatePinDto) => api.post<Pin>('/pins', data),
  update: (id: string, data: Partial<CreatePinDto>) => api.put<Pin>(`/pins/${id}`, data),
  delete: (id: string) => api.delete(`/pins/${id}`),
};

export const usersApi = {
  search: (query?: string) => api.get<UserProfile[]>('/users', { params: query ? { search: query } : {} }),
  getProfile: (userId: string) => api.get<UserProfile>(`/users/${userId}`),
  updateProfile: (userId: string, data: Partial<UserProfile>) => api.put<UserProfile>(`/users/${userId}`, data),
};

export default api;
