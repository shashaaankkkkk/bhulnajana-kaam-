import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Platform, Alert, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '../../store/useAuthStore';
import { apiClient } from '../../api/client';
import { Colors, Layout, Typography } from '../../constants/theme';
import { Input } from '../../components/ui/Input';
import { User as UserIcon, LogOut, Bell, Shield, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { registerForPushNotificationsAsync } from '../../utils/push';

export default function ProfileScreen() {
  const { user, setUser, logout } = useAuthStore();
  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);

  const handleUpdate = async () => {
    try {
      setLoading(true);
      const updates: any = {};
      if (name !== user?.name) updates.name = name;
      if (password) updates.password = password;

      if (Object.keys(updates).length === 0) {
        Alert.alert('Info', 'Nothing to update');
        return;
      }

      const res = await apiClient.put('/profile', updates);
      setUser(res.data);
      setPassword('');
      setEditing(false);
      Alert.alert('Success', 'Profile updated!');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleEnableNotifications = async () => {
    try {
      const token = await registerForPushNotificationsAsync();
      if (token) {
        await apiClient.post('/mobile/device-token', { deviceToken: token });
        Alert.alert('🔔 Enabled', 'You will now receive push notifications for upcoming deadlines.');
      } else {
        Alert.alert('Info', 'Push notifications require a physical device with a development build.');
      }
    } catch (error) {
      Alert.alert('Error', 'Could not register push notifications.');
    }
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', onPress: () => logout(), style: 'destructive' },
    ]);
  };

  const userInitial = user?.name?.charAt(0)?.toUpperCase() || '?';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Text style={styles.headerSubtitle}>Account</Text>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <LinearGradient colors={['#6C47FF', '#8B5CF6']} style={styles.avatarGradient}>
          <Text style={styles.avatarText}>{userInitial}</Text>
        </LinearGradient>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{user?.name}</Text>
          <Text style={styles.profileEmail}>{user?.email}</Text>
        </View>
        <TouchableOpacity onPress={() => setEditing(!editing)} style={styles.editToggle}>
          <Text style={styles.editToggleText}>{editing ? 'Cancel' : 'Edit'}</Text>
        </TouchableOpacity>
      </View>

      {/* Edit Form */}
      {editing && (
        <View style={styles.editSection}>
          <Input
            label="NAME"
            value={name}
            onChangeText={setName}
          />
          <Input
            label="NEW PASSWORD"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Leave blank to keep unchanged"
          />
          <TouchableOpacity activeOpacity={0.85} onPress={handleUpdate} style={styles.saveButton}>
            <LinearGradient colors={['#6C47FF', '#8B5CF6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.saveGradient}>
              <Text style={styles.saveText}>{loading ? 'Saving...' : 'Save Changes'}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}

      {/* Settings Section */}
      <Text style={styles.sectionTitle}>SETTINGS</Text>
      <View style={styles.settingsCard}>
        <TouchableOpacity style={styles.settingsRow} onPress={handleEnableNotifications}>
          <View style={[styles.settingsIcon, { backgroundColor: '#F59E0B20' }]}>
            <Bell size={18} color={Colors.warning} />
          </View>
          <Text style={styles.settingsLabel}>Push Notifications</Text>
          <ChevronRight size={18} color={Colors.textMuted} />
        </TouchableOpacity>
        <View style={styles.settingsDivider} />
        <TouchableOpacity style={styles.settingsRow} onPress={handleLogout}>
          <View style={[styles.settingsIcon, { backgroundColor: '#EF444420' }]}>
            <LogOut size={18} color={Colors.error} />
          </View>
          <Text style={[styles.settingsLabel, { color: Colors.error }]}>Log Out</Text>
          <ChevronRight size={18} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>

      <Text style={styles.versionText}>Kaam · v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 64 : 48,
    paddingBottom: 20,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textMuted,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: 'bold',
    color: Colors.text,
    letterSpacing: -0.5,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  avatarGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 2,
  },
  profileEmail: {
    fontSize: 14,
    color: Colors.textMuted,
  },
  editToggle: {
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  editToggleText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '600',
  },
  editSection: {
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  saveButton: {
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 8,
  },
  saveGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  sectionTitle: {
    fontSize: 12,
    color: Colors.textMuted,
    letterSpacing: 1.5,
    fontWeight: '600',
    marginHorizontal: 20,
    marginTop: 32,
    marginBottom: 12,
  },
  settingsCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  settingsIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
  },
  settingsDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 64,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 32,
    opacity: 0.5,
  },
});
