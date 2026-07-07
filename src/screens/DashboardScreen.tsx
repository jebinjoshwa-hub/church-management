import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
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

const DashboardScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation<any>();
  const { accounts, currentAccount } = useAuth();
  const { churches, donations, attendance, events, supportRequests } = useStore();

  const totalDonations = useMemo(
    () => donations.reduce((sum, d) => sum + d.amount, 0),
    [donations]
  );

  const upcomingEventsCount = useMemo(
    () => events.filter(e => new Date(e.scheduledAtISO) >= new Date()).length,
    [events]
  );

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const initials = (currentAccount?.fullName ?? 'AD').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  const statsList = useMemo(
    () => [
      { label: 'Churches',         value: churches.length,                                                             icon: 'church',              bg: theme.violet,  route: 'Churches'  },
      { label: 'Approved Members', value: accounts.filter(a => a.role === 'member' && a.status === 'approved').length, icon: 'account-group',       bg: theme.sky,     route: 'Members'   },
      { label: 'Total Donations',  value: `$${totalDonations.toLocaleString()}`,                                       icon: 'cash-multiple',       bg: theme.emerald, route: 'Reports'   },
      { label: 'Attendance',       value: attendance.reduce((sum, r) => sum + r.checkedInMemberIds.length, 0),         icon: 'clipboard-check',     bg: theme.amber,   route: 'Attendance'},
      { label: 'Events',           value: upcomingEventsCount,                                                          icon: 'calendar-month',      bg: theme.coral,   route: 'Events'    },
    ],
    [churches.length, accounts, totalDonations, attendance, upcomingEventsCount, theme]
  );

  const actionCategories = useMemo(
    () => [
      {
        title: 'Branch Operations',
        items: [
          { title: 'Churches',          route: 'Churches',         description: 'Manage local church branches.',      icon: 'church',           badge: null },
          { title: 'Members',           route: 'Members',          description: 'Review active membership cards.',    icon: 'account-group',    badge: null },
          { title: 'Member Assignment', route: 'MemberAssignment', description: 'Assign members between branches.',   icon: 'swap-horizontal',  badge: null },
        ],
      },
      {
        title: 'Activity & Management',
        items: [
          { title: 'Approvals',       route: 'Approvals',   description: 'Approve pending members & reps.',  icon: 'check-decagram',   badge: accounts.filter(a => a.status === 'pending').length || null },
          { title: 'Attendance Logs', route: 'Attendance',  description: 'Check-in history & metrics.',      icon: 'clipboard-list',   badge: null },
          { title: 'Events',          route: 'Events',      description: 'Create and update church events.', icon: 'calendar-edit',    badge: null },
        ],
      },
      {
        title: 'Communications',
        items: [
          { title: 'Support Inbox', route: 'SupportRequests', description: 'Review requests & feedback.', icon: 'email-open-outline', badge: supportRequests.filter(r => r.status === 'Open').length || null },
        ],
      },
    ],
    [accounts, supportRequests]
  );

  const chartData = [
    { month: 'Jan', value: 40 },
    { month: 'Feb', value: 65 },
    { month: 'Mar', value: 50 },
    { month: 'Apr', value: 85 },
    { month: 'May', value: 75 },
    { month: 'Jun', value: 95 },
  ];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* ── Hero Greeting Card ── */}
        <View style={[styles.heroCard, { backgroundColor: theme.violet }]}>
          <View style={styles.heroLeft}>
            <Text style={styles.heroKicker}>{getRoleLabel('admin').toUpperCase()}</Text>
            <Text style={styles.heroGreeting}>Hello, {currentAccount?.fullName?.split(' ')[0] ?? 'Admin'} 👋</Text>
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
          {statsList.map((stat) => (
            <TouchableOpacity
              key={stat.label}
              style={[styles.statCard, { backgroundColor: stat.bg }]}
              onPress={() => navigation.navigate(stat.route)}
              activeOpacity={0.82}
            >
              <Icon name={stat.icon} size={28} color="rgba(255,255,255,0.9)" style={styles.statCardIconStyle} />
              <Text style={styles.statCardValue}>{stat.value}</Text>
              <Text style={styles.statCardLabel}>{stat.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── Giving Trends Chart ── */}
        <TouchableOpacity
          style={[styles.chartCard, { backgroundColor: theme.card }]}
          onPress={() => navigation.navigate('Reports')}
          activeOpacity={0.88}
        >
          <View style={styles.chartHeader}>
            <View>
              <Text style={[styles.chartTitle, { color: theme.text }]}>Giving Trends</Text>
              <Text style={[styles.chartSub, { color: theme.muted }]}>Monthly contributions (USD)</Text>
            </View>
            <View style={[styles.viewBadge, { backgroundColor: theme.violetSoft }]}>
              <Text style={[styles.viewBadgeText, { color: theme.violet }]}>View →</Text>
            </View>
          </View>
          <View style={styles.chartBars}>
            {chartData.map((d) => (
              <View key={d.month} style={styles.barCol}>
                <View style={[styles.barTrack, { backgroundColor: theme.cardAlt }]}>
                  <View style={[styles.barFill, { backgroundColor: theme.violet, height: `${d.value}%` }]} />
                </View>
                <Text style={[styles.barLabel, { color: theme.muted }]}>{d.month}</Text>
              </View>
            ))}
          </View>
        </TouchableOpacity>

        {/* ── Management Hub ── */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Management Hub</Text>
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
                    <View style={[styles.actionIconBox, { backgroundColor: theme.violetSoft }]}>
                      <Icon name={action.icon} size={20} color={theme.violet} />
                    </View>
                    <View style={styles.actionMiddle}>
                      <Text style={[styles.actionTitle, { color: theme.text }]}>{action.title}</Text>
                      <Text style={[styles.actionDesc, { color: theme.muted }]} numberOfLines={1}>
                        {action.description}
                      </Text>
                    </View>
                    <View style={styles.actionRight}>
                      {action.badge ? (
                        <View style={[styles.badge, { backgroundColor: theme.amber }]}>
                          <Text style={styles.badgeText}>{action.badge}</Text>
                        </View>
                      ) : null}
                      <Icon name="chevron-right" size={20} color={theme.muted} />
                    </View>
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        ))}

        {/* ── Recent Activity ── */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent Activity</Text>
        <View style={[styles.activityCard, { backgroundColor: theme.card }]}>
          {[
            { title: 'New Member Registered',   desc: '15 mins ago · Pending approval', dot: theme.amber,  icon: 'account-plus-outline'  },
            { title: 'Representative Promoted', desc: '2 hours ago · REP-1001',         dot: theme.emerald, icon: 'shield-star-outline'   },
            { title: 'Donation Record Created', desc: 'Yesterday · $250.00',            dot: theme.violet,  icon: 'cash-plus'             },
          ].map((item, i) => (
            <View key={item.title}>
              {i > 0 && <View style={[styles.rowDivider, { backgroundColor: theme.border }]} />}
              <View style={styles.activityRow}>
                <View style={[styles.activityIconWrap, { backgroundColor: item.dot + '20' }]}>
                  <Icon name={item.icon} size={16} color={item.dot} />
                </View>
                <View style={styles.activityTexts}>
                  <Text style={[styles.activityTitle, { color: theme.text }]}>{item.title}</Text>
                  <Text style={[styles.activityTime, { color: theme.muted }]}>{item.desc}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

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
    shadowColor: '#7C3AED', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.25, shadowRadius: 20, elevation: 6,
  },
  heroLeft: { flex: 1, marginRight: 12 },
  heroKicker: { fontSize: 10, fontWeight: '900', color: 'rgba(255,255,255,0.7)', letterSpacing: 1.5, marginBottom: 6 },
  heroGreeting: { fontSize: 22, fontWeight: '900', color: '#FFFFFF', letterSpacing: -0.5, marginBottom: 4 },
  heroDate: { fontSize: 13, color: 'rgba(255,255,255,0.75)', fontWeight: '600' },
  heroAvatar: {
    width: 56, height: 56, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center',
  },
  heroAvatarText: { color: '#FFFFFF', fontSize: 18, fontWeight: '900' },

  sectionTitle: { fontSize: 18, fontWeight: '900', marginHorizontal: 20, marginBottom: 12, marginTop: 4, letterSpacing: -0.3 },

  statsScroll: { paddingHorizontal: 20, gap: 12, paddingBottom: 4, marginBottom: 24 },
  statCard: {
    width: 130, borderRadius: 22, padding: 18, justifyContent: 'space-between', minHeight: 130,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 10, elevation: 3,
  },
  statCardIconStyle: { marginBottom: 10 },
  statCardValue: { fontSize: 22, fontWeight: '900', color: '#FFFFFF', marginBottom: 4 },
  statCardLabel: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.8)', lineHeight: 14 },

  chartCard: {
    marginHorizontal: 20, borderRadius: 24, padding: 20, marginBottom: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 3,
  },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  chartTitle: { fontSize: 16, fontWeight: '900', marginBottom: 2 },
  chartSub: { fontSize: 12, fontWeight: '600' },
  viewBadge: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6 },
  viewBadgeText: { fontSize: 12, fontWeight: '800' },
  chartBars: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 90 },
  barCol: { flex: 1, alignItems: 'center', gap: 6 },
  barTrack: { width: 12, height: 68, borderRadius: 6, overflow: 'hidden', justifyContent: 'flex-end' },
  barFill: { width: '100%', borderRadius: 6 },
  barLabel: { fontSize: 10, fontWeight: '700' },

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
  actionRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { color: '#FFF', fontSize: 10, fontWeight: '900' },

  activityCard: {
    marginHorizontal: 20, borderRadius: 24, overflow: 'hidden', marginBottom: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  activityIconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  activityTexts: { flex: 1 },
  activityTitle: { fontSize: 13, fontWeight: '800', marginBottom: 2 },
  activityTime: { fontSize: 11, fontWeight: '600' },
});

export default DashboardScreen;
