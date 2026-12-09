import { apiRequest } from './client';
import { API_URL } from '../config/api';

export type MiniApp = {
  appId: number;
  appName: string;
  description: string;
  iconUrl: string | null;
  appUrl: string | null;
  status: string;
  createdAt: string | null;
};

export async function getMiniApps(search?: string): Promise<MiniApp[]> {
  const query = search
    ? `?search=${encodeURIComponent(search)}`
    : '';

  return apiRequest<MiniApp[]>(
    `${API_URL}/api/store/apps${query}`
  );
}