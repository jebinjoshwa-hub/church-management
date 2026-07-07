import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from './AnimatedIcon';

import { getTheme } from '../theme';
import { useAuth } from '../context/AuthContext';

type TabName = 'dashboard' | 'notifications' | 'prayer' | 'profile' | 'settings';

interface BottomNavBarProps {
  activeTab: TabName;
}

const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeTab }) => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation<any>();
  const { currentSession } = useAuth();

  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 80,
      friction: 8,
      useNativeDriver: true,
    }).start();
    return () => { scaleAnim.setValue(0.8); };
  }, [activeTab, scaleAnim]);

  const handlePress = (tab: TabName) => {
    if (tab === activeTab) return;
    const role = currentSession?.role;

    if (tab === 'dashboard') {
      if (role === 'admin') navigation.navigate('AdminDashboard');
      else if (role === 'representative') navigation.navigate('RepresentativeDashboard');
      else navigation.navigate('MemberDashboard');
    } else if (tab === 'notifications') {
      navigation.navigate('Notifications');
    } else if (tab === 'prayer') {
      // Representatives go to Prayer Meetings; Members go to Prayer Requests
      if (role === 'representative') navigation.navigate('PrayerMeetings');
      else if (role === 'member') navigation.navigate('PrayerRequests');
      else navigation.navigate('Announcements'); // admin fallback
    } else if (tab === 'profile') {
      navigation.navigate('Profile');
    } else if (tab === 'settings') {
      navigation.navigate('Settings');
    }
  };

  const role = currentSession?.role;

  // Build tabs based on role
  const tabs: { name: TabName; label: string; icon: string; activeIcon: string }[] = [
    { name: 'dashboard',      label: 'Home',    icon: 'home-outline',        activeIcon: 'home'              },
    { name: 'notifications',  label: 'Inbox',   icon: 'bell-outline',        activeIcon: 'bell'              },
    { name: 'prayer',         label: role === 'representative' ? 'Prayer' : role === 'member' ? 'Prayer' : 'Bulletin',
      icon: 'hands-pray',     activeIcon: 'hands-pray'                                                       },
    { name: 'profile',        label: 'Profile', icon: 'account-outline',     activeIcon: 'account'           },
    { name: 'settings',       label: 'Settings',icon: 'cog-outline',         activeIcon: 'cog'               },
  ];

  return (
    <View style={[styles.navBar, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.name;
        return (
          <Pressable
            key={tab.name}
            onPress={() => handlePress(tab.name)}
            style={styles.tabButton}
          >
            {isActive && (
              <Animated.View
                style={[
                  styles.activePill,
                  { backgroundColor: theme.violet, transform: [{ scale: scaleAnim }] },
                ]}
              />
            )}
            <Icon
              name={isActive ? tab.activeIcon : tab.icon}
              size={22}
              color={isActive ? theme.violet : theme.muted}
              style={{ opacity: isActive ? 1 : 0.6 }}
            />
            <Text
              style={[
                styles.tabLabel,
                { color: isActive ? theme.violet : theme.muted, fontWeight: isActive ? '800' : '600' },
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  navBar: {
    flexDirection: 'row',
    height: 72,
    borderTopWidth: 1,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'space-around',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 12,
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    height: '100%',
    position: 'relative',
  },
  activePill: {
    position: 'absolute',
    top: 10,
    width: 44,
    height: 44,
    borderRadius: 13,
    opacity: 0.12,
  },
  tabLabel: {
    fontSize: 9,
    letterSpacing: 0.2,
    marginTop: 2,
  },
});

export default BottomNavBar;
