import { ENDPOINTS } from '../config/api';
import { apiRequest } from './client';

export type DevicePlatform = 'ANDROID' | 'IOS';

export type DeviceRegistrationRequest = {
  installationId: string;
  fcmToken: string;
  devicePlatform: DevicePlatform;
};

export type DeviceTokenUpdateRequest = {
  installationId: string;
  fcmToken: string;
};

export type DeviceTokenResponse = {
  deviceId: number;
  userId: string;
  installationId: string;
  devicePlatform: DevicePlatform;
  createdAt: string;
  updatedAt: string;
};

export const registerDevice = (
  request: DeviceRegistrationRequest
) =>
  apiRequest<DeviceTokenResponse>(
    ENDPOINTS.deviceRegister,
    {
      method: 'POST',
      body: request,
    }
  );

export const updateDeviceToken = (
  request: DeviceTokenUpdateRequest
) =>
  apiRequest<DeviceTokenResponse>(
    ENDPOINTS.deviceTokenUpdate,
    {
      method: 'PATCH',
      body: request,
    }
  );

export const removeDevice = (installationId: string) =>
  apiRequest<void>(
    ENDPOINTS.deviceRemove(installationId),
    {
      method: 'DELETE',
    }
  );