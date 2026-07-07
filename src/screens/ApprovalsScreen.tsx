import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  FlatList,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../context/AuthContext';
import { getTheme } from '../theme';
import Icon from '../components/AnimatedIcon';

const ApprovalsScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const { accounts, approvePendingMember, approveRepresentativeRequest } = useAuth();
  const [latestCredentials, setLatestCredentials] = useState<{ userId: string; password: string } | null>(null);
  const [isWorking, setIsWorking] = useState(false);

  // ── Animated entrance ──────────────────────────────────────────────────────
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(28)).current;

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

  // ── Business logic (unchanged) ─────────────────────────────────────────────
  const pendingMembers = useMemo(
    () => accounts.filter(account => account.role === 'member' && account.status === 'pending'),
    [accounts],
  );

  const representativeRequests = useMemo(
    () =>
      accounts.filter(
        account =>
          account.role === 'member' &&
          account.status === 'approved' &&
          account.representativeRequestStatus === 'requested',
      ),
    [accounts],
  );

  const approveMember = async (userId: string) => {
    setIsWorking(true);
    const result = await approvePendingMember(userId);
    setIsWorking(false);
    Alert.alert(result.ok ? 'Member approved' : 'Approval blocked', result.message);
  };

  const approveRepresentative = async (userId: string) => {
    setIsWorking(true);
    const result = await approveRepresentativeRequest(userId);
    setIsWorking(false);

    if (!result.ok) {
      Alert.alert('Representative approval blocked', result.message);
      return;
    }

    if (result.representativeUserId && result.representativePassword) {
      setLatestCredentials({
        userId: result.representativeUserId,
        password: result.representativePassword,
      });
    }

    Alert.alert(
      'Representative approved',
      result.representativeUserId && result.representativePassword
        ? `User ID: ${result.representativeUserId}\nPassword: ${result.representativePassword}`
        : result.message,
    );
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />

      <Animated.View
        style={[
          styles.root,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        {/* ── Header banner ─────────────────────────────────────────────── */}
        <View
          style={[
            styles.headerBanner,
            {
              backgroundColor: theme.violetSoft,
              borderColor: theme.border,
            },
          ]}
        >
          {/* Accent strip */}
          <View style={[styles.bannerAccentStrip, { backgroundColor: theme.violet }]} />

          <View style={styles.bannerContent}>
            <Text style={[styles.kicker, { color: theme.violet }]}>ADMIN SYSTEM</Text>
            <Text style={[styles.title, { color: theme.text }]}>Approvals</Text>
            <Text style={[styles.subtitle, { color: theme.muted }]}>
              Clear the member queue first, then promote approved members to representative accounts when needed.
            </Text>
          </View>
        </View>

        {/* ── Latest credentials summary card ───────────────────────────── */}
        {latestCredentials ? (
          <View
            style={[
              styles.summaryCard,
              {
                backgroundColor: theme.amberSoft,
                borderColor: theme.warning + '40',
                shadowColor: theme.warning,
              },
            ]}
          >
            <View style={[styles.summaryInner, { flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
              <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: theme.card, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="shield-key-outline" size={24} color={theme.warning} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.summaryLabel, { color: theme.warning, marginBottom: 2 }]}>
                  NEW REPRESENTATIVE CREATED
                </Text>
                <Text style={[styles.summaryValue, { color: theme.text, fontSize: 16, marginBottom: 2 }]}>
                  ID: {latestCredentials.userId}
                </Text>
                <Text style={[styles.summaryMeta, { color: theme.muted, fontSize: 12 }]}>
                  Password: {latestCredentials.password}
                </Text>
              </View>
            </View>
          </View>
        ) : null}

        {/* ── Pending list ───────────────────────────────────────────────── */}
        <FlatList
          contentContainerStyle={styles.listContent}
          data={[
            ...pendingMembers.map(account => ({ ...account, section: 'member' as const })),
            ...representativeRequests.map(account => ({ ...account, section: 'representative' as const })),
          ]}
          keyExtractor={item => `${item.section}-${item.userId}`}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Pending Approvals</Text>
            </View>
          }
          ListEmptyComponent={
            <View
              style={[
                styles.emptyState,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                  shadowColor: theme.isDark ? '#000' : '#1e293b',
                },
              ]}
            >
              <Icon name="check-decagram-outline" size={48} color={theme.success} style={{ marginBottom: 14 }} />
              <Text style={[styles.emptyTitle, { color: theme.text }]}>Nothing pending</Text>
              <Text style={[styles.emptyText, { color: theme.muted }]}>
                New member registrations and representative requests appear here.
              </Text>
            </View>
          }
          renderItem={({ item }: any) => {
            const isRepresentativeRequest = item.section === 'representative';
            const badgeBackgroundColor = isRepresentativeRequest ? theme.skySoft : theme.amberSoft;
            const badgeTextColor = isRepresentativeRequest ? theme.sky : theme.amber;

            return (
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.border,
                    shadowColor: theme.isDark ? '#000' : '#1e293b',
                  },
                ]}
              >
                <View style={styles.cardRow}>
                  <View style={styles.cardCopy}>
                    <Text style={[styles.cardTitle, { color: theme.text }]}>{item.fullName}</Text>
                    <Text style={[styles.cardMeta, { color: theme.muted }]}>
                      ID: {item.userId}
                    </Text>
                  </View>
                  <View style={[styles.badge, { backgroundColor: badgeBackgroundColor }]}>
                    <Text style={[styles.badgeText, { color: badgeTextColor }]}>
                      {isRepresentativeRequest ? 'Rep Request' : 'Pending Member'}
                    </Text>
                  </View>
                </View>

                <View style={[styles.detailsBox, { backgroundColor: theme.cardAlt, borderColor: theme.border, gap: 6 }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Icon name="email-outline" size={15} color={theme.muted} />
                    <Text style={[styles.detail, { color: theme.text, marginBottom: 0 }]}>{item.email}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Icon name="phone-outline" size={15} color={theme.muted} />
                    <Text style={[styles.detail, { color: theme.text, marginBottom: 0 }]}>{item.mobileNumber}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Icon name="church" size={15} color={theme.muted} />
                    <Text style={[styles.detailLast, { color: theme.text, marginBottom: 0 }]}>{item.churchName}</Text>
                  </View>
                </View>

                <Pressable
                  style={({ pressed }) => [
                    styles.actionButton,
                    {
                      backgroundColor: isRepresentativeRequest ? theme.sky : theme.violet,
                      opacity: pressed || isWorking ? 0.85 : 1,
                      shadowColor: isRepresentativeRequest ? theme.sky : theme.violet,
                    },
                  ]}
                  onPress={() =>
                    isRepresentativeRequest ? approveRepresentative(item.userId) : approveMember(item.userId)
                  }
                  disabled={isWorking}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="check-bold" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.actionText}>
                      {isRepresentativeRequest ? 'Approve Representative' : 'Approve Member'}
                    </Text>
                  </View>
                </Pressable>
              </View>
            );
          }}
        />
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  root: {
    flex: 1,
  },

  // ── Header banner ──────────────────────────────────────────────────────────
  headerBanner: {
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 14,
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  bannerAccentStrip: {
    width: 5,
    borderTopLeftRadius: 24,
    borderBottomLeftRadius: 24,
  },
  bannerContent: {
    flex: 1,
    paddingHorizontal: 18,
    paddingVertical: 18,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '900',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 20,
  },

  // ── Summary / credentials card ─────────────────────────────────────────────
  summaryCard: {
    marginHorizontal: 16,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 14,
    flexDirection: 'row',
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  summaryGoldLine: {
    width: 5,
    backgroundColor: '#f59e0b',
    borderTopLeftRadius: 24,
    borderBottomLeftRadius: 24,
  },
  summaryInner: {
    flex: 1,
    paddingHorizontal: 18,
    paddingVertical: 20,
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  summaryMeta: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },

  // ── FlatList ───────────────────────────────────────────────────────────────
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  listHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.3,
  },

  // ── Pending item card ──────────────────────────────────────────────────────
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginBottom: 14,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  cardCopy: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 4,
  },
  cardMeta: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },

  // ── Badge ──────────────────────────────────────────────────────────────────
  badge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.3,
  },

  // ── Detail rows inside card ────────────────────────────────────────────────
  detailsBox: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 14,
    gap: 4,
  },
  detail: {
    fontSize: 13,
    lineHeight: 22,
    fontWeight: '600',
  },
  detailLast: {
    fontSize: 13,
    lineHeight: 22,
    fontWeight: '600',
  },

  // ── Action button ──────────────────────────────────────────────────────────
  actionButton: {
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 4,
  },
  actionText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.3,
  },

  // ── Empty state ────────────────────────────────────────────────────────────
  emptyState: {
    borderRadius: 24,
    borderWidth: 1,
    paddingVertical: 40,
    paddingHorizontal: 28,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  emptyEmoji: {
    fontSize: 44,
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
});

export default ApprovalsScreen;
