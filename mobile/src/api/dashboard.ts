import { API_URL } from '../config/api';

export type AppSpaceItem = {
  appId: number;
  appName: string;
  description: string;
  iconUrl: string | null;
  appUrl: string;
  status: string;
  available: boolean;
  addedAt: string;
};

export type MiniAppSuggestion = {
  appId: number;
  appName: string;
  description: string;
  iconUrl: string | null;
  appUrl: string;
  status: string;
  createdAt: string;
};

export type DashboardResponse = {
  fullName: string;
  totalApps: number;
  unavailableApps: number;
  apps: AppSpaceItem[];
  suggestions: MiniAppSuggestion[];
};

export async function getDashboard(
  userId: string
): Promise<DashboardResponse> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}/api/app-space/dashboard`, {
      method: 'GET',
      headers: {
        'X-User-Id': userId,
        'Content-Type': 'application/json',
      },
    });
  } catch {
    throw new Error('Could not connect to the server. Is the backend running?');
  }

  const text = await response.text();

  let data: any;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  if (!response.ok) {
    throw new Error(
      data?.error || data?.message || `Request failed (HTTP ${response.status})`
    );
  }

  return data as DashboardResponse;
}