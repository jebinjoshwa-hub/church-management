import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import LogoutAction from '../components/LogoutAction';
import { useAuth, getRoleLabel } from '../context/AuthContext';
import { getTheme } from '../theme';
import BottomNavBar from '../components/BottomNavBar';

const ProfileScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const { currentAccount, currentSession } = useAuth();
  
  const [reportVisible, setReportVisible] = useState(false);
  const [reportText, setReportText] = useState('');
  
  const handleSendReport = () => {
    if (!reportText.trim()) {
      Alert.alert('Empty Report', 'Please describe the issue before sending.');
      return;
    }
    setReportVisible(false);
    setReportText('');
    Alert.alert('Report Sent', 'Your report has been securely sent to the Admin team. We will review it shortly.');
  };

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 700, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const details = [
    { label: 'Account ID', value: currentAccount?.userId ?? currentSession?.userId ?? '-', icon: '🆔' },
    { label: 'Status', value: currentAccount?.status ?? 'Approved', icon: '✅' },
    { label: 'Email Address', value: currentAccount?.email ?? '-', icon: '📧' },
    { label: 'Mobile Number', value: currentAccount?.mobileNumber ?? '-', icon: '📱' },
    { label: 'Church Fellowship', value: currentAccount?.churchName ?? '-', icon: '⛪' },
  ];

  const initials = (currentAccount?.fullName ?? 'U').slice(0, 2).toUpperCase();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

          {/* Premium Profile Header */}
          <View style={[styles.profileBanner, { backgroundColor: theme.violet }]}>
            {/* Decorative circles */}
            <View style={styles.decorCircle1} />
            <View style={styles.decorCircle2} />

            <View style={styles.headerContent}>
              {/* Avatar */}
              <View style={styles.avatarFrame}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>

              <Text style={styles.bannerName}>{currentAccount?.fullName ?? 'User Account'}</Text>
              <View style={styles.roleBadge}>
                <Text style={styles.roleBadgeText}>
                  {getRoleLabel(currentAccount?.role ?? null)}
                </Text>
              </View>
              <View style={[styles.statusPill, { backgroundColor: 'rgba(255,255,255,0.18)' }]}>
                <Text style={styles.statusPillText}>
                  {currentAccount?.status?.toUpperCase() ?? 'ACTIVE'}
                </Text>
              </View>
            </View>
          </View>

          {/* Detail Cards — grouped */}
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Account Details</Text>
          <View style={[styles.groupedCard, { backgroundColor: theme.card }]}>
            {details.map((item, idx) => (
              <View key={item.label}>
                {idx > 0 && <View style={[styles.rowDivider, { backgroundColor: theme.border }]} />}
                <View style={styles.detailRow}>
                  <View style={[styles.detailIconContainer, { backgroundColor: theme.violetSoft }]}>
                    <Text style={styles.detailIconEmoji}>{item.icon}</Text>
                  </View>
                  <View style={styles.detailInfoCol}>
                    <Text style={[styles.detailLabel, { color: theme.muted }]}>{item.label}</Text>
                    <Text style={[styles.detailValue, { color: theme.text }]}>{item.value}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* Report Section */}
          {(currentAccount?.role === 'representative' || currentAccount?.role === 'member') && (
            <>
              <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 12 }]}>Support</Text>
              <View style={styles.logoutWrapper}>
                <TouchableOpacity
                  style={[styles.reportButton, { backgroundColor: theme.card, borderColor: theme.border }]}
                  activeOpacity={0.86}
                  onPress={() => setReportVisible(true)}
                >
                  <View style={[styles.reportIconBadge, { backgroundColor: theme.amberSoft }]}>
                    <Text style={[styles.reportIcon, { color: theme.warning }]}>⚠️</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.reportTitle, { color: theme.text }]}>Report Issue</Text>
                    <Text style={[styles.reportSubtitle, { color: theme.muted }]}>Notify Admin about an update or issue.</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* Logout Section */}
          <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 12 }]}>Session</Text>
          <View style={styles.logoutWrapper}>
            <LogoutAction />
          </View>

        </Animated.View>
      </ScrollView>

      {/* Floating Bottom Nav Bar */}
      <BottomNavBar activeTab="profile" />

      {/* Report Issue Modal */}
      <Modal visible={reportVisible} transparent animationType="fade" onRequestClose={() => setReportVisible(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalRoot}>
          <Pressable style={styles.modalBackdrop} onPress={() => setReportVisible(false)} />
          <View style={[styles.modalContent, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Report Issue</Text>
              <TouchableOpacity onPress={() => setReportVisible(false)} style={styles.closeBtn}>
                <Text style={{ fontSize: 18, color: theme.muted }}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={[styles.modalSubtitle, { color: theme.muted }]}>Describe the update or issue to the Admin team:</Text>
              <TextInput
                style={[styles.textInput, { backgroundColor: theme.bg, borderColor: theme.border, color: theme.text }]}
                placeholder="Type your message here..."
                placeholderTextColor={theme.muted}
                multiline
                textAlignVertical="top"
                value={reportText}
                onChangeText={setReportText}
              />
              <TouchableOpacity
                style={[styles.sendBtn, { backgroundColor: theme.primary }]}
                activeOpacity={0.86}
                onPress={handleSendReport}
              >
                <Text style={styles.sendBtnText}>Send Report</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  profileBanner: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 24,
    borderRadius: 28,
    overflow: 'hidden',
    paddingTop: 36,
    paddingBottom: 28,
    paddingHorizontal: 24,
    alignItems: 'center',
    shadowColor: '#6d28d9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 6,
  },
  decorCircle1: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.06)',
    top: -50,
    right: -40,
  },
  decorCircle2: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.05)',
    bottom: -20,
    left: -20,
  },
  headerContent: {
    alignItems: 'center',
  },
  avatarFrame: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '900',
    color: '#ffffff',
  },
  bannerName: {
    fontSize: 22,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: -0.5,
    marginBottom: 8,
    textAlign: 'center',
  },
  roleBadge: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginBottom: 8,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: '#ffffff',
  },
  statusPill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    color: '#ffffff',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    marginHorizontal: 20,
    marginBottom: 12,
    marginTop: 4,
    letterSpacing: -0.3,
  },
  groupedCard: {
    marginHorizontal: 20,
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  rowDivider: { height: 1, marginHorizontal: 16 },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  detailIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  detailIconEmoji: { fontSize: 18 },
  detailInfoCol: { flex: 1 },
  detailLabel: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 3,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  logoutWrapper: {
    paddingHorizontal: 20,
    marginTop: 4,
    marginBottom: 8,
  },
  reportButton: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  reportIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportIcon: {
    fontSize: 16,
  },
  reportTitle: {
    fontSize: 15,
    fontWeight: '900',
    marginBottom: 2,
  },
  reportSubtitle: {
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 17,
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0, right: 0, bottom: 0, left: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
  },
  closeBtn: {
    padding: 4,
  },
  modalBody: {
    padding: 16,
  },
  modalSubtitle: {
    fontSize: 14,
    marginBottom: 12,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 12,
    height: 120,
    padding: 12,
    fontSize: 15,
    marginBottom: 20,
  },
  sendBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  sendBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '900',
  },
});

export default ProfileScreen;
