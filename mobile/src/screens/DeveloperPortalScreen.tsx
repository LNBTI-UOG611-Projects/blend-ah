
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  DeveloperProfile,
  getMyDeveloperProfile,
} from '../api/developers';

type Props = {
  onBack: () => void;
};

export default function DeveloperPortalScreen({ onBack }: Props) {
  const [profile, setProfile] = useState<DeveloperProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError('');

      const result = await getMyDeveloperProfile();
      setProfile(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load developer profile.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const statusColor =
    profile?.status === 'APPROVED'
      ? '#16A34A'
      : profile?.status === 'REJECTED'
        ? '#DC2626'
        : '#D97706';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={onBack}>
        <Text style={styles.back}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.heading}>Developer Portal</Text>
      <Text style={styles.subtitle}>
        Manage your developer account.
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color={C.primary} />
      ) : error ? (
        <View style={styles.card}>
          <Text style={styles.error}>{error}</Text>
          <TouchableOpacity style={styles.button} onPress={loadProfile}>
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : profile ? (
        <>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Welcome, {profile.fullName}</Text>
            <Text style={styles.email}>{profile.email}</Text>

            <View style={styles.statusRow}>
              <Text style={styles.label}>Developer Status</Text>
              <Text style={[styles.status, { color: statusColor }]}>
                {profile.status}
              </Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Developer Profile</Text>

            <Detail label="Developer Type" value={profile.developerType} />
            <Detail label="Contact Number" value={profile.contactNumber} />
            <Detail label="Country" value={profile.country} />
            <Detail label="Address" value={profile.address} />
            <Detail
              label="Organization"
              value={profile.organizationName || 'Not applicable'}
            />
            <Detail
              label="Portfolio"
              value={profile.portfolioUrl || 'Not provided'}
            />

            {profile.rejectionReason ? (
              <Detail label="Rejection Reason" value={profile.rejectionReason} />
            ) : null}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>My Applications</Text>
            <Text style={styles.description}>
              Application management will be available after the application
              submission module is implemented.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Submission History</Text>
            <Text style={styles.description}>
              Your submission history will appear here once the backend
              submission module is available.
            </Text>
          </View>

          <TouchableOpacity style={styles.button} onPress={loadProfile}>
            <Text style={styles.buttonText}>Refresh Profile</Text>
          </TouchableOpacity>
        </>
      ) : null}
    </ScrollView>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detail}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const C = {
  primary: '#4F46E5',
  background: '#F5F3FF',
  surface: '#FFFFFF',
  border: '#E9E7F5',
  text: '#111827',
  secondary: '#4B5563',
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  content: { padding: 24 },
  back: { color: C.primary, fontSize: 15, fontWeight: '600', marginBottom: 20 },
  heading: { fontSize: 26, fontWeight: '700', color: C.text },
  subtitle: { fontSize: 14, color: C.secondary, marginTop: 6, marginBottom: 24 },
  card: {
    backgroundColor: C.surface,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: C.text, marginBottom: 10 },
  email: { fontSize: 13, color: C.secondary, marginBottom: 16 },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingTop: 14,
  },
  status: { fontSize: 14, fontWeight: '700' },
  detail: { marginTop: 12 },
  label: { fontSize: 12, color: C.secondary },
  value: { fontSize: 14, color: C.text, fontWeight: '500', marginTop: 4 },
  description: { fontSize: 14, color: C.secondary, lineHeight: 21 },
  error: { color: '#DC2626', marginBottom: 16 },
  button: {
    backgroundColor: C.primary,
    padding: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
});
