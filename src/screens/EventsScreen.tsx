import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from '../components/AnimatedIcon';

import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { getTheme } from '../theme';
import { EventItem } from '../data/store';

const formatDate = (iso: string) => {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return iso;
  }
};

const formatTime = (iso: string) => {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
};

const getDaysUntil = (iso: string) => {
  try {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const d = new Date(iso);
    d.setHours(0, 0, 0, 0);
    const diff = Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    if (diff < 0) return `${Math.abs(diff)}d ago`;
    return `In ${diff} days`;
  } catch {
    return '';
  }
};

// Accent palette cycling for event cards
const ACCENT_COLORS = ['#7C3AED', '#F97316', '#10B981', '#F59E0B', '#EF4444', '#0EA5E9'];

const EventsScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation();
  const { events, churches, createEvent, members } = useStore();
  const { currentAccount } = useAuth();

  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formTime, setFormTime] = useState('');
  const [formChurchId, setFormChurchId] = useState('All');

  const domainMember = useMemo(
    () => members.find(m => m.id === currentAccount?.userId || m.phone === currentAccount?.mobileNumber),
    [members, currentAccount],
  );

  const isManagement = useMemo(() => {
    if (currentAccount?.role === 'admin' || currentAccount?.role === 'representative') {
      return true;
    }
    if (currentAccount?.role === 'member' && domainMember?.role === 'Church Staff') {
      return domainMember.permissions.includes('Events:Manage');
    }
    return false;
  }, [currentAccount, domainMember]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    let visibleList = events;
    if (currentAccount?.role === 'member' || currentAccount?.role === 'representative') {
      const localChurch = currentAccount.churchName;
      const targetChurchId = churches.find(c => c.name.toLowerCase() === localChurch?.toLowerCase())?.id || '';
      visibleList = events.filter(
        e => e.churchId === 'All' || e.churchId === targetChurchId
      );
    }

    if (!q) return visibleList;
    return visibleList.filter(
      e => e.title.toLowerCase().includes(q) || e.churchId.toLowerCase().includes(q)
    );
  }, [events, search, currentAccount, churches]);

  const upcoming = useMemo(
    () => filtered.filter(e => new Date(e.scheduledAtISO) >= new Date()),
    [filtered]
  );

  const openModal = () => {
    setFormTitle('');
    setFormDate('');
    setFormTime('');

    let defaultChurchId = 'All';
    if (currentAccount?.role === 'representative' || currentAccount?.role === 'member') {
      defaultChurchId = churches.find(
        c => c.name.toLowerCase() === currentAccount.churchName?.toLowerCase()
      )?.id || 'All';
    }
    setFormChurchId(defaultChurchId);
    setModalVisible(true);
  };

  const getChurchName = (churchId: string) => {
    if (churchId === 'All') return 'All Branches';
    return churches.find(c => c.id === churchId)?.name ?? churchId;
  };

  const handleSave = () => {
    if (!formTitle.trim() || !formDate.trim() || !formTime.trim()) {
      Alert.alert('Validation', 'Title, Date, and Time are required.');
      return;
    }

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(formDate.trim())) {
      Alert.alert('Validation', 'Please provide Date in YYYY-MM-DD format.');
      return;
    }

    const timeRegex = /^\d{2}:\d{2}$/;
    if (!timeRegex.test(formTime.trim())) {
      Alert.alert('Validation', 'Please provide Time in HH:MM (24-hour) format.');
      return;
    }

    const iso = `${formDate.trim()}T${formTime.trim()}:00.000Z`;

    createEvent({
      title: formTitle.trim(),
      scheduledAtISO: iso,
      churchId: formChurchId,
    });

    setModalVisible(false);
    Alert.alert('Event Added', `"${formTitle.trim()}" has been scheduled.`);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />
      <View style={styles.root}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Icon name="arrow-left" size={16} color={theme.primary} />
            <Text style={[styles.backText, { color: theme.primary }]}>Back</Text>
          </TouchableOpacity>
          <Text style={[styles.kicker, { color: theme.secondary }]}>Church Events</Text>
          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: theme.text }]}>Events</Text>
            {isManagement && (
              <TouchableOpacity
                style={[styles.addBtn, { backgroundColor: theme.primary }]}
                onPress={openModal}
              >
                <Icon name="plus" size={14} color="#fff" />
                <Text style={styles.addBtnText}>Add Event</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Summary Banner */}
        <View style={[styles.bannerCard, { backgroundColor: theme.secondary }]}>
          <View style={styles.bannerStats}>
            <View style={styles.bannerStat}>
              <Icon name="calendar-multiple" size={18} color="rgba(255,255,255,0.8)" style={{ marginBottom: 4 }} />
              <Text style={styles.bannerStatValue}>{filtered.length}</Text>
              <Text style={styles.bannerStatLabel}>Total Events</Text>
            </View>
            <View style={styles.bannerDivider} />
            <View style={styles.bannerStat}>
              <Icon name="calendar-clock" size={18} color="rgba(255,255,255,0.8)" style={{ marginBottom: 4 }} />
              <Text style={styles.bannerStatValue}>{upcoming.length}</Text>
              <Text style={styles.bannerStatLabel}>Upcoming</Text>
            </View>
            <View style={styles.bannerDivider} />
            <View style={styles.bannerStat}>
              <Icon name="calendar-check" size={18} color="rgba(255,255,255,0.8)" style={{ marginBottom: 4 }} />
              <Text style={styles.bannerStatValue}>{Math.max(filtered.length - upcoming.length, 0)}</Text>
              <Text style={styles.bannerStatLabel}>Completed</Text>
            </View>
          </View>
        </View>

        {/* Search */}
        <View style={[styles.searchWrap, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Icon name="magnify" size={18} color={theme.muted} style={{ marginRight: 8 }} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search events..."
            placeholderTextColor={theme.muted}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* List */}
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item, index }) => {
            const isPast = new Date(item.scheduledAtISO) < new Date();
            const accentColor = ACCENT_COLORS[index % ACCENT_COLORS.length];
            const daysLabel = getDaysUntil(item.scheduledAtISO);
            return (
              <View style={[styles.eventCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Image 
                  source={{ uri: `https://picsum.photos/400/150?random=${index}` }} 
                  style={styles.eventImage} 
                />
                <View style={[styles.eventAccent, { backgroundColor: accentColor }]} />
                <View style={styles.eventBody}>
                  <View style={styles.eventTopRow}>
                    <Text style={[styles.eventTitle, { color: theme.text }]} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <View style={[
                      styles.statusPill,
                      { backgroundColor: isPast ? theme.cardAlt : accentColor + '20' }
                    ]}>
                      <Text style={[styles.statusPillText, { color: isPast ? theme.muted : accentColor }]}>
                        {isPast ? 'Past' : 'Upcoming'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.eventMeta}>
                    <Icon name="calendar-outline" size={13} color={theme.muted} />
                    <Text style={[styles.eventMetaText, { color: theme.muted }]}>
                      {' '}{formatDate(item.scheduledAtISO)} · {formatTime(item.scheduledAtISO)}
                    </Text>
                  </View>

                  <View style={styles.eventMeta}>
                    <Icon name="church" size={13} color={theme.muted} />
                    <Text style={[styles.eventMetaText, { color: theme.muted }]}>
                      {' '}{getChurchName(item.churchId)}
                    </Text>
                  </View>

                  {!isPast && (
                    <View style={[styles.countdownBadge, { backgroundColor: accentColor }]}>
                      <Icon name="clock-outline" size={11} color="#fff" />
                      <Text style={styles.countdownText}> {daysLabel}</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={[styles.emptyBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={[styles.emptyIconWrap, { backgroundColor: theme.secondarySoft }]}>
                <Icon name="calendar-blank-outline" size={36} color={theme.secondary} />
              </View>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>No events found</Text>
              <Text style={[styles.emptySubtitle, { color: theme.muted }]}>
                No scheduled activities currently.
              </Text>
            </View>
          }
        />
      </View>

      {/* Add Event Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.card }]}>
            <View style={[styles.modalHandle, { backgroundColor: theme.border }]} />

            <View style={styles.modalHeaderRow}>
              <View style={[styles.modalIconWrap, { backgroundColor: theme.secondarySoft }]}>
                <Icon name="calendar-plus" size={22} color={theme.secondary} />
              </View>
              <Text style={[styles.modalTitle, { color: theme.text }]}>New Event</Text>
            </View>

            <Text style={[styles.modalLabel, { color: theme.muted }]}>Event Title</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: theme.cardAlt, color: theme.text, borderColor: theme.border }]}
              placeholder="e.g. Youth Fellowship Night"
              placeholderTextColor={theme.muted}
              value={formTitle}
              onChangeText={setFormTitle}
            />

            <Text style={[styles.modalLabel, { color: theme.muted }]}>Date (YYYY-MM-DD)</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: theme.cardAlt, color: theme.text, borderColor: theme.border }]}
              placeholder="e.g. 2026-07-15"
              placeholderTextColor={theme.muted}
              value={formDate}
              onChangeText={setFormDate}
            />

            <Text style={[styles.modalLabel, { color: theme.muted }]}>Time (HH:MM)</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: theme.cardAlt, color: theme.text, borderColor: theme.border }]}
              placeholder="e.g. 18:00"
              placeholderTextColor={theme.muted}
              value={formTime}
              onChangeText={setFormTime}
            />

            {currentAccount?.role === 'admin' && (
              <>
                <Text style={[styles.modalLabel, { color: theme.muted }]}>Branch</Text>
                <View style={styles.selectorRow}>
                  <TouchableOpacity
                    style={[
                      styles.selectorPill,
                      formChurchId === 'All'
                        ? { backgroundColor: theme.primary }
                        : { backgroundColor: theme.cardAlt, borderColor: theme.border, borderWidth: 1 },
                    ]}
                    onPress={() => setFormChurchId('All')}
                  >
                    <Text style={[styles.selectorPillText, formChurchId === 'All' ? { color: '#fff' } : { color: theme.text }]}>
                      All
                    </Text>
                  </TouchableOpacity>
                  {churches.map(c => (
                    <TouchableOpacity
                      key={c.id}
                      style={[
                        styles.selectorPill,
                        formChurchId === c.id
                          ? { backgroundColor: theme.primary }
                          : { backgroundColor: theme.cardAlt, borderColor: theme.border, borderWidth: 1 },
                      ]}
                      onPress={() => setFormChurchId(c.id)}
                    >
                      <Text style={[styles.selectorPillText, formChurchId === c.id ? { color: '#fff' } : { color: theme.text }]}>
                        {c.name.split(' ')[0]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalCancelBtn, { borderColor: theme.border, borderWidth: 1.5 }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={[styles.modalCancelText, { color: theme.muted }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSaveBtn, { backgroundColor: theme.primary }]}
                onPress={handleSave}
              >
                <Icon name="content-save-outline" size={15} color="#fff" />
                <Text style={styles.modalSaveText}> Save Event</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  root: { flex: 1 },

  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 },
  backBtn: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 4 },
  backText: { fontSize: 14, fontWeight: '700' },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 4 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  title: { fontSize: 26, fontWeight: '900' },
  addBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, gap: 4 },
  addBtnText: { color: '#ffffff', fontWeight: '800', fontSize: 12 },

  bannerCard: { marginHorizontal: 20, marginBottom: 14, borderRadius: 18, padding: 18 },
  bannerStats: { flexDirection: 'row', alignItems: 'center' },
  bannerStat: { flex: 1, alignItems: 'center' },
  bannerStatValue: { fontSize: 26, fontWeight: '900', color: '#ffffff' },
  bannerStatLabel: { fontSize: 11, color: 'rgba(255,255,255,0.75)', fontWeight: '700', marginTop: 2 },
  bannerDivider: { width: 1, height: 48, backgroundColor: 'rgba(255,255,255,0.25)' },

  searchWrap: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 12, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10 },
  searchInput: { flex: 1, fontSize: 14, fontWeight: '600' },

  listContent: { paddingHorizontal: 20, paddingBottom: 100 },

  eventCard: { borderRadius: 16, borderWidth: 1, marginBottom: 16, flexDirection: 'column', overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  eventImage: { width: '100%', height: 130, resizeMode: 'cover' },
  eventAccent: { height: 4, width: '100%' },
  eventBody: { padding: 16 },
  eventTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  eventTitle: { flex: 1, fontSize: 16, fontWeight: '800', marginRight: 8 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  statusPillText: { fontSize: 11, fontWeight: '800' },
  eventMeta: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  eventMetaText: { fontSize: 13, fontWeight: '700' },
  countdownBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginTop: 8 },
  countdownText: { fontSize: 11, color: '#ffffff', fontWeight: '800' },

  emptyBox: { borderRadius: 16, borderWidth: 1, padding: 32, alignItems: 'center', marginTop: 24 },
  emptyIconWrap: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '800', marginBottom: 6 },
  emptySubtitle: { fontSize: 13, textAlign: 'center' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingTop: 16 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  modalIconWrap: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  modalTitle: { fontSize: 20, fontWeight: '900' },
  modalLabel: { fontSize: 11, fontWeight: '800', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  modalInput: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, marginBottom: 14, fontWeight: '600' },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  modalCancelBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  modalCancelText: { fontWeight: '800', fontSize: 14 },
  modalSaveBtn: { flex: 2, paddingVertical: 12, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  modalSaveText: { color: '#ffffff', fontWeight: '800', fontSize: 14 },
  selectorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  selectorPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  selectorPillText: { fontSize: 12, fontWeight: '800' },
});

export default EventsScreen;
