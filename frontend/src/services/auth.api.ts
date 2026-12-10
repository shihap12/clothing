import { api, apiRequest } from '@/lib/apiClient';
import type { AuthResponse, User } from '@/types/user';

export const authApi = {
  login: (email: string, password: string) => api.post<AuthResponse>('/auth/login', { email, password }),
  register: (data: { name: string; email: string; phone?: string; password: string }) => api.post<AuthResponse>('/auth/register', data),
  refresh: () => apiRequest<AuthResponse>('/auth/refresh', { method: 'POST', body: {}, skipRefresh: true }),
  logout: () => apiRequest<void>('/auth/logout', { method: 'POST', body: {}, skipRefresh: true }),
  me: () => api.get<{ user: User }>('/auth/me'),
  updateProfile: (data: { name: string; phone: string | null }) => api.put<{ user: User }>('/auth/me', data),
  changePassword: (currentPassword: string, newPassword: string) => api.post('/auth/change-password', { currentPassword, newPassword }),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, password: string) => api.post('/auth/reset-password', { token, password }),
};
