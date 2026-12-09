import { apiRequest } from './client';
import { API_URL } from '../config/api';

export type AppSpaceItem = {
  appId: number;
  appName: string;
  description: string;
  iconUrl: string | null;
  appUrl: string | null;
  status: string;
  available: boolean;
  addedAt: string | null;
};

// Get apps belonging to the logged-in user
export const getMyApps = () =>
  apiRequest<AppSpaceItem[]>(`${API_URL}/api/app-space`);

// Add an app to the user's App Space
export const addAppToSpace = (appId: number) =>
  apiRequest<AppSpaceItem>(`${API_URL}/api/app-space/${appId}`, {
    method: 'POST',
  });

// Remove an app from the user's App Space
export const removeAppFromSpace = (appId: number) =>
  apiRequest<void>(`${API_URL}/api/app-space/${appId}`, {
    method: 'DELETE',
  });