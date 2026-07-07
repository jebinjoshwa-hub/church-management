import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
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
import Icon from '../components/AnimatedIcon';

import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { getTheme } from '../theme';
import { Announcement } from '../data/store';

const timeAgo = (iso: string) => {
  try {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  } catch {
    return 'Recently';
  }
};

const AnnouncementsScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation();
  const { announcements, churches, createAnnouncement, members } = useStore();
  const { currentAccount } = useAuth();

  const [search, setSearch] = useState('');
  const [detailVisible, setDetailVisible] = useState(false);
  const [detailItem, setDetailItem] = useState<Announcement | null>(null);
  const [addVisible, setAddVisible] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formBody, setFormBody] = useState('');
  const [formAudience, setFormAudience] = useState('All');

  const domainMember = useMemo(
    () => members.find(m => m.id === currentAccount?.userId || m.phone === currentAccount?.mobileNumber),
    [members, currentAccount],
  );

  const isManagement = useMemo(() => {
    if (currentAccount?.role === 'admin' || currentAccount?.role === 'representative') {
      return true;
    }
    if (currentAccount?.role === 'member' && domainMember?.role === 'Church Staff') {
      return domainMember.permissions.includes('Announcements:Manage');
    }
    return false;
  }, [currentAccount, domainMember]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    let visibleList = announcements;
    if (currentAccount?.role === 'member' || currentAccount?.role === 'representative') {
      const localChurch = currentAccount.churchName;
      const targetChurchId = churches.find(c => c.name.toLowerCase() === localChurch?.toLowerCase())?.id || '';
      visibleList = announcements.filter(
        a => a.audienceChurchId === 'All' || a.audienceChurchId === targetChurchId
      );
    }

    if (!q) return visibleList;
    return visibleList.filter(
      a => a.title.toLowerCase().includes(q) || a.body.toLowerCase().includes(q)
    );
  }, [announcements, search, currentAccount, churches]);

  const getChurchName = (audienceId: string) => {
    if (audienceId === 'All') return 'All Branches';
    return churches.find(c => c.id === audienceId)?.name ?? audienceId;
  };

  const getAudienceColor = (audienceId: string) => {
    if (audienceId === 'All') return theme.secondary;
    return theme.primary;
  };

  const handleSave = () => {
    if (!formTitle.trim() || !formBody.trim()) {
      Alert.alert('Validation', 'Please provide a title and body.');
      return;
    }

    let targetAudience = formAudience;
    if (currentAccount?.role === 'representative' || currentAccount?.role === 'member') {
      const localChurch = currentAccount.churchName;
      targetAudience = churches.find(c => c.name.toLowerCase() === localChurch?.toLowerCase())?.id || 'All';
    }

    createAnnouncement({
      title: formTitle.trim(),
      body: formBody.trim(),
      audienceChurchId: targetAudience,
    });

    setFormTitle('');
    setFormBody('');
    setAddVisible(false);
    Alert.alert('Success', 'Announcement published successfully!');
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
          <Text style={[styles.kicker, { color: theme.secondary }]}>Church Notices</Text>
          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: theme.text }]}>Announcements</Text>
            {isManagement && (
              <TouchableOpacity
                style={[styles.addBtn, { backgroundColor: theme.primary }]}
                onPress={() => {
                  setFormTitle('');
                  setFormBody('');
                  let defaultAudience = 'All';
                  if (currentAccount?.role === 'representative' || currentAccount?.role === 'member') {
                    defaultAudience = churches.find(
                      c => c.name.toLowerCase() === currentAccount.churchName?.toLowerCase()
                    )?.id || 'All';
                  }
                  setFormAudience(defaultAudience);
                  setAddVisible(true);
                }}
              >
                <Icon name="plus" size={14} color="#fff" />
                <Text style={styles.addBtnText}>Add Notice</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Stats bar */}
        <View style={[styles.statsBanner, { backgroundColor: theme.primary }]}>
          <View style={styles.statItem}>
            <Icon name="bullhorn-outline" size={18} color="rgba(255,255,255,0.85)" style={{ marginBottom: 3 }} />
            <Text style={styles.statNum}>{filtered.length}</Text>
            <Text style={styles.statLabel}>Notices</Text>
          </View>
          <View style={styles.statsDivider} />
          <View style={styles.statItem}>
            <Icon name="account-group-outline" size={18} color="rgba(255,255,255,0.85)" style={{ marginBottom: 3 }} />
            <Text style={styles.statNum}>{announcements.filter(a => a.audienceChurchId === 'All').length}</Text>
            <Text style={styles.statLabel}>All Branches</Text>
          </View>
          <View style={styles.statsDivider} />
          <View style={styles.statItem}>
            <Icon name="church" size={18} color="rgba(255,255,255,0.85)" style={{ marginBottom: 3 }} />
            <Text style={styles.statNum}>{announcements.filter(a => a.audienceChurchId !== 'All').length}</Text>
            <Text style={styles.statLabel}>Local</Text>
          </View>
        </View>

        {/* Search */}
        <View style={[styles.searchWrap, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Icon name="magnify" size={18} color={theme.muted} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search announcements..."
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
          renderItem={({ item }) => {
            const audColor = getAudienceColor(item.audienceChurchId);
            return (
              <Pressable
                style={({ pressed }) => [
                  styles.announceCard,
                  { backgroundColor: theme.card, borderColor: theme.border, opacity: pressed ? 0.92 : 1 },
                ]}
                onPress={() => {
                  setDetailItem(item);
                  setDetailVisible(true);
                }}
              >
                {/* Top accent stripe */}
                <View style={[styles.cardStripe, { backgroundColor: audColor }]} />

                <View style={styles.cardContent}>
                  <View style={styles.cardTopRow}>
                    <View style={[styles.audiencePill, { backgroundColor: audColor + '18' }]}>
                      <Icon name="map-marker-outline" size={11} color={audColor} />
                      <Text style={[styles.audiencePillText, { color: audColor }]}>
                        {' '}{getChurchName(item.audienceChurchId)}
                      </Text>
                    </View>
                    <Text style={[styles.timeAgo, { color: theme.muted }]}>{timeAgo(item.createdAtISO)}</Text>
                  </View>
                  <Text style={[styles.cardTitle, { color: theme.text }]}>{item.title}</Text>
                  <Text style={[styles.cardBody, { color: theme.muted }]} numberOfLines={2}>
                    {item.body}
                  </Text>
                  <View style={styles.readMoreRow}>
                    <Text style={[styles.readMore, { color: theme.primary }]}>Read notice</Text>
                    <Icon name="arrow-right" size={13} color={theme.primary} />
                  </View>
                </View>
              </Pressable>
            );
          }}
          ListEmptyComponent={
            <View style={[styles.emptyBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={[styles.emptyIconWrap, { backgroundColor: theme.primarySoft }]}>
                <Icon name="bullhorn-outline" size={36} color={theme.primary} />
              </View>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>No notices found</Text>
              <Text style={[styles.emptySubtitle, { color: theme.muted }]}>
                Check back later or post a new notice if you are a representative.
              </Text>
            </View>
          }
        />
      </View>

      {/* Detail Modal */}
      <Modal
        visible={detailVisible && detailItem !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setDetailVisible(false)}>
          <View style={[styles.modalCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            {detailItem && (
              <>
                <View style={styles.modalTopRow}>
                  <View style={[styles.audiencePill, { backgroundColor: getAudienceColor(detailItem.audienceChurchId) + '18' }]}>
                    <Icon name="map-marker-outline" size={11} color={getAudienceColor(detailItem.audienceChurchId)} />
                    <Text style={[styles.audiencePillText, { color: getAudienceColor(detailItem.audienceChurchId) }]}>
                      {' '}{getChurchName(detailItem.audienceChurchId)}
                    </Text>
                  </View>
                  <Text style={[styles.timeAgo, { color: theme.muted }]}>{timeAgo(detailItem.createdAtISO)}</Text>
                </View>
                <Text style={[styles.modalTitle, { color: theme.text }]}>{detailItem.title}</Text>
                <Text style={[styles.modalBody, { color: theme.text }]}>{detailItem.body}</Text>
                <TouchableOpacity
                  style={[styles.modalCloseBtn, { backgroundColor: theme.primary }]}
                  onPress={() => setDetailVisible(false)}
                >
                  <Text style={styles.modalCloseBtnText}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </Pressable>
      </Modal>

      {/* Add Notice Modal */}
      <Modal
        visible={addVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAddVisible(false)}
      >
        <View style={styles.modalOverlayBottom}>
          <View style={[styles.addCard, { backgroundColor: theme.card }]}>
            <View style={[styles.modalHandle, { backgroundColor: theme.border }]} />

            <View style={styles.addCardHeaderRow}>
              <View style={[styles.addCardIconWrap, { backgroundColor: theme.primarySoft }]}>
                <Icon name="bullhorn-outline" size={22} color={theme.primary} />
              </View>
              <Text style={[styles.addCardTitle, { color: theme.text }]}>Publish Announcement</Text>
            </View>

            <Text style={[styles.label, { color: theme.muted }]}>Title</Text>
            <TextInput
              style={[styles.input, { color: theme.text, backgroundColor: theme.cardAlt, borderColor: theme.border }]}
              placeholder="e.g. Weekly Fellowship Notice"
              placeholderTextColor={theme.muted}
              value={formTitle}
              onChangeText={setFormTitle}
            />

            <Text style={[styles.label, { color: theme.muted }]}>Notice Content</Text>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                { color: theme.text, backgroundColor: theme.cardAlt, borderColor: theme.border },
              ]}
              placeholder="Enter announcement details..."
              placeholderTextColor={theme.muted}
              multiline
              numberOfLines={4}
              value={formBody}
              onChangeText={setFormBody}
            />

            {currentAccount?.role === 'admin' && (
              <>
                <Text style={[styles.label, { color: theme.muted }]}>Target Audience</Text>
                <View style={styles.audienceSelector}>
                  <TouchableOpacity
                    style={[
                      styles.selectorPill,
                      formAudience === 'All'
                        ? { backgroundColor: theme.primary }
                        : { backgroundColor: theme.cardAlt, borderColor: theme.border, borderWidth: 1 },
                    ]}
                    onPress={() => setFormAudience('All')}
                  >
                    <Text style={[styles.selectorPillText, formAudience === 'All' ? { color: '#fff' } : { color: theme.text }]}>
                      All Branches
                    </Text>
                  </TouchableOpacity>
                  {churches.map(c => (
                    <TouchableOpacity
                      key={c.id}
                      style={[
                        styles.selectorPill,
                        formAudience === c.id
                          ? { backgroundColor: theme.primary }
                          : { backgroundColor: theme.cardAlt, borderColor: theme.border, borderWidth: 1 },
                      ]}
                      onPress={() => setFormAudience(c.id)}
                    >
                      <Text style={[styles.selectorPillText, formAudience === c.id ? { color: '#fff' } : { color: theme.text }]} numberOfLines={1}>
                        {c.name.split(' ')[0]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.cancelBtn, { borderColor: theme.border, borderWidth: 1.5 }]}
                onPress={() => setAddVisible(false)}
              >
                <Text style={[styles.cancelBtnText, { color: theme.muted }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: theme.primary }]}
                onPress={handleSave}
              >
                <Icon name="send-outline" size={15} color="#fff" />
                <Text style={styles.saveBtnText}> Publish</Text>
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

  statsBanner: { marginHorizontal: 20, borderRadius: 18, padding: 16, marginBottom: 14, flexDirection: 'row', alignItems: 'center' },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 22, fontWeight: '900', color: '#fff' },
  statLabel: { fontSize: 10, color: 'rgba(255,255,255,0.75)', fontWeight: '700', marginTop: 1 },
  statsDivider: { width: 1, height: 44, backgroundColor: 'rgba(255,255,255,0.25)' },

  searchWrap: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 12, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, fontWeight: '600' },

  listContent: { paddingHorizontal: 20, paddingBottom: 100 },

  announceCard: { borderRadius: 16, borderWidth: 1, marginBottom: 12, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  cardStripe: { height: 4 },
  cardContent: { padding: 16 },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  audiencePill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  audiencePillText: { fontSize: 11, fontWeight: '800' },
  timeAgo: { fontSize: 11, fontWeight: '600' },
  cardTitle: { fontSize: 16, fontWeight: '800', marginBottom: 6 },
  cardBody: { fontSize: 13, lineHeight: 19, marginBottom: 8 },
  readMoreRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  readMore: { fontSize: 12, fontWeight: '800' },

  emptyBox: { borderRadius: 16, borderWidth: 1, padding: 32, alignItems: 'center', marginTop: 24 },
  emptyIconWrap: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '800', marginBottom: 6 },
  emptySubtitle: { fontSize: 13, textAlign: 'center' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 },
  modalOverlayBottom: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  modalCard: { borderRadius: 20, padding: 24, borderWidth: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 24, elevation: 8 },
  modalTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  modalTitle: { fontSize: 20, fontWeight: '900', marginBottom: 12 },
  modalBody: { fontSize: 14, lineHeight: 22, marginBottom: 24 },
  modalCloseBtn: { paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  modalCloseBtnText: { color: '#ffffff', fontWeight: '800', fontSize: 14 },

  addCard: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingTop: 16 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  addCardHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  addCardIconWrap: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  addCardTitle: { fontSize: 20, fontWeight: '900' },
  label: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase', marginBottom: 6, letterSpacing: 0.5 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, marginBottom: 16, fontWeight: '600' },
  textArea: { height: 100, textAlignVertical: 'top' },
  audienceSelector: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  selectorPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  selectorPillText: { fontSize: 12, fontWeight: '800' },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  cancelBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  cancelBtnText: { fontWeight: '800', fontSize: 14 },
  saveBtn: { flex: 2, paddingVertical: 12, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  saveBtnText: { color: '#ffffff', fontWeight: '800', fontSize: 14 },
});

export default AnnouncementsScreen;
