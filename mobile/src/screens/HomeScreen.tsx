import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function HomeScreen() {
  const { user, signOut } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const doLogout = async () => {
    setLoggingOut(true);
    await signOut(); // App.tsx switches back to the login screen
  };

  const confirmLogout = () => {
    if (Platform.OS === 'web') {
      doLogout();
      return;
    }
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: doLogout },
    ]);
  };

  if (!user) return null;

  const initial = user.fullName.trim().charAt(0).toUpperCase() || '?';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.hello}>Hi, {user.fullName} 👋</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>
        {user.role === 'ADMIN' && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Admin</Text>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Your App Space</Text>
        <Text style={styles.cardText}>Your mini-apps will appear here.</Text>
      </View>

      <TouchableOpacity
        style={[styles.logoutButton, loggingOut && styles.disabled]}
        onPress={confirmLogout}
        disabled={loggingOut}
      >
        {loggingOut ? (
          <ActivityIndicator color={C.error} />
        ) : (
          <Text style={styles.logoutText}>Log Out</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

// Colours from the Blend-ah design system (same as AuthScreen)
const C = {
  primary: '#4F46E5',
  primaryDark: '#3730A3',
  bg: '#F5F3FF',
  surface: '#FFFFFF',
  border: '#E9E7F5',
  text: '#111827',
  text2: '#4B5563',
  error: '#DC2626',
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  content: { padding: 24 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: C.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  avatarText: { color: '#FFF', fontSize: 22, fontWeight: '700' },
  hello: { fontSize: 20, fontWeight: '700', color: C.text },
  email: { fontSize: 13, color: C.text2, marginTop: 2 },
  badge: { backgroundColor: C.primaryDark, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { color: '#FFF', fontSize: 12, fontWeight: '600' },
  card: {
    backgroundColor: C.surface,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 24,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: C.text, marginBottom: 6 },
  cardText: { fontSize: 14, color: C.text2 },
  logoutButton: {
    height: 52,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: C.error,
    backgroundColor: C.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutText: { color: C.error, fontSize: 15, fontWeight: '600' },
  disabled: { opacity: 0.6 },
});