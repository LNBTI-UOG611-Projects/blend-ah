import { Platform } from 'react-native';
import { getApp } from '@react-native-firebase/app';
import { getMessaging, getToken, onTokenRefresh, } from '@react-native-firebase/messaging';
import { getInstallationId } from '../storage/installationStorage';
import { registerDevice, updateDeviceToken, } from '../api/devices';


export async function registerCurrentDevice(): Promise<void> {
  if (Platform.OS !== 'android' && Platform.OS !== 'ios') {
    return;
  }

  const installationId = await getInstallationId();

  const messaging = getMessaging(getApp());
  const fcmToken = await getToken(messaging);

  await registerDevice({
    installationId,
    fcmToken,
    devicePlatform: Platform.OS === 'android' ? 'ANDROID' : 'IOS',
  });

  console.log('Device registered successfully');
}

export function listenForTokenRefresh(): () => void {
  if (Platform.OS !== 'android' && Platform.OS !== 'ios') {
    return () => {};
  }

  const messaging = getMessaging(getApp());

  return onTokenRefresh(messaging, async (fcmToken) => {
    try {
      const installationId = await getInstallationId();

      await updateDeviceToken({
        installationId,
        fcmToken,
      });

      console.log('FCM token updated successfully');
    } catch (error) {
      console.error('FCM token update failed:', error);
    }
  });
}