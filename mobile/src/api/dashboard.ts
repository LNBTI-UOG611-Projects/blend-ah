import { apiRequest } from './client';
import { API_URL } from '../config/api';

export type DashboardApp = {
  appId: number;
  appName: string;
  description: string;
  available: boolean;
};

export type DashboardResponse = {
  fullName: string;
  totalApps: number;
  unavailableApps: number;
  apps: DashboardApp[];
  suggestions: DashboardApp[];
};

export async function getDashboard(): Promise<DashboardResponse> {
  return apiRequest<DashboardResponse>(
    `${API_URL}/api/app-space/dashboard`
  );
}