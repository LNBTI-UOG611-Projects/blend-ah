import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { MainTabParamList } from '../navigation/types';

import { getMiniApps, MiniApp } from '../api/store';
import { addAppToSpace } from '../api/appSpace';

type Props = BottomTabScreenProps<MainTabParamList, 'Store'>;

export default function StoreScreen({ navigation }: Props) {
  const [apps, setApps] = useState<MiniApp[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [addingAppId, setAddingAppId] = useState<number | null>(null);

  // Load mini-apps from backend
  const loadApps = useCallback(async (keyword = '') => {
    try {
      const data = await getMiniApps(keyword.trim());
      setApps(data);
    } catch (error) {
      Alert.alert(
        'Store Error',
        error instanceof Error ? error.message : 'Unable to load apps.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadApps(search);
    }, 400);

    return () => clearTimeout(timer);
  }, [search, loadApps]);

  // Add mini-app to user's App Space
  const handleAddApp = async (appId: number) => {
    try {
      setAddingAppId(appId);

      await addAppToSpace(appId);

      Alert.alert(
        'App Added Successfully',
        'The mini-app has been added to Your App Space.'
      );

      navigation.navigate('Home');
    } catch (error) {
      Alert.alert(
        'Unable to Add App',
        error instanceof Error
          ? error.message
          : 'Something went wrong.'
      );
    } finally {
      setAddingAppId(null);
    }
  };

  // Render each mini-app
  const renderApp = ({ item }: { item: MiniApp }) => (
    <View style={styles.appCard}>
      <View style={styles.iconContainer}>
        {item.iconUrl ? (
          <Image
            source={{ uri: item.iconUrl }}
            style={styles.appIcon}
          />
        ) : (
          <Text style={styles.appEmoji}>📱</Text>
        )}
      </View>

      <View style={styles.appInfo}>
        <Text style={styles.appName}>{item.appName}</Text>

        <Text style={styles.appDescription} numberOfLines={2}>
          {item.description || 'No description available.'}
        </Text>

        <Text style={styles.status}>
          ● {item.status}
        </Text>

        <TouchableOpacity
          style={[
            styles.addButton,
            addingAppId === item.appId && styles.disabledButton,
          ]}
          activeOpacity={0.8}
          disabled={addingAppId !== null}
          onPress={() => handleAddApp(item.appId)}
        >
          {addingAppId === item.appId ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.addButtonText}>
              + Add to My App Space
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerLabel}>BLEND-AH</Text>

        <Text style={styles.title}>Mini-App Store</Text>

        <Text style={styles.subtitle}>
          Discover applications for your workspace.
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          style={styles.searchInput}
          placeholder="Search mini-apps..."
          placeholderTextColor="#999"
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          returnKeyType="search"
        />

        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={styles.clearButton}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Explore Apps</Text>
        <Text style={styles.appCount}>{apps.length} apps</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#5146D8" />
          <Text style={styles.loadingText}>
            Loading mini-apps...
          </Text>
        </View>
      ) : (
        <FlatList
          data={apps}
          keyExtractor={(item) => item.appId.toString()}
          renderItem={renderApp}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadApps(search);
              }}
              tintColor="#5146D8"
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>🔍</Text>

              <Text style={styles.emptyTitle}>
                No apps found
              </Text>

              <Text style={styles.emptyDescription}>
                Try searching with another name.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F7FC',
  },
  header: {
    backgroundColor: '#5146D8',
    paddingHorizontal: 22,
    paddingTop: 25,
    paddingBottom: 35,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerLabel: {
    color: '#D9D5FF',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 12,
  },
  subtitle: {
    color: '#E1DEFF',
    fontSize: 13,
    marginTop: 7,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: -23,
    paddingHorizontal: 16,
    height: 52,
    borderRadius: 15,
    elevation: 4,
  },
  searchIcon: {
    fontSize: 25,
    color: '#5146D8',
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    color: '#20233A',
    fontSize: 14,
  },
  clearButton: {
    fontSize: 18,
    color: '#777',
    padding: 5,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 22,
    marginTop: 28,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#20233A',
  },
  appCount: {
    color: '#5146D8',
    fontSize: 12,
    fontWeight: 'bold',
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 25,
  },
  appCard: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 17,
    marginBottom: 13,
    elevation: 2,
  },
  iconContainer: {
    width: 55,
    height: 55,
    borderRadius: 16,
    backgroundColor: '#F0EEFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
    overflow: 'hidden',
  },
  appIcon: {
    width: '100%',
    height: '100%',
  },
  appEmoji: {
    fontSize: 25,
  },
  appInfo: {
    flex: 1,
  },
  appName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#20233A',
  },
  appDescription: {
    fontSize: 12,
    color: '#9293A3',
    marginTop: 5,
    lineHeight: 18,
  },
  status: {
    fontSize: 11,
    color: '#20A46B',
    marginTop: 7,
    fontWeight: '600',
  },
  addButton: {
    backgroundColor: '#5146D8',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 9,
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  disabledButton: {
    opacity: 0.6,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#777',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 70,
    paddingHorizontal: 25,
  },
  emptyEmoji: {
    fontSize: 45,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#20233A',
    marginTop: 15,
  },
  emptyDescription: {
    fontSize: 13,
    color: '#9293A3',
    marginTop: 7,
    textAlign: 'center',
  },
});