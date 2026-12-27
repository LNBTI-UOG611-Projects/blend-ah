
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import { getApp } from '@react-native-firebase/app';
import {
  getMessaging,
  onMessage,
} from '@react-native-firebase/messaging';

import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ChangePasswordScreen from './src/screens/ChangePasswordScreen';
import { AuthProvider, useAuth } from './src/context/AuthContext';

type Screen = 'home' | 'profile' | 'password';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function Root() {
  const { status } = useAuth();
  const [screen, setScreen] = useState<Screen>('home');

  useEffect(() => {
    if (status !== 'signedIn') {
      setScreen('home');
    }
  }, [status]);

  if (status === 'loading') {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  if (status !== 'signedIn') {
    return <AuthScreen />;
  }

  if (screen === 'password') {
    return <ChangePasswordScreen onBack={() => setScreen('profile')} />;
  }

  if (screen === 'profile') {
    return (
      <ProfileScreen
        onBack={() => setScreen('home')}
        onChangePassword={() => setScreen('password')}
      />
    );
  }

  return <HomeScreen onOpenProfile={() => setScreen('profile')} />;
}

export default function App() {
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    async function setupNotifications() {
      try {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'General notifications',
          importance: Notifications.AndroidImportance.MAX,
          
        });

        const messaging = getMessaging(getApp());

        unsubscribe = onMessage(messaging, async remoteMessage => {
          const title =
            remoteMessage.notification?.title ??
            'Blend-ah notification';

          const body =
            remoteMessage.notification?.body ??
            '';

          await Notifications.scheduleNotificationAsync({
            content: {
              title,
              body,
              sound: true,
              data: remoteMessage.data ?? {},
            },
            trigger: null,
          });

          console.log('Foreground notification displayed');
        });
      } catch (error) {
        console.error('Foreground notification setup failed:', error);
      }
    }

    setupNotifications();

    return () => {
      unsubscribe?.();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <SafeAreaView style={styles.container}>
          <StatusBar style="dark" />
          <Root />
        </SafeAreaView>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FE',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
