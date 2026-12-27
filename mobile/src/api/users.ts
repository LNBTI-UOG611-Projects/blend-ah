import { Platform } from 'react-native';
import { ENDPOINTS } from '../config/api';
import { apiRequest } from './client';
import type { LoginResponse, UserProfile } from '../types/auth';

/** PUT /api/users/me - pass null (or empty) as profileImageUrl to remove the photo */
export const updateProfile = (fullName: string, profileImageUrl: string | null) =>
  apiRequest<UserProfile>(ENDPOINTS.me, {
    method: 'PUT',
    body: { fullName, profileImageUrl },
  });

/** POST /api/users/me/photo - uploads a JPEG from the phone (local file uri) */
export async function uploadProfilePhoto(fileUri: string): Promise<UserProfile> {
  const form = new FormData();
  if (Platform.OS === 'web') {
    // Web (development only): turn the picked image into a Blob
    const blob = await (await fetch(fileUri)).blob();
    form.append('file', blob, 'profile.jpg');
  } else {
    // React Native sends a local file like this
    form.append('file', { uri: fileUri, name: 'profile.jpg', type: 'image/jpeg' } as any);
  }
  return apiRequest<UserProfile>(ENDPOINTS.myPhoto, { method: 'POST', form });

  
}

/** PUT /api/users/me/password - returns a NEW token (old tokens stop working) */
export const changePassword = (currentPassword: string, newPassword: string) =>
  apiRequest<LoginResponse>(ENDPOINTS.myPassword, {
    method: 'PUT',
    body: { currentPassword, newPassword },
  });