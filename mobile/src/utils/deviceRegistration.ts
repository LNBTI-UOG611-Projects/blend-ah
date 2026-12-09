import { Platform } from 'react-native';
import { getApp } from '@react-native-firebase/app';
import {
  getMessaging,
  getToken,
  onTokenRefresh,
} from '@react-native-firebase/messaging';

import { getInstallationId } from '../storage/installationStorage';

import {
  registerDevice,
  updateDeviceToken,
  removeDevice,
} from '../api/devices';

let pendingOperation: Promise<void> = Promise.resolve();
let unsubscribeRefresh: (() => void) | null = null;
let deviceSessionActive = false;

function isSupportedPlatform(): boolean {
  return Platform.OS === 'android' || Platform.OS === 'ios';
}

function queueOperation(
  operation: () => Promise<void>
): Promise<void> {
  const next = pendingOperation.then(operation);

  pendingOperation = next.catch(() => {});

  return next;
}

export function registerCurrentDevice(): Promise<void> {
  if (!isSupportedPlatform()) {
    return Promise.resolve();
  }

  deviceSessionActive = true;

  return queueOperation(async () => {
    if (!deviceSessionActive) return;

    const installationId = await getInstallationId();
    const messaging = getMessaging(getApp());
    const fcmToken = await getToken(messaging);

    if (!deviceSessionActive) return;

    await registerDevice({
      installationId,
      fcmToken,
      devicePlatform:
        Platform.OS === 'android' ? 'ANDROID' : 'IOS',
    });

    console.log('Device registered successfully');
  });
}

export function stopTokenRefresh(): void {
  deviceSessionActive = false;

  unsubscribeRefresh?.();
  unsubscribeRefresh = null;
}

export function listenForTokenRefresh(): () => void {
  if (!isSupportedPlatform()) {
    return () => {};
  }

  unsubscribeRefresh?.();

  const messaging = getMessaging(getApp());

  unsubscribeRefresh = onTokenRefresh(
    messaging,
    (fcmToken) => {
      if (!deviceSessionActive) return;

      queueOperation(async () => {
        if (!deviceSessionActive) return;

        const installationId = await getInstallationId();

        if (!deviceSessionActive) return;

        await updateDeviceToken({
          installationId,
          fcmToken,
        });

        console.log('FCM token updated successfully');
      }).catch((error) => {
        console.error('FCM token update failed:', error);
      });
    }
  );

  return stopTokenRefresh;
}

export async function unregisterCurrentDevice(): Promise<void> {
  stopTokenRefresh();

  if (!isSupportedPlatform()) return;

  await queueOperation(async () => {
    const installationId = await getInstallationId();

    await removeDevice(installationId);

    console.log('Device removed successfully');
  });
}