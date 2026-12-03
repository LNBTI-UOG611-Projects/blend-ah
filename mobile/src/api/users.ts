import { ENDPOINTS } from '../config/api';
import { apiRequest } from './client';
import type { UserProfile } from '../types/auth';

/** PUT /api/users/me - pass null (or empty) as profileImageUrl to remove the photo */
export const updateProfile = (fullName: string, profileImageUrl: string | null) =>
  apiRequest<UserProfile>(ENDPOINTS.me, {
    method: 'PUT',
    body: { fullName, profileImageUrl },
  });
