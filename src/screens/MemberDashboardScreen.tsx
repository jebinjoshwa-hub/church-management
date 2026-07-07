import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
  Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '../components/AnimatedIcon';

import { useAuth, getRoleLabel } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { Permission } from '../data/store';
import { getTheme } from '../theme';
import BottomNavBar from '../components/BottomNavBar';

const MemberDashboardScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation<any>();
  const { currentAccount, requestRepresentativeAccess } = useAuth();
  const { attendance, events, members } = useStore();
  const [isWorking, setIsWorking] = useState(false);

  const domainMember = useMemo(
    () => members.find(m => m.id === currentAccount?.userId),
    [members, currentAccount]
  );
  const isStaff = domainMember?.role === 'Church Staff';
  const hasPermission = (perm: Permission) => domainMember?.permissions.includes(perm) ?? false;

  const requestState = currentAccount?.representativeRequestStatus ?? 'none';

  const requestButtonLabel = useMemo(() => {
    if (requestState === 'requested') return 'Representative Request Pending';
    if (requestState === 'approved')  return 'Representative Request Approved';
    return 'Request Representative Access';
  }, [requestState]);

  const requestButtonIcon = useMemo(() => {
    if (requestState === 'requested') return 'clock-outline';
    if (requestState === 'approved')  return 'check-circle-outline';
    return 'crown-outline';
  }, [requestState]);

  const submitRequest = async () => {
    setIsWorking(true);
    const result = await requestRepresentativeAccess();
    setIsWorking(false);
    if (!result.ok) { Alert.alert('Request blocked', result.message); return; }
    Alert.alert('Request submitted', result.message);
  };

  const myCheckInCount = useMemo(() => {
    if (!currentAccount?.userId) return 0;
    return attendance.filter(rec => rec.checkedInMemberIds.includes(currentAccount.userId)).length;
  }, [attendance, currentAccount]);

  const attendanceRate = useMemo(() => {
    if (attendance.length === 0) return 0;
    return Math.round((myCheckInCount / attendance.length) * 100);
  }, [myCheckInCount, attendance]);

  const upcomingEventsCount = useMemo(() => {
    return events.filter(e => new Date(e.scheduledAtISO) >= new Date()).length;
  }, [events]);

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const initials = (currentAccount?.fullName ?? 'M').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  const mockAnnouncements = [
    { title: 'Sunday Service Live Stream', time: 'Today',  description: "Watch us live on our fellowship portal at 9:00 AM. Tap to join.", icon: 'broadcast', color: theme.amber, actionUrl: 'https://www.youtube.com/watch?v=jfKfPfyJRdk'  },
    { title: 'Youth Fellowship Gathering',  time: 'Friday', description: 'Join us for praise and worship at 6:30 PM.',        icon: 'account-group', color: theme.sky },
  ];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* ── Hero Greeting Card ── */}
        <View style={[styles.heroCard, { backgroundColor: theme.violet }]}>
          <View style={styles.heroLeft}>
            <Text style={styles.heroKicker}>
              {isStaff ? 'CHURCH STAFF' : getRoleLabel('member').toUpperCase()}
            </Text>
            <Text style={styles.heroGreeting}>
              Hello, {currentAccount?.fullName?.split(' ')[0] ?? 'Member'} 👋
            </Text>
            <Text style={styles.heroDate}>{today}</Text>
          </View>
          <View style={styles.heroAvatar}>
            <Text style={styles.heroAvatarText}>{initials}</Text>
            {isStaff && <View style={styles.staffDot} />}
          </View>
        </View>

        {/* ── Quick Stats Row ── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.statsScroll}
        >
          <Pressable
            style={({ pressed }) => [styles.statCard, { backgroundColor: theme.coral, opacity: pressed ? 0.85 : 1 }]}
            onPress={() => navigation.navigate('Attendance')}
          >
            <Icon name="chart-donut" size={28} color="rgba(255,255,255,0.9)" style={styles.statCardIconStyle} />
            <Text style={styles.statCardValue}>{attendanceRate}%</Text>
            <Text style={styles.statCardLabel}>Attendance{'\n'}Rate</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.statCard, { backgroundColor: theme.sky, opacity: pressed ? 0.85 : 1 }]}
            onPress={() => navigation.navigate('Attendance')}
          >
            <Icon name="clipboard-check-outline" size={28} color="rgba(255,255,255,0.9)" style={styles.statCardIconStyle} />
            <Text style={styles.statCardValue}>{myCheckInCount}</Text>
            <Text style={styles.statCardLabel}>Services{'\n'}Attended</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.statCard, { backgroundColor: theme.emerald, opacity: pressed ? 0.85 : 1 }]}
            onPress={() => navigation.navigate('Events')}
          >
            <Icon name="calendar-month-outline" size={28} color="rgba(255,255,255,0.9)" style={styles.statCardIconStyle} />
            <Text style={styles.statCardValue}>{upcomingEventsCount}</Text>
            <Text style={styles.statCardLabel}>Upcoming{'\n'}Events</Text>
          </Pressable>
        </ScrollView>

        {/* ── Digital Membership Card ── */}
        <View style={[styles.memberCard, { backgroundColor: theme.violet }]}>
          <View style={styles.memberCardHeader}>
            <Text style={styles.memberCardBrand}>FAITHCONNECT MEMBER</Text>
            <View style={styles.memberCardChip}>
              <Icon name="check-circle" size={12} color="#FFF" style={{ marginRight: 4 }} />
              <Text style={styles.memberCardChipText}>APPROVED</Text>
            </View>
          </View>
          <View style={styles.memberCardBody}>
            <View style={styles.memberCardAvatar}>
              <Text style={styles.memberCardAvatarText}>{initials}</Text>
            </View>
            <View style={styles.memberCardInfo}>
              <Text style={styles.memberCardName}>{currentAccount?.fullName ?? 'Member Name'}</Text>
              <Text style={styles.memberCardId}>ID: {currentAccount?.userId ?? 'MBR-0000'}</Text>
              <Text style={styles.memberCardChurch}>{currentAccount?.churchName ?? 'Central Branch'}</Text>
            </View>
          </View>
          <View style={styles.barcodeStrip}>
            {[3,1,4,1,5,9,2,6,5,3,5,8,9,7,9,3].map((w, i) => (
              <View key={i} style={[styles.barcodeLine, { width: w * 1.5 }]} />
            ))}
          </View>
        </View>

        {/* ── Explore Services ── */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Explore Services</Text>
        <View style={[styles.listCard, { backgroundColor: theme.card }]}>
          <Pressable
            style={({ pressed }) => [styles.actionRow, { opacity: pressed ? 0.88 : 1 }]}
            onPress={() => navigation.navigate('Attendance')}
          >
            <View style={[styles.actionIconBox, { backgroundColor: theme.violetSoft }]}>
              <Icon name="clipboard-list-outline" size={20} color={theme.violet} />
            </View>
            <View style={styles.actionMiddle}>
              <Text style={[styles.actionTitle, { color: theme.text }]}>Attendance</Text>
              <Text style={[styles.actionDesc, { color: theme.muted }]}>View your check-in history</Text>
            </View>
            <Icon name="chevron-right" size={20} color={theme.muted} />
          </Pressable>

          <View style={[styles.rowDivider, { backgroundColor: theme.border }]} />

          <Pressable
            style={({ pressed }) => [styles.actionRow, { opacity: pressed ? 0.88 : 1 }]}
            onPress={() => navigation.navigate('Events')}
          >
            <View style={[styles.actionIconBox, { backgroundColor: theme.violetSoft }]}>
              <Icon name="calendar-month-outline" size={20} color={theme.violet} />
            </View>
            <View style={styles.actionMiddle}>
              <Text style={[styles.actionTitle, { color: theme.text }]}>Events ({upcomingEventsCount})</Text>
              <Text style={[styles.actionDesc, { color: theme.muted }]}>Upcoming fellowship schedules</Text>
            </View>
            <Icon name="chevron-right" size={20} color={theme.muted} />
          </Pressable>

          <View style={[styles.rowDivider, { backgroundColor: theme.border }]} />

          <Pressable
            style={({ pressed }) => [styles.actionRow, { opacity: pressed ? 0.88 : 1 }]}
            onPress={() => navigation.navigate('Fund')}
          >
            <View style={[styles.actionIconBox, { backgroundColor: theme.emeraldSoft }]}>
              <Icon name="cash-multiple" size={20} color={theme.emerald} />
            </View>
            <View style={styles.actionMiddle}>
              <Text style={[styles.actionTitle, { color: theme.text }]}>Giving & Contributions</Text>
              <Text style={[styles.actionDesc, { color: theme.muted }]}>Donate to a ministry fund via UPI</Text>
            </View>
            <Icon name="chevron-right" size={20} color={theme.muted} />
          </Pressable>

          <View style={[styles.rowDivider, { backgroundColor: theme.border }]} />

          <Pressable
            style={({ pressed }) => [styles.actionRow, { opacity: pressed ? 0.88 : 1 }]}
            onPress={() => navigation.navigate('DonationHistory')}
          >
            <View style={[styles.actionIconBox, { backgroundColor: theme.amberSoft ?? 'rgba(245,158,11,0.12)' }]}>
              <Icon name="receipt" size={20} color={theme.amber} />
            </View>
            <View style={styles.actionMiddle}>
              <Text style={[styles.actionTitle, { color: theme.text }]}>Donation History</Text>
              <Text style={[styles.actionDesc, { color: theme.muted }]}>View all past transactions & receipts</Text>
            </View>
            <Icon name="chevron-right" size={20} color={theme.muted} />
          </Pressable>

          <View style={[styles.rowDivider, { backgroundColor: theme.border }]} />

          <Pressable
            style={({ pressed }) => [styles.actionRow, { opacity: pressed ? 0.88 : 1 }]}
            onPress={() => navigation.navigate('PrayerRequests')}
          >
            <View style={[styles.actionIconBox, { backgroundColor: theme.violetSoft }]}>
              <Icon name="hands-pray" size={20} color={theme.violet} />
            </View>
            <View style={styles.actionMiddle}>
              <Text style={[styles.actionTitle, { color: theme.text }]}>Prayer Requests</Text>
              <Text style={[styles.actionDesc, { color: theme.muted }]}>Share & pray for requests in the wall</Text>
            </View>
            <Icon name="chevron-right" size={20} color={theme.muted} />
          </Pressable>

          <View style={[styles.rowDivider, { backgroundColor: theme.border }]} />

          <Pressable
            style={({ pressed }) => [styles.actionRow, { opacity: pressed ? 0.88 : 1 }]}
            onPress={() => navigation.navigate('DigitalMemberCard')}
          >
            <View style={[styles.actionIconBox, { backgroundColor: theme.skySoft ?? 'rgba(14,165,233,0.12)' }]}>
              <Icon name="card-account-details-outline" size={20} color={theme.sky} />
            </View>
            <View style={styles.actionMiddle}>
              <Text style={[styles.actionTitle, { color: theme.text }]}>My Member Card</Text>
              <Text style={[styles.actionDesc, { color: theme.muted }]}>View your digital ID & QR code</Text>
            </View>
            <Icon name="chevron-right" size={20} color={theme.muted} />
          </Pressable>

          <View style={[styles.rowDivider, { backgroundColor: theme.border }]} />

          <Pressable
            style={({ pressed }) => [styles.actionRow, { opacity: pressed ? 0.88 : 1 }]}
            onPress={() => navigation.navigate('Notifications')}
          >
            <View style={[styles.actionIconBox, { backgroundColor: theme.coralSoft ?? 'rgba(239,68,68,0.12)' }]}>
              <Icon name="bell-outline" size={20} color={theme.coral} />
            </View>
            <View style={styles.actionMiddle}>
              <Text style={[styles.actionTitle, { color: theme.text }]}>Notifications</Text>
              <Text style={[styles.actionDesc, { color: theme.muted }]}>Alerts, reminders & updates</Text>
            </View>
            <Icon name="chevron-right" size={20} color={theme.muted} />
          </Pressable>
        </View>

        {/* ── Staff Tools ── */}
        {isStaff && (
          <>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Staff Tools</Text>
            <View style={[styles.listCard, { backgroundColor: theme.card }]}>
              {hasPermission('Events:Manage') && (
                <>
                  <Pressable
                    style={({ pressed }) => [styles.actionRow, { opacity: pressed ? 0.88 : 1 }]}
                    onPress={() => navigation.navigate('Events')}
                  >
                    <View style={[styles.actionIconBox, { backgroundColor: theme.coralSoft }]}>
                      <Icon name="calendar-edit" size={20} color={theme.coral} />
                    </View>
                    <View style={styles.actionMiddle}>
                      <Text style={[styles.actionTitle, { color: theme.text }]}>Manage Events</Text>
                      <Text style={[styles.actionDesc, { color: theme.muted }]}>Create & edit church events</Text>
                    </View>
                    <Icon name="chevron-right" size={20} color={theme.muted} />
                  </Pressable>
                  <View style={[styles.rowDivider, { backgroundColor: theme.border }]} />
                </>
              )}
              {hasPermission('Announcements:Manage') && (
                <>
                  <Pressable
                    style={({ pressed }) => [styles.actionRow, { opacity: pressed ? 0.88 : 1 }]}
                    onPress={() => navigation.navigate('Announcements')}
                  >
                    <View style={[styles.actionIconBox, { backgroundColor: theme.coralSoft }]}>
                      <Icon name="bullhorn-outline" size={20} color={theme.coral} />
                    </View>
                    <View style={styles.actionMiddle}>
                      <Text style={[styles.actionTitle, { color: theme.text }]}>Announcements</Text>
                      <Text style={[styles.actionDesc, { color: theme.muted }]}>Post & manage notices</Text>
                    </View>
                    <Icon name="chevron-right" size={20} color={theme.muted} />
                  </Pressable>
                  <View style={[styles.rowDivider, { backgroundColor: theme.border }]} />
                </>
              )}
              {hasPermission('Attendance:Manage') && (
                <Pressable
                  style={({ pressed }) => [styles.actionRow, { opacity: pressed ? 0.88 : 1 }]}
                  onPress={() => navigation.navigate('Attendance')}
                >
                  <View style={[styles.actionIconBox, { backgroundColor: theme.coralSoft }]}>
                    <Icon name="check-all" size={20} color={theme.coral} />
                  </View>
                  <View style={styles.actionMiddle}>
                    <Text style={[styles.actionTitle, { color: theme.text }]}>Log Attendance</Text>
                    <Text style={[styles.actionDesc, { color: theme.muted }]}>Open sessions & check-in members</Text>
                  </View>
                  <Icon name="chevron-right" size={20} color={theme.muted} />
                </Pressable>
              )}
            </View>
          </>
        )}

        {/* ── Announcements Feed ── */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Announcements</Text>
        {mockAnnouncements.map((post) => (
          <Pressable 
            key={post.title} 
            style={({ pressed }) => [styles.feedCard, { backgroundColor: post.color, opacity: pressed ? 0.85 : 1 }]}
            onPress={() => {
              if (post.actionUrl) {
                Linking.openURL(post.actionUrl).catch(() => Alert.alert('Error', 'Could not open video link.'));
              }
            }}
          >
            <View style={styles.feedCardHeader}>
              <Icon name={post.icon} size={18} color="rgba(255,255,255,0.9)" style={{ marginRight: 8 }} />
              <Text style={styles.feedCardTitle}>{post.title}</Text>
              <View style={styles.feedCardTimePill}>
                <Text style={styles.feedCardTime}>{post.time}</Text>
              </View>
            </View>
            <Text style={styles.feedCardDesc}>{post.description}</Text>
          </Pressable>
        ))}

        {/* ── Representative Request Button ── */}
        <View style={styles.requestContainer}>
          <Pressable
            style={({ pressed }) => [
              styles.requestBtn,
              {
                backgroundColor:
                  requestState === 'approved' ? theme.emerald
                  : requestState === 'requested' ? theme.amber
                  : theme.violet,
                opacity: pressed || isWorking ? 0.88 : 1,
              },
            ]}
            onPress={submitRequest}
            disabled={isWorking || currentAccount?.status !== 'approved' || requestState !== 'none'}
          >
            <Icon name={requestButtonIcon} size={18} color="#FFF" style={{ marginRight: 8 }} />
            <Text style={styles.requestBtnText}>
              {isWorking ? 'Submitting...' : requestButtonLabel}
            </Text>
          </Pressable>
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
    marginHorizontal: 20, marginTop: 20, marginBottom: 20, borderRadius: 28,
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
  heroAvatarText: { color: '#FFF', fontSize: 18, fontWeight: '900' },
  staffDot: {
    position: 'absolute', bottom: -2, right: -2,
    width: 14, height: 14, borderRadius: 7, backgroundColor: '#F59E0B', borderWidth: 2, borderColor: '#FFF',
  },

  statsScroll: { paddingHorizontal: 20, gap: 12, paddingBottom: 4, marginBottom: 20 },
  statCard: {
    width: 120, borderRadius: 22, padding: 16, minHeight: 120, justifyContent: 'space-between',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 10, elevation: 3,
  },
  statCardIconStyle: { marginBottom: 6 },
  statCardValue: { fontSize: 20, fontWeight: '900', color: '#FFF', marginBottom: 4 },
  statCardLabel: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.8)', lineHeight: 14 },

  memberCard: {
    marginHorizontal: 20, borderRadius: 24, padding: 20, marginBottom: 24,
    shadowColor: '#7C3AED', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.18, shadowRadius: 16, elevation: 4,
  },
  memberCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  memberCardBrand: { color: 'rgba(255,255,255,0.8)', fontSize: 10, fontWeight: '900', letterSpacing: 1.2 },
  memberCardChip: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, flexDirection: 'row', alignItems: 'center' },
  memberCardChipText: { color: '#FFF', fontSize: 9, fontWeight: '900' },
  memberCardBody: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  memberCardAvatar: {
    width: 52, height: 52, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  memberCardAvatarText: { color: '#FFF', fontSize: 16, fontWeight: '900' },
  memberCardInfo: { flex: 1 },
  memberCardName: { color: '#FFF', fontSize: 17, fontWeight: '900', marginBottom: 2 },
  memberCardId: { color: 'rgba(255,255,255,0.75)', fontSize: 11, fontWeight: '700', marginBottom: 2 },
  memberCardChurch: { color: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: '700' },
  barcodeStrip: {
    flexDirection: 'row', alignItems: 'stretch',
    backgroundColor: '#FFF', height: 34, borderRadius: 8, overflow: 'hidden', paddingHorizontal: 6, gap: 2,
  },
  barcodeLine: { backgroundColor: '#1A1A2E', height: '100%' },

  sectionTitle: { fontSize: 18, fontWeight: '900', marginHorizontal: 20, marginBottom: 12, marginTop: 4, letterSpacing: -0.3 },

  listCard: {
    marginHorizontal: 20, borderRadius: 20, overflow: 'hidden', marginBottom: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  rowDivider: { height: 1, marginHorizontal: 16 },
  actionRow: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  actionIconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  actionMiddle: { flex: 1 },
  actionTitle: { fontSize: 14, fontWeight: '800', marginBottom: 2 },
  actionDesc: { fontSize: 11, fontWeight: '600' },

  feedCard: { marginHorizontal: 20, borderRadius: 22, padding: 18, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 3 },
  feedCardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  feedCardTitle: { fontSize: 14, fontWeight: '900', color: '#FFF', flex: 1, marginRight: 8 },
  feedCardTimePill: { backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  feedCardTime: { fontSize: 10, fontWeight: '800', color: '#FFF' },
  feedCardDesc: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.88)', lineHeight: 18 },

  requestContainer: { paddingHorizontal: 20, marginTop: 4, marginBottom: 20 },
  requestBtn: { height: 54, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  requestBtnText: { color: '#FFF', fontSize: 14, fontWeight: '900' },
});

export default MemberDashboardScreen;
