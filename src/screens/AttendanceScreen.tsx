import React, { useMemo, useState } from 'react';
import {
  Alert,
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

import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { getTheme } from '../theme';

const formatDate = (iso: string) => {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return iso;
  }
};

const getTodayStr = () => new Date().toISOString().split('T')[0];

const AttendanceScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation();
  const { currentAccount } = useAuth();
  const { attendance, churches, members, createAttendanceRecord } = useStore();

  const [modalVisible, setModalVisible] = useState(false);
  const [serviceName, setServiceName] = useState('');
  const [serviceDate, setServiceDate] = useState('');
  const [selectedChurchId, setSelectedChurchId] = useState('');
  const [checkedMembers, setCheckedMembers] = useState<Record<string, boolean>>({});

  const domainMember = useMemo(
    () => members.find(m => m.id === currentAccount?.userId || m.phone === currentAccount?.mobileNumber),
    [members, currentAccount]
  );

  const isManagement = useMemo(() => {
    if (currentAccount?.role === 'admin' || currentAccount?.role === 'representative') {
      return true;
    }
    if (currentAccount?.role === 'member' && domainMember?.role === 'Church Staff') {
      return domainMember.permissions.includes('Attendance:Manage');
    }
    return false;
  }, [currentAccount, domainMember]);

  const localChurchId = useMemo(() => {
    if (currentAccount?.role === 'representative' || currentAccount?.role === 'member') {
      return churches.find(c => c.name.toLowerCase() === currentAccount.churchName?.toLowerCase())?.id || '';
    }
    return '';
  }, [currentAccount, churches]);

  const filteredAttendance = useMemo(() => {
    if (currentAccount?.role === 'admin') {
      return attendance;
    }
    return attendance.filter(rec => rec.churchId === localChurchId);
  }, [attendance, currentAccount, localChurchId]);

  const myChurchMembers = useMemo(() => {
    if (currentAccount?.role === 'admin') {
      return members;
    }
    return members.filter(m => m.churchId === localChurchId);
  }, [members, currentAccount, localChurchId]);

  const totalMembers = myChurchMembers.length;

  const totalCheckedIn = useMemo(
    () =>
      filteredAttendance.reduce((sum, rec) => sum + rec.checkedInMemberIds.length, 0),
    [filteredAttendance]
  );

  const attendanceRate = totalMembers > 0
    ? Math.round((totalCheckedIn / (filteredAttendance.length * totalMembers || 1)) * 100)
    : 0;

  const getChurchName = (churchId: string) =>
    churches.find(c => c.id === churchId)?.name ?? 'Unknown Branch';

  const getMemberName = (memberId: string) =>
    members.find(m => m.id === memberId)?.name ?? memberId;

  const openModal = () => {
    setServiceName('Sunday Worship');
    setServiceDate(getTodayStr());
    const initialChurchId = localChurchId || churches[0]?.id || '';
    setSelectedChurchId(initialChurchId);
    const initialChecked: Record<string, boolean> = {};
    members.filter(m => m.churchId === initialChurchId).forEach(m => {
      initialChecked[m.id] = false;
    });
    setCheckedMembers(initialChecked);
    setModalVisible(true);
  };

  const handleChurchChange = (churchId: string) => {
    setSelectedChurchId(churchId);
    const initialChecked: Record<string, boolean> = {};
    members.filter(m => m.churchId === churchId).forEach(m => {
      initialChecked[m.id] = false;
    });
    setCheckedMembers(initialChecked);
  };

  const toggleMemberChecked = (memberId: string) => {
    setCheckedMembers(prev => ({
      ...prev,
      [memberId]: !prev[memberId],
    }));
  };

  const handleSave = () => {
    if (!serviceName.trim() || !serviceDate.trim()) {
      Alert.alert('Validation', 'Service Name and Date are required.');
      return;
    }
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(serviceDate.trim())) {
      Alert.alert('Validation', 'Date must be in YYYY-MM-DD format.');
      return;
    }

    const checkedInIds = Object.keys(checkedMembers).filter(id => checkedMembers[id]);

    createAttendanceRecord({
      churchId: selectedChurchId,
      dateISO: `${serviceDate.trim()}T00:00:00.000Z`,
      serviceName: serviceName.trim(),
      checkedInMemberIds: checkedInIds,
    });

    setModalVisible(false);
    Alert.alert('Success', 'Attendance record saved successfully.');
  };

  const modalMembers = useMemo(() => {
    return members.filter(m => m.churchId === selectedChurchId);
  }, [members, selectedChurchId]);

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
          <Text style={[styles.kicker, { color: theme.secondary }]}>Service Records</Text>
          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: theme.text }]}>Attendance</Text>
            {isManagement && (
              <TouchableOpacity
                style={[styles.addBtn, { backgroundColor: theme.primary }]}
                onPress={openModal}
              >
                <Icon name="plus" size={14} color="#fff" />
                <Text style={styles.addBtnText}>Log Service</Text>
              </TouchableOpacity>
            )}
          </View>
          <Text style={[styles.subtitle, { color: theme.muted }]}>
            Mark who attended each service and track participation.
          </Text>
        </View>

        {/* Hero Card */}
        <View style={[styles.heroCard, { backgroundColor: theme.primary }]}>
          <View style={styles.heroRow}>
            <View>
              <Text style={styles.heroLabel}>Total Check-ins</Text>
              <Text style={styles.heroValue}>{totalCheckedIn}</Text>
            </View>
            <View style={styles.heroRight}>
              <Text style={styles.heroRateValue}>{attendanceRate}%</Text>
              <Text style={styles.heroRateLabel}>Avg Rate</Text>
            </View>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.min(attendanceRate, 100)}%` }]} />
          </View>
          <View style={styles.heroMetaRow}>
            <Icon name="clipboard-list-outline" size={13} color="rgba(255,255,255,0.7)" />
            <Text style={styles.heroMeta}> {filteredAttendance.length} service sessions recorded</Text>
          </View>
        </View>

        {/* Sessions */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Service Sessions</Text>
        {filteredAttendance.length === 0 ? (
          <View style={[styles.emptyBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={[styles.emptyIconWrap, { backgroundColor: theme.violetSoft }]}>
              <Icon name="clipboard-text-outline" size={36} color={theme.violet} />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No attendance records</Text>
            <Text style={[styles.emptySubtitle, { color: theme.muted }]}>Records will appear when services are logged.</Text>
          </View>
        ) : (
          filteredAttendance.map(record => {
            const currentMembersCount = members.filter(m => m.churchId === record.churchId).length || 1;
            const pct = Math.round((record.checkedInMemberIds.length / currentMembersCount) * 100);
            return (
              <View
                key={record.id}
                style={[styles.serviceCard, { backgroundColor: theme.card, borderColor: theme.border }]}
              >
                {/* Card left accent stripe */}
                <View style={[styles.cardStripe, { backgroundColor: theme.primary }]} />

                <View style={styles.serviceCardInner}>
                  <View style={styles.serviceTopRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.serviceName, { color: theme.text }]}>{record.serviceName}</Text>
                      <View style={styles.metaRow}>
                        <Icon name="church" size={12} color={theme.muted} />
                        <Text style={[styles.serviceChurch, { color: theme.muted }]}> {getChurchName(record.churchId)}</Text>
                      </View>
                      <View style={styles.metaRow}>
                        <Icon name="calendar-outline" size={12} color={theme.muted} />
                        <Text style={[styles.serviceDate, { color: theme.muted }]}> {formatDate(record.dateISO)}</Text>
                      </View>
                    </View>
                    <View style={styles.serviceRateBox}>
                      <Text style={[styles.serviceRatePct, { color: theme.primary }]}>{pct}%</Text>
                      <Text style={[styles.serviceRateLabel, { color: theme.muted }]}>rate</Text>
                    </View>
                  </View>

                  {/* Progress bar */}
                  <View style={[styles.barTrack, { backgroundColor: theme.cardAlt }]}>
                    <View style={[styles.barFill, { width: `${Math.max(pct, 2)}%`, backgroundColor: theme.primary }]} />
                  </View>

                  <View style={styles.metaRow}>
                    <Icon name="account-check-outline" size={13} color={theme.muted} />
                    <Text style={[styles.serviceMeta, { color: theme.muted }]}> {record.checkedInMemberIds.length} checked in</Text>
                  </View>

                  {/* Checked-in member tags */}
                  {record.checkedInMemberIds.length > 0 && (
                    <View style={styles.memberTagsRow}>
                      {record.checkedInMemberIds.slice(0, 4).map(id => (
                        <View key={id} style={[styles.memberTag, { backgroundColor: theme.primarySoft }]}>
                          <Text style={[styles.memberTagText, { color: theme.primary }]} numberOfLines={1}>
                            {getMemberName(id)}
                          </Text>
                        </View>
                      ))}
                      {record.checkedInMemberIds.length > 4 && (
                        <View style={[styles.memberTag, { backgroundColor: theme.cardAlt }]}>
                          <Text style={[styles.memberTagText, { color: theme.muted }]}>
                            +{record.checkedInMemberIds.length - 4} more
                          </Text>
                        </View>
                      )}
                    </View>
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Log Service Attendance Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.card }]}>
            {/* Modal handle */}
            <View style={[styles.modalHandle, { backgroundColor: theme.border }]} />

            <View style={styles.modalHeaderRow}>
              <View style={[styles.modalIconWrap, { backgroundColor: theme.primarySoft }]}>
                <Icon name="clipboard-list-outline" size={22} color={theme.primary} />
              </View>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Log Service Attendance</Text>
            </View>

            <Text style={[styles.modalLabel, { color: theme.muted }]}>Service Name</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: theme.cardAlt, color: theme.text, borderColor: theme.border }]}
              placeholder="e.g. Sunday Worship"
              placeholderTextColor={theme.muted}
              value={serviceName}
              onChangeText={setServiceName}
            />

            <Text style={[styles.modalLabel, { color: theme.muted }]}>Date (YYYY-MM-DD)</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: theme.cardAlt, color: theme.text, borderColor: theme.border }]}
              placeholder="e.g. 2026-06-25"
              placeholderTextColor={theme.muted}
              value={serviceDate}
              onChangeText={setServiceDate}
            />

            {currentAccount?.role === 'admin' && (
              <>
                <Text style={[styles.modalLabel, { color: theme.muted }]}>Select Church Branch</Text>
                <View style={styles.selectorRow}>
                  {churches.map(c => (
                    <TouchableOpacity
                      key={c.id}
                      style={[
                        styles.selectorPill,
                        selectedChurchId === c.id
                          ? { backgroundColor: theme.primary }
                          : { backgroundColor: theme.cardAlt, borderColor: theme.border, borderWidth: 1 },
                      ]}
                      onPress={() => handleChurchChange(c.id)}
                    >
                      <Text style={[styles.selectorPillText, selectedChurchId === c.id ? { color: '#fff' } : { color: theme.text }]}>
                        {c.name.split(' ')[0]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            <Text style={[styles.modalLabel, { color: theme.muted }]}>Select Attendees</Text>
            {modalMembers.length === 0 ? (
              <Text style={[styles.emptyMembersText, { color: theme.muted }]}>No members registered in this branch.</Text>
            ) : (
              <ScrollView style={styles.membersScroll} showsVerticalScrollIndicator={false}>
                {modalMembers.map(m => {
                  const isChecked = !!checkedMembers[m.id];
                  return (
                    <View key={m.id} style={[styles.memberSelectRow, { borderBottomColor: theme.border }]}>
                      <View style={styles.memberSelectLeft}>
                        <Icon name="account-outline" size={16} color={theme.muted} style={{ marginRight: 8 }} />
                        <Text style={[styles.memberSelectName, { color: theme.text }]}>{m.name}</Text>
                      </View>
                      <TouchableOpacity
                        style={[
                          styles.checkboxPill,
                          {
                            backgroundColor: isChecked ? theme.primarySoft : theme.cardAlt,
                            borderColor: isChecked ? theme.primary : theme.border,
                          },
                        ]}
                        onPress={() => toggleMemberChecked(m.id)}
                      >
                        <Icon
                          name={isChecked ? 'check-circle' : 'circle-outline'}
                          size={13}
                          color={isChecked ? theme.primary : theme.muted}
                        />
                        <Text style={[styles.checkboxPillText, { color: isChecked ? theme.primary : theme.muted }]}>
                          {isChecked ? ' Present' : ' Absent'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </ScrollView>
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
                <Text style={styles.modalSaveText}> Save Record</Text>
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
  scrollContent: { paddingBottom: 40 },

  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 },
  backBtn: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 4 },
  backText: { fontSize: 14, fontWeight: '700' },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 4 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  title: { fontSize: 28, fontWeight: '900' },
  addBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, gap: 4 },
  addBtnText: { color: '#ffffff', fontWeight: '800', fontSize: 12 },
  subtitle: { fontSize: 13, lineHeight: 18, marginBottom: 12 },

  heroCard: { marginHorizontal: 20, borderRadius: 20, padding: 20, marginBottom: 24 },
  heroRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  heroLabel: { fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: '700', marginBottom: 4 },
  heroValue: { fontSize: 42, fontWeight: '900', color: '#ffffff' },
  heroRight: { alignItems: 'flex-end' },
  heroRateValue: { fontSize: 28, fontWeight: '900', color: '#ffffff' },
  heroRateLabel: { fontSize: 11, color: 'rgba(255,255,255,0.7)', fontWeight: '700' },
  progressTrack: { height: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 4, overflow: 'hidden', marginBottom: 10 },
  progressFill: { height: 8, backgroundColor: '#ffffff', borderRadius: 4 },
  heroMetaRow: { flexDirection: 'row', alignItems: 'center' },
  heroMeta: { fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },

  sectionTitle: { fontSize: 18, fontWeight: '900', marginHorizontal: 20, marginBottom: 10 },

  serviceCard: {
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  cardStripe: { width: 4 },
  serviceCardInner: { flex: 1, padding: 16 },
  serviceTopRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
  serviceName: { fontSize: 16, fontWeight: '800', marginBottom: 5 },
  serviceChurch: { fontSize: 12, fontWeight: '600' },
  serviceDate: { fontSize: 12, fontWeight: '600' },
  serviceRateBox: { alignItems: 'center', paddingLeft: 12 },
  serviceRatePct: { fontSize: 22, fontWeight: '900' },
  serviceRateLabel: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  barTrack: { height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  barFill: { height: 8, borderRadius: 4 },
  serviceMeta: { fontSize: 12, fontWeight: '600', marginBottom: 10 },
  memberTagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  memberTag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  memberTagText: { fontSize: 11, fontWeight: '700', maxWidth: 100 },

  emptyBox: { borderRadius: 16, borderWidth: 1, padding: 32, alignItems: 'center', marginHorizontal: 20, marginTop: 8 },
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
  modalSaveBtn: { flex: 2, paddingVertical: 12, borderRadius: 12, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
  modalSaveText: { color: '#ffffff', fontWeight: '800', fontSize: 14 },
  selectorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  selectorPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  selectorPillText: { fontSize: 12, fontWeight: '800' },
  membersScroll: { maxHeight: 200, marginBottom: 16 },
  memberSelectRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1 },
  memberSelectLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  memberSelectName: { fontSize: 14, fontWeight: '700' },
  checkboxPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  checkboxPillText: { fontSize: 11, fontWeight: '800' },
  emptyMembersText: { fontSize: 13, fontWeight: '600', marginBottom: 16 },
});

export default AttendanceScreen;
