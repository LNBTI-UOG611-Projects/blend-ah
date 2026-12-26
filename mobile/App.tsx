import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ChangePasswordScreen from './src/screens/ChangePasswordScreen';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { getApp } from '@react-native-firebase/app';
import {
  getMessaging,
  deleteToken,
  getToken,
} from '@react-native-firebase/messaging';
import { Alert } from 'react-native';
import { getInstallationId } from './src/storage/installationStorage';

type Screen = 'home' | 'profile' | 'password';

// Shows the login screen, or the logged-in screens
function Root() {
  const { status } = useAuth();
  const [screen, setScreen] = useState<Screen>('home');

  // After logging out, the next login starts on Home again
  useEffect(() => {
    if (status !== 'signedIn') setScreen('home');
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
  const testFirebase = async () => {
    try {
      const app = getApp();
      const messaging = getMessaging(app);
      const token = await getToken(messaging);

      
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
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
