import { apiClient } from '@/lib/api-client';
import { type RegisterInput, type LoginInput } from 'shared';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  plan: string;
  isEmailVerified: boolean;
  avatarUrl: string | null;
}

export interface LoginResponse {
  data: { user: AuthUser };
}

export interface RegisterResponse {
  data: { user: AuthUser };
  message: string;
}

// API calls
export const authApi = {
  register: (data: RegisterInput) => apiClient.post<RegisterResponse>('/auth/register', data),
  login: (data: LoginInput) => apiClient.post<LoginResponse>('/auth/login', data),
  logout: () => apiClient.post('/auth/logout'),
  refreshToken: () => apiClient.post<{ data: { accessToken: string } }>('/auth/refresh'),
  getMe: () => apiClient.get<{ data: { user: AuthUser } }>('/auth/me'),
  forgotPassword: (email: string) =>
    apiClient.post<{ message: string }>('/auth/forgot-password', { email }),
  resetPassword: (token: string, newPassword: string) =>
    apiClient.post<{ message: string }>('/auth/reset-password', { token, newPassword }),
  verifyEmail: (token: string) => apiClient.get('/auth/verify-email/' + token),
  resendVerificationEmail: (email: string) =>
    apiClient.post<{ message: string }>('/auth/resend-verification-email', { email }),
  changePassword: (currentPassword: string, newPassword: string) =>
    apiClient.post<{ message: string }>('/auth/change-password', { currentPassword, newPassword }),
  oauthExchange: (code: string) => apiClient.get('/auth/oauth/exchange?code=' + code),
  googleLogin: () => apiClient.get('/auth/google'),
};
