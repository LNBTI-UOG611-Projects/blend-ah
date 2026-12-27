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
import { changePassword } from '../api/users';
import { useAuth } from '../context/AuthContext';

type Props = {
  onBack: () => void;
};

export default function ChangePasswordScreen({ onBack }: Props) {
  const { replaceToken } = useAuth();

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Android back button goes back to Profile
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!saving) onBack();
      return true;
    });
    return () => sub.remove();
  }, [saving, onBack]);

  // Same rules as the backend
  const validate = () => {
    if (!current || !next || !confirm) return 'Please fill in all three fields.';
    if (next.length < 8) return 'New password must be at least 8 characters.';
    if (next.length > 72) return 'New password must be 72 characters or less.';
    if (next !== confirm) return 'New passwords do not match.';
    if (next === current) return 'New password must be different from the current password.';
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
      const res = await changePassword(current, next);
      await replaceToken(res.accessToken);
      Alert.alert('Password changed', 'Your password was updated. Other devices have been logged out.');
      onBack();
    } catch (e: any) {
      setError(e.message);
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.topBar}>
          <TouchableOpacity onPress={onBack} disabled={saving} hitSlop={12}>
            <Text style={styles.backText}>‹ Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Change Password</Text>
          <View style={{ width: 50 }} />
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Current password</Text>
          <TextInput
            style={styles.input}
            value={current}
            onChangeText={setCurrent}
            secureTextEntry={!showPasswords}
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="password"
            editable={!saving}
          />

          <Text style={styles.label}>New password</Text>
          <TextInput
            style={styles.input}
            value={next}
            onChangeText={setNext}
            secureTextEntry={!showPasswords}
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="newPassword"
            editable={!saving}
          />
          <Text style={styles.hint}>At least 8 characters.</Text>

          <Text style={styles.label}>Confirm new password</Text>
          <TextInput
            style={styles.input}
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry={!showPasswords}
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="newPassword"
            editable={!saving}
          />

          <TouchableOpacity onPress={() => setShowPasswords(s => !s)} hitSlop={8}>
            <Text style={styles.toggleText}>{showPasswords ? 'Hide passwords' : 'Show passwords'}</Text>
          </TouchableOpacity>
        </View>

        {!!error && <Text style={styles.errorText}>{error}</Text>}

        <TouchableOpacity
          style={[styles.primaryButton, saving && styles.disabled]}
          onPress={save}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.primaryButtonText}>Update Password</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryButton} onPress={onBack} disabled={saving}>
          <Text style={styles.secondaryButtonText}>Cancel</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// Colours from the Blend-ah design system (same as ProfileScreen)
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
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  backText: { fontSize: 16, color: C.primary, fontWeight: '600', width: 50 },
  title: { fontSize: 18, fontWeight: '700', color: C.text },
  card: {
    backgroundColor: C.surface,
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingTop: 4,
    paddingBottom: 16,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 20,
  },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 7, marginTop: 14 },
  input: {
    height: 50,
    backgroundColor: C.surface,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 15,
    color: C.text,
    borderWidth: 1.5,
    borderColor: C.border,
  },
  hint: { fontSize: 12, color: C.muted, marginTop: 6 },
  toggleText: { marginTop: 16, fontSize: 14, color: C.primary, fontWeight: '600' },
  errorText: { color: C.error, fontSize: 13, marginBottom: 14 },
  primaryButton: {
    height: 52,
    backgroundColor: C.primary,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonText: { color: '#FFF', fontSize: 15, fontWeight: '600' },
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
  secondaryButtonText: { color: C.primaryDark, fontSize: 15, fontWeight: '600' },
  disabled: { opacity: 0.6 },
});