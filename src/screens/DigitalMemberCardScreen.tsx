import React, { useState, useMemo } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from '../components/AnimatedIcon';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { getTheme } from '../theme';

const DigitalMemberCardScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation();
  const { currentAccount } = useAuth();
  const { attendance } = useStore();

  const [isFlipped, setIsFlipped] = useState(false);
  const [flipAnim] = useState(new Animated.Value(0));

  const initials = useMemo(() => {
    return (currentAccount?.fullName ?? 'ME')
      .split(' ')
      .map(w => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }, [currentAccount]);

  // Query actual attendance records from store where checkedInMemberIds contains this member's ID
  const myCheckIns = useMemo(() => {
    return attendance
      .filter(record => record.checkedInMemberIds.includes(currentAccount?.userId ?? ''))
      .sort((a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime());
  }, [attendance, currentAccount]);

  const handleFlipCard = () => {
    const toValue = isFlipped ? 0 : 180;
    Animated.spring(flipAnim, {
      toValue,
      friction: 8,
      tension: 10,
      useNativeDriver: true,
    }).start();
    setIsFlipped(!isFlipped);
  };

  const frontInterpolate = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ['0deg', '180deg'],
  });

  const backInterpolate = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ['180deg', '360deg'],
  });

  const frontAnimatedStyle = {
    transform: [{ rotateY: frontInterpolate }],
  };

  const backAnimatedStyle = {
    transform: [{ rotateY: backInterpolate }],
    position: 'absolute' as const,
    top: 0,
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />
      
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, { borderColor: theme.border, opacity: pressed ? 0.7 : 1 }]}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={22} color={theme.text} />
        </Pressable>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.kicker, { color: theme.primary }]}>MEMBERSHIP PASS</Text>
          <Text style={[styles.title, { color: theme.text }]}>Digital Member Card</Text>
        </View>
        <View style={[styles.headerIconWrap, { backgroundColor: theme.primarySoft }]}>
          <Icon name="card-account-details-outline" size={20} color={theme.primary} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Flip Card Wrapper */}
        <Pressable style={styles.cardContainer} onPress={handleFlipCard}>
          {/* Card Front */}
          <Animated.View style={[styles.passCard, frontAnimatedStyle, { backgroundColor: theme.primary }]}>
            <View style={styles.passHeader}>
              <View>
                <Text style={styles.passBrand}>FAITHCONNECT PASS</Text>
                <Text style={styles.passChurch}>{currentAccount?.churchName ?? 'Central Branch'}</Text>
              </View>
              <View style={styles.passBadge}>
                <Icon name="check-decagram" size={16} color="#FFF" />
                <Text style={styles.passBadgeText}>MEMBER</Text>
              </View>
            </View>

            <View style={styles.passBody}>
              <View style={styles.avatarBox}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
              <View style={styles.infoBox}>
                <Text style={styles.nameText} numberOfLines={1}>{currentAccount?.fullName ?? 'Full Name'}</Text>
                <Text style={styles.idText}>MEMBER ID: {currentAccount?.userId ?? 'MBR-1001'}</Text>
                <Text style={styles.statusText}>STATUS: ACTIVE & APPROVED</Text>
              </View>
            </View>

            <View style={styles.passFooter}>
              <View style={styles.barcodeStrip}>
                {[2, 4, 1, 3, 1, 4, 2, 5, 1, 3, 2, 4, 1, 2, 3, 1, 4].map((width, idx) => (
                  <View key={idx} style={[styles.barcodeLine, { width: width * 1.5 }]} />
                ))}
              </View>
              <Text style={styles.tapTip}>TAP TO FLIP QR CODE</Text>
            </View>
          </Animated.View>

          {/* Card Back (QR code scanner pass) */}
          <Animated.View style={[styles.passCard, styles.passCardBack, backAnimatedStyle, { backgroundColor: '#1A1C29', borderColor: theme.border }]}>
            <View style={styles.passHeaderBack}>
              <Text style={styles.passBrandBack}>SCAN FOR QUICK CHECK-IN</Text>
              <Text style={styles.passChurchBack}>Present at the branch entrance desk</Text>
            </View>

            <View style={styles.qrCodeContainer}>
              <View style={styles.qrMockBorder}>
                {/* Visual grid mock for QR code */}
                <View style={styles.qrEyeRow}>
                  <View style={styles.qrEye} />
                  <View style={styles.qrEye} />
                </View>
                <View style={styles.qrGrid}>
                  {[1,0,1,1,0,1,0,0,1,1,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1].map((dot, idx) => (
                    <View key={idx} style={[styles.qrDot, { backgroundColor: dot ? '#FFF' : 'transparent' }]} />
                  ))}
                </View>
                <View style={styles.qrEyeRow}>
                  <View style={styles.qrEye} />
                  <View style={[styles.qrEye, { opacity: 0 }]} />
                </View>
              </View>
            </View>

            <Text style={styles.tapTipBack}>TAP TO RETURN TO FRONT</Text>
          </Animated.View>
        </Pressable>

        {/* Attendance Check-in History */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Service Check-in History</Text>
        
        {myCheckIns.length > 0 ? (
          <View style={[styles.historyCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            {myCheckIns.map((record, index) => {
              const formattedDate = new Date(record.dateISO).toLocaleDateString('en-IN', {
                dateStyle: 'medium',
              });
              return (
                <View key={record.id}>
                  {index > 0 && <View style={[styles.rowDivider, { backgroundColor: theme.border }]} />}
                  <View style={styles.historyRow}>
                    <View style={[styles.checkInIcon, { backgroundColor: theme.emeraldSoft }]}>
                      <Icon name="checkbox-marked-circle-outline" size={18} color={theme.emerald} />
                    </View>
                    <View style={styles.historyTextContainer}>
                      <Text style={[styles.historyService, { color: theme.text }]}>{record.serviceName}</Text>
                      <Text style={[styles.historyDate, { color: theme.muted }]}>{formattedDate}</Text>
                    </View>
                    <View style={[styles.checkedInBadge, { backgroundColor: theme.primarySoft }]}>
                      <Text style={[styles.checkedInBadgeText, { color: theme.primary }]}>Present</Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <View style={[styles.emptyHistory, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Icon name="calendar-alert" size={32} color={theme.muted} style={{ marginBottom: 8 }} />
            <Text style={[styles.emptyHistoryTitle, { color: theme.text }]}>No check-ins recorded yet</Text>
            <Text style={[styles.emptyHistoryDesc, { color: theme.muted }]}>
              Your attendance logs will populate here once recorded by your branch representatives.
            </Text>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  backBtn: { width: 44, height: 44, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  headerTitleContainer: { flex: 1 },
  kicker: { fontSize: 9, fontWeight: '900', letterSpacing: 1.5, marginBottom: 2 },
  title: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
  headerIconWrap: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  scrollContent: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 10 },
  cardContainer: { width: '100%', height: 210, marginBottom: 24, perspective: 1000 },
  passCard: {
    width: '100%', height: 210, borderRadius: 24, padding: 20, justifyContent: 'space-between',
    backfaceVisibility: 'hidden',
    shadowColor: '#7C3AED', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.25, shadowRadius: 20, elevation: 6,
  },
  passCardBack: {
    borderWidth: 1.5,
  },

  // Front layout
  passHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  passBrand: { color: 'rgba(255,255,255,0.7)', fontSize: 9, fontWeight: '900', letterSpacing: 1.5 },
  passChurch: { color: '#FFFFFF', fontSize: 16, fontWeight: '900', marginTop: 2, letterSpacing: -0.2 },
  passBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.22)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  passBadgeText: { color: '#FFF', fontSize: 9, fontWeight: '900', marginLeft: 4 },

  passBody: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  avatarBox: { width: 48, height: 48, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  avatarText: { color: '#FFF', fontSize: 16, fontWeight: '900' },
  infoBox: { flex: 1 },
  nameText: { color: '#FFF', fontSize: 18, fontWeight: '900', letterSpacing: -0.3 },
  idText: { color: 'rgba(255,255,255,0.75)', fontSize: 10, fontWeight: '800', marginTop: 2 },
  statusText: { color: '#F59E0B', fontSize: 9, fontWeight: '900', marginTop: 2 },

  passFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.15)', paddingTop: 14 },
  barcodeStrip: { flexDirection: 'row', height: 20, alignItems: 'center' },
  barcodeLine: { backgroundColor: '#FFFFFF', height: '100%', marginRight: 1 },
  tapTip: { color: 'rgba(255,255,255,0.6)', fontSize: 8, fontWeight: '900', letterSpacing: 1 },

  // Back layout
  passHeaderBack: { alignItems: 'center' },
  passBrandBack: { color: '#FFFFFF', fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  passChurchBack: { color: '#8A8A9A', fontSize: 11, fontWeight: '700', marginTop: 2 },
  qrCodeContainer: { alignSelf: 'center', padding: 8, backgroundColor: '#FFFFFF', borderRadius: 14, marginTop: 8 },
  qrMockBorder: { width: 90, height: 90, padding: 4, justifyContent: 'space-between' },
  qrEyeRow: { flexDirection: 'row', justifyContent: 'space-between' },
  qrEye: { width: 22, height: 22, borderWidth: 6, borderColor: '#111118', borderRadius: 4 },
  qrGrid: { position: 'absolute', top: 30, left: 30, width: 30, height: 30, flexDirection: 'row', flexWrap: 'wrap' },
  qrDot: { width: 6, height: 6 },
  tapTipBack: { color: '#8A8A9A', fontSize: 8, fontWeight: '900', letterSpacing: 1, textAlign: 'center' },

  sectionTitle: { fontSize: 16, fontWeight: '900', letterSpacing: -0.3, marginBottom: 12 },
  historyCard: { borderRadius: 20, borderWidth: 1, overflow: 'hidden' },
  rowDivider: { height: 1 },
  historyRow: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  checkInIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  historyTextContainer: { flex: 1 },
  historyService: { fontSize: 13, fontWeight: '800' },
  historyDate: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  checkedInBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  checkedInBadgeText: { fontSize: 10, fontWeight: '900' },

  emptyHistory: { borderRadius: 20, borderWidth: 1, padding: 24, alignItems: 'center' },
  emptyHistoryTitle: { fontSize: 13, fontWeight: '800', marginBottom: 4 },
  emptyHistoryDesc: { fontSize: 11, fontWeight: '600', textAlign: 'center', lineHeight: 16 },
});

export default DigitalMemberCardScreen;
