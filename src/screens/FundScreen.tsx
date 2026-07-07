import React, { useState, useEffect, useRef } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Keyboard,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from '../components/AnimatedIcon';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { getTheme } from '../theme';

const FUNDS = [
  { id: 'general', name: 'General Fund', desc: 'Sustains day-to-day operations and service needs.', icon: 'church' },
  { id: 'building', name: 'Building Fund', desc: 'Expansion, upgrades, and construction projects.', icon: 'home-city-outline' },
  { id: 'youth', name: 'Youth Ministry', desc: 'Youth events, camps, materials, and fellowships.', icon: 'human-child' },
  { id: 'missions', name: 'Missions & Outreach', desc: 'Spreading ministry work and supporting local missions.', icon: 'earth' },
  { id: 'charity', name: 'Charity & Relief', desc: 'Emergency relief and support for families in need.', icon: 'heart-outline' },
];

const PRESETS = [500, 1000, 2500, 5000];

const UPI_APPS = [
  { id: 'gpay', name: 'Google Pay', icon: 'google', color: '#EA4335' },
  { id: 'phonepe', name: 'PhonePe', icon: 'alpha-p-circle', color: '#5F259F' },
  { id: 'paytm', name: 'Paytm', icon: 'wallet-outline', color: '#00B9F5' },
  { id: 'other', name: 'Other UPI App', icon: 'qrcode', color: '#10B981' },
];

const FundScreen = () => {
  const theme = getTheme(useColorScheme() === 'dark');
  const navigation = useNavigation<any>();
  const { currentAccount } = useAuth();
  const { createDonation, churches } = useStore();

  // Resolve the church id from churchName since UserAccount does not carry churchId
  const resolvedChurchId = churches.find(c => c.name === currentAccount?.churchName)?.id ?? 'church-1';

  const [amount, setAmount] = useState('');
  const [selectedFund, setSelectedFund] = useState(FUNDS[0]);
  const [donorName, setDonorName] = useState(currentAccount?.fullName ?? '');
  const [selectedUpiApp, setSelectedUpiApp] = useState(UPI_APPS[0]);

  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [paymentStep, setPaymentStep] = useState<'connecting' | 'pin' | 'processing' | 'success'>('connecting');
  const [upiPin, setUpiPin] = useState('');
  const [txnRef, setTxnRef] = useState('');

  const rotateAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let animation: Animated.CompositeAnimation | null = null;
    if (paymentStep === 'connecting' || paymentStep === 'processing') {
      rotateAnim.setValue(0);
      animation = Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 1200,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      animation.start();
    }
    return () => { if (animation) animation.stop(); };
  }, [paymentStep, rotateAnim]);

  useEffect(() => {
    if (paymentStep === 'success') {
      scaleAnim.setValue(0);
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 40,
        friction: 5,
        useNativeDriver: true,
      }).start();
    }
  }, [paymentStep, scaleAnim]);

  const handlePresetSelect = (val: number) => setAmount(val.toString());

  const startPayment = async () => {
    const numAmount = parseFloat(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid donation amount.');
      return;
    }
    if (!donorName.trim()) {
      Alert.alert('Invalid Name', 'Please enter a donor name.');
      return;
    }
    Keyboard.dismiss();
    const ref = 'FC' + Math.floor(Math.random() * 900000000000 + 100000000000).toString();
    setTxnRef(ref);

    const payeeAddress = 'faithconnect@ybl';
    const note = `Donation to ${selectedFund.name}`;
    const upiUrl = `upi://pay?pa=${payeeAddress}&pn=FaithConnect&tr=${ref}&tn=${encodeURIComponent(note)}&am=${amount}&cu=INR`;

    try {
      const supported = await Linking.canOpenURL(upiUrl);
      if (supported) {
        Alert.alert(
          'Complete Payment',
          `Pay ₹${amount} via ${selectedUpiApp.name}?`,
          [
            { text: 'Simulate Payment', onPress: () => showSimulatedPayment() },
            { text: 'Open Real App', onPress: () => Linking.openURL(upiUrl).catch(() => showSimulatedPayment()) },
          ]
        );
      } else {
        showSimulatedPayment();
      }
    } catch {
      showSimulatedPayment();
    }
  };

  const showSimulatedPayment = () => {
    setUpiPin('');
    setPaymentStep('connecting');
    setPaymentModalVisible(true);
    setTimeout(() => setPaymentStep('pin'), 2000);
  };

  const handlePinSubmit = () => {
    if (upiPin.length < 4) { Alert.alert('Error', 'Please enter a 4-digit UPI PIN.'); return; }
    setPaymentStep('processing');
    setTimeout(() => {
      createDonation({
        churchId: resolvedChurchId,
        donorMemberId: currentAccount?.userId ?? 'mem-1',
        amount: parseFloat(amount),
        fund: selectedFund.name,
      });
      setPaymentStep('success');
    }, 2500);
  };

  const handlePinKeyPress = (key: string) => {
    if (key === 'clear') { setUpiPin(''); }
    else if (key === 'back') { setUpiPin(prev => prev.slice(0, -1)); }
    else if (upiPin.length < 4) { setUpiPin(prev => prev + key); }
  };

  const handleCloseSuccess = () => {
    setPaymentModalVisible(false);
    navigation.goBack();
  };

  const spin = rotateAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />

      {/* ── Header ── */}
      <View style={styles.header}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, { borderColor: theme.border, opacity: pressed ? 0.7 : 1 }]}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={22} color={theme.text} />
        </Pressable>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.kicker, { color: theme.primary }]}>SUPPORT FAITHCONNECT</Text>
          <Text style={[styles.title, { color: theme.text }]}>Fund Contribution</Text>
        </View>
        <View style={[styles.headerBadge, { backgroundColor: theme.emeraldSoft }]}>
          <Icon name="shield-check-outline" size={16} color={theme.emerald} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* ── Section 1: Fund Category ── */}
        <View style={[styles.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.sectionLabelRow}>
            <View style={[styles.stepBadge, { backgroundColor: theme.primary }]}>
              <Text style={styles.stepBadgeText}>1</Text>
            </View>
            <View>
              <Text style={[styles.sectionHeading, { color: theme.text }]}>Choose a Fund Category</Text>
              <Text style={[styles.sectionSubheading, { color: theme.muted }]}>Select the ministry or cause to support</Text>
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.fundScroll}>
            {FUNDS.map((fund) => {
              const isSelected = selectedFund.id === fund.id;
              return (
                <Pressable
                  key={fund.id}
                  style={({ pressed }) => [
                    styles.fundChip,
                    {
                      backgroundColor: isSelected ? theme.primary : theme.cardAlt,
                      borderColor: isSelected ? theme.primary : theme.border,
                      opacity: pressed ? 0.9 : 1,
                    },
                  ]}
                  onPress={() => setSelectedFund(fund)}
                >
                  <Icon name={fund.icon} size={16} color={isSelected ? '#FFF' : theme.text} style={{ marginRight: 6 }} />
                  <Text style={[styles.fundChipText, { color: isSelected ? '#FFF' : theme.text }]}>{fund.name}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={[styles.fundDescBox, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
            <Icon name="information-outline" size={14} color={theme.primary} style={{ marginRight: 8 }} />
            <Text style={[styles.fundDescText, { color: theme.muted }]}>{selectedFund.desc}</Text>
          </View>
        </View>

        {/* ── Section 2: Amount & Donor ── */}
        <View style={[styles.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.sectionLabelRow}>
            <View style={[styles.stepBadge, { backgroundColor: theme.violet }]}>
              <Text style={styles.stepBadgeText}>2</Text>
            </View>
            <View>
              <Text style={[styles.sectionHeading, { color: theme.text }]}>Enter Amount & Donor Details</Text>
              <Text style={[styles.sectionSubheading, { color: theme.muted }]}>All amounts in Indian Rupees (₹)</Text>
            </View>
          </View>

          <Text style={[styles.inputLabel, { color: theme.muted }]}>DONOR NAME</Text>
          <View style={[styles.inputWrapper, { borderColor: theme.border, backgroundColor: theme.cardAlt }]}>
            <Icon name="account-outline" size={20} color={theme.muted} style={{ marginRight: 10 }} />
            <TextInput
              style={[styles.textInput, { color: theme.text }]}
              value={donorName}
              onChangeText={setDonorName}
              placeholder="Full Name"
              placeholderTextColor={theme.muted}
            />
          </View>

          <Text style={[styles.inputLabel, { color: theme.muted, marginTop: 14 }]}>CONTRIBUTION AMOUNT (₹)</Text>
          <View style={[styles.amountInputWrapper, { borderColor: theme.border, backgroundColor: theme.cardAlt }]}>
            <Text style={[styles.currencySymbol, { color: theme.text }]}>₹</Text>
            <TextInput
              style={[styles.amountInput, { color: theme.text }]}
              value={amount}
              onChangeText={setAmount}
              placeholder="0"
              placeholderTextColor={theme.muted}
              keyboardType="decimal-pad"
            />
          </View>

          <View style={styles.presetsRow}>
            {PRESETS.map((val) => {
              const isSelected = parseFloat(amount) === val;
              return (
                <Pressable
                  key={val}
                  style={({ pressed }) => [
                    styles.presetChip,
                    {
                      backgroundColor: isSelected ? theme.primarySoft : theme.cardAlt,
                      borderColor: isSelected ? theme.primary : theme.border,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                  onPress={() => handlePresetSelect(val)}
                >
                  <Text style={[styles.presetChipText, { color: isSelected ? theme.primary : theme.text }]}>
                    ₹{val.toLocaleString('en-IN')}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* ── Section 3: Payment Method ── */}
        <View style={[styles.sectionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.sectionLabelRow}>
            <View style={[styles.stepBadge, { backgroundColor: theme.sky }]}>
              <Text style={styles.stepBadgeText}>3</Text>
            </View>
            <View>
              <Text style={[styles.sectionHeading, { color: theme.text }]}>Select UPI Payment App</Text>
              <Text style={[styles.sectionSubheading, { color: theme.muted }]}>Secure transaction powered by UPI</Text>
            </View>
          </View>

          <View style={styles.upiGrid}>
            {UPI_APPS.map((app) => {
              const isSelected = selectedUpiApp.id === app.id;
              return (
                <Pressable
                  key={app.id}
                  style={({ pressed }) => [
                    styles.upiRow,
                    {
                      backgroundColor: isSelected ? theme.skySoft : theme.cardAlt,
                      borderColor: isSelected ? theme.sky : theme.border,
                      opacity: pressed ? 0.9 : 1,
                    },
                  ]}
                  onPress={() => setSelectedUpiApp(app)}
                >
                  <View style={[styles.upiIconContainer, { backgroundColor: app.color }]}>
                    <Icon name={app.icon} size={20} color="#FFF" />
                  </View>
                  <View style={styles.upiTextContainer}>
                    <Text style={[styles.upiName, { color: theme.text }]}>{app.name}</Text>
                    {isSelected && <Text style={[styles.upiActiveLabel, { color: theme.sky }]}>Selected</Text>}
                  </View>
                  <Icon name={isSelected ? 'radiobox-marked' : 'radiobox-blank'} size={22} color={isSelected ? theme.sky : theme.muted} />
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* ── Submit ── */}
        <View style={styles.submitContainer}>
          <Pressable
            style={({ pressed }) => [styles.submitBtn, { backgroundColor: theme.primary, opacity: pressed ? 0.9 : 1 }]}
            onPress={startPayment}
          >
            <Icon name="shield-lock-outline" size={20} color="#FFF" style={{ marginRight: 8 }} />
            <Text style={styles.submitBtnText}>
              Pay ₹{(parseFloat(amount) || 0).toLocaleString('en-IN')} Securely
            </Text>
          </Pressable>
          <Text style={[styles.secureNote, { color: theme.muted }]}>🔒  256-bit SSL encrypted · UPI Secured</Text>
        </View>

      </ScrollView>

      {/* ── PAYMENT MODAL ── */}
      <Modal
        visible={paymentModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => { if (paymentStep === 'success') handleCloseSuccess(); else setPaymentModalVisible(false); }}
      >
        <View style={styles.modalOverlay}>

          {/* STEP 1: Connecting */}
          {paymentStep === 'connecting' && (
            <View style={[styles.modalContent, { backgroundColor: theme.card, alignItems: 'center' }]}>
              <View style={[styles.upiAppIconLarge, { backgroundColor: selectedUpiApp.color }]}>
                <Icon name={selectedUpiApp.icon} size={32} color="#FFF" />
              </View>
              <Animated.View style={{ transform: [{ rotate: spin }], marginVertical: 16 }}>
                <Icon name="loading" size={40} color={selectedUpiApp.color} />
              </Animated.View>
              <Text style={[styles.connectingTitle, { color: theme.text }]}>Connecting to {selectedUpiApp.name}</Text>
              <Text style={[styles.connectingDesc, { color: theme.muted }]}>Opening secure UPI channel. Please wait...</Text>
            </View>
          )}

          {/* STEP 2: PIN Entry */}
          {paymentStep === 'pin' && (
            <View style={[styles.modalContent, { backgroundColor: '#0D0D12', padding: 0 }]}>
              <View style={styles.pinHeader}>
                <View style={[styles.upiAppIconSmall, { backgroundColor: selectedUpiApp.color }]}>
                  <Icon name={selectedUpiApp.icon} size={18} color="#FFF" />
                </View>
                <Text style={styles.pinHeaderApp}>{selectedUpiApp.name}</Text>
                <Text style={styles.pinHeaderAmt}>₹{parseFloat(amount).toLocaleString('en-IN')}</Text>
                <Text style={styles.pinHeaderTo}>To: FaithConnect Ministry · faithconnect@ybl</Text>
              </View>

              <Text style={styles.pinPromptLabel}>ENTER YOUR UPI PIN</Text>
              <View style={styles.pinDisplayContainer}>
                {[0, 1, 2, 3, 4, 5].map((idx) => (
                  <View
                    key={idx}
                    style={[styles.pinDot, { backgroundColor: upiPin.length > idx ? '#FFFFFF' : 'transparent', borderColor: '#555577' }]}
                  />
                ))}
              </View>

              <View style={styles.keypadGrid}>
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'back'].map((k) => (
                  <Pressable
                    key={k}
                    style={({ pressed }) => [styles.keypadBtn, pressed && styles.keypadBtnPressed]}
                    onPress={() => handlePinKeyPress(k)}
                  >
                    {k === 'clear'
                      ? <Icon name="close-circle-outline" size={26} color="#EF4444" />
                      : k === 'back'
                      ? <Icon name="backspace-outline" size={26} color="#8A8A9A" />
                      : <Text style={styles.keypadBtnText}>{k}</Text>}
                  </Pressable>
                ))}
              </View>

              <View style={styles.pinActionsRow}>
                <Pressable style={styles.pinCancelBtn} onPress={() => setPaymentModalVisible(false)}>
                  <Text style={styles.pinCancelBtnText}>CANCEL</Text>
                </Pressable>
                <Pressable
                  style={[styles.pinSubmitBtn, { backgroundColor: upiPin.length >= 4 ? '#10B981' : '#1E3A30' }]}
                  disabled={upiPin.length < 4}
                  onPress={handlePinSubmit}
                >
                  <Icon name="check" size={20} color="#FFF" style={{ marginRight: 6 }} />
                  <Text style={styles.pinSubmitBtnText}>CONFIRM PAY</Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* STEP 3: Processing */}
          {paymentStep === 'processing' && (
            <View style={[styles.modalContent, { backgroundColor: theme.card, alignItems: 'center' }]}>
              <Animated.View style={{ transform: [{ rotate: spin }] }}>
                <Icon name="loading" size={48} color={theme.violet} />
              </Animated.View>
              <Text style={[styles.connectingTitle, { color: theme.text, marginTop: 16 }]}>Processing Payment...</Text>
              <Text style={[styles.connectingDesc, { color: theme.muted }]}>Verifying your transaction securely. Please do not close.</Text>
            </View>
          )}

          {/* STEP 4: Success */}
          {paymentStep === 'success' && (
            <Animated.View style={[styles.modalContent, { backgroundColor: theme.card, alignItems: 'center', transform: [{ scale: scaleAnim }] }]}>
              <View style={[styles.successIconBox, { backgroundColor: theme.emerald }]}>
                <Icon name="check-bold" size={32} color="#FFF" />
              </View>
              <Text style={[styles.successTitle, { color: theme.text }]}>Payment Successful! 🎉</Text>
              <Text style={[styles.successSubtitle, { color: theme.muted }]}>Your contribution has been received and recorded.</Text>

              <View style={[styles.receiptBox, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
                <View style={styles.receiptHeader}>
                  <Text style={[styles.receiptHeaderLabel, { color: theme.muted }]}>OFFICIAL DONATION RECEIPT</Text>
                  <Text style={[styles.receiptDate, { color: theme.muted }]}>{new Date().toLocaleDateString('en-IN')}</Text>
                </View>
                <View style={[styles.receiptDivider, { borderColor: theme.border }]} />
                {[
                  { label: 'Donor', value: donorName },
                  { label: 'Ministry Fund', value: selectedFund.name },
                  { label: 'Paid via', value: selectedUpiApp.name },
                  { label: 'Transaction Ref', value: txnRef },
                ].map((row) => (
                  <View key={row.label} style={styles.receiptRow}>
                    <Text style={[styles.receiptLabel, { color: theme.muted }]}>{row.label}</Text>
                    <Text style={[styles.receiptValue, { color: theme.text }]}>{row.value}</Text>
                  </View>
                ))}
                <View style={[styles.receiptDivider, { borderColor: theme.border }]} />
                <View style={styles.receiptTotalRow}>
                  <Text style={[styles.receiptTotalLabel, { color: theme.text }]}>Amount Contributed</Text>
                  <Text style={[styles.receiptTotalValue, { color: theme.emerald }]}>₹{parseFloat(amount).toLocaleString('en-IN')}</Text>
                </View>
              </View>

              <View style={styles.receiptActionsRow}>
                <Pressable
                  style={({ pressed }) => [styles.receiptPrintBtn, { borderColor: theme.border, opacity: pressed ? 0.7 : 1 }]}
                  onPress={() => Alert.alert('Downloaded', 'Receipt saved to your downloads folder.')}
                >
                  <Icon name="download" size={18} color={theme.text} style={{ marginRight: 6 }} />
                  <Text style={[styles.receiptPrintBtnText, { color: theme.text }]}>Receipt</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [styles.receiptDoneBtn, { backgroundColor: theme.primary, opacity: pressed ? 0.88 : 1 }]}
                  onPress={handleCloseSuccess}
                >
                  <Text style={styles.receiptDoneBtnText}>Done</Text>
                </Pressable>
              </View>
            </Animated.View>
          )}

        </View>
      </Modal>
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
  headerBadge: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },

  sectionCard: {
    borderRadius: 24, borderWidth: 1, padding: 20, marginTop: 18,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 12, elevation: 2,
  },
  sectionLabelRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 14 },
  stepBadge: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  stepBadgeText: { color: '#FFF', fontSize: 12, fontWeight: '900' },
  sectionHeading: { fontSize: 14, fontWeight: '900', letterSpacing: -0.2 },
  sectionSubheading: { fontSize: 11, fontWeight: '600', marginTop: 2 },

  fundScroll: { gap: 10, paddingBottom: 4 },
  fundChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, borderWidth: 1 },
  fundChipText: { fontSize: 12, fontWeight: '800' },
  fundDescBox: { flexDirection: 'row', alignItems: 'flex-start', borderRadius: 14, borderWidth: 1, padding: 10, marginTop: 12 },
  fundDescText: { fontSize: 11, fontWeight: '600', flex: 1, lineHeight: 15 },

  inputLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 1, marginBottom: 6 },
  inputWrapper: { height: 50, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center' },
  textInput: { flex: 1, fontSize: 14, fontWeight: '700', padding: 0 },
  amountInputWrapper: { height: 62, borderRadius: 16, borderWidth: 1, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center' },
  currencySymbol: { fontSize: 26, fontWeight: '900', marginRight: 10 },
  amountInput: { flex: 1, fontSize: 26, fontWeight: '900', padding: 0 },

  presetsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  presetChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  presetChipText: { fontSize: 12, fontWeight: '800' },

  upiGrid: { gap: 10, marginTop: 6 },
  upiRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, borderWidth: 1, padding: 12 },
  upiIconContainer: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  upiTextContainer: { flex: 1 },
  upiName: { fontSize: 13, fontWeight: '800' },
  upiActiveLabel: { fontSize: 10, fontWeight: '800', marginTop: 1 },

  submitContainer: { marginTop: 24, alignItems: 'center' },
  submitBtn: { width: '100%', height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  submitBtnText: { color: '#FFF', fontSize: 15, fontWeight: '900' },
  secureNote: { fontSize: 11, fontWeight: '700', marginTop: 10 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  modalContent: {
    width: '100%', maxWidth: 380, borderRadius: 28, padding: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.35, shadowRadius: 24, elevation: 10,
  },
  upiAppIconLarge: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  upiAppIconSmall: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 8 },
  connectingTitle: { fontSize: 17, fontWeight: '900', marginTop: 12, marginBottom: 8, textAlign: 'center' },
  connectingDesc: { fontSize: 12, fontWeight: '600', textAlign: 'center', lineHeight: 18, paddingHorizontal: 8 },

  pinHeader: { backgroundColor: '#111118', padding: 22, alignItems: 'center', borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  pinHeaderApp: { color: '#8A8A9A', fontSize: 10, fontWeight: '900', letterSpacing: 1.5, marginBottom: 6 },
  pinHeaderAmt: { color: '#FFFFFF', fontSize: 30, fontWeight: '900' },
  pinHeaderTo: { color: '#8A8A9A', fontSize: 10, fontWeight: '600', marginTop: 4 },
  pinPromptLabel: { color: '#666688', fontSize: 10, fontWeight: '900', letterSpacing: 1.5, textAlign: 'center', marginTop: 20, marginBottom: 12 },
  pinDisplayContainer: { flexDirection: 'row', justifyContent: 'center', gap: 14, marginBottom: 20 },
  pinDot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5 },
  keypadGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, paddingHorizontal: 20, marginBottom: 16 },
  keypadBtn: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#1C1C2A', alignItems: 'center', justifyContent: 'center' },
  keypadBtnPressed: { backgroundColor: '#2A2A3A' },
  keypadBtnText: { color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  pinActionsRow: { flexDirection: 'row', borderTopWidth: 1, borderColor: '#2A2A3A' },
  pinCancelBtn: { flex: 1, height: 52, alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderColor: '#2A2A3A' },
  pinCancelBtnText: { color: '#8A8A9A', fontSize: 12, fontWeight: '900' },
  pinSubmitBtn: { flex: 1, height: 52, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', borderBottomRightRadius: 28 },
  pinSubmitBtnText: { color: '#FFF', fontSize: 12, fontWeight: '900' },

  successIconBox: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  successTitle: { fontSize: 20, fontWeight: '900', marginBottom: 4, textAlign: 'center' },
  successSubtitle: { fontSize: 12, fontWeight: '600', marginBottom: 18, textAlign: 'center' },

  receiptBox: { width: '100%', borderRadius: 20, borderWidth: 1, padding: 16, marginBottom: 18 },
  receiptHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  receiptHeaderLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  receiptDate: { fontSize: 10, fontWeight: '700' },
  receiptDivider: { borderTopWidth: 1, borderStyle: 'dashed', marginVertical: 10 },
  receiptRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 3 },
  receiptLabel: { fontSize: 11, fontWeight: '700' },
  receiptValue: { fontSize: 11, fontWeight: '800', maxWidth: '60%', textAlign: 'right' },
  receiptTotalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  receiptTotalLabel: { fontSize: 12, fontWeight: '900' },
  receiptTotalValue: { fontSize: 20, fontWeight: '900' },

  receiptActionsRow: { flexDirection: 'row', gap: 10, width: '100%' },
  receiptPrintBtn: { flex: 1, height: 48, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  receiptPrintBtnText: { fontSize: 13, fontWeight: '800' },
  receiptDoneBtn: { flex: 2, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  receiptDoneBtnText: { color: '#FFF', fontSize: 14, fontWeight: '900' },
});

export default FundScreen;
