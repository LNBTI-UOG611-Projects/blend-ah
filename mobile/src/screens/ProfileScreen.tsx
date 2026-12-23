
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { updateProfile, uploadProfilePhoto } from '../api/users';
import Avatar from '../components/Avatar';
import { pickProfilePhoto, PhotoSource } from '../utils/pickProfilePhoto';

type Props = {
  onBack: () => void;
  onBecomeDeveloper: () => void;
};

export default function ProfileScreen({
  onBack,
  onBecomeDeveloper,
}: Props) {
  const { user, refreshUser } = useAuth();

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (editing) {
        setEditing(false);
      } else {
        onBack();
      }
      return true;
    });

    return () => sub.remove();
  }, [editing, onBack]);

  if (!user) return null;

  const startEditing = () => {
    setFullName(user.fullName);
    setImageUrl(user.profileImageUrl ?? '');
    setError('');
    setEditing(true);
  };

  const validate = () => {
    const name = fullName.trim();

    if (!name) return 'Please enter your full name.';
    if (name.length > 255) return 'Full name is too long.';

    const url = imageUrl.trim();

    if (url && !/^https?:\/\/\S+$/i.test(url)) {
      return 'Photo URL must start with http:// or https://';
    }

    if (url.length > 500) return 'Photo URL is too long.';

    return '';
  };

  const save = async () => {
    const problem = validate();

    if (problem) {
      setError(problem);
      return;
    }

    setError('');
    setSaving(true);

    try {
      await updateProfile(fullName.trim(), imageUrl.trim() || null);
      await refreshUser();
      setEditing(false);
      Alert.alert('Saved', 'Your profile has been updated.');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const uploadFrom = async (source: PhotoSource) => {
    setError('');

    try {
      const uri = await pickProfilePhoto(source);

      if (!uri) return;

      setUploading(true);
      await uploadProfilePhoto(uri);
      await refreshUser();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = async () => {
    setError('');
    setUploading(true);

    try {
      await updateProfile(user.fullName, null);
      await refreshUser();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  };

  const changePhoto = () => {
    if (Platform.OS === 'web') {
      uploadFrom('library');
      return;
    }

    const buttons: {
      text: string;
      style?: 'cancel' | 'destructive';
      onPress?: () => void;
    }[] = [
      {
        text: 'Choose from gallery',
        onPress: () => uploadFrom('library'),
      },
      {
        text: 'Take a photo',
        onPress: () => uploadFrom('camera'),
      },
    ];

    if (user.profileImageUrl) {
      buttons.push({
        text: 'Remove photo',
        style: 'destructive',
        onPress: removePhoto,
      });
    }

    buttons.push({ text: 'Cancel', style: 'cancel' });

    Alert.alert('Profile photo', undefined, buttons);
  };

  const busy = saving || uploading;

  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '—';

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={onBack}
            disabled={busy}
            hitSlop={12}
          >
            <Text style={styles.backText}>‹ Back</Text>
          </TouchableOpacity>

          <Text style={styles.title}>My Profile</Text>

          <View style={{ width: 50 }} />
        </View>

        <View style={styles.headerCard}>
          <TouchableOpacity
            onPress={changePhoto}
            disabled={busy || editing}
            activeOpacity={0.8}
          >
            <Avatar
              name={editing ? fullName || user.fullName : user.fullName}
              imageUrl={
                editing
                  ? imageUrl.trim() || null
                  : user.profileImageUrl
              }
              size={96}
            />

            {uploading && (
              <View style={styles.avatarOverlay}>
                <ActivityIndicator color="#FFF" />
              </View>
            )}
          </TouchableOpacity>

          {!editing && (
            <>
              <TouchableOpacity
                onPress={changePhoto}
                disabled={busy}
                hitSlop={8}
              >
                <Text style={styles.changePhotoText}>
                  {uploading ? 'Uploading…' : 'Change photo'}
                </Text>
              </TouchableOpacity>

              <Text style={styles.name}>{user.fullName}</Text>

              <View
                style={[
                  styles.badge,
                  user.role === 'ADMIN' && styles.badgeAdmin,
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    user.role === 'ADMIN' && styles.badgeTextAdmin,
                  ]}
                >
                  {user.role === 'ADMIN' ? 'Admin' : 'User'}
                </Text>
              </View>
            </>
          )}
        </View>

        {!editing && !!error && (
          <Text style={styles.errorText}>{error}</Text>
        )}

        {!editing ? (
          <>
            <View style={styles.card}>
              <Row label="Full name" value={user.fullName} />
              <Row label="Email" value={user.email} />
              <Row
                label="Account type"
                value={
                  user.role === 'ADMIN'
                    ? 'Administrator'
                    : 'Normal user'
                }
              />
              <Row label="Member since" value={memberSince} last />
            </View>

            <TouchableOpacity
              style={[styles.primaryButton, busy && styles.disabled]}
              onPress={startEditing}
              disabled={busy}
            >
              <Text style={styles.primaryButtonText}>Edit Profile</Text>
            </TouchableOpacity>

            {user.role !== 'ADMIN' && (
              <View style={styles.developerCard}>
                <Text style={styles.developerTitle}>
                  Become a Developer
                </Text>

                <Text style={styles.developerDescription}>
                  Have an amazing mini-app idea? Register as an
                  individual developer or company and apply to
                  publish your mini-apps on Blend-Ah.
                </Text>

                <TouchableOpacity
                  style={styles.developerButton}
                  onPress={onBecomeDeveloper}
                  disabled={busy}
                >
                  <Text style={styles.developerButtonText}>
                    Register as Developer →
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.label}>Full name</Text>

              <TextInput
                style={styles.input}
                value={fullName}
                onChangeText={setFullName}
                placeholder="Your full name"
                placeholderTextColor={C.muted}
                editable={!saving}
              />

              <Text style={styles.label}>
                Profile photo URL (optional)
              </Text>

              <TextInput
                style={styles.input}
                value={imageUrl}
                onChangeText={setImageUrl}
                placeholder="https://example.com/photo.jpg"
                placeholderTextColor={C.muted}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                editable={!saving}
              />

              <Text style={styles.hint}>
                Leave empty to remove your photo.
              </Text>

              <Text style={styles.label}>Email</Text>

              <View style={[styles.input, styles.inputDisabled]}>
                <Text style={styles.disabledText}>{user.email}</Text>
              </View>

              <Text style={styles.hint}>
                Your email address can't be changed.
              </Text>
            </View>

            {!!error && (
              <Text style={styles.errorText}>{error}</Text>
            )}

            <TouchableOpacity
              style={[styles.primaryButton, saving && styles.disabled]}
              onPress={save}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  Save Changes
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => setEditing(false)}
              disabled={saving}
            >
              <Text style={styles.secondaryButtonText}>Cancel</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Row({
  label,
  value,
  last,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const C = {
  primary: '#4F46E5',
  primaryDark: '#3730A3',
  bg: '#F5F3FF',
  surface: '#FFFFFF',
  border: '#E9E7F5',
  text: '#111827',
  muted: '#9CA3AF',
  error: '#DC2626',
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  content: { padding: 24, paddingBottom: 40 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  backText: {
    fontSize: 16,
    color: C.primary,
    fontWeight: '600',
    width: 50,
  },
  title: { fontSize: 18, fontWeight: '700', color: C.text },
  headerCard: { alignItems: 'center', marginBottom: 20 },
  avatarOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 48,
    backgroundColor: 'rgba(17, 24, 39, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  changePhotoText: {
    marginTop: 10,
    fontSize: 14,
    color: C.primary,
    fontWeight: '600',
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: C.text,
    marginTop: 12,
  },
  badge: {
    marginTop: 8,
    backgroundColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  badgeAdmin: { backgroundColor: C.primaryDark },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: C.primaryDark,
  },
  badgeTextAdmin: { color: '#FFF' },
  card: {
    backgroundColor: C.surface,
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 20,
  },
  row: { paddingVertical: 14 },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  rowLabel: {
    fontSize: 12,
    color: C.muted,
    fontWeight: '600',
    marginBottom: 4,
  },
  rowValue: { fontSize: 15, color: C.text },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 7,
    marginTop: 14,
  },
  input: {
    height: 50,
    backgroundColor: C.surface,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 15,
    color: C.text,
    borderWidth: 1.5,
    borderColor: C.border,
    justifyContent: 'center',
  },
  inputDisabled: { backgroundColor: '#F3F4F6' },
  disabledText: { fontSize: 15, color: C.muted },
  hint: {
    fontSize: 12,
    color: C.muted,
    marginTop: 6,
    marginBottom: 4,
  },
  errorText: {
    color: C.error,
    fontSize: 13,
    marginBottom: 14,
  },
  primaryButton: {
    height: 52,
    backgroundColor: C.primary,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
  secondaryButton: {
    height: 52,
    borderWidth: 1.5,
    borderColor: C.primary,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: C.surface,
    marginTop: 12,
  },
  secondaryButtonText: {
    color: C.primaryDark,
    fontSize: 15,
    fontWeight: '600',
  },
  disabled: { opacity: 0.6 },
  developerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#C7D2FE',
    padding: 18,
    marginTop: 18,
  },
  developerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: C.primaryDark,
  },
  developerDescription: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 16,
  },
  developerButton: {
    minHeight: 48,
    backgroundColor: C.primary,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  developerButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
