
import { Platform } from 'react-native';

const DEFAULT_URL =
  Platform.OS === 'android'
    ? 'http://10.200.141.108:8080'
    : 'http://localhost:8080';
export const API_URL = process.env.EXPO_PUBLIC_API_URL || DEFAULT_URL;

export const ENDPOINTS = {
  health: `${API_URL}/api/health`,
  login: `${API_URL}/api/auth/login`,
  register: `${API_URL}/api/auth/register`,
  logout: `${API_URL}/api/auth/logout`,
  me: `${API_URL}/api/users/me`,
  myPhoto: `${API_URL}/api/users/me/photo`,
  deviceRegister: `${API_URL}/api/devices/register`,
  deviceTokenUpdate: `${API_URL}/api/devices/token`,
  deviceRemove: (installationId: string) =>
    `${API_URL}/api/devices/${installationId}`,
  developerRegister: `${API_URL}/api/developers/register`,
  developerMe: `${API_URL}/api/developers/me`,
};
