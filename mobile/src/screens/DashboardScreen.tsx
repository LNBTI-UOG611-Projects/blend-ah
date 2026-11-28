import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { getDashboard, DashboardResponse } from '../api/dashboard';

type Props = NativeStackScreenProps<RootStackParamList, 'Dashboard'>;

export default function DashboardScreen({ route }: Props) {
  const { userId, fullName } = route.params;

  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await getDashboard(userId);
      setDashboard(data);
    } catch (error) {
      Alert.alert(
        'Dashboard Error',
        error instanceof Error ? error.message : 'Something went wrong.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [userId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading your dashboard...</Text>
      </View>
    );
  }

  if (!dashboard) {
    return (
      <View style={styles.center}>
        <Text>Could not load your dashboard.</Text>
        <TouchableOpacity style={styles.button} onPress={loadDashboard}>
          <Text style={styles.buttonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcome}>Welcome back,</Text>
        <Text style={styles.name}>
          {dashboard.fullName || fullName} 👋
        </Text>
        <Text style={styles.subtitle}>
          Here's an overview of your App Space.
        </Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{dashboard.totalApps}</Text>
          <Text style={styles.statLabel}>Total Apps</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {dashboard.unavailableApps}
          </Text>
          <Text style={styles.statLabel}>Unavailable Apps</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>My Apps</Text>

      {dashboard.apps.length === 0 ? (
        <Text style={styles.emptyText}>
          You haven't added any apps to your App Space yet.
        </Text>
      ) : (
        dashboard.apps.map((app) => (
          <View key={app.appId} style={styles.appCard}>
            <Text style={styles.appName}>{app.appName}</Text>
            <Text style={styles.description}>{app.description}</Text>
            <Text style={styles.status}>
              Status: {app.available ? 'Available' : 'Unavailable'}
            </Text>
          </View>
        ))
      )}

      <Text style={styles.sectionTitle}>Suggested Apps</Text>

      {dashboard.suggestions.length === 0 ? (
        <Text style={styles.emptyText}>No suggestions available.</Text>
      ) : (
        dashboard.suggestions.map((app) => (
          <View key={app.appId} style={styles.appCard}>
            <Text style={styles.appName}>{app.appName}</Text>
            <Text style={styles.description}>{app.description}</Text>
          </View>
        ))
      )}

      <TouchableOpacity style={styles.button} onPress={loadDashboard}>
        <Text style={styles.buttonText}>Refresh Dashboard</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FE',
    padding: 20,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FE',
  },
  loadingText: {
    marginTop: 12,
    color: '#555',
  },
  header: {
    marginTop: 20,
    marginBottom: 25,
  },
  welcome: {
    fontSize: 18,
    color: '#666',
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#20233A',
    marginTop: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#777',
    marginTop: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 25,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 14,
    elevation: 2,
  },
  statNumber: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#5146D8',
  },
  statLabel: {
    fontSize: 13,
    color: '#666',
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#20233A',
    marginBottom: 12,
    marginTop: 10,
  },
  appCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 1,
  },
  appName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#20233A',
  },
  description: {
    fontSize: 13,
    color: '#777',
    marginTop: 6,
  },
  status: {
    fontSize: 12,
    color: '#5146D8',
    marginTop: 8,
  },
  emptyText: {
    color: '#777',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#5146D8',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginVertical: 20,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});