
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  registerDeveloper,
  type DeveloperType,
} from '../api/developers';

type Props = {
  onBack: () => void;
  onRegistered: () => void;
};

  export default function DeveloperRegistrationScreen({
    onBack,
    onRegistered,
  }: Props) {
  const [developerType, setDeveloperType] =
    useState<DeveloperType>('INDIVIDUAL');

  const [organizationName, setOrganizationName] = useState('');
  const [contactPersonName, setContactPersonName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [country, setCountry] = useState('Sri Lanka');
  const [address, setAddress] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (
      !contactNumber.trim() ||
      !country.trim() ||
      !address.trim() ||
      !description.trim()
    ) {
      Alert.alert('Required Fields', 'Please complete all required fields.');
      return;
    }

    if (
      developerType === 'COMPANY' &&
      (!organizationName.trim() || !contactPersonName.trim())
    ) {
      Alert.alert(
        'Required Fields',
        'Please enter the organization name and contact person name.'
      );
      return;
    }

    if (portfolioUrl.trim()) {
      try {
        const url = new URL(portfolioUrl.trim());
        if (url.protocol !== 'http:' && url.protocol !== 'https:') {
          throw new Error('Invalid protocol');
        }
      } catch {
        Alert.alert(
          'Invalid URL',
          'Please enter a valid portfolio URL starting with https:// or http://.'
        );
        return;
      }
    }

    const payload = {
      developerType,
      organizationName:
        developerType === 'COMPANY' ? organizationName.trim() : null,
      contactPersonName:
        developerType === 'COMPANY' ? contactPersonName.trim() : null,
      contactNumber: contactNumber.trim(),
      country: country.trim(),
      address: address.trim(),
      portfolioUrl: portfolioUrl.trim() || null,
      description: description.trim(),
    };

    try {
      setLoading(true);

      const response = await registerDeveloper(payload);

      Alert.alert(
  'Registration Submitted',
  response.message ||
    'Your developer application has been submitted successfully. It is now pending admin review.',
  [
    {
      text: 'OK',
      onPress: onRegistered,
    },
  ]
);
    } catch (error) {
      Alert.alert(
        'Registration Failed',
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (
    label: string,
    value: string,
    onChangeText: (text: string) => void,
    placeholder: string,
    options?: {
      multiline?: boolean;
      keyboardType?: 'default' | 'phone-pad' | 'url';
      required?: boolean;
    }
  ) => (
    <View style={styles.field}>
      <Text style={styles.label}>
        {label}
        {options?.required ? ' *' : ''}
      </Text>

      <TextInput
        style={[
          styles.input,
          options?.multiline && styles.multilineInput,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        multiline={options?.multiline}
        keyboardType={options?.keyboardType || 'default'}
        textAlignVertical={options?.multiline ? 'top' : 'center'}
        editable={!loading}
        maxLength={
          label === 'Contact Number'
            ? 30
            : label === 'Country'
              ? 100
              : label === 'Organization Name' ||
                  label === 'Contact Person Name'
                ? 255
                : undefined
        }
      />
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          disabled={loading}
        >
          <Text style={styles.backText}>← Back to Profile</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.title}>Become a Developer</Text>
          <Text style={styles.subtitle}>
            Register as an individual developer or a company to publish
            your mini-apps on Blend-Ah.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Developer Type</Text>
          <Text style={styles.helper}>
            Select the type of developer account you want to register.
          </Text>

          <View style={styles.typeContainer}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                developerType === 'INDIVIDUAL' && styles.typeButtonActive,
              ]}
              onPress={() => setDeveloperType('INDIVIDUAL')}
              disabled={loading}
            >
              <Text
                style={[
                  styles.typeTitle,
                  developerType === 'INDIVIDUAL' && styles.typeTextActive,
                ]}
              >
                Individual
              </Text>
              <Text style={styles.typeDescription}>
                Register as a person
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.typeButton,
                developerType === 'COMPANY' && styles.typeButtonActive,
              ]}
              onPress={() => setDeveloperType('COMPANY')}
              disabled={loading}
            >
              <Text
                style={[
                  styles.typeTitle,
                  developerType === 'COMPANY' && styles.typeTextActive,
                ]}
              >
                Company
              </Text>
              <Text style={styles.typeDescription}>
                Register as an organization
              </Text>
            </TouchableOpacity>
          </View>

          {developerType === 'COMPANY' && (
            <>
              {renderInput(
                'Organization Name',
                organizationName,
                setOrganizationName,
                'Enter company or organization name',
                { required: true }
              )}

              {renderInput(
                'Contact Person Name',
                contactPersonName,
                setContactPersonName,
                'Enter contact person name',
                { required: true }
              )}
            </>
          )}

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Contact Information</Text>

          {renderInput(
            'Contact Number',
            contactNumber,
            setContactNumber,
            'Enter your contact number',
            { keyboardType: 'phone-pad', required: true }
          )}

          {renderInput(
            'Country',
            country,
            setCountry,
            'Enter your country',
            { required: true }
          )}

          {renderInput(
            'Address',
            address,
            setAddress,
            'Enter your address',
            { multiline: true, required: true }
          )}

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Developer Details</Text>

          {renderInput(
            'Portfolio URL',
            portfolioUrl,
            setPortfolioUrl,
            'https://yourportfolio.com',
            { keyboardType: 'url' }
          )}

          {renderInput(
            'Description',
            description,
            setDescription,
            'Tell us about your development experience, skills and projects.',
            { multiline: true, required: true }
          )}

          <Text style={styles.requiredNote}>
            * Required fields
          </Text>

          <View style={styles.notice}>
            <Text style={styles.noticeTitle}>Application Review</Text>
            <Text style={styles.noticeText}>
              After submission, your application will be marked as PENDING.
              An administrator must review and approve it before you can
              publish mini-apps.
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.submitButton,
              loading && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitButtonText}>
                Submit Application
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FF',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
  },
  backText: {
    color: '#3730A3',
    fontSize: 15,
    fontWeight: '600',
  },
  header: {
    marginTop: 12,
    marginBottom: 22,
  },
  title: {
    fontSize: 27,
    fontWeight: '800',
    color: '#1F2937',
  },
  subtitle: {
    marginTop: 9,
    color: '#6B7280',
    fontSize: 14,
    lineHeight: 21,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 7,
  },
  helper: {
    color: '#6B7280',
    fontSize: 13,
    marginBottom: 14,
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  typeButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  typeButtonActive: {
    borderColor: '#4F46E5',
    backgroundColor: '#EEF2FF',
  },
  typeTitle: {
    color: '#374151',
    fontSize: 15,
    fontWeight: '700',
  },
  typeTextActive: {
    color: '#3730A3',
  },
  typeDescription: {
    marginTop: 5,
    color: '#6B7280',
    fontSize: 11,
  },
  field: {
    marginBottom: 15,
  },
  label: {
    color: '#374151',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 7,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 11,
    color: '#1F2937',
    backgroundColor: '#FFFFFF',
    fontSize: 14,
  },
  multilineInput: {
    minHeight: 95,
    paddingTop: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 18,
  },
  requiredNote: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 2,
    marginBottom: 15,
  },
  notice: {
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 18,
  },
  noticeTitle: {
    color: '#3730A3',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 5,
  },
  noticeText: {
    color: '#4B5563',
    fontSize: 12,
    lineHeight: 19,
  },
  submitButton: {
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
