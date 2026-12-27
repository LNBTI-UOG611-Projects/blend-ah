import type { AdminLoginResponse, AdminProfile } from '../types/auth'
import { apiJson } from './apiClient'

export const adminLogin = (email: string, password: string) =>
  apiJson<AdminLoginResponse>('/api/auth/admin/login', 'POST', { email, password })

export const getAdminProfile = () => apiJson<AdminProfile>('/api/admin/me')

export const adminLogout = () => apiJson<unknown>('/api/auth/logout', 'POST')
