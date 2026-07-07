import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  FlatList,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth, getRoleLabel } from '../context/AuthContext';
import { getTheme } from '../theme';
import Icon from '../components/AnimatedIcon';

// ─── helpers ────────────────────────────────────────────────────────────────

const getInitials = (fullName: string): string => {
  const parts = (fullName || '').trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

type StatusKey = 'approved' | 'pending' | 'rejected' | string;

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  approved: { bg: '#dcfce7', text: '#15803d' },
  pending:  { bg: '#fef3c7', text: '#92400e' },
  rejected: { bg: '#fee2e2', text: '#b91c1c' },
};
const getStatusColors = (status: StatusKey) =>
  STATUS_COLORS[status] ?? { bg: '#f1f5f9', text: '#475569' };

// ─── avatar palette ─────────────────────────────────────────────────────────
const AVATAR_COLORS = [
  '#2563eb', '#6d28d9', '#059669', '#db2777', '#d97706', '#0891b2',
];
const avatarColor = (name: string) =>
  AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

// ─── shadow helper ───────────────────────────────────────────────────────────
const shadowStyle = Platform.select({
  ios: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
  },
  android: { elevation: 3 },
}) ?? {};

import { useNavigation } from '@react-navigation/native';

// ─── component ──────────────────────────────────────────────────────────────

const MembersScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation();
  const { accounts, currentAccount } = useAuth();
  const [searchText, setSearchText] = useState('');

  // ── animated entrance ────────────────────────────────────────────────────
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 480,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 480,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  // ── data ─────────────────────────────────────────────────────────────────
  const members = useMemo(
    () => {
      const allMembers = accounts.filter(account => account.role === 'member');
      if (currentAccount?.role !== 'admin' && currentAccount?.churchName) {
        return allMembers.filter(
          m => m.churchName?.toLowerCase() === currentAccount.churchName.toLowerCase()
        );
      }
      return allMembers;
    },
    [accounts, currentAccount],
  );

  const filteredMembers = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    if (!query) {
      return members;
    }

    return members.filter(member =>
      [
        member.fullName,
        member.userId,
        member.email,
        member.mobileNumber,
        member.churchName,
        member.status,
        member.representativeRequestStatus,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query),
    );
  }, [members, searchText]);

  const totalMembers    = members.length;
  const approvedMembers = members.filter(m => m.status === 'approved').length;
  const pendingMembers  = members.filter(m => m.status === 'pending').length;

  // ── list header (animated) ────────────────────────────────────────────────
  const ListHeader = (
    <Animated.View
      style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
    >
      {/* page header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backBtn, { flexDirection: 'row', alignItems: 'center' }]}>
          <Icon name="arrow-left" size={16} color={theme.violet} style={{ marginRight: 6 }} />
          <Text style={[styles.backText, { color: theme.violet }]}>Back</Text>
        </TouchableOpacity>
        <Text style={[styles.kicker, { color: theme.violet }]}>
          {getRoleLabel(currentAccount?.role ?? 'admin').toUpperCase()}
        </Text>
        <Text style={[styles.title, { color: theme.text }]}>
          {currentAccount?.role === 'representative'
            ? 'Church Member List'
            : 'Member Management'}
        </Text>
        <Text style={[styles.subtitle, { color: theme.muted }]}>
          Review member accounts, approval state, and representative request status.
        </Text>
      </View>

      {/* stat cards */}
      <View style={styles.statsRow}>
        {/* total — uses theme.violet */}
        <View
          style={[
            styles.statCard,
            {
              backgroundColor: theme.violet,
              borderColor: theme.violet,
              ...shadowStyle,
            },
          ]}
        >
          <Text style={styles.statValue}>{totalMembers}</Text>
          <Text style={styles.statLabel}>{'Total\nMembers'}</Text>
        </View>

        {/* approved */}
        <View
          style={[
            styles.statCard,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
              ...shadowStyle,
            },
          ]}
        >
          <View style={[styles.statIconBadge, { backgroundColor: theme.emeraldSoft }]}>
            <Icon name="check" size={16} color={theme.success} />
          </View>
          <Text style={[styles.statValueDark, { color: theme.text }]}>
            {approvedMembers}
          </Text>
          <Text style={[styles.statLabelDark, { color: theme.muted }]}>
            Approved
          </Text>
        </View>

        {/* pending */}
        <View
          style={[
            styles.statCard,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
              ...shadowStyle,
            },
          ]}
        >
          <View style={[styles.statIconBadge, { backgroundColor: theme.amberSoft }]}>
            <Icon name="clock-outline" size={16} color={theme.warning} />
          </View>
          <Text style={[styles.statValueDark, { color: theme.text }]}>
            {pendingMembers}
          </Text>
          <Text style={[styles.statLabelDark, { color: theme.muted }]}>
            Pending
          </Text>
        </View>
      </View>

      {/* search box */}
      <View
        style={[
          styles.searchBoxWrap,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            ...shadowStyle,
          },
        ]}
      >
        <Icon name="magnify" size={20} color={theme.muted} style={{ marginLeft: 6, marginRight: 2 }} />
        <TextInput
          style={[styles.searchInput, { color: theme.text, flex: 1 }]}
          placeholder="Search members..."
          placeholderTextColor={theme.muted}
          value={searchText}
          onChangeText={setSearchText}
        />
        <TouchableOpacity
          style={[styles.searchButton, { backgroundColor: theme.violet }]}
          activeOpacity={0.82}
          onPress={() => Alert.alert('Search', 'Displaying search results.')}
        >
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );

  // ── render item ───────────────────────────────────────────────────────────
  const renderItem = ({ item }: { item: typeof filteredMembers[0] }) => {
    const isApproved = item.status === 'approved';
    const isPending = item.status === 'pending';
    const statusColors = isApproved
      ? { bg: theme.emeraldSoft, text: theme.success }
      : isPending
      ? { bg: theme.amberSoft, text: theme.warning }
      : { bg: theme.border, text: theme.muted };

    const repStatus = item.representativeRequestStatus;
    const repColors = repStatus === 'approved'
      ? { bg: theme.emeraldSoft, text: theme.success }
      : repStatus === 'requested'
      ? { bg: theme.amberSoft, text: theme.warning }
      : { bg: theme.cardAlt, text: theme.muted };

    const initials     = getInitials(item.fullName);
    const bgColor      = avatarColor(item.fullName || '?');

    return (
      <View
        style={[
          styles.memberCard,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            ...shadowStyle,
            flexDirection: 'row',
            alignItems: 'center',
            padding: 16,
            borderRadius: 20,
            marginBottom: 12,
          },
        ]}
      >
        {/* avatar */}
        <View style={[styles.avatarCircle, { backgroundColor: bgColor }]}>
          <Text style={styles.avatarInitials}>{initials}</Text>
        </View>

        {/* info */}
        <View style={styles.memberInfo}>
          <View style={styles.memberTitleRow}>
            <Text
              style={[styles.memberName, { color: theme.text }]}
              numberOfLines={1}
            >
              {item.fullName}
            </Text>
            {/* account status pill */}
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: statusColors.bg },
              ]}
            >
              <Text style={[styles.statusText, { color: statusColors.text }]}>
                {item.status.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={{ gap: 4, marginVertical: 4 }}>
            <Text style={[styles.memberDetail, { color: theme.muted }]} numberOfLines={1}>
              ID: {item.userId}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name="email-outline" size={13} color={theme.muted} />
              <Text style={[styles.memberDetail, { color: theme.muted, marginBottom: 0 }]} numberOfLines={1}>
                {item.email}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name="church" size={13} color={theme.violet} />
              <Text style={[styles.memberDetail, { color: theme.violet, fontWeight: '700', marginBottom: 0 }]} numberOfLines={1}>
                {item.churchName}
              </Text>
            </View>
          </View>

          {/* representative request pill row */}
          <View style={[styles.repRow, { marginTop: 4, borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 8 }]}>
            <Text style={[styles.repLabel, { color: theme.muted, fontSize: 11 }]}>
              REP REQUEST:
            </Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: repColors.bg, paddingVertical: 3, paddingHorizontal: 8 },
              ]}
            >
              <Text style={[styles.statusText, { color: repColors.text, fontSize: 9 }]}>
                {item.representativeRequestStatus.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  // ── empty state ───────────────────────────────────────────────────────────
  const EmptyState = (
    <View
      style={[
        styles.emptyState,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
          ...shadowStyle,
        },
      ]}
    >
      <Icon name="account-search-outline" size={48} color={theme.muted} style={{ marginBottom: 14 }} />
      <Text style={[styles.emptyTitle, { color: theme.text }]}>
        No members found
      </Text>
      <Text style={[styles.emptyText, { color: theme.muted }]}>
        Try a different search term or clear the search box.
      </Text>
    </View>
  );

  // ── jsx ───────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar
        barStyle={theme.isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.bg}
      />
      <View style={styles.container}>
        <FlatList
          data={filteredMembers}
          keyExtractor={item => item.userId}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.membersList}
          ListHeaderComponent={ListHeader}
          ListEmptyComponent={EmptyState}
        />
      </View>
    </SafeAreaView>
  );
};

// ─── styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },

  // header
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  backBtn: {
    marginBottom: 8,
  },
  backText: {
    fontSize: 14,
    fontWeight: '800',
  },
  kicker: {
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },

  // stats
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    minHeight: 100,
    borderRadius: 20,
    padding: 14,
    justifyContent: 'flex-end',
    borderWidth: 1,
  },
  statIconBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statIconEmoji: {
    fontSize: 14,
  },
  statValue: {
    fontSize: 26,
    fontWeight: '900',
    color: '#ffffff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    lineHeight: 15,
    color: '#e0d9ff',
    fontWeight: '700',
  },
  statValueDark: {
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 2,
  },
  statLabelDark: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '700',
  },

  // search
  searchBoxWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 52,
    marginBottom: 18,
    gap: 8,
  },
  searchIcon: {
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    fontSize: 15,
    paddingVertical: 0,
  },
  searchButton: {
    height: 36,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  searchButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
  },

  // list
  membersList: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },

  // member card
  memberCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    gap: 14,
  },

  // avatar
  avatarCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 2,
  },
  avatarInitials: {
    fontSize: 16,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 0.5,
  },

  // member info
  memberInfo: {
    flex: 1,
    minWidth: 0,
  },
  memberTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
    gap: 8,
    flexWrap: 'wrap',
  },
  memberName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: -0.2,
  },
  memberDetail: {
    fontSize: 13,
    marginBottom: 3,
  },
  memberMinistry: {
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 6,
  },

  // rep request row
  repRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  repLabel: {
    fontSize: 12,
    fontWeight: '700',
  },

  // status pill
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },

  // empty state
  emptyState: {
    minHeight: 220,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    borderWidth: 1,
    padding: 32,
    marginTop: 8,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default MembersScreen;
