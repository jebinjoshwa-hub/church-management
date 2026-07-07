import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { useAuth, getRepresentativeStateLabel, UserAccount } from '../context/AuthContext';
import { getTheme } from '../theme';
import Icon from '../components/AnimatedIcon';

const STATE_COLORS: Record<string, { bg: string; text: string }> = {
  active:      { bg: '#dcfce7', text: '#15803d' },
  suspended:   { bg: '#fef3c7', text: '#92400e' },
  deactivated: { bg: '#fee2e2', text: '#b91c1c' },
  removed:     { bg: '#f1f5f9', text: '#475569' },
};

const getStateColors = (state: string) =>
  STATE_COLORS[state] ?? { bg: '#f1f5f9', text: '#475569' };

const AVATAR_PALETTE = ['#2563eb', '#6d28d9', '#059669', '#db2777', '#d97706', '#0891b2'];
const avatarColor = (name: string) => AVATAR_PALETTE[name.charCodeAt(0) % AVATAR_PALETTE.length];

const RepresentativeManagementScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation();
  const {
    accounts,
    suspendRepresentativeAccount,
    deactivateRepresentativeAccount,
    revertRepresentativeToMember,
    resetRepresentativePassword,
  } = useAuth();

  const [search, setSearch] = useState('');
  const [isWorking, setIsWorking] = useState(false);

  const representatives = useMemo(
    () => accounts.filter(a => a.role === 'representative'),
    [accounts],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return representatives;
    return representatives.filter(
      r =>
        r.fullName.toLowerCase().includes(q) ||
        r.userId.toLowerCase().includes(q) ||
        r.churchName.toLowerCase().includes(q),
    );
  }, [representatives, search]);

  const activeCount = representatives.filter(r => r.accountState === 'active').length;
  const suspendedCount = representatives.filter(r => r.accountState === 'suspended').length;

  const runAction = async (label: string, fn: () => Promise<{ ok: boolean; message: string }>) => {
    setIsWorking(true);
    const res = await fn();
    setIsWorking(false);
    Alert.alert(res.ok ? 'Success' : 'Error', res.message);
  };

  const handleSuspend = (rep: UserAccount) => {
    Alert.alert('Suspend Account', `Suspend ${rep.fullName}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Suspend',
        style: 'destructive',
        onPress: () => runAction('Suspend', () => suspendRepresentativeAccount(rep.userId)),
      },
    ]);
  };

  const handleDeactivate = (rep: UserAccount) => {
    Alert.alert('Deactivate Account', `Deactivate ${rep.fullName}? They will no longer be able to log in.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Deactivate',
        style: 'destructive',
        onPress: () => runAction('Deactivate', () => deactivateRepresentativeAccount(rep.userId)),
      },
    ]);
  };

  const handleRevert = (rep: UserAccount) => {
    Alert.alert('Revert to Member', `Revert ${rep.fullName} back to a regular member?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Revert',
        onPress: () => runAction('Revert', () => revertRepresentativeToMember(rep.userId)),
      },
    ]);
  };

  const handleResetPassword = (rep: UserAccount) => {
    Alert.alert('Reset Password', `Reset the password for ${rep.fullName}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        onPress: async () => {
          setIsWorking(true);
          const res = await resetRepresentativePassword(rep.userId);
          setIsWorking(false);
          if (!res.ok) {
            Alert.alert('Error', res.message);
          } else {
            Alert.alert(
              'Password Reset',
              `New password for ${rep.userId}:\n\n${res.representativePassword ?? 'Check admin panel'}`,
            );
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />
      <View style={styles.root}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backBtn, { flexDirection: 'row', alignItems: 'center' }]}>
            <Icon name="arrow-left" size={16} color={theme.violet} style={{ marginRight: 6 }} />
            <Text style={[styles.backText, { color: theme.violet }]}>Back</Text>
          </TouchableOpacity>
          <Text style={[styles.kicker, { color: theme.violet }]}>ADMIN SYSTEM</Text>
          <Text style={[styles.title, { color: theme.text }]}>Representative Management</Text>
          <Text style={[styles.subtitle, { color: theme.muted }]}>
            Manage church representatives approved from member accounts.
          </Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: theme.violetSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
              <Icon name="account-multiple" size={18} color={theme.violet} />
            </View>
            <Text style={[styles.statValue, { color: theme.text }]}>{representatives.length}</Text>
            <Text style={[styles.statLabel, { color: theme.muted }]}>Total Reps</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: theme.emeraldSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
              <Icon name="check-decagram" size={18} color={theme.success} />
            </View>
            <Text style={[styles.statValue, { color: theme.success }]}>{activeCount}</Text>
            <Text style={[styles.statLabel, { color: theme.muted }]}>Active</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: theme.amberSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
              <Icon name="pause-circle-outline" size={18} color={theme.warning} />
            </View>
            <Text style={[styles.statValue, { color: theme.warning }]}>{suspendedCount}</Text>
            <Text style={[styles.statLabel, { color: theme.muted }]}>Suspended</Text>
          </View>
        </View>

        {/* Search */}
        <View style={[styles.searchWrap, { backgroundColor: theme.card, borderColor: theme.border, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 2, height: 50, borderRadius: 14 }]}>
          <Icon name="magnify" size={20} color={theme.muted} style={{ marginRight: 6 }} />
          <TextInput
            style={[styles.searchInput, { color: theme.text, flex: 1, paddingVertical: 4 }]}
            placeholder="Search by name, ID, or church..."
            placeholderTextColor={theme.muted}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* List */}
        <FlatList
          data={filtered}
          keyExtractor={item => item.userId}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const repState = item.accountState ?? 'active';
            const stateColors = repState === 'active'
              ? { bg: theme.emeraldSoft, text: theme.success }
              : repState === 'suspended'
              ? { bg: theme.amberSoft, text: theme.warning }
              : { bg: theme.isDark ? '#3D1313' : '#fee2e2', text: theme.danger };

            const initials = item.fullName.trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
            const ac = avatarColor(item.fullName);
            const isActive = repState === 'active';

            return (
              <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                {/* Top Row */}
                <View style={styles.cardTopRow}>
                  <View style={[styles.avatar, { backgroundColor: ac }]}>
                    <Text style={styles.avatarText}>{initials}</Text>
                  </View>
                  <View style={styles.cardCopy}>
                    <Text style={[styles.cardName, { color: theme.text }]}>{item.fullName}</Text>
                    <Text style={[styles.cardMeta, { color: theme.muted }]}>
                      ID: {item.userId} · {item.churchName}
                    </Text>
                    {item.sourceMemberId ? (
                      <Text style={[styles.cardSource, { color: theme.muted }]}>
                        Source member: {item.sourceMemberId}
                      </Text>
                    ) : null}
                  </View>
                  <View style={[styles.stateBadge, { backgroundColor: stateColors.bg }]}>
                    <Text style={[styles.stateBadgeText, { color: stateColors.text }]}>
                      {getRepresentativeStateLabel(repState).toUpperCase()}
                    </Text>
                  </View>
                </View>

                {/* Contact Info */}
                <View style={[styles.contactRow, { borderTopColor: theme.border, flexDirection: 'row', gap: 16, alignItems: 'center' }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Icon name="phone" size={13} color={theme.muted} />
                    <Text style={[styles.contactItem, { color: theme.muted, marginBottom: 0 }]}>{item.mobileNumber}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Icon name="email" size={13} color={theme.muted} />
                    <Text style={[styles.contactItem, { color: theme.muted, marginBottom: 0 }]}>{item.email}</Text>
                  </View>
                </View>

                {/* Actions */}
                <View style={[styles.actionsRow, { gap: 6, paddingHorizontal: 14, paddingBottom: 14 }]}>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: theme.violetSoft, flexDirection: 'row', alignItems: 'center', gap: 4 }]}
                    onPress={() => handleResetPassword(item)}
                    disabled={isWorking}
                  >
                    <Icon name="key-variant" size={12} color={theme.violet} />
                    <Text style={[styles.actionBtnText, { color: theme.violet }]}>Reset PW</Text>
                  </TouchableOpacity>

                  {isActive ? (
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: theme.amberSoft, flexDirection: 'row', alignItems: 'center', gap: 4 }]}
                      onPress={() => handleSuspend(item)}
                      disabled={isWorking}
                    >
                      <Icon name="pause-circle" size={12} color={theme.warning} />
                      <Text style={[styles.actionBtnText, { color: theme.warning }]}>Suspend</Text>
                    </TouchableOpacity>
                  ) : null}

                  {(repState === 'active' || repState === 'suspended') ? (
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: theme.isDark ? '#3D1313' : '#fee2e2', flexDirection: 'row', alignItems: 'center', gap: 4 }]}
                      onPress={() => handleDeactivate(item)}
                      disabled={isWorking}
                    >
                      <Icon name="minus-circle" size={12} color={theme.danger} />
                      <Text style={[styles.actionBtnText, { color: theme.danger }]}>Deactivate</Text>
                    </TouchableOpacity>
                  ) : null}

                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: theme.coralSoft, flexDirection: 'row', alignItems: 'center', gap: 4 }]}
                    onPress={() => handleRevert(item)}
                    disabled={isWorking}
                  >
                    <Icon name="arrow-left-bold-circle" size={12} color={theme.coral} />
                    <Text style={[styles.actionBtnText, { color: theme.coral }]}>Revert</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={[styles.emptyBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Icon name="account-multiple-outline" size={48} color={theme.muted} style={{ marginBottom: 14 }} />
              <Text style={[styles.emptyTitle, { color: theme.text }]}>No representatives found</Text>
              <Text style={[styles.emptySubtitle, { color: theme.muted }]}>
                Approve a member's representative request from the Approvals screen.
              </Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  backBtn: { marginBottom: 6 },
  backText: { fontSize: 14, fontWeight: '700' },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 4 },
  title: { fontSize: 26, fontWeight: '900', marginBottom: 4 },
  subtitle: { fontSize: 13, lineHeight: 18, marginBottom: 4 },

  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    alignItems: 'center',
  },
  statIcon: { fontSize: 20, marginBottom: 4 },
  statValue: { fontSize: 22, fontWeight: '900', marginBottom: 2 },
  statLabel: { fontSize: 10, fontWeight: '700', textAlign: 'center' },

  searchWrap: { marginHorizontal: 20, marginBottom: 12, borderRadius: 12, borderWidth: 1, padding: 10 },
  searchInput: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, fontSize: 14 },

  listContent: { paddingHorizontal: 20, paddingBottom: 100 },

  card: {
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTopRow: { flexDirection: 'row', alignItems: 'flex-start', padding: 14, gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '900', fontSize: 15 },
  cardCopy: { flex: 1 },
  cardName: { fontSize: 16, fontWeight: '900', marginBottom: 3 },
  cardMeta: { fontSize: 12, fontWeight: '600', marginBottom: 2 },
  cardSource: { fontSize: 11, fontWeight: '600' },
  stateBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: 'flex-start' },
  stateBadgeText: { fontSize: 11, fontWeight: '800' },

  contactRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 1, flexWrap: 'wrap' },
  contactItem: { fontSize: 12, fontWeight: '600' },

  actionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 12 },
  actionBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20 },
  actionBtnText: { fontSize: 12, fontWeight: '800' },

  emptyBox: { borderRadius: 14, borderWidth: 1, padding: 32, alignItems: 'center', marginTop: 20 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '800', marginBottom: 6 },
  emptySubtitle: { fontSize: 13, textAlign: 'center' },
});

export default RepresentativeManagementScreen;
