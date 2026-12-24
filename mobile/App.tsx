
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import DeveloperRegistrationScreen from './src/screens/DeveloperRegistrationScreen';
import DeveloperPortalScreen from './src/screens/DeveloperPortalScreen';

import { AuthProvider, useAuth } from './src/context/AuthContext';

import { getApp } from '@react-native-firebase/app';
import { getMessaging, getToken } from '@react-native-firebase/messaging';

type Screen =
  | 'home'
  | 'profile'
  | 'developerRegistration'
  | 'developerPortal';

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

  if (screen === 'developerRegistration') {
    return (
      <DeveloperRegistrationScreen
        onBack={() => setScreen('profile')}
        onRegistered={() => setScreen('developerPortal')}
      />
    );
  }

  if (screen === 'developerPortal') {
    return (
      <DeveloperPortalScreen
        onBack={() => setScreen('profile')}
      />
    );
  }

  if (screen === 'profile') {
    return (
      <ProfileScreen
        onBack={() => setScreen('home')}
        onBecomeDeveloper={() => setScreen('developerRegistration')}
      />
    );
  }

  return (
    <HomeScreen
      onOpenProfile={() => setScreen('profile')}
    />
  );
}

export default function App() {
  useEffect(() => {
    const testFirebase = async () => {
      try {
        const app = getApp();
        const messaging = getMessaging(app);
        await getToken(messaging);
      } catch (error) {
        Alert.alert('Firebase Error', String(error));
      }
    };

    testFirebase();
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
