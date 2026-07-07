import React, { useState, useCallback, useMemo } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useStore } from '../context/StoreContext';
import { SupportRequest, SupportRequestStatus } from '../data/store';
import { getTheme } from '../theme';
import { getChurchImage, getChurchAccentColor } from '../assets/churchImages';

const CATEGORY_ICONS: Record<string, string> = {
  'Bug Report': '🐛',
  'Feature Request': '✨',
  'Content Update': '✏️',
  'Account Issue': '🔐',
  Other: '💬',
};

const STATUS_CONFIG: { status: SupportRequestStatus; color: string; icon: string; next?: SupportRequestStatus }[] = [
  { status: 'Open', color: '#f59e0b', icon: '🟡', next: 'In Progress' },
  { status: 'In Progress', color: '#3b82f6', icon: '🔵', next: 'Resolved' },
  { status: 'Resolved', color: '#10b981', icon: '🟢', next: 'Closed' },
  { status: 'Closed', color: '#6b7280', icon: '⚫' },
];

const FILTER_OPTIONS: (SupportRequestStatus | 'All')[] = ['All', 'Open', 'In Progress', 'Resolved', 'Closed'];

// Church photo card component
const ChurchPhotoHeader = ({ churchName, accent }: { churchName: string; accent: string }) => {
  const img = getChurchImage(churchName);
  return img ? (
    <Image source={img} style={[styles.churchPhoto, { borderColor: accent + '40' }]} resizeMode="cover" />
  ) : (
    <View style={[styles.churchPhotoFallback, { backgroundColor: accent + '20' }]}>
      <Text style={styles.churchPhotoFallbackEmoji}>⛪</Text>
    </View>
  );
};

const AdminSupportRequestsScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation<any>();
  const { supportRequests, updateSupportRequestStatus } = useStore();

  const [activeFilter, setActiveFilter] = useState<SupportRequestStatus | 'All'>('All');
  const [searchText, setSearchText] = useState('');
  const [detailRequest, setDetailRequest] = useState<SupportRequest | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);

  const filtered = useMemo(() => {
    let list = activeFilter === 'All'
      ? supportRequests
      : supportRequests.filter(r => r.status === activeFilter);
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      list = list.filter(r =>
        r.subject.toLowerCase().includes(q) ||
        r.representativeName.toLowerCase().includes(q) ||
        r.churchName.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
      );
    }
    return list;
  }, [supportRequests, activeFilter, searchText]);

  const openCount = supportRequests.filter(r => r.status === 'Open').length;
  const inProgressCount = supportRequests.filter(r => r.status === 'In Progress').length;

  const handleChangeStatus = useCallback((request: SupportRequest) => {
    const options = STATUS_CONFIG.filter(s => s.status !== request.status);
    Alert.alert(
      'Update Status',
      `"${request.subject}" — Change status from "${request.status}" to:`,
      [
        ...options.map(opt => ({
          text: `${opt.icon} ${opt.status}`,
          onPress: () => {
            updateSupportRequestStatus(request.id, opt.status);
            if (detailRequest?.id === request.id) {
              setDetailRequest({ ...request, status: opt.status });
            }
          },
        })),
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  }, [updateSupportRequestStatus, detailRequest]);

  const handleQuickAdvance = useCallback((request: SupportRequest) => {
    const conf = STATUS_CONFIG.find(s => s.status === request.status);
    if (!conf?.next) {
      Alert.alert('Closed', 'This request is already in its final state.');
      return;
    }
    Alert.alert(
      'Advance Status?',
      `Move "${request.subject}" to "${conf.next}"?`,
      [
        {
          text: `Yes, Mark as ${conf.next}`,
          onPress: () => {
            updateSupportRequestStatus(request.id, conf.next!);
            if (detailRequest?.id === request.id) {
              setDetailRequest({ ...request, status: conf.next! });
            }
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  }, [updateSupportRequestStatus, detailRequest]);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const renderCard = ({ item }: { item: SupportRequest }) => {
    const statusConf = STATUS_CONFIG.find(s => s.status === item.status);
    const accentColor = getChurchAccentColor(item.churchName);

    return (
      <Pressable
        style={({ pressed }) => [
          styles.requestCard,
          { backgroundColor: theme.card, borderColor: theme.border, opacity: pressed ? 0.95 : 1 },
        ]}
        onPress={() => {
          setDetailRequest(item);
          setDetailVisible(true);
        }}
      >
        {/* Church Photo Banner */}
        <ChurchPhotoHeader churchName={item.churchName} accent={accentColor} />

        {/* Accent bar */}
        <View style={[styles.cardAccentBar, { backgroundColor: accentColor }]} />

        <View style={styles.cardBody}>
          {/* Top Row: Category chip + Status badge */}
          <View style={styles.cardTop}>
            <View style={[styles.categoryChip, { backgroundColor: accentColor + '18' }]}>
              <Text style={styles.categoryIcon}>{CATEGORY_ICONS[item.category] ?? '📌'}</Text>
              <Text style={[styles.categoryLabel, { color: accentColor }]}>{item.category}</Text>
            </View>
            <Pressable
              style={[styles.statusBadge, { backgroundColor: (statusConf?.color ?? '#6b7280') + '20' }]}
              onPress={() => handleChangeStatus(item)}
            >
              <View style={[styles.statusDot, { backgroundColor: statusConf?.color ?? '#6b7280' }]} />
              <Text style={[styles.statusText, { color: statusConf?.color ?? '#6b7280' }]}>{item.status}</Text>
              <Text style={[{ color: statusConf?.color ?? '#6b7280', fontSize: 10 }]}>▾</Text>
            </Pressable>
          </View>

          {/* Subject */}
          <Text style={[styles.requestSubject, { color: theme.text }]} numberOfLines={2}>{item.subject}</Text>

          {/* Description */}
          <Text style={[styles.requestDesc, { color: theme.muted }]} numberOfLines={2}>{item.description}</Text>

          {/* Divider */}
          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* Footer: Rep + Date + Quick Action */}
          <View style={styles.cardFooter}>
            <View style={styles.repInfo}>
              <View style={[styles.repAvatar, { backgroundColor: accentColor + '20' }]}>
                <Text style={[styles.repAvatarText, { color: accentColor }]}>
                  {item.representativeName.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View>
                <Text style={[styles.repName, { color: theme.text }]}>{item.representativeName}</Text>
                <Text style={[styles.repChurch, { color: theme.muted }]}>⛪ {item.churchName}</Text>
              </View>
            </View>
            {statusConf?.next && (
              <Pressable
                style={[styles.quickAdvanceBtn, { backgroundColor: accentColor }]}
                onPress={() => handleQuickAdvance(item)}
              >
                <Text style={styles.quickAdvanceBtnText}>→ {statusConf.next}</Text>
              </Pressable>
            )}
          </View>

          <Text style={[styles.requestDate, { color: theme.muted }]}>{formatDate(item.createdAtISO)}</Text>
        </View>
      </Pressable>
    );
  };

  const currentDetailStatus = supportRequests.find(r => r.id === detailRequest?.id);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.6 : 1 }]}
          onPress={() => navigation.goBack()}
        >
          <Text style={[styles.backIcon, { color: theme.primary }]}>←</Text>
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Support Inbox</Text>
          <Text style={[styles.headerSubtitle, { color: theme.muted }]}>
            Requests from representatives
          </Text>
        </View>
        {openCount > 0 && (
          <View style={[styles.headerBadge, { backgroundColor: '#f59e0b' }]}>
            <Text style={styles.headerBadgeText}>{openCount} open</Text>
          </View>
        )}
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryRow}>
        {[
          { label: 'Total', value: supportRequests.length, color: theme.primary, bg: theme.primarySoft, icon: '📬' },
          { label: 'Open', value: openCount, color: '#f59e0b', bg: '#fef3c7', icon: '🟡' },
          { label: 'Active', value: inProgressCount, color: '#3b82f6', bg: '#eff6ff', icon: '🔵' },
          { label: 'Resolved', value: supportRequests.filter(r => r.status === 'Resolved').length, color: '#10b981', bg: '#f0fdf4', icon: '🟢' },
        ].map(item => (
          <View key={item.label} style={[styles.summaryCard, { backgroundColor: item.bg }]}>
            <Text style={styles.summaryIcon}>{item.icon}</Text>
            <Text style={[styles.summaryValue, { color: item.color }]}>{item.value}</Text>
            <Text style={[styles.summaryLabel, { color: item.color }]}>{item.label}</Text>
          </View>
        ))}
      </View>

      {/* Search */}
      <View style={[styles.searchWrap, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={styles.searchIcon2}>🔍</Text>
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Search by name, church, subject..."
          placeholderTextColor={theme.muted}
          value={searchText}
          onChangeText={setSearchText}
        />
        {searchText.length > 0 && (
          <Pressable onPress={() => setSearchText('')}>
            <Text style={[{ color: theme.muted, fontSize: 16, paddingHorizontal: 6 }]}>✕</Text>
          </Pressable>
        )}
      </View>

      {/* Filter Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContainer}
      >
        {FILTER_OPTIONS.map(opt => {
          const count = opt === 'All' ? supportRequests.length : supportRequests.filter(r => r.status === opt).length;
          return (
            <Pressable
              key={opt}
              style={[
                styles.filterTab,
                {
                  backgroundColor: activeFilter === opt ? theme.primary : theme.card,
                  borderColor: activeFilter === opt ? theme.primary : theme.border,
                },
              ]}
              onPress={() => setActiveFilter(opt)}
            >
              <Text style={[styles.filterTabText, { color: activeFilter === opt ? '#fff' : theme.muted }]}>{opt}</Text>
              <View style={[styles.filterBubble, { backgroundColor: activeFilter === opt ? 'rgba(255,255,255,0.25)' : theme.bg }]}>
                <Text style={[styles.filterBubbleText, { color: activeFilter === opt ? '#fff' : theme.muted }]}>{count}</Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={[styles.emptyCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No requests here</Text>
            <Text style={[styles.emptyDesc, { color: theme.muted }]}>
              {activeFilter === 'All' ? 'No support requests have been submitted yet.' : `No "${activeFilter}" requests found.`}
            </Text>
          </View>
        }
      />

      {/* Detail Modal */}
      <Modal
        visible={detailVisible && detailRequest !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setDetailVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.detailSheet, { backgroundColor: theme.card }]}>
            <View style={[styles.modalHandle, { backgroundColor: theme.border }]} />

            {detailRequest && (() => {
              const live = currentDetailStatus ?? detailRequest;
              const acc = getChurchAccentColor(live.churchName);
              const img = getChurchImage(live.churchName);
              const stConf = STATUS_CONFIG.find(s => s.status === live.status);
              return (
                <ScrollView showsVerticalScrollIndicator={false}>
                  {/* Church Photo in detail */}
                  {img ? (
                    <Image source={img} style={styles.detailChurchPhoto} resizeMode="cover" />
                  ) : (
                    <View style={[styles.detailChurchPhotoFallback, { backgroundColor: acc + '20' }]}>
                      <Text style={{ fontSize: 48 }}>⛪</Text>
                    </View>
                  )}

                  <View style={styles.detailContent}>
                    <View style={styles.cardTop}>
                      <View style={[styles.categoryChip, { backgroundColor: acc + '18' }]}>
                        <Text style={styles.categoryIcon}>{CATEGORY_ICONS[live.category] ?? '📌'}</Text>
                        <Text style={[styles.categoryLabel, { color: acc }]}>{live.category}</Text>
                      </View>
                      <View style={[styles.statusBadge, { backgroundColor: (stConf?.color ?? '#6b7280') + '20' }]}>
                        <View style={[styles.statusDot, { backgroundColor: stConf?.color ?? '#6b7280' }]} />
                        <Text style={[styles.statusText, { color: stConf?.color ?? '#6b7280' }]}>{live.status}</Text>
                      </View>
                    </View>

                    <Text style={[styles.detailSubject, { color: theme.text }]}>{live.subject}</Text>
                    <Text style={[styles.detailDesc, { color: theme.muted }]}>{live.description}</Text>

                    <View style={[styles.detailRepRow, { backgroundColor: theme.bg, borderColor: theme.border }]}>
                      <View style={[styles.repAvatar, { backgroundColor: acc + '20' }]}>
                        <Text style={[styles.repAvatarText, { color: acc }]}>{live.representativeName.charAt(0)}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.repName, { color: theme.text }]}>{live.representativeName}</Text>
                        <Text style={[styles.repChurch, { color: theme.muted }]}>⛪ {live.churchName}</Text>
                        <Text style={[styles.repChurch, { color: theme.muted }]}>📅 {formatDate(live.createdAtISO)}</Text>
                      </View>
                    </View>

                    {/* Status action buttons */}
                    <Text style={[styles.detailActionTitle, { color: theme.text }]}>Update Status</Text>
                    <View style={styles.detailActionRow}>
                      {STATUS_CONFIG.filter(s => s.status !== live.status).map(s => (
                        <Pressable
                          key={s.status}
                          style={[styles.detailActionBtn, { backgroundColor: s.color + '15', borderColor: s.color + '40' }]}
                          onPress={() => {
                            updateSupportRequestStatus(live.id, s.status);
                            setDetailVisible(false);
                          }}
                        >
                          <Text style={{ fontSize: 14 }}>{s.icon}</Text>
                          <Text style={[styles.detailActionBtnText, { color: s.color }]}>{s.status}</Text>
                        </Pressable>
                      ))}
                    </View>

                    <Pressable
                      style={[styles.detailCloseBtn, { borderColor: theme.border }]}
                      onPress={() => setDetailVisible(false)}
                    >
                      <Text style={[styles.detailCloseBtnText, { color: theme.muted }]}>Close</Text>
                    </Pressable>
                  </View>
                </ScrollView>
              );
            })()}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 8, marginRight: 4 },
  backIcon: { fontSize: 22, fontWeight: '700' },
  headerCenter: { flex: 1, marginLeft: 4 },
  headerTitle: { fontSize: 17, fontWeight: '900', letterSpacing: -0.3 },
  headerSubtitle: { fontSize: 11, fontWeight: '600', marginTop: 1 },
  headerBadge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  headerBadgeText: { color: '#fff', fontSize: 11, fontWeight: '900' },

  summaryRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingVertical: 14 },
  summaryCard: { flex: 1, borderRadius: 14, padding: 10, alignItems: 'center' },
  summaryIcon: { fontSize: 16, marginBottom: 4 },
  summaryValue: { fontSize: 18, fontWeight: '900' },
  summaryLabel: { fontSize: 10, fontWeight: '800', marginTop: 1 },

  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 46,
    marginBottom: 10,
  },
  searchIcon2: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, fontWeight: '600' },

  filterScroll: { maxHeight: 50 },
  filterContainer: { paddingHorizontal: 16, gap: 8, paddingBottom: 8 },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 6,
    gap: 6,
  },
  filterTabText: { fontSize: 13, fontWeight: '800' },
  filterBubble: { borderRadius: 10, paddingHorizontal: 6, paddingVertical: 1 },
  filterBubbleText: { fontSize: 11, fontWeight: '900' },

  listContent: { padding: 16, paddingBottom: 40 },

  requestCard: {
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  churchPhoto: {
    width: '100%',
    height: 130,
    borderWidth: 0,
  },
  churchPhotoFallback: {
    width: '100%',
    height: 130,
    alignItems: 'center',
    justifyContent: 'center',
  },
  churchPhotoFallbackEmoji: { fontSize: 48 },
  cardAccentBar: { height: 4 },
  cardBody: { padding: 16 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  categoryChip: { flexDirection: 'row', alignItems: 'center', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, gap: 5 },
  categoryIcon: { fontSize: 13 },
  categoryLabel: { fontSize: 11, fontWeight: '800' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5, gap: 5 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11, fontWeight: '800' },
  requestSubject: { fontSize: 15, fontWeight: '900', marginBottom: 6, letterSpacing: -0.2 },
  requestDesc: { fontSize: 13, fontWeight: '500', lineHeight: 19, marginBottom: 14 },
  divider: { height: 1, marginBottom: 12 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  repInfo: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  repAvatar: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  repAvatarText: { fontSize: 15, fontWeight: '900' },
  repName: { fontSize: 13, fontWeight: '800' },
  repChurch: { fontSize: 11, fontWeight: '600' },
  quickAdvanceBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  quickAdvanceBtnText: { color: '#fff', fontSize: 11, fontWeight: '900' },
  requestDate: { fontSize: 11, fontWeight: '600' },

  emptyCard: { borderRadius: 20, borderWidth: 1, padding: 32, alignItems: 'center', marginTop: 8 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '900', marginBottom: 6 },
  emptyDesc: { fontSize: 13, fontWeight: '600', textAlign: 'center', lineHeight: 19 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  detailSheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '90%', overflow: 'hidden' },
  modalHandle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginVertical: 14 },
  detailChurchPhoto: { width: '100%', height: 180 },
  detailChurchPhotoFallback: { width: '100%', height: 140, alignItems: 'center', justifyContent: 'center' },
  detailContent: { padding: 20 },
  detailSubject: { fontSize: 20, fontWeight: '900', marginBottom: 10, letterSpacing: -0.5, marginTop: 10 },
  detailDesc: { fontSize: 14, lineHeight: 22, marginBottom: 20 },
  detailRepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 20,
  },
  detailActionTitle: { fontSize: 14, fontWeight: '900', marginBottom: 12 },
  detailActionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  detailActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  detailActionBtnText: { fontSize: 13, fontWeight: '800' },
  detailCloseBtn: { borderRadius: 16, borderWidth: 1.5, paddingVertical: 14, alignItems: 'center', marginBottom: 10 },
  detailCloseBtnText: { fontSize: 15, fontWeight: '800' },
});

export default AdminSupportRequestsScreen;
