import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  ScrollView,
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
import { getTheme } from '../theme';
import { Church } from '../data/store';
import { getChurchImage, getChurchAccentColor } from '../assets/churchImages';

const ChurchManagementScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation();

  const {
    churches,
    createChurch: apiCreateChurch,
    updateChurch: apiUpdateChurch,
    deleteChurch: apiDeleteChurch,
  } = useStore();

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Review'>('All');

  const [modalVisible, setModalVisible] = useState(false);
  const [editingChurch, setEditingChurch] = useState<Church | null>(null);

  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [pastor, setPastor] = useState('');
  const [status, setStatus] = useState<'Active' | 'Review'>('Active');
  const [members, setMembers] = useState('0');
  const [staff, setStaff] = useState('0');

  const filteredChurches = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return churches.filter((church) => {
      const matchesSearch =
        church.name.toLowerCase().includes(query) ||
        church.city.toLowerCase().includes(query) ||
        church.pastor.toLowerCase().includes(query);
      const matchesStatus =
        statusFilter === 'All' || church.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [churches, searchText, statusFilter]);

  const openCreateModal = () => {
    setEditingChurch(null);
    setName('');
    setCity('');
    setPastor('');
    setStatus('Active');
    setMembers('0');
    setStaff('0');
    setModalVisible(true);
  };

  const openEditModal = (church: Church) => {
    setEditingChurch(church);
    setName(church.name);
    setCity(church.city);
    setPastor(church.pastor);
    setStatus(church.status);
    setMembers(String(church.members));
    setStaff(String(church.staff));
    setModalVisible(true);
  };

  const handleSave = () => {
    if (!name.trim() || !city.trim() || !pastor.trim()) {
      Alert.alert('Validation Error', 'Please fill in name, city, and pastor details.');
      return;
    }

    const membersNum = parseInt(members, 10) || 0;
    const staffNum = parseInt(staff, 10) || 0;

    if (editingChurch) {
      const res = apiUpdateChurch(editingChurch.id, { name, city, pastor, status, members: membersNum, staff: staffNum });
      if (res) {
        Alert.alert('Success', 'Church updated successfully.');
      } else {
        Alert.alert('Error', 'Failed to update church.');
      }
    } else {
      const res = apiCreateChurch({ name, city, pastor, status, members: membersNum, staff: staffNum });
      if (res) {
        Alert.alert('Success', 'Church created successfully.');
      } else {
        Alert.alert('Error', 'Failed to create church.');
      }
    }

    setModalVisible(false);
  };

  const handleDelete = (churchId: string) => {
    Alert.alert(
      'Delete Church Branch',
      'Are you sure you want to delete this branch? All linked members will be deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const ok = apiDeleteChurch(churchId);
            if (ok) {
              Alert.alert('Deleted', 'Church branch deleted.');
            } else {
              Alert.alert('Error', 'Failed to delete church.');
            }
          },
        },
      ]
    );
  };

  const activeCount = churches.filter(c => c.status === 'Active').length;
  const reviewCount = churches.filter(c => c.status === 'Review').length;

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
          <Text style={[styles.kicker, { color: theme.secondary }]}>Admin Dashboard</Text>
          <Text style={[styles.title, { color: theme.text }]}>Church Management</Text>
        </View>

        {/* Summary Banner */}
        <View style={[styles.summaryBanner, { backgroundColor: theme.primary }]}>
          <View style={styles.summaryStatCol}>
            <Icon name="church" size={20} color="rgba(255,255,255,0.8)" style={{ marginBottom: 4 }} />
            <Text style={styles.summaryBigNum}>{churches.length}</Text>
            <Text style={styles.summaryBigLabel}>Total Branches</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryStatCol}>
            <Icon name="check-circle-outline" size={20} color="rgba(255,255,255,0.8)" style={{ marginBottom: 4 }} />
            <Text style={styles.summaryBigNum}>{activeCount}</Text>
            <Text style={styles.summaryBigLabel}>Active</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryStatCol}>
            <Icon name="clock-alert-outline" size={20} color="rgba(255,255,255,0.8)" style={{ marginBottom: 4 }} />
            <Text style={styles.summaryBigNum}>{reviewCount}</Text>
            <Text style={styles.summaryBigLabel}>Under Review</Text>
          </View>
          <TouchableOpacity
            style={styles.addBannerBtn}
            onPress={openCreateModal}
          >
            <Icon name="plus" size={18} color={theme.primary} />
          </TouchableOpacity>
        </View>

        {/* Search & Filters */}
        <View style={[styles.filtersCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={[styles.searchRow, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
            <Icon name="magnify" size={18} color={theme.muted} />
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              placeholder="Search by branch name, city, pastor..."
              placeholderTextColor={theme.muted}
              value={searchText}
              onChangeText={setSearchText}
            />
          </View>
          <View style={styles.filterTabsRow}>
            {(['All', 'Active', 'Review'] as const).map((filter) => (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterTab,
                  statusFilter === filter && { backgroundColor: theme.primarySoft },
                ]}
                onPress={() => setStatusFilter(filter)}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    { color: statusFilter === filter ? theme.primary : theme.muted },
                  ]}
                >
                  {filter}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Churches List */}
        <FlatList
          data={filteredChurches}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const isActive = item.status === 'Active';
            const churchImg = getChurchImage(item.name);
            const accentColor = getChurchAccentColor(item.name);
            return (
              <View style={[styles.churchCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                {/* Church Photo / Fallback */}
                {churchImg ? (
                  <Image source={churchImg} style={styles.churchCardPhoto} resizeMode="cover" />
                ) : (
                  <View style={[styles.churchCardPhotoFallback, { backgroundColor: accentColor + '15' }]}>
                    <Icon name="church" size={48} color={accentColor} />
                  </View>
                )}
                <View style={[styles.churchCardPhotoAccent, { backgroundColor: accentColor }]} />

                <View style={styles.churchCardContent}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.cardHeaderCopy}>
                      <Text style={[styles.churchNameText, { color: theme.text }]}>{item.name}</Text>
                      <View style={styles.cityRow}>
                        <Icon name="map-marker-outline" size={12} color={theme.muted} />
                        <Text style={[styles.churchMetaText, { color: theme.muted }]}> {item.city}</Text>
                      </View>
                    </View>
                    <View style={[
                      styles.statusBadge,
                      { backgroundColor: isActive ? theme.primarySoft : '#fee2e2' },
                    ]}>
                      <Icon
                        name={isActive ? 'check-circle' : 'clock-alert'}
                        size={11}
                        color={isActive ? theme.primary : theme.danger}
                      />
                      <Text style={[styles.statusBadgeText, { color: isActive ? theme.primary : theme.danger }]}>
                        {' '}{item.status}
                      </Text>
                    </View>
                  </View>

                  <View style={[styles.divider, { backgroundColor: theme.border }]} />

                  <View style={styles.pastorRow}>
                    <Icon name="account-tie-outline" size={14} color={theme.muted} />
                    <Text style={[styles.detailsText, { color: theme.text }]}> Pastor: {item.pastor}</Text>
                  </View>

                  <View style={styles.statsRow}>
                    <View style={[styles.statChip, { backgroundColor: theme.primarySoft }]}>
                      <Icon name="account-group-outline" size={13} color={theme.primary} />
                      <Text style={[styles.statChipText, { color: theme.primary }]}> {item.members} Members</Text>
                    </View>
                    <View style={[styles.statChip, { backgroundColor: theme.secondarySoft }]}>
                      <Icon name="account-multiple-outline" size={13} color={theme.secondary} />
                      <Text style={[styles.statChipText, { color: theme.secondary }]}> {item.staff} Staff</Text>
                    </View>
                  </View>

                  <View style={styles.cardActionsRow}>
                    <TouchableOpacity
                      style={[styles.actionBtn, { borderColor: theme.border, backgroundColor: theme.bg }]}
                      onPress={() => openEditModal(item)}
                    >
                      <Icon name="pencil-outline" size={15} color={theme.primary} />
                      <Text style={[styles.actionBtnText, { color: theme.primary }]}>Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionBtn, { borderColor: '#fee2e2', backgroundColor: '#fff5f5' }]}
                      onPress={() => handleDelete(item.id)}
                    >
                      <Icon name="trash-can-outline" size={15} color={theme.danger} />
                      <Text style={[styles.actionBtnText, { color: theme.danger }]}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={[styles.emptyState, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={[styles.emptyIconWrap, { backgroundColor: theme.primarySoft }]}>
                <Icon name="church" size={36} color={theme.primary} />
              </View>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>No church branches</Text>
              <Text style={[styles.emptySubtitle, { color: theme.muted }]}>Try adjusting search criteria</Text>
            </View>
          }
        />

        {/* Create/Edit Modal */}
        <Modal
          visible={modalVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCard, { backgroundColor: theme.card }]}>
              <View style={[styles.modalHandle, { backgroundColor: theme.border }]} />

              <View style={styles.modalHeaderRow}>
                <View style={[styles.modalIconWrap, { backgroundColor: theme.primarySoft }]}>
                  <Icon name={editingChurch ? 'pencil-outline' : 'church'} size={22} color={theme.primary} />
                </View>
                <Text style={[styles.modalTitle, { color: theme.text }]}>
                  {editingChurch ? 'Edit Branch' : 'Add New Branch'}
                </Text>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>

                <View style={styles.field}>
                  <Text style={[styles.fieldLabel, { color: theme.muted }]}>Branch Name</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: theme.cardAlt, borderColor: theme.border, color: theme.text }]}
                    value={name}
                    onChangeText={setName}
                    placeholder="Grace Community Church"
                    placeholderTextColor={theme.muted}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={[styles.fieldLabel, { color: theme.muted }]}>City</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: theme.cardAlt, borderColor: theme.border, color: theme.text }]}
                    value={city}
                    onChangeText={setCity}
                    placeholder="Dallas"
                    placeholderTextColor={theme.muted}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={[styles.fieldLabel, { color: theme.muted }]}>Lead Pastor Name</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: theme.cardAlt, borderColor: theme.border, color: theme.text }]}
                    value={pastor}
                    onChangeText={setPastor}
                    placeholder="Pastor Daniel"
                    placeholderTextColor={theme.muted}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={[styles.fieldLabel, { color: theme.muted }]}>Status</Text>
                  <View style={styles.statusToggleRow}>
                    {(['Active', 'Review'] as const).map((s) => (
                      <TouchableOpacity
                        key={s}
                        style={[
                          styles.statusToggleBtn,
                          { borderColor: theme.border },
                          status === s && { backgroundColor: theme.primary, borderColor: theme.primary },
                        ]}
                        onPress={() => setStatus(s)}
                      >
                        <Icon
                          name={s === 'Active' ? 'check-circle-outline' : 'clock-alert-outline'}
                          size={14}
                          color={status === s ? '#ffffff' : theme.muted}
                        />
                        <Text style={[styles.statusToggleBtnText, { color: status === s ? '#ffffff' : theme.text }]}>
                          {' '}{s}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.numbersRow}>
                  <View style={[styles.field, { flex: 1 }]}>
                    <Text style={[styles.fieldLabel, { color: theme.muted }]}>Members</Text>
                    <TextInput
                      style={[styles.input, { backgroundColor: theme.cardAlt, borderColor: theme.border, color: theme.text }]}
                      value={members}
                      onChangeText={setMembers}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={[styles.field, { flex: 1 }]}>
                    <Text style={[styles.fieldLabel, { color: theme.muted }]}>Staff</Text>
                    <TextInput
                      style={[styles.input, { backgroundColor: theme.cardAlt, borderColor: theme.border, color: theme.text }]}
                      value={staff}
                      onChangeText={setStaff}
                      keyboardType="numeric"
                    />
                  </View>
                </View>

                <View style={styles.modalButtonsRow}>
                  <TouchableOpacity
                    style={[styles.modalCancelBtn, { borderColor: theme.border }]}
                    onPress={() => setModalVisible(false)}
                  >
                    <Text style={[styles.modalCancelBtnText, { color: theme.muted }]}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalSaveBtn, { backgroundColor: theme.primary }]}
                    onPress={handleSave}
                  >
                    <Icon name="content-save-outline" size={16} color="#fff" />
                    <Text style={styles.modalSaveBtnText}> Save Branch</Text>
                  </TouchableOpacity>
                </View>

              </ScrollView>
            </View>
          </View>
        </Modal>

      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  root: { flex: 1 },

  header: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 14 },
  backBtn: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 4 },
  backText: { fontSize: 14, fontWeight: '800' },
  kicker: { fontSize: 10, fontWeight: '900', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 4 },
  title: { fontSize: 26, fontWeight: '900', letterSpacing: -0.5 },

  summaryBanner: {
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryStatCol: { flex: 1, alignItems: 'center' },
  summaryBigNum: { fontSize: 26, fontWeight: '900', color: '#fff' },
  summaryBigLabel: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  summaryDivider: { width: 1, height: 48, backgroundColor: 'rgba(255,255,255,0.25)' },
  addBannerBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },

  filtersCard: { marginHorizontal: 20, borderRadius: 20, borderWidth: 1, padding: 14, marginBottom: 16, gap: 10 },
  searchRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, fontWeight: '600' },
  filterTabsRow: { flexDirection: 'row', gap: 8 },
  filterTab: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 10 },
  filterTabText: { fontSize: 12, fontWeight: '800' },

  listContent: { paddingHorizontal: 20, paddingBottom: 28 },

  churchCard: { borderRadius: 20, borderWidth: 1, marginBottom: 12, overflow: 'hidden', shadowColor: '#1e293b', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  churchCardPhoto: { width: '100%', height: 140 },
  churchCardPhotoFallback: { width: '100%', height: 120, alignItems: 'center', justifyContent: 'center' },
  churchCardPhotoAccent: { height: 4 },
  churchCardContent: { padding: 16 },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  cardHeaderCopy: { flex: 1 },
  churchNameText: { fontSize: 16, fontWeight: '800', marginBottom: 3 },
  cityRow: { flexDirection: 'row', alignItems: 'center' },
  churchMetaText: { fontSize: 12, fontWeight: '600' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  statusBadgeText: { fontSize: 10, fontWeight: '900', textTransform: 'uppercase' },

  divider: { height: 1, marginVertical: 12 },
  pastorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  detailsText: { fontSize: 14, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 14, flexWrap: 'wrap' },
  statChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  statChipText: { fontSize: 12, fontWeight: '800' },

  cardActionsRow: { flexDirection: 'row', gap: 8 },
  actionBtn: { flex: 1, height: 42, borderRadius: 12, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  actionBtnText: { fontSize: 13, fontWeight: '900' },

  emptyState: { borderRadius: 20, borderWidth: 1, padding: 40, alignItems: 'center', justifyContent: 'center' },
  emptyIconWrap: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyTitle: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  emptySubtitle: { fontSize: 13, fontWeight: '600' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingTop: 16, maxHeight: '88%' },
  modalHandle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  modalIconWrap: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  modalTitle: { fontSize: 20, fontWeight: '900', letterSpacing: -0.2 },
  field: { marginBottom: 16 },
  fieldLabel: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
  input: { height: 52, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontSize: 14, fontWeight: '600' },
  statusToggleRow: { flexDirection: 'row', gap: 8 },
  statusToggleBtn: { flex: 1, height: 48, borderRadius: 12, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  statusToggleBtnText: { fontSize: 13, fontWeight: '800' },
  numbersRow: { flexDirection: 'row', gap: 12 },
  modalButtonsRow: { flexDirection: 'row', gap: 12, marginTop: 12, marginBottom: 20 },
  modalCancelBtn: { flex: 1, height: 52, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  modalCancelBtnText: { fontSize: 14, fontWeight: '800' },
  modalSaveBtn: { flex: 2, height: 52, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  modalSaveBtnText: { color: '#ffffff', fontSize: 14, fontWeight: '900' },
});

export default ChurchManagementScreen;
