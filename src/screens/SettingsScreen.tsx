import React, { useEffect, useRef } from 'react';
import {
  Animated,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Switch } from 'react-native-paper';

import LogoutAction from '../components/LogoutAction';
import { useAuth, getRoleLabel } from '../context/AuthContext';
import { getTheme } from '../theme';
import BottomNavBar from '../components/BottomNavBar';
import Icon from '../components/AnimatedIcon';

const INITIAL_SETTINGS = [
  { label: 'Push notifications', value: 'Enabled', icon: 'bell-outline', type: 'switch' },
  { label: 'Security reminders', value: 'On', icon: 'shield-lock-outline', type: 'switch' },
  { label: 'Attendance alerts', value: 'Sunday morning', icon: 'clock-outline', type: 'text' },
  { label: 'Password reset', value: 'OTP verification', icon: 'key-outline', type: 'text' },
];

const SettingsScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const { currentAccount } = useAuth();
  
  const [settingsState, setSettingsState] = React.useState(INITIAL_SETTINGS);

  const toggleSetting = (index: number) => {
    setSettingsState(prev => {
      const next = [...prev];
      const item = next[index];
      if (item.type === 'switch') {
        item.value = (item.value === 'Enabled' || item.value === 'On') ? 'Off' : (item.label === 'Push notifications' ? 'Enabled' : 'On');
      } else {
        // Toggle text values for demo purposes
        if (item.label === 'Attendance alerts') {
          item.value = item.value === 'Sunday morning' ? 'All services' : 'Sunday morning';
        } else if (item.label === 'Password reset') {
          item.value = item.value === 'OTP verification' ? 'Email link' : 'OTP verification';
        }
      }
      return next;
    });
  };

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          <View style={styles.header}>
            <Text style={[styles.kicker, { color: theme.primary }]}>PREFERENCES</Text>
            <Text style={[styles.title, { color: theme.text }]}>Settings</Text>
            <Text style={[styles.subtitle, { color: theme.muted }]}>
              Configure your session preferences
            </Text>
          </View>

          {/* Current Active Session Card */}
          <View style={[styles.sessionCard, { backgroundColor: theme.violet }]}>
            <View style={styles.sessionTopRow}>
              <View>
                <Text style={styles.sessionLabel}>ACTIVE SESSION</Text>
                <Text style={styles.sessionValue}>{currentAccount?.userId ?? '-'}</Text>
                <Text style={styles.sessionMeta}>
                  {currentAccount?.churchName ?? 'FaithConnect Central'} · {getRoleLabel(currentAccount?.role ?? null)}
                </Text>
              </View>
              <View style={styles.sessionAvatarCircle}>
                <Text style={styles.sessionAvatarText}>
                  {(currentAccount?.fullName ?? 'A').slice(0, 2).toUpperCase()}
                </Text>
              </View>
            </View>
          </View>

          {/* Section title */}
          <Text style={[styles.sectionTitle, { color: theme.text }]}>App Preferences</Text>

          {/* Setting Option Rows */}
          <View style={styles.settingsList}>
            {settingsState.map((item, index) => (
              <TouchableOpacity
                key={item.label}
                activeOpacity={0.7}
                onPress={() => toggleSetting(index)}
                style={[
                  styles.settingRow,
                  { backgroundColor: theme.card, borderColor: theme.border },
                ]}
              >
                <View style={[styles.settingIconContainer, { backgroundColor: theme.violetSoft }]}>
                  <Icon name={item.icon} size={22} color={theme.violet} />
                </View>
                <View style={styles.settingCopy}>
                  <Text style={[styles.settingLabel, { color: theme.text }]}>{item.label}</Text>
                  <Text style={[styles.settingHelp, { color: theme.muted }]}>Stored locally for this build</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  {item.type === 'switch' ? (
                    <Switch 
                      value={item.value === 'Enabled' || item.value === 'On'} 
                      onValueChange={() => toggleSetting(index)} 
                      color={theme.violet} 
                    />
                  ) : (
                    <View style={[styles.settingValueBadge, { backgroundColor: theme.violetSoft }]}>
                      <Text style={[styles.settingValueText, { color: theme.violet }]}>{item.value}</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Logout Section */}
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Session Control</Text>
          <View style={styles.logoutWrapper}>
            <LogoutAction />
          </View>

          {/* App version footer */}
          <View style={styles.versionRow}>
            <Text style={[styles.versionText, { color: theme.muted }]}>FaithConnect v1.0.0</Text>
            <Text style={[styles.versionText, { color: theme.muted }]}>React Native Edition</Text>
          </View>
        </Animated.View>

      </ScrollView>

      {/* Floating Bottom Nav Bar */}
      <BottomNavBar activeTab="settings" />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  sessionCard: {
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 22,
    marginBottom: 24,
    shadowColor: '#6d28d9',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 5,
  },
  sessionTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sessionLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#e9d5ff',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  sessionValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#ffffff',
    marginBottom: 4,
  },
  sessionMeta: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ddd6fe',
    lineHeight: 18,
  },
  sessionAvatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sessionAvatarText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
  },
  sectionTitle: {
    marginHorizontal: 20,
    marginTop: 4,
    marginBottom: 12,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.2,
  },
  settingsList: {
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  settingRow: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#1e293b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  settingIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  settingIconEmoji: {
    fontSize: 18,
  },
  settingCopy: {
    flex: 1,
    marginRight: 10,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 2,
  },
  settingHelp: {
    fontSize: 12,
    fontWeight: '600',
  },
  settingValueBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  settingValueText: {
    fontSize: 12,
    fontWeight: '900',
  },
  logoutWrapper: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  versionRow: {
    alignItems: 'center',
    gap: 4,
    paddingBottom: 8,
  },
  versionText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default SettingsScreen;
