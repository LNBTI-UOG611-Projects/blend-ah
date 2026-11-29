import { ENDPOINTS } from '../config/api';
import { apiRequest } from './client';
import type { LoginResponse, UserProfile } from '../types/auth';

export type { LoginResponse, UserProfile, UserRole } from '../types/auth';

export const login = (email: string, password: string) =>
  apiRequest<LoginResponse>(ENDPOINTS.login, {
    method: 'POST',
    body: { email, password },
    auth: false,
  });

export const register = (fullName: string, email: string, password: string) =>
  apiRequest(ENDPOINTS.register, {
    method: 'POST',
    body: { fullName, email, password },
    auth: false,
  });

export const logout = () => apiRequest(ENDPOINTS.logout, { method: 'POST' });

export const getMe = () => apiRequest<UserProfile>(ENDPOINTS.me);