import React, { useMemo } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from '../components/AnimatedIcon';

import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { getTheme } from '../theme';

const BarChart = ({
  data,
  color,
  maxValue,
}: {
  data: { label: string; value: number }[];
  color: string;
  maxValue: number;
}) => (
  <View style={barStyles.container}>
    {data.map(item => {
      const pct = maxValue > 0 ? (item.value / maxValue) * 100 : 0;
      return (
        <View key={item.label} style={barStyles.col}>
          <Text style={barStyles.barValue}>{item.value}</Text>
          <View style={barStyles.track}>
            <View style={[barStyles.fill, { height: `${Math.max(pct, 4)}%`, backgroundColor: color }]} />
          </View>
          <Text style={barStyles.label}>{item.label}</Text>
        </View>
      );
    })}
  </View>
);

const barStyles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'flex-end', height: 100, gap: 6 },
  col: { flex: 1, alignItems: 'center' },
  track: { width: '100%', flex: 1, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 6, overflow: 'hidden', justifyContent: 'flex-end' },
  fill: { width: '100%', borderRadius: 6 },
  barValue: { fontSize: 9, color: '#ffffff', fontWeight: '800', marginBottom: 3 },
  label: { fontSize: 9, color: 'rgba(255,255,255,0.7)', marginTop: 4, fontWeight: '700' },
});

// KPI insight data with icon names instead of emojis
const getInsightIcon = (label: string): string => {
  const map: Record<string, string> = {
    'Active Members': 'account-group-outline',
    'Total Donations': 'cash-multiple',
    'Church Branches': 'church',
    'Attendance Records': 'clipboard-list-outline',
    'Upcoming Events': 'calendar-clock',
    'Pending Approvals': 'clock-alert-outline',
  };
  return map[label] ?? 'chart-bar';
};

const ReportsAnalyticsScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation();
  const { accounts } = useAuth();
  const { churches, members, donations, events, attendance } = useStore();

  const totalMembers = useMemo(
    () => accounts.filter(a => a.role === 'member' && a.status === 'approved').length,
    [accounts]
  );
  const totalReps = useMemo(
    () => accounts.filter(a => a.role === 'representative').length,
    [accounts]
  );
  const pendingApprovals = useMemo(
    () => accounts.filter(a => a.status === 'pending').length,
    [accounts]
  );
  const totalDonations = useMemo(
    () => donations.reduce((sum, d) => sum + d.amount, 0),
    [donations]
  );
  const avgDonation = donations.length > 0 ? Math.round(totalDonations / donations.length) : 0;

  const donationsByFund = useMemo(() => {
    const map: Record<string, number> = {};
    donations.forEach(d => {
      map[d.fund] = (map[d.fund] ?? 0) + d.amount;
    });
    return Object.entries(map).map(([label, value]) => ({ label, value }));
  }, [donations]);

  const maxDonation = Math.max(...donationsByFund.map(d => d.value), 1);

  const churchAttendanceData = useMemo(() => {
    return churches.slice(0, 5).map(ch => ({
      label: ch.name.split(' ')[0],
      value: attendance.filter(a => a.churchId === ch.id).length,
    }));
  }, [churches, attendance]);

  const maxAttendance = Math.max(...churchAttendanceData.map(d => d.value), 1);

  const upcomingEvents = useMemo(
    () => events.filter(e => new Date(e.scheduledAtISO) >= new Date()).length,
    [events]
  );

  const insights = [
    {
      label: 'Active Members',
      value: totalMembers,
      color: theme.violet,
      colorSoft: theme.violetSoft,
      note: `${totalReps} church representatives`,
    },
    {
      label: 'Total Donations',
      value: `$${totalDonations.toLocaleString()}`,
      color: theme.emerald,
      colorSoft: theme.emeraldSoft,
      note: `Avg $${avgDonation} per donation`,
    },
    {
      label: 'Church Branches',
      value: churches.length,
      color: theme.sky,
      colorSoft: theme.skySoft,
      note: `${members.length} assigned members`,
    },
    {
      label: 'Attendance Records',
      value: attendance.length,
      color: theme.amber,
      colorSoft: theme.amberSoft,
      note: 'Across all services',
    },
    {
      label: 'Upcoming Events',
      value: upcomingEvents,
      color: theme.sky,
      colorSoft: theme.skySoft,
      note: `${events.length} total events`,
    },
    {
      label: 'Pending Approvals',
      value: pendingApprovals,
      color: theme.danger,
      colorSoft: '#fee2e2',
      note: 'Requires admin review',
    },
  ];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Icon name="arrow-left" size={16} color={theme.primary} />
            <Text style={[styles.backText, { color: theme.primary }]}>Back</Text>
          </TouchableOpacity>
          <Text style={[styles.kicker, { color: theme.secondary }]}>Church Insights</Text>
          <Text style={[styles.title, { color: theme.text }]}>Reports & Analytics</Text>
          <Text style={[styles.subtitle, { color: theme.muted }]}>
            Live metrics across all churches and members.
          </Text>
        </View>

        {/* KPI Grid */}
        <View style={styles.kpiGrid}>
          {insights.map(item => (
            <View key={item.label} style={[styles.kpiCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={[styles.kpiIconWrap, { backgroundColor: item.colorSoft }]}>
                <Icon name={getInsightIcon(item.label)} size={20} color={item.color} />
              </View>
              <Text style={[styles.kpiValue, { color: theme.text }]}>{item.value}</Text>
              <Text style={[styles.kpiLabel, { color: theme.text }]}>{item.label}</Text>
              <Text style={[styles.kpiNote, { color: theme.muted }]}>{item.note}</Text>
            </View>
          ))}
        </View>

        {/* Donations by Fund Chart */}
        {donationsByFund.length > 0 && (
          <View style={[styles.chartCard, { backgroundColor: theme.emerald }]}>
            <View style={styles.chartHeaderRow}>
              <Icon name="cash-multiple" size={18} color="rgba(255,255,255,0.9)" />
              <Text style={styles.chartTitle}> Donations by Fund</Text>
            </View>
            <Text style={styles.chartSubtitle}>Total: ${totalDonations.toLocaleString()}</Text>
            <BarChart data={donationsByFund} color="rgba(255,255,255,0.9)" maxValue={maxDonation} />
          </View>
        )}

        {/* Attendance by Church Chart */}
        {churchAttendanceData.length > 0 && (
          <View style={[styles.chartCard, { backgroundColor: theme.primary }]}>
            <View style={styles.chartHeaderRow}>
              <Icon name="clipboard-list-outline" size={18} color="rgba(255,255,255,0.9)" />
              <Text style={styles.chartTitle}> Attendance by Branch</Text>
            </View>
            <Text style={styles.chartSubtitle}>Service check-in records</Text>
            <BarChart data={churchAttendanceData} color="rgba(255,255,255,0.9)" maxValue={maxAttendance} />
          </View>
        )}

        {/* Quick Summary */}
        <View style={[styles.summaryCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.summaryTitleRow}>
            <Icon name="chart-bar" size={16} color={theme.primary} />
            <Text style={[styles.summaryTitle, { color: theme.text }]}> Quick Summary</Text>
          </View>
          {[
            { label: 'Approved members', value: totalMembers, icon: 'account-check-outline' },
            { label: 'Church representatives', value: totalReps, icon: 'account-tie-outline' },
            { label: 'Active branches', value: churches.filter(c => c.status === 'Active').length, icon: 'church' },
            { label: 'Donation transactions', value: donations.length, icon: 'cash-multiple' },
            { label: 'Events scheduled', value: events.length, icon: 'calendar-multiple' },
          ].map((row, i) => (
            <View
              key={row.label}
              style={[styles.summaryRow, i > 0 && { borderTopWidth: 1, borderTopColor: theme.border }]}
            >
              <View style={styles.summaryRowLeft}>
                <Icon name={row.icon} size={14} color={theme.muted} style={{ marginRight: 8 }} />
                <Text style={[styles.summaryLabel, { color: theme.muted }]}>{row.label}</Text>
              </View>
              <Text style={[styles.summaryValue, { color: theme.text }]}>{row.value}</Text>
            </View>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: { paddingBottom: 40 },

  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12 },
  backBtn: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 4 },
  backText: { fontSize: 14, fontWeight: '700' },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 4 },
  title: { fontSize: 28, fontWeight: '900', marginBottom: 4 },
  subtitle: { fontSize: 13, lineHeight: 18 },

  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, gap: 10, marginBottom: 16 },
  kpiCard: {
    width: '46%',
    flexGrow: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  kpiIconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  kpiValue: { fontSize: 22, fontWeight: '900', marginBottom: 2 },
  kpiLabel: { fontSize: 13, fontWeight: '800', marginBottom: 2 },
  kpiNote: { fontSize: 11, lineHeight: 15 },

  chartCard: { marginHorizontal: 20, borderRadius: 18, padding: 18, marginBottom: 16 },
  chartHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
  chartTitle: { fontSize: 16, fontWeight: '900', color: '#ffffff' },
  chartSubtitle: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginBottom: 16, fontWeight: '600' },

  summaryCard: { marginHorizontal: 20, borderRadius: 16, borderWidth: 1, overflow: 'hidden', marginBottom: 20 },
  summaryTitleRow: { flexDirection: 'row', alignItems: 'center', padding: 16, paddingBottom: 12 },
  summaryTitle: { fontSize: 15, fontWeight: '900' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 13 },
  summaryRowLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  summaryLabel: { fontSize: 13, fontWeight: '600' },
  summaryValue: { fontSize: 16, fontWeight: '900' },
});

export default ReportsAnalyticsScreen;
