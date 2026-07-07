import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '../components/AnimatedIcon';

import { useAuth, getRoleLabel } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { getTheme } from '../theme';
import BottomNavBar from '../components/BottomNavBar';

const RepresentativeDashboardScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation<any>();
  const { currentAccount, accounts } = useAuth();
  const { donations, churches } = useStore();

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const initials = (currentAccount?.fullName ?? 'RE').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  const totalFundsCollected = useMemo(() => {
    const myChurchId = churches.find(c => c.name === currentAccount?.churchName)?.id;
    return donations
      .filter(d => myChurchId ? d.churchId === myChurchId : true)
      .reduce((sum, d) => sum + d.amount, 0);
  }, [donations, currentAccount, churches]);

  const stats = useMemo(
    () => [
      {
        label: 'Church\nMembers',
        value: accounts.filter(a => a.role === 'member' && a.status === 'approved' && a.churchName === currentAccount?.churchName).length,
        icon: 'account-group-outline',
        bg: theme.violet,
        route: 'ChurchMembers',
      },
      {
        label: 'Pending\nRegistrations',
        value: accounts.filter(a => a.role === 'member' && a.status === 'pending' && a.churchName === currentAccount?.churchName).length,
        icon: 'account-clock-outline',
        bg: theme.amber,
        route: 'ChurchMembers',
      },
      {
        label: 'Weekly\nPrograms',
        value: 4,
        icon: 'church',
        bg: theme.coral,
        route: 'ChurchPrograms',
      },
      {
        label: 'Funds\nCollected',
        value: `₹${totalFundsCollected.toLocaleString('en-IN')}`,
        icon: 'cash-multiple',
        bg: theme.emerald,
        route: 'Fund',
      },
    ],
    [accounts, currentAccount, theme, totalFundsCollected]
  );

  const actionCategories = useMemo(
    () => [
      {
        title: 'Branch Activities',
        items: [
          { title: 'Church Programs',    route: 'ChurchPrograms',  description: 'Coordinate weekly service programs.',   icon: 'script-text-outline' },
          { title: 'Prayer Meetings',    route: 'PrayerMeetings',  description: 'Coordinate prayer fellowship lists.',   icon: 'hands-pray'          },
          { title: 'Event Updates',      route: 'Events',           description: 'Schedule & manage upcoming events.',    icon: 'calendar-edit'       },
          { title: 'Fund Contributions', route: 'Fund',             description: 'Collect and manage ministry funds.',    icon: 'cash-multiple'       },
        ],
      },
      {
        title: 'Branch Members',
        items: [
          { title: 'Member List',    route: 'ChurchMembers', description: 'View and manage local members.',   icon: 'account-group-outline' },
          { title: 'Announcements',  route: 'Announcements', description: 'Publish updates for members.',     icon: 'bullhorn-outline'      },
        ],
      },
      {
        title: 'System & Support',
        items: [
          { title: 'Support & Requests', route: 'SupportRequest', description: 'Report issues or suggest features.', icon: 'wrench-outline' },
        ],
      },
    ],
    []
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* ── Hero Greeting Card ── */}
        <View style={[styles.heroCard, { backgroundColor: theme.sky }]}>
          <View style={styles.heroLeft}>
            <Text style={styles.heroKicker}>{getRoleLabel('representative').toUpperCase()}</Text>
            <Text style={styles.heroGreeting}>Hello, {currentAccount?.fullName?.split(' ')[0] ?? 'Rep'} 👋</Text>
            <Text style={styles.heroBranch}>{currentAccount?.churchName ?? 'Grace Community Branch'}</Text>
            <Text style={styles.heroDate}>{today}</Text>
          </View>
          <View style={styles.heroAvatar}>
            <Text style={styles.heroAvatarText}>{initials}</Text>
          </View>
        </View>

        {/* ── Branch Overview Stats ── */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Branch Overview</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.statsScroll}
        >
          {stats.map((stat) => (
            <Pressable
              key={stat.label}
              style={({ pressed }) => [styles.statCard, { backgroundColor: stat.bg, opacity: pressed ? 0.85 : 1 }]}
              onPress={() => navigation.navigate(stat.route)}
            >
              <Icon name={stat.icon} size={28} color="rgba(255,255,255,0.9)" style={styles.statCardIconStyle} />
              <Text style={styles.statCardValue}>{stat.value}</Text>
              <Text style={styles.statCardLabel}>{stat.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* ── Coordination Hub ── */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Coordination Hub</Text>
        {actionCategories.map((category) => (
          <View key={category.title} style={styles.categoryBlock}>
            <Text style={[styles.categoryLabel, { color: theme.muted }]}>
              {category.title.toUpperCase()}
            </Text>
            <View style={[styles.categoryCard, { backgroundColor: theme.card }]}>
              {category.items.map((action, idx) => (
                <View key={action.title}>
                  {idx > 0 && <View style={[styles.rowDivider, { backgroundColor: theme.border }]} />}
                  <Pressable
                    style={({ pressed }) => [styles.actionRow, { opacity: pressed ? 0.88 : 1 }]}
                    onPress={() => navigation.navigate(action.route)}
                  >
                    <View style={[styles.actionIconBox, { backgroundColor: theme.skySoft }]}>
                      <Icon name={action.icon} size={20} color={theme.sky} />
                    </View>
                    <View style={styles.actionMiddle}>
                      <Text style={[styles.actionTitle, { color: theme.text }]}>{action.title}</Text>
                      <Text style={[styles.actionDesc, { color: theme.muted }]} numberOfLines={1}>
                        {action.description}
                      </Text>
                    </View>
                    <Icon name="chevron-right" size={20} color={theme.muted} />
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        ))}

      </ScrollView>

      <BottomNavBar activeTab="dashboard" />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: { paddingBottom: 24 },

  heroCard: {
    marginHorizontal: 20, marginTop: 20, marginBottom: 24, borderRadius: 28,
    padding: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    shadowColor: '#0EA5E9', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.25, shadowRadius: 20, elevation: 6,
  },
  heroLeft: { flex: 1, marginRight: 12 },
  heroKicker: { fontSize: 10, fontWeight: '900', color: 'rgba(255,255,255,0.7)', letterSpacing: 1.5, marginBottom: 6 },
  heroGreeting: { fontSize: 22, fontWeight: '900', color: '#FFFFFF', letterSpacing: -0.5, marginBottom: 4 },
  heroBranch: { fontSize: 13, color: 'rgba(255,255,255,0.9)', fontWeight: '800', marginBottom: 2 },
  heroDate: { fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  heroAvatar: {
    width: 56, height: 56, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center',
  },
  heroAvatarText: { color: '#FFF', fontSize: 18, fontWeight: '900' },

  sectionTitle: { fontSize: 18, fontWeight: '900', marginHorizontal: 20, marginBottom: 12, marginTop: 4, letterSpacing: -0.3 },

  statsScroll: { paddingHorizontal: 20, gap: 12, paddingBottom: 4, marginBottom: 24 },
  statCard: {
    width: 125, borderRadius: 22, padding: 18, minHeight: 125, justifyContent: 'space-between',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 10, elevation: 3,
  },
  statCardIconStyle: { marginBottom: 8 },
  statCardValue: { fontSize: 22, fontWeight: '900', color: '#FFF', marginBottom: 4 },
  statCardLabel: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.8)', lineHeight: 14 },

  categoryBlock: { marginHorizontal: 20, marginBottom: 16 },
  categoryLabel: { fontSize: 10, fontWeight: '900', letterSpacing: 1.2, marginBottom: 8 },
  categoryCard: {
    borderRadius: 20, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  rowDivider: { height: 1, marginHorizontal: 16 },
  actionRow: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  actionIconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  actionMiddle: { flex: 1 },
  actionTitle: { fontSize: 14, fontWeight: '800', marginBottom: 2 },
  actionDesc: { fontSize: 11, fontWeight: '600' },
});

export default RepresentativeDashboardScreen;
