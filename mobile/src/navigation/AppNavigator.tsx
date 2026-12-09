import React from 'react';
import {
  View,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  createBottomTabNavigator,
  BottomTabScreenProps,
} from '@react-navigation/bottom-tabs';

import AuthScreen from '../screens/AuthScreen';
import HomeScreen from '../screens/HomeScreen';
import StoreScreen from '../screens/StoreScreen';
import ProfileScreen from '../screens/ProfileScreen';

import { useAuth } from '../context/AuthContext';
import { RootStackParamList, MainTabParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function HomeTab({
  navigation,
}: BottomTabScreenProps<MainTabParamList, 'Home'>) {
  return (
    <HomeScreen
      onOpenProfile={() => navigation.navigate('Profile')}
    />
  );
}

function ProfileTab({
  navigation,
}: BottomTabScreenProps<MainTabParamList, 'Profile'>) {
  return (
    <ProfileScreen
      onBack={() => navigation.navigate('Home')}
    />
  );
}

function MainTabsNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: '#5146D8',
        tabBarInactiveTintColor: '#777777',
        tabBarStyle: {
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeTab}
        options={{
          title: 'Blend-ah',
          tabBarLabel: 'Home',
        }}
      />

      <Tab.Screen
        name="Store"
        component={StoreScreen}
        options={{
          title: 'Mini-App Store',
          tabBarLabel: 'Store',
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileTab}
        options={{
          title: 'My Profile',
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { status } = useAuth();

  if (status === 'loading') {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#5146D8" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {status === 'signedIn' ? (
          <Stack.Screen
            name="MainTabs"
            component={MainTabsNavigator}
          />
        ) : (
          <Stack.Screen
            name="Auth"
            component={AuthScreen}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FE',
  },
});