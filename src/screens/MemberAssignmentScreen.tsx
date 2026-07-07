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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from '../components/AnimatedIcon';

import { useStore } from '../context/StoreContext';
import { getTheme } from '../theme';
import { Member } from '../data/store';

const MemberAssignmentScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation();

  const {
    members,
    churches,
    transferMemberToChurch,
  } = useStore();

  const [searchText, setSearchText] = useState('');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const filteredMembers = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return members.filter((member) => {
      const churchName = churches.find((c) => c.id === member.churchId)?.name ?? 'Unassigned';
      return (
        member.name.toLowerCase().includes(query) ||
        member.id.toLowerCase().includes(query) ||
        member.phone.toLowerCase().includes(query) ||
        churchName.toLowerCase().includes(query)
      );
    });
  }, [members, churches, searchText]);

  const handleOpenTransferModal = (member: Member) => {
    setSelectedMember(member);
    setModalVisible(true);
  };

  const handleSelectChurch = (targetChurchId: string) => {
    if (!selectedMember) return;

    const res = transferMemberToChurch(selectedMember.id, targetChurchId);
    if (res) {
      Alert.alert('Success', `Successfully transferred ${selectedMember.name} to the new church branch.`);
    } else {
      Alert.alert('Error', 'Failed to transfer member.');
    }
    setModalVisible(false);
    setSelectedMember(null);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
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
          <Text style={[styles.kicker, { color: theme.secondary }]}>Admin Dashboard</Text>
          <Text style={[styles.title, { color: theme.text }]}>Member Assignment</Text>
          <Text style={[styles.subtitle, { color: theme.muted }]}>
            Assign or transfer local members between different church branches.
          </Text>
        </View>

        {/* Stats pill */}
        <View style={[styles.statRow, { backgroundColor: theme.primary }]}>
          <Icon name="account-switch-outline" size={18} color="rgba(255,255,255,0.9)" />
          <Text style={styles.statText}> {members.length} Members across {churches.length} Branches</Text>
        </View>

        {/* Search */}
        <View style={[styles.searchRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Icon name="magnify" size={18} color={theme.muted} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search by name, ID, or current church..."
            placeholderTextColor={theme.muted}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>

        {/* Members List */}
        <FlatList
          data={filteredMembers}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const assignedChurch = churches.find((c) => c.id === item.churchId);
            return (
              <View style={[styles.memberCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                {/* Avatar */}
                <View style={[styles.avatar, { backgroundColor: theme.primarySoft }]}>
                  <Text style={[styles.avatarText, { color: theme.primary }]}>{getInitials(item.name)}</Text>
                </View>

                <View style={styles.memberInfo}>
                  <Text style={[styles.memberNameText, { color: theme.text }]}>{item.name}</Text>
                  <View style={styles.memberMetaRow}>
                    <Icon name="identifier" size={12} color={theme.muted} />
                    <Text style={[styles.memberMetaText, { color: theme.muted }]}> {item.id} · {item.role}</Text>
                  </View>
                  <View style={styles.memberMetaRow}>
                    <Icon name="phone-outline" size={12} color={theme.muted} />
                    <Text style={[styles.memberPhoneText, { color: theme.muted }]}> {item.phone}</Text>
                  </View>
                  <View style={[styles.churchBadge, { backgroundColor: theme.primarySoft }]}>
                    <Icon name="church" size={11} color={theme.primary} />
                    <Text style={[styles.churchBadgeText, { color: theme.primary }]} numberOfLines={1}>
                      {' '}{assignedChurch ? assignedChurch.name : 'Unassigned'}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.assignBtn, { backgroundColor: theme.secondary }]}
                  onPress={() => handleOpenTransferModal(item)}
                >
                  <Icon name="swap-horizontal" size={14} color="#fff" />
                  <Text style={styles.assignBtnText}> Transfer</Text>
                </TouchableOpacity>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={[styles.emptyState, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={[styles.emptyIconWrap, { backgroundColor: theme.primarySoft }]}>
                <Icon name="account-search-outline" size={36} color={theme.primary} />
              </View>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>No members found</Text>
              <Text style={[styles.emptySubtitle, { color: theme.muted }]}>Try a different search query</Text>
            </View>
          }
        />

        {/* Transfer Modal */}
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
                <View style={[styles.modalIconWrap, { backgroundColor: theme.secondarySoft }]}>
                  <Icon name="swap-horizontal" size={22} color={theme.secondary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>Transfer Branch</Text>
                  {selectedMember && (
                    <Text style={[styles.modalDesc, { color: theme.muted }]}>
                      Reassigning{' '}
                      <Text style={{ color: theme.text, fontWeight: '800' }}>{selectedMember.name}</Text>
                    </Text>
                  )}
                </View>
              </View>

              <FlatList
                data={churches}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                style={styles.churchesList}
                renderItem={({ item }) => {
                  const isCurrent = selectedMember?.churchId === item.id;
                  return (
                    <TouchableOpacity
                      style={[
                        styles.churchSelectItem,
                        {
                          backgroundColor: isCurrent ? theme.primarySoft : theme.cardAlt,
                          borderColor: isCurrent ? theme.primary : theme.border,
                        },
                      ]}
                      onPress={() => handleSelectChurch(item.id)}
                      disabled={isCurrent}
                    >
                      <View style={[styles.churchSelectIconWrap, { backgroundColor: isCurrent ? theme.primary + '20' : theme.border }]}>
                        <Icon name="church" size={18} color={isCurrent ? theme.primary : theme.muted} />
                      </View>
                      <View style={styles.churchSelectTextCol}>
                        <Text style={[styles.churchSelectName, { color: isCurrent ? theme.primary : theme.text }]}>
                          {item.name}
                        </Text>
                        <View style={styles.churchSelectMeta}>
                          <Icon name="map-marker-outline" size={11} color={theme.muted} />
                          <Text style={[styles.churchSelectCity, { color: theme.muted }]}>
                            {' '}{item.city} · Pastor: {item.pastor}
                          </Text>
                        </View>
                      </View>
                      {isCurrent && (
                        <View style={[styles.currentBadge, { backgroundColor: theme.primarySoft }]}>
                          <Text style={[styles.currentLabel, { color: theme.primary }]}>Current</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                }}
              />

              <TouchableOpacity
                style={[styles.modalCloseBtn, { borderColor: theme.border }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={[styles.modalCloseBtnText, { color: theme.muted }]}>Close</Text>
              </TouchableOpacity>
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

  header: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 10 },
  backBtn: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 4 },
  backText: { fontSize: 14, fontWeight: '800' },
  kicker: { fontSize: 10, fontWeight: '900', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 4 },
  title: { fontSize: 26, fontWeight: '900', letterSpacing: -0.5, marginBottom: 4 },
  subtitle: { fontSize: 13, lineHeight: 18 },

  statRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 14, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 10 },
  statText: { fontSize: 13, fontWeight: '700', color: '#fff' },

  searchRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 16, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, fontWeight: '600' },

  listContent: { paddingHorizontal: 20, paddingBottom: 28 },

  memberCard: { borderRadius: 18, borderWidth: 1, padding: 14, marginBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 12, shadowColor: '#1e293b', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  avatar: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 15, fontWeight: '900' },
  memberInfo: { flex: 1 },
  memberNameText: { fontSize: 15, fontWeight: '800', marginBottom: 2 },
  memberMetaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 1 },
  memberMetaText: { fontSize: 11, fontWeight: '600' },
  memberPhoneText: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  churchBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  churchBadgeText: { fontSize: 11, fontWeight: '800' },
  assignBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 9, borderRadius: 12 },
  assignBtnText: { color: '#ffffff', fontSize: 12, fontWeight: '900' },

  emptyState: { borderRadius: 20, borderWidth: 1, padding: 40, alignItems: 'center', justifyContent: 'center' },
  emptyIconWrap: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyTitle: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  emptySubtitle: { fontSize: 13, fontWeight: '600' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingTop: 16, maxHeight: '82%' },
  modalHandle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalHeaderRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 20 },
  modalIconWrap: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  modalTitle: { fontSize: 19, fontWeight: '900', letterSpacing: -0.2 },
  modalDesc: { fontSize: 13, lineHeight: 18, fontWeight: '600', marginTop: 2 },
  churchesList: { marginBottom: 16 },
  churchSelectItem: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, borderWidth: 1.5, marginBottom: 10, gap: 12 },
  churchSelectIconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  churchSelectTextCol: { flex: 1 },
  churchSelectName: { fontSize: 14, fontWeight: '800', marginBottom: 2 },
  churchSelectMeta: { flexDirection: 'row', alignItems: 'center' },
  churchSelectCity: { fontSize: 12, fontWeight: '600' },
  currentBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  currentLabel: { fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
  modalCloseBtn: { height: 52, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  modalCloseBtnText: { fontSize: 14, fontWeight: '800' },
});

export default MemberAssignmentScreen;
